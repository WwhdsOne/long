use super::{battle::Game, publish::Body};
use long_room::pb::{Checkpoint, DirtyPlayer};
use prost::Message;
use std::collections::BTreeMap;
use tonic::Status;

const MAX_COMMANDS: i64 = 4096;
const MAX_BATCH_BYTES: usize = 2 << 20;

#[derive(Default)]
pub(super) struct Dirty {
    pub players: BTreeMap<String, DirtyPlayer>,
    pub first_ms: i64,
    pub bytes: usize,
}

pub(super) struct Pending {
    pub checkpoint: Checkpoint,
    pub first_ms: i64,
}

impl Game {
    pub fn full(&self) -> bool {
        self.accepted
            - self
                .pending
                .as_ref()
                .map_or(self.committed, |p| p.checkpoint.seq)
            >= MAX_COMMANDS
            || self.dirty.bytes >= MAX_BATCH_BYTES
    }

    pub fn next_at(&self, deadline: i64) -> i64 {
        if self.pending.is_some() || self.frozen || self.defeat_ms > 0 || self.full() {
            return 0;
        }
        if self.dirty.first_ms > 0 {
            return deadline.min(self.dirty.first_ms + super::CHECKPOINT_MS);
        }
        deadline
    }

    pub fn checkpoint(&mut self, now: i64) -> Checkpoint {
        if let Some(pending) = &self.pending {
            return pending.checkpoint.clone();
        }
        self.clock = self.clock.max(now);
        let mut batch = Checkpoint {
            owner: Some(self.owner.clone()),
            boss_id: self.boss.id.clone(),
            previous_seq: self.committed,
            seq: self.accepted,
            previous_hp: self.committed_hp,
            current_hp: self.hp,
            timestamp_ms: self.clock,
            ..Default::default()
        };
        if batch.previous_seq == batch.seq {
            return batch;
        }
        batch.defeated_at_ms = self.defeat_ms;
        batch.parts.clone_from(&self.parts);
        let dirty = std::mem::take(&mut self.dirty);
        for (sid, mut d) in dirty.players {
            let player = self
                .players
                .get_mut(&sid)
                .expect("记录产生后成员保留到本场结束");
            let m = &player.member;
            d.nickname.clone_from(&m.nickname);
            d.session_id = sid;
            d.membership_version.clone_from(&m.membership_version);
            d.last_click_ms = m.last_click_ms;
            d.last_combo = m.last_combo;
            d.state.clone_from(&m.state);
            d.rate_hits = std::mem::take(&mut player.hits);
            batch.players.push(d);
        }
        // 已封批记录与下一批独立。网络超时后原样重发，确认前不允许丢弃。
        self.pending = Some(Pending {
            checkpoint: batch.clone(),
            first_ms: dirty.first_ms,
        });
        batch
    }

    pub fn confirm(&mut self, seq: i64) -> Result<(), Status> {
        if seq == self.committed {
            return Ok(());
        }
        if self
            .pending
            .as_ref()
            .is_none_or(|p| p.checkpoint.seq != seq)
        {
            return Err(Status::failed_precondition("检查点确认序号不匹配"));
        }
        let pending = self
            .pending
            .take()
            .ok_or_else(|| Status::internal("检查点缺失"))?;
        self.committed = seq;
        self.committed_hp = pending.checkpoint.current_hp;
        if self.committed_hp == 0 {
            if let Some((sid, mut ack)) = self.kill.take() {
                ack.committed_seq = Some(seq);
                self.send(&sid, Body::Ack(ack));
            }
            self.frozen = true;
        }
        // 尚有下一批致死命令时不能提前暴露击杀状态。
        if self.hp != 0 || self.committed_hp == 0 {
            self.broadcast(true);
        }
        Ok(())
    }

    pub fn account_bytes(&mut self, sid: &str, now: i64, size: usize) {
        if self.dirty.first_ms == 0 {
            self.dirty.first_ms = now;
        }
        if !self.dirty.players.contains_key(sid) {
            self.dirty.bytes += self.players[sid]
                .member
                .state
                .as_ref()
                .map_or(0, Message::encoded_len)
                + 128;
        }
        self.dirty.bytes += size;
    }
}
