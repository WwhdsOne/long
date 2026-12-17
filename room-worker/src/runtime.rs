use std::{
    sync::{
        Arc, Mutex,
        atomic::{AtomicU64, Ordering},
    },
    time::{Duration, SystemTime, UNIX_EPOCH},
};

use long_room::{
    combat::attack,
    pb::{CombatInput, CombatPart, Command, Owner, Result as Reply, RoomStatus, room_server::Room},
};
use prost::Message;
use tokio::sync::{Semaphore, mpsc, watch};
use tokio_stream::wrappers::ReceiverStream;
use tonic::{Request, Response, Status, Streaming};

#[cfg(test)]
mod tests;

pub const MAX_FRAME: usize = 256 * 1024;
const COMBO_MS: i64 = 5000;
const DRAINING: u64 = u64::MAX;
const FIRST_FRAME_TIMEOUT: Duration = Duration::from_secs(5);

pub fn valid_id(id: &str) -> bool {
    !id.trim().is_empty() && id.len() <= 256 && !id.chars().any(char::is_control)
}

pub fn now_ms() -> i64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap_or_default()
        .as_millis() as i64
}

// 只保留一个未确认结果。重开流由 Go 提供已提交快照，进程不持有玩家表或历史队列。
struct Candidate {
    request: Command,
    reply: Reply,
}

impl Candidate {
    fn replay(&self, next: &Command) -> Result<Reply, Status> {
        let prev = &self.request;
        if next.session_id != prev.session_id
            || next.previous_seq != prev.previous_seq
            || next.last_click_ms != prev.last_click_ms
            || next.last_combo != prev.last_combo
            || next.input != prev.input
        {
            return Err(Status::already_exists("同一命令号对应不同攻击"));
        }
        Ok(self.reply.clone())
    }

    fn confirm(
        &self,
        next: &CombatInput,
        previous_seq: i64,
        parts: &[CombatPart],
    ) -> Result<(), Status> {
        let Some(prev) = self.request.input.as_ref() else {
            return Err(Status::internal("候选命令缺少快照"));
        };
        let Some(out) = self.reply.output.as_ref() else {
            return Err(Status::internal("候选命令缺少结果"));
        };
        if previous_seq != self.reply.seq
            || prev.boss_id != next.boss_id
            || out.current_hp != next.current_hp
            || prev.max_hp != next.max_hp
            || (!next.parts.is_empty() && next.parts != parts)
        {
            return Err(Status::failed_precondition("前序快照不匹配，请重新恢复"));
        }
        Ok(())
    }
}

#[derive(Default)]
struct State {
    committed: i64,
    candidate: Option<Candidate>,
    // 当前候选执行后的部位。原始命令保持不变，供同一命令号重放比对。
    parts: Vec<CombatPart>,
}

struct Shared {
    owner: Owner,
    battle: crate::direct::BattleRoom,
    state: Mutex<State>,
    active: watch::Sender<u64>,
    next: AtomicU64,
    slots: Arc<Semaphore>,
}

#[derive(Clone)]
pub struct Runtime(Arc<Shared>);

impl Runtime {
    pub fn new(owner: Owner) -> Self {
        Self(Arc::new(Shared {
            battle: crate::direct::BattleRoom::new(owner.clone()),
            owner,
            state: Mutex::new(State::default()),
            active: watch::channel(0).0,
            next: AtomicU64::new(1),
            // 旧流与恢复流短暂交叠，限制无首帧的连接占用。
            slots: Arc::new(Semaphore::new(3)),
        }))
    }

    pub fn stop(&self) {
        self.0.battle.drain();
        self.0.active.send_replace(DRAINING);
    }

    pub fn battle(&self) -> crate::direct::BattleRoom {
        self.0.battle.clone()
    }

    pub async fn stopped(&self) {
        let mut rx = self.0.active.subscribe();
        let _ = rx.wait_for(|id| *id == DRAINING).await;
    }

    fn check_owner(&self, owner: Option<&Owner>) -> Result<(), Status> {
        if owner != Some(&self.0.owner) {
            return Err(Status::permission_denied("房间实例或代次不匹配"));
        }
        Ok(())
    }

    fn status(&self) -> Result<RoomStatus, Status> {
        let state = self
            .0
            .state
            .lock()
            .map_err(|_| Status::internal("房间状态不可读"))?;
        let boss_id = state
            .candidate
            .as_ref()
            .and_then(|c| c.request.input.as_ref())
            .map(|input| input.boss_id.clone())
            .unwrap_or_default();
        let current = self.0.battle.progress();
        Ok(RoomStatus {
            owner: Some(self.0.owner.clone()),
            ready: *self.0.active.borrow() != DRAINING,
            committed_seq: current
                .as_ref()
                .map_or(state.committed, |p| p.committed_seq),
            boss_id: current.map_or(boss_id, |p| p.boss_id),
            version: env!("CARGO_PKG_VERSION").into(),
        })
    }

    fn execute(&self, id: u64, first: bool, command: Command) -> Result<Reply, Status> {
        self.check_owner(command.owner.as_ref())?;
        if command.deadline_ms <= now_ms() {
            return Err(Status::deadline_exceeded("房间命令已过期"));
        }
        let input = command
            .input
            .as_ref()
            .ok_or_else(|| Status::invalid_argument("缺少战斗快照"))?;
        if !valid_id(&command.command_id)
            || !valid_id(&command.session_id)
            || !valid_id(&input.boss_id)
            || command.previous_seq < 0
            || command.last_click_ms < 0
            || command.last_combo < 0
            || input.now_ms <= 0
            || input.now_ms > command.deadline_ms
        {
            return Err(Status::invalid_argument("房间命令的标识、序号或时间无效"));
        }

        let mut state = self
            .0
            .state
            .lock()
            .map_err(|_| Status::internal("房间状态不可读"))?;
        let active = *self.0.active.borrow();
        if active == DRAINING {
            return Err(Status::unavailable("房间正在关闭"));
        }
        if self.0.battle.progress().is_some() {
            return Err(Status::failed_precondition("直连房间禁止兼容流执行攻击"));
        }
        if first {
            if !command.restore || id <= active {
                return Err(Status::failed_precondition("新流首帧必须恢复已提交快照"));
            }
            if input.parts.is_empty() {
                return Err(Status::invalid_argument("恢复快照缺少战斗部位"));
            }
        } else {
            if active != id || command.restore {
                return Err(Status::failed_precondition("命令流已失效或重复恢复"));
            }
            let previous = state
                .candidate
                .as_ref()
                .ok_or_else(|| Status::failed_precondition("房间尚未恢复"))?;
            if command.command_id == previous.request.command_id {
                return previous.replay(&command);
            }
            previous.confirm(input, command.previous_seq, &state.parts)?;
        }

        let mut frame = input.clone();
        if frame.parts.is_empty() {
            frame.parts.clone_from(&state.parts);
        }
        frame.combo_count = if frame.bleed_tick {
            0
        } else if command.last_click_ms > 0
            && (0..COMBO_MS).contains(&(frame.now_ms - command.last_click_ms))
        {
            command.last_combo.saturating_add(1)
        } else {
            1
        };
        let output = attack(frame).map_err(Status::invalid_argument)?;
        let seq = command
            .previous_seq
            .checked_add(i64::from(output.changed))
            .ok_or_else(|| Status::out_of_range("房间序号已达上限"))?;
        let reply = Reply {
            owner: Some(self.0.owner.clone()),
            command_id: command.command_id.clone(),
            seq,
            output: Some(output),
        };
        if reply.encoded_len() > MAX_FRAME {
            return Err(Status::resource_exhausted("战斗回执过大"));
        }
        if command.deadline_ms <= now_ms() {
            return Err(Status::deadline_exceeded("战斗计算超过截止时间"));
        }
        // 仅新流的首条合法结果可替换旧流；恢复时允许 Go 回滚上次未确认候选。
        let parts = if first { &input.parts } else { &state.parts };
        let deltas = &reply
            .output
            .as_ref()
            .ok_or_else(|| Status::internal("候选结果缺失"))?
            .deltas;
        if deltas.iter().any(|d| d.index as usize >= parts.len()) {
            return Err(Status::internal("候选命令部位越界"));
        }
        if first {
            state.parts.clone_from(&input.parts);
        }
        for delta in deltas {
            state.parts[delta.index as usize].current_hp = delta.after_hp;
        }
        state.committed = command.previous_seq;
        state.candidate = Some(Candidate {
            request: command,
            reply: reply.clone(),
        });
        if first {
            self.0.active.send_replace(id);
        }
        Ok(reply)
    }

    async fn run_stream(
        &self,
        id: u64,
        mut inbound: Streaming<Command>,
        tx: mpsc::Sender<Result<Reply, Status>>,
    ) {
        let mut first = true;
        let mut active = self.0.active.subscribe();
        let timeout = tokio::time::sleep(FIRST_FRAME_TIMEOUT);
        tokio::pin!(timeout);
        loop {
            let message = tokio::select! {
                biased;
                _ = tx.closed() => break,
                _ = active.wait_for(|token| *token > id) => break,
                _ = &mut timeout, if first => {
                    let _ = tx.try_send(Err(Status::deadline_exceeded("等待恢复快照超时")));
                    break;
                }
                message = inbound.message() => message,
            };
            let reply = match message {
                Ok(Some(command)) => self.execute(id, first, command),
                Ok(None) => break,
                Err(status) => Err(status),
            };
            let done = reply.is_err();
            tokio::select! {
                _ = active.wait_for(|token| *token > id) => break,
                sent = tx.send(reply) => {
                    if sent.is_err() || done { break; }
                }
            }
            first = false;
        }
    }
}

#[tonic::async_trait]
impl Room for Runtime {
    type PlayStream = ReceiverStream<Result<Reply, Status>>;

    async fn inspect(&self, request: Request<Owner>) -> Result<Response<RoomStatus>, Status> {
        self.check_owner(Some(request.get_ref()))?;
        self.status().map(Response::new)
    }

    async fn drain(&self, request: Request<Owner>) -> Result<Response<RoomStatus>, Status> {
        self.check_owner(Some(request.get_ref()))?;
        self.stop();
        self.status().map(Response::new)
    }

    async fn play(
        &self,
        request: Request<Streaming<Command>>,
    ) -> Result<Response<Self::PlayStream>, Status> {
        if *self.0.active.borrow() == DRAINING {
            return Err(Status::unavailable("房间正在关闭"));
        }
        let permit = self
            .0
            .slots
            .clone()
            .try_acquire_owned()
            .map_err(|_| Status::resource_exhausted("房间命令流过多"))?;
        let id = self
            .0
            .next
            .try_update(Ordering::Relaxed, Ordering::Relaxed, |n| n.checked_add(1))
            .map_err(|_| Status::out_of_range("命令流序号已达上限"))?;
        let (tx, rx) = mpsc::channel(1);
        let runtime = self.clone();
        tokio::spawn(async move {
            let _permit = permit;
            runtime.run_stream(id, request.into_inner(), tx).await;
        });
        // Go 收到首条完整快照的响应后才可使用省略部位的连续帧。旧版客户端直接忽略此标识。
        let mut response = Response::new(ReceiverStream::new(rx));
        response.metadata_mut().insert(
            "long-snapshot-parts",
            tonic::metadata::MetadataValue::from_static("1"),
        );
        Ok(response)
    }
}
