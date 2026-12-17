use super::{MAX_PLAYERS, battle::Game, limit::Window, publish::Connection, valid_id};
use long_room::pb::{BattleInvite, BattleLease, BattleMember};
use prost::Message;
use tonic::Status;

pub(super) struct Player {
    pub member: BattleMember,
    pub index: u8,
    pub conn: Option<Connection>,
    pub hits: i64,
    pub next_bleed: i64,
    account: Window,
    burst_ms: i64,
    burst: u32,
}

impl Player {
    pub fn next_bleed(member: &BattleMember) -> i64 {
        member
            .state
            .as_ref()
            .and_then(|s| s.bleeds.values().map(|b| b.next_tick_at_ms).min())
            .unwrap_or(i64::MAX)
    }
}

pub(super) struct Ticket {
    pub sid: String,
    pub expires: i64,
    pub address: String,
}

// 与权威服约定的 13 位毫秒时间戳和 UUID。客户端重试窗口短于回执保留期。
pub fn valid_command(id: &str, now: i64) -> bool {
    let Some((stamp, uuid)) = id.split_once('.') else {
        return false;
    };
    stamp.len() == 13
        && stamp.bytes().all(|x| x.is_ascii_digit())
        && stamp
            .parse::<i64>()
            .is_ok_and(|ms| ms >= now - 60_000 && ms <= now + 10_000)
        && matches!(uuid.len(), 32 | 36)
        && uuid.bytes().enumerate().all(|(i, c)| {
            if uuid.len() == 36 && matches!(i, 8 | 13 | 18 | 23) {
                c == b'-'
            } else {
                c.is_ascii_hexdigit()
            }
        })
}

impl Game {
    pub fn invite(&mut self, invite: BattleInvite, now: i64) -> Result<(), Status> {
        let member = invite
            .member
            .ok_or_else(|| Status::invalid_argument("缺少玩家信息"))?;
        let sid = member.session_id.clone();
        if !invite.ticket.is_empty()
            && (!valid_id(&invite.ticket)
                || invite.expires_ms <= now
                || self.frozen
                || invite.client_id.len() > 256
                || self.tickets.contains_key(&invite.ticket))
        {
            return Err(Status::invalid_argument("入场票据无效或已关闭"));
        }
        if let Some(existing) = self.players.get_mut(&sid) {
            if existing.member.nickname != member.nickname
                || existing.member.membership_version != member.membership_version
            {
                return Err(Status::failed_precondition("成员与会话不匹配"));
            }
            existing.member.banned_until_ms = member.banned_until_ms;
            existing.member.rate_exempt = member.rate_exempt;
            if member.banned_until_ms > now {
                existing.conn = None;
            }
        } else {
            self.add_member(member, now)?;
        }
        self.tickets.retain(|_, ticket| {
            ticket.expires > now && (ticket.sid != sid || invite.ticket.is_empty())
        });
        if !invite.ticket.is_empty() {
            self.tickets.insert(
                invite.ticket,
                Ticket {
                    sid,
                    expires: invite.expires_ms,
                    address: invite.client_id,
                },
            );
        }
        Ok(())
    }

    pub fn add_member(&mut self, mut member: BattleMember, now: i64) -> Result<(), Status> {
        if self.players.len() >= MAX_PLAYERS {
            return Err(Status::resource_exhausted("房间人数已满"));
        }
        if !valid_id(&member.nickname)
            || !valid_id(&member.session_id)
            || !valid_id(&member.membership_version)
            || member.stats.is_none()
            || member.last_click_ms < 0
            || member.last_combo < 0
            || member.click_count < 0
            || self
                .prior_top
                .get(&member.nickname)
                .is_some_and(|v| *v != member.damage)
            || member.damage < 0
            || member.damage > self.boss.max_hp
            || member
                .state
                .as_ref()
                .is_some_and(|s| s.encoded_len() > 8192 || s.bleeds.len() > 25)
            || member
                .rules
                .as_ref()
                .is_some_and(|r| r.encoded_len() > 4096)
            || self.players.contains_key(&member.session_id)
            || self
                .players
                .values()
                .any(|p| p.member.nickname == member.nickname)
        {
            return Err(Status::invalid_argument("玩家属性、状态或会话无效"));
        }
        self.history.clear_expired(now);
        let index = self.players.len() as u8;
        self.history
            .restore(index, &mut member, self.committed, now)?;
        let next_bleed = Player::next_bleed(&member);
        self.prior_top.remove(&member.nickname);
        self.players.insert(
            member.session_id.clone(),
            Player {
                member,
                index,
                next_bleed,
                conn: None,
                hits: 0,
                account: Window::default(),
                burst_ms: 0,
                burst: 0,
            },
        );
        Ok(())
    }

    pub fn rate_limit(&mut self, sid: &str, lease: &BattleLease, now: i64) -> bool {
        let Some(player) = self.players.get_mut(sid) else {
            return true;
        };
        if now - player.burst_ms >= 1000 {
            player.burst_ms = now;
            player.burst = 0;
        }
        player.burst += 1;
        if player.burst > 128 {
            return true;
        }
        if player.member.rate_exempt || lease.rules.is_empty() {
            return false;
        }
        let hits = player.account.exceeded(now, &lease.rules);
        if hits > 0 {
            player.hits = player.hits.saturating_add(hits);
            return true;
        }
        if let Some(conn) = player.conn.as_ref().filter(|c| !c.address.is_empty()) {
            let address = self.addresses.entry(conn.address.clone()).or_default();
            // 同地址限流不会给共享网络的其他玩家追加账号风控事件。
            if address.exceeded(now, &lease.rules) > 0 {
                return true;
            }
            address.add(now, &lease.rules);
        }
        player.account.add(now, &lease.rules);
        false
    }
}
