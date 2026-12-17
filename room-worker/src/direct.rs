//! 同一代次的一间房。控制流、战斗流与定时器只在同步片段中持锁，不在锁内等待网络。
mod battle;
mod checkpoint;
mod history;
mod limit;
mod player;
mod publish;
#[cfg(test)]
pub(crate) mod tests;

use crate::runtime::{now_ms, valid_id};
use long_room::{
    pb::{
        BattleInstall, BattleInvite, BattleLease, BattleProgress, Checkpoint, CheckpointAck,
        CheckpointRequest, Owner, direct_server::Direct,
    },
    realtime::{BattleInput, BattleOutput, battle_input, battle_server::Battle},
};
use std::{
    sync::{Arc, Mutex, MutexGuard},
    time::Duration,
};
use tokio::sync::{Notify, mpsc, watch};
use tokio_stream::wrappers::ReceiverStream;
use tonic::{Request, Response, Status, Streaming};

use battle::Game;
use publish::{Client, Outbound, error};

const MAX_PLAYERS: usize = 256;
const MAX_RECEIPTS: usize = 98_304;
const MAX_RECEIPT_BYTES: usize = 2 << 20;
const CHECKPOINT_MS: i64 = 5000;
const MAX_DELAY_MS: i64 = 10_000;
pub const CONTROL_LIMIT: usize = 16 << 20;

#[derive(Default)]
struct Host {
    game: Option<Game>,
    lease: BattleLease,
    drained: bool,
}

impl Host {
    fn progress(&self) -> BattleProgress {
        self.game
            .as_ref()
            .map_or_else(BattleProgress::default, Game::progress)
    }

    fn game(&mut self, boss: &str) -> Result<&mut Game, Status> {
        self.game
            .as_mut()
            .filter(|g| g.boss.id == boss)
            .ok_or_else(|| Status::failed_precondition("首领未安装或场次已切换"))
    }
}

struct Shared {
    owner: Owner,
    state: Mutex<Host>,
    wake: watch::Sender<()>,
    timer: Notify,
}

#[derive(Clone)]
pub struct BattleRoom(Arc<Shared>);

impl BattleRoom {
    pub fn new(owner: Owner) -> Self {
        Self(Arc::new(Shared {
            owner,
            state: Mutex::new(Host::default()),
            wake: watch::channel(()).0,
            timer: Notify::new(),
        }))
    }

    pub fn id(&self) -> &str {
        &self.0.owner.room_id
    }

    fn check(&self, owner: Option<&Owner>) -> Result<(), Status> {
        if owner != Some(&self.0.owner) {
            return Err(Status::permission_denied("房间实例或代次不匹配"));
        }
        Ok(())
    }

    fn lock(&self) -> Result<MutexGuard<'_, Host>, Status> {
        let state = self
            .0
            .state
            .lock()
            .map_err(|_| Status::internal("房间状态不可读"))?;
        if state.drained {
            return Err(Status::unavailable("房间正在关闭"));
        }
        Ok(state)
    }

    pub fn progress(&self) -> Option<BattleProgress> {
        self.0.state.lock().ok()?.game.as_ref().map(Game::progress)
    }

    pub fn drain(&self) {
        if let Ok(mut state) = self.0.state.lock() {
            state.drained = true;
            state.lease.until_ms = 0;
            if let Some(game) = state.game.as_mut() {
                game.frozen = true;
                game.tickets.clear();
                for player in game.players.values_mut() {
                    player.conn = None;
                }
            }
        }
        self.wake();
    }

    fn wake(&self) {
        self.0.wake.send_replace(());
    }

    pub async fn timers(&self) -> Result<(), Status> {
        loop {
            let deadline = {
                let now = now_ms();
                let mut host = self
                    .0
                    .state
                    .lock()
                    .map_err(|_| Status::internal("房间状态不可读"))?;
                match &mut *host {
                    Host {
                        game: Some(game),
                        lease,
                        drained: false,
                    } => {
                        if game.tick(now, lease) {
                            self.wake();
                        }
                        game.schedule(now, lease)
                    }
                    _ => None,
                }
            };
            // 未安装场次或已失效的房间完全休眠。Notify 在本轮解锁与等待之间也能保留唤醒通知。
            if let Some(at) = deadline {
                let wait = Duration::from_millis((at - now_ms()).max(1) as u64);
                tokio::select! {
                    _ = tokio::time::sleep(wait) => {}
                    _ = self.0.timer.notified() => {}
                }
            } else {
                self.0.timer.notified().await;
            }
        }
    }

    fn register(&self, ticket: String, tx: &Outbound) -> Result<Client, &'static str> {
        let mut host = self.lock().map_err(|_| "ROOM_GENERATION_CONFLICT")?;
        let now = now_ms();
        if host.lease.until_ms <= now {
            return Err("ROOM_GENERATION_CONFLICT");
        }
        let game = host.game.as_mut().ok_or("ROOM_GENERATION_CONFLICT")?;
        game.register(&ticket, tx, now)
    }

    fn handle(&self, client: &Client, input: BattleInput) -> Result<(), Status> {
        let mut host = self.lock()?;
        let Host {
            game: Some(game),
            lease,
            ..
        } = &mut *host
        else {
            return Err(Status::unavailable("场次已关闭"));
        };
        let now = now_ms();
        let sid = &client.sid;
        if !game.connected(client) || lease.until_ms <= now {
            return Err(Status::unavailable("会话已失效"));
        }
        match input.body {
            Some(battle_input::Body::Click(req)) => {
                if game.click(client, req, lease, now) {
                    self.wake();
                }
                if game.reschedule(sid) {
                    self.0.timer.notify_one();
                }
            }
            Some(battle_input::Body::Sync(true)) => game.sync(sid, now),
            _ => return Err(Status::invalid_argument("战斗流请求无效")),
        }
        Ok(())
    }

    async fn play_stream(&self, mut input: Streaming<BattleInput>, tx: Outbound) {
        let ticket = match tokio::time::timeout(Duration::from_secs(4), input.message()).await {
            Ok(Ok(Some(BattleInput {
                body: Some(battle_input::Body::Ticket(ticket)),
            }))) => ticket,
            _ => {
                let _ = tx.try_send(Err(Status::unauthenticated("缺少房间票据")));
                return;
            }
        };
        let client = match self.register(ticket, &tx) {
            Ok(v) => v,
            Err(code) => {
                let _ = tx.try_send(Ok(error("", code, "入场票据无效或房间未就绪")));
                return;
            }
        };
        // 玩家表保留唯一发送端。慢连接、换场或重复登录移除发送端即可终止输出。
        drop(tx);
        while let Ok(Some(message)) = input.message().await {
            if self.handle(&client, message).is_err() {
                break;
            }
        }
        if let Ok(mut host) = self.lock()
            && let Some(game) = host.game.as_mut()
            && game.connected(&client)
        {
            game.disconnect(&client.sid);
        }
    }
}

#[tonic::async_trait]
impl Battle for BattleRoom {
    type PlayStream = ReceiverStream<Result<BattleOutput, Status>>;

    async fn play(
        &self,
        request: Request<Streaming<BattleInput>>,
    ) -> Result<Response<Self::PlayStream>, Status> {
        let (tx, rx) = mpsc::channel(4);
        let room = self.clone();
        tokio::spawn(async move {
            room.play_stream(request.into_inner(), tx).await;
        });
        Ok(Response::new(ReceiverStream::new(rx)))
    }
}

#[tonic::async_trait]
impl Direct for BattleRoom {
    async fn renew(
        &self,
        request: Request<BattleLease>,
    ) -> Result<Response<BattleProgress>, Status> {
        let lease = request.into_inner();
        self.check(lease.owner.as_ref())?;
        let now = now_ms();
        limit::validate(&lease, now)?;
        let mut host = self.lock()?;
        let previous = host.lease.until_ms;
        if let Some(game) = host.game.as_mut() {
            if previous <= now {
                game.expire_lease();
                self.0.timer.notify_one();
            } else if lease.until_ms < previous {
                self.0.timer.notify_one();
            }
        }
        host.lease = lease;
        Ok(Response::new(host.progress()))
    }

    async fn install(
        &self,
        request: Request<BattleInstall>,
    ) -> Result<Response<BattleProgress>, Status> {
        let install = request.into_inner();
        self.check(install.owner.as_ref())?;
        let mut host = self.lock()?;
        let now = now_ms();
        if host.lease.until_ms <= now {
            return Err(Status::failed_precondition("先续租再安装战斗"));
        }
        if let Some(game) = host.game.as_ref() {
            if game.boss.id == install.boss_id {
                return Ok(Response::new(game.progress()));
            }
            if game.accepted != game.committed {
                return Err(Status::failed_precondition("上一场仍有未提交结果"));
            }
        }
        host.game = Some(Game::install(install, &self.0.owner, now)?);
        self.0.timer.notify_one();
        self.wake();
        Ok(Response::new(host.progress()))
    }

    async fn invite(
        &self,
        request: Request<BattleInvite>,
    ) -> Result<Response<BattleProgress>, Status> {
        let invite = request.into_inner();
        self.check(invite.owner.as_ref())?;
        let mut host = self.lock()?;
        let now = now_ms();
        if host.lease.until_ms <= now {
            return Err(Status::failed_precondition("房间租约已失效"));
        }
        let game = host.game(&invite.boss_id)?;
        game.invite(invite, now)?;
        self.0.timer.notify_one();
        Ok(Response::new(game.progress()))
    }

    async fn next(
        &self,
        request: Request<CheckpointRequest>,
    ) -> Result<Response<Checkpoint>, Status> {
        let req = request.into_inner();
        self.check(req.owner.as_ref())?;
        let mut wake = self.0.wake.subscribe();
        let deadline = now_ms() + CHECKPOINT_MS;
        loop {
            let wait = {
                let mut host = self.lock()?;
                let game = host.game(&req.boss_id)?;
                if req.freeze && !game.frozen {
                    game.frozen = true;
                    self.wake();
                }
                let now = now_ms();
                let wait = game.next_at(deadline).saturating_sub(now);
                if wait <= 0 {
                    return Ok(Response::new(game.checkpoint(now)));
                }
                Duration::from_millis(wait as u64)
            };
            tokio::select! {
                _ = tokio::time::sleep(wait) => {}
                _ = wake.changed() => {}
            }
        }
    }

    async fn confirm(
        &self,
        request: Request<CheckpointAck>,
    ) -> Result<Response<BattleProgress>, Status> {
        let ack = request.into_inner();
        self.check(ack.owner.as_ref())?;
        let mut host = self.lock()?;
        let game = host.game(&ack.boss_id)?;
        game.confirm(ack.seq)?;
        self.0.timer.notify_one();
        self.wake();
        Ok(Response::new(game.progress()))
    }
}
