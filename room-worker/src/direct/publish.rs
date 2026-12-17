use super::{battle::Game, player::Player};
pub(super) use long_room::realtime::battle_output::Body;
use long_room::realtime::{
    BattleError, BattleOutput, BattleRank, BattleSnapshot, BossDeltaV2, BossLeaderboardEntry,
    BossPartRuntime, BossRuntime, BossRuntimeV2, BossUserStats, UserStats,
};
use std::sync::Arc;
use tokio::sync::mpsc;
use tonic::Status;

pub(super) type Outbound = mpsc::Sender<Result<BattleOutput, Status>>;

pub(super) struct Client {
    pub sid: String,
    identity: Arc<()>,
}

pub(super) struct Connection {
    pub address: String,
    last_sync: i64,
    identity: Arc<()>,
    tx: Outbound,
}

pub(super) fn error(command: &str, code: &str, message: &str) -> BattleOutput {
    BattleOutput {
        body: Some(Body::Error(BattleError {
            code: code.into(),
            message: message.into(),
            command_id: command.into(),
        })),
    }
}

impl Player {
    fn deliver(&mut self, message: BattleOutput) {
        if let Some(conn) = &self.conn
            && conn.tx.try_send(Ok(message)).is_err()
        {
            self.conn = None;
        }
    }
}

impl Game {
    pub fn register(
        &mut self,
        ticket: &str,
        tx: &Outbound,
        now: i64,
    ) -> Result<Client, &'static str> {
        let ticket = self
            .tickets
            .remove(ticket)
            .filter(|t| t.expires > now)
            .ok_or("INVALID_TICKET")?;
        if self.frozen || self.hp == 0 {
            return Err("ROOM_GENERATION_CONFLICT");
        }
        if self.addresses.len() >= super::MAX_PLAYERS * 2
            && !self.addresses.contains_key(&ticket.address)
        {
            let active: std::collections::HashSet<_> = self
                .players
                .values()
                .filter_map(|p| p.conn.as_ref().map(|c| &c.address))
                .collect();
            self.addresses.retain(|id, _| active.contains(id));
        }
        let p = self.players.get_mut(&ticket.sid).ok_or("BATTLE_LOCKED")?;
        if p.member.banned_until_ms > now {
            return Err("BATTLE_LOCKED");
        }
        let identity = Arc::new(());
        if p.conn.is_some() {
            p.deliver(error("", "SESSION_REPLACED", "该会话已在其他页面连接"));
        }
        p.conn = Some(Connection {
            address: ticket.address,
            last_sync: now,
            identity: identity.clone(),
            tx: tx.clone(),
        });
        self.snapshot(&ticket.sid, now);
        self.send(&ticket.sid, Body::Rank(self.rank()));
        Ok(Client {
            sid: ticket.sid,
            identity,
        })
    }

    pub fn connected(&self, client: &Client) -> bool {
        self.players
            .get(&client.sid)
            .and_then(|p| p.conn.as_ref())
            .is_some_and(|c| Arc::ptr_eq(&c.identity, &client.identity))
    }

    pub fn disconnect(&mut self, sid: &str) {
        if let Some(p) = self.players.get_mut(sid) {
            p.conn = None;
        }
    }

    pub fn send(&mut self, sid: &str, body: Body) {
        if let Some(player) = self.players.get_mut(sid) {
            player.deliver(BattleOutput { body: Some(body) });
        }
    }

    pub fn reject(&mut self, sid: &str, command: &str, code: &str, message: &str) {
        if let Some(p) = self.players.get_mut(sid) {
            p.deliver(error(command, code, message));
        }
    }

    pub fn sync(&mut self, sid: &str, now: i64) {
        if let Some(conn) = self.players.get_mut(sid).and_then(|p| p.conn.as_mut())
            && now - conn.last_sync >= 200
        {
            conn.last_sync = now;
            self.snapshot(sid, now);
        }
    }

    pub fn snapshot(&mut self, sid: &str, now: i64) {
        if self.hp == 0 && self.committed_hp != 0 {
            return;
        }
        let Some(player) = self.players.get_mut(sid) else {
            return;
        };
        if player.conn.is_none() {
            return;
        }
        let member = &player.member;
        let runtime = BossRuntime {
            status: if self.hp > 0 { "active" } else { "defeated" }.into(),
            current_hp: self.hp,
            defeated_at: self.defeat_ms / 1000,
            parts: self
                .parts
                .iter()
                .map(|p| BossPartRuntime {
                    x: p.x,
                    y: p.y,
                    current_hp: p.current_hp,
                    alive: p.current_hp > 0,
                })
                .collect(),
        };
        let combo_remaining_ms = if member.last_click_ms > 0 {
            (5000 - now.saturating_sub(member.last_click_ms)).clamp(0, 5000)
        } else {
            0
        };
        let snapshot = BattleSnapshot {
            talent_combat_state: member.state.clone(),
            combo_count: if combo_remaining_ms > 0 {
                member.last_combo
            } else {
                0
            },
            combo_remaining_ms,
            session_id: sid.to_owned(),
            server_time: now,
            boss_version: self.version,
            accepted_seq: self.accepted,
            committed_seq: self.committed,
            epoch: self.owner.epoch as i64,
            boss_static: Some(self.boss.clone()),
            boss_runtime: Some(runtime),
            user_stats: Some(UserStats {
                nickname: member.nickname.clone(),
                click_count: member.click_count,
            }),
            my_boss_stats: Some(BossUserStats {
                nickname: member.nickname.clone(),
                damage: member.damage,
                rank: 0,
            }),
        };
        player.deliver(BattleOutput {
            body: Some(Body::Snapshot(Box::new(snapshot))),
        });
    }

    pub fn broadcast(&mut self, full: bool) {
        let mut runtime = BossRuntimeV2 {
            status: if self.hp > 0 { "active" } else { "defeated" }.into(),
            current_hp: self.hp,
            defeated_at: self.defeat_ms / 1000,
            ..Default::default()
        };
        for (i, part) in self.parts.iter().enumerate() {
            if !full && self.changed_parts & (1u32 << i) == 0 {
                continue;
            }
            let slot = (part.y * 5 + part.x) as u8 | if part.current_hp > 0 { 32 } else { 0 };
            runtime.slots.push(slot);
            runtime.life.push(part.current_hp);
        }
        let prev = self.version;
        self.version = self.version.saturating_add(1);
        self.changed_parts = 0;
        self.broadcast_at = 0;
        let delta = BossDeltaV2 {
            room_id: self.owner.room_id.clone(),
            boss_id: self.boss.id.clone(),
            boss_version: self.version,
            runtime: Some(runtime),
            base_version: if full { 0 } else { prev },
            full,
            epoch: self.owner.epoch as i64,
            accepted_seq: Some(self.accepted),
            committed_seq: Some(self.committed),
            ..Default::default()
        };
        for p in self.players.values_mut().filter(|p| p.conn.is_some()) {
            p.deliver(BattleOutput {
                body: Some(Body::Delta(delta.clone())),
            });
        }
    }

    fn rank(&self) -> BattleRank {
        let mut players: Vec<_> = self
            .players
            .values()
            .map(|p| (p.member.damage, &p.member.nickname))
            .filter(|(damage, _)| *damage > 0)
            .chain(self.prior_top.iter().map(|(name, damage)| (*damage, name)))
            .collect();
        players.sort_unstable_by(|a, b| b.cmp(a));
        BattleRank {
            count: self.leaderboard,
            entries: players
                .into_iter()
                .take(10)
                .enumerate()
                .map(|(index, (damage, nickname))| BossLeaderboardEntry {
                    rank: index as i32 + 1,
                    nickname: nickname.clone(),
                    damage,
                })
                .collect(),
        }
    }

    pub fn publish_rank(&mut self) {
        self.rank_at = 0;
        let rank = self.rank();
        for p in self.players.values_mut().filter(|p| p.conn.is_some()) {
            p.deliver(BattleOutput {
                body: Some(Body::Rank(rank.clone())),
            });
        }
    }
}
