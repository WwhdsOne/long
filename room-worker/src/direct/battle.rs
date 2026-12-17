use super::{
    MAX_DELAY_MS,
    checkpoint::{Dirty, Pending},
    history::History,
    limit::Window,
    player::{Player, Ticket, valid_command},
    publish::{Body, Client},
    valid_id,
};
use long_room::{
    combat::attack,
    pb::{
        BattleInstall, BattleLease, BattleProgress, CombatInput, CombatOutput, CombatPart, Owner,
        Receipt,
    },
    realtime::{
        BossPartStateDelta, BossStatic, ButtonRef, ClickAck, ClickRequest, TalentTriggerEvent,
    },
};
use prost::Message;
use std::collections::HashMap;
use tonic::Status;

pub(super) struct Game {
    pub boss: BossStatic,
    pub owner: Owner,
    pub parts: Vec<CombatPart>,
    pub hp: i64,
    pub committed_hp: i64,
    pub committed: i64,
    pub accepted: i64,
    pub defeat_ms: i64,
    pub frozen: bool,
    pub clock: i64,
    pub players: HashMap<String, Player>,
    pub prior_top: HashMap<String, i64>,
    pub tickets: HashMap<String, Ticket>,
    pub addresses: HashMap<String, Window>,
    pub history: History,
    pub dirty: Dirty,
    pub pending: Option<Pending>,
    pub kill: Option<(String, Box<ClickAck>)>,
    pub changed_parts: u32,
    pub broadcast_at: i64,
    pub version: i64,
    timer_at: i64,
    pub leaderboard: i32,
    pub rank_at: i64,
}

impl Game {
    pub fn install(input: BattleInstall, owner: &Owner, now: i64) -> Result<Self, Status> {
        let boss = BossStatic::decode(input.boss_static.as_slice())
            .map_err(|_| Status::invalid_argument("首领静态数据无效"))?;
        if !valid_id(&input.boss_id)
            || input.boss_id != boss.id
            || boss.room_id != owner.room_id
            || boss.max_hp != input.max_hp
            || input.committed_seq < 0
            || input.checkpoint_ms > now + 10_000
            || input.leaderboard_count < 0
            || input.top_damage.len() > 10
            || input.top_damage.len() as i64 > input.leaderboard_count
            || input
                .top_damage
                .iter()
                .any(|(nick, damage)| !valid_id(nick) || *damage <= 0 || *damage > input.max_hp)
            || input.boss_static.len() > 32 * 1024
            || boss.parts.len() != input.parts.len()
            || input.parts.iter().any(|p| {
                !boss
                    .parts
                    .iter()
                    .any(|b| p.x == b.x && p.y == b.y && p.max_hp == b.max_hp && p.armor == b.armor)
            })
        {
            return Err(Status::invalid_argument("首领场次、部位或进度不匹配"));
        }
        // 用无流血的空跳复用公式入口的坐标、血量和部位完整性检查。
        attack(CombatInput {
            boss_id: boss.id.clone(),
            max_hp: boss.max_hp,
            current_hp: input.current_hp,
            parts: input.parts.clone(),
            bleed_tick: true,
            now_ms: now,
            ..Default::default()
        })
        .map_err(Status::invalid_argument)?;
        let mut game = Game {
            owner: owner.clone(),
            boss,
            parts: input.parts,
            hp: input.current_hp,
            committed_hp: input.current_hp,
            committed: input.committed_seq,
            accepted: input.committed_seq,
            defeat_ms: 0,
            frozen: false,
            clock: now.max(input.checkpoint_ms),
            players: HashMap::new(),
            prior_top: input.top_damage,
            tickets: HashMap::new(),
            addresses: HashMap::new(),
            history: History::default(),
            dirty: Dirty::default(),
            pending: None,
            kill: None,
            changed_parts: 0,
            broadcast_at: 0,
            rank_at: 0,
            version: 1,
            timer_at: i64::MAX,
            leaderboard: input.leaderboard_count.min(i32::MAX as i64) as i32,
        };
        for member in input.members {
            game.add_member(member, now)?;
        }
        Ok(game)
    }

    pub fn progress(&self) -> BattleProgress {
        BattleProgress {
            boss_id: self.boss.id.clone(),
            accepted_seq: self.accepted,
            committed_seq: self.committed,
            frozen: self.frozen,
            online: self.players.values().filter(|p| p.conn.is_some()).count() as u32,
        }
    }

    fn available(&self, now: i64, lease: &BattleLease) -> bool {
        let first = self
            .pending
            .as_ref()
            .map_or(self.dirty.first_ms, |p| p.first_ms);
        !self.frozen
            && now < lease.until_ms
            && self.hp > 0
            && !self.full()
            && self.accepted < i64::MAX
            && (first == 0 || now - first < MAX_DELAY_MS)
    }

    fn calculate(&self, sid: &str, index: Option<usize>, now: i64) -> Result<CombatOutput, String> {
        let m = &self.players[sid].member;
        let mut input = CombatInput {
            boss_id: self.boss.id.clone(),
            max_hp: self.boss.max_hp,
            current_hp: self.hp,
            parts: self.parts.clone(),
            state: m.state.clone(),
            now_ms: now,
            ..Default::default()
        };
        if let Some(i) = index {
            input.target = i as i32;
            input.stats.clone_from(&m.stats);
            input.rules.clone_from(&m.rules);
            input.click_count = 1;
            input.critical_rate = m.critical_rate;
            input.roll_critical = true;
            input.seed = getrandom::u64().map_err(|_| "无法生成随机种子")?;
            input.combo_count =
                if m.last_click_ms > 0 && (0..5000).contains(&(now - m.last_click_ms)) {
                    m.last_combo.saturating_add(1)
                } else {
                    1
                };
        } else {
            input.bleed_tick = true;
        }
        attack(input)
    }

    fn make_ack(&self, sid: &str, req: ClickRequest, out: &CombatOutput) -> ClickAck {
        let m = &self.players[sid].member;
        let slot = req.slot_plus_one - 1;
        ClickAck {
            command_id: req.command_id,
            click_count: m.click_count + 1,
            combo_count: Some(out.combo_count),
            delta: 1,
            accepted_seq: Some(self.accepted + 1),
            committed_seq: Some(self.committed),
            epoch: Some(self.owner.epoch as i64),
            boss_damage: out.damage,
            my_boss_damage: m.damage + out.damage,
            critical: out.critical,
            damage_type: out.damage_type.clone(),
            boss_leaderboard_count: self
                .leaderboard
                .saturating_add(i32::from(m.damage == 0 && out.damage > 0)),
            button: Some(ButtonRef {
                key: format!("boss-part:{}-{}", slot % 5, slot / 5),
            }),
            talent_combat_state: out.state.clone(),
            part_state_deltas: out
                .deltas
                .iter()
                .map(|d| {
                    let part = &self.parts[d.index as usize];
                    BossPartStateDelta {
                        x: part.x,
                        y: part.y,
                        damage: d.damage,
                        before_hp: d.before_hp,
                        after_hp: d.after_hp,
                        part_type: part.kind.clone(),
                    }
                })
                .collect(),
            talent_events: out
                .events
                .iter()
                .map(|e| TalentTriggerEvent {
                    talent_id: e.talent_id.clone(),
                    name: e.name.clone(),
                    effect_type: e.effect_type.clone(),
                    extra_damage: e.extra_damage,
                    message: e.message.clone(),
                    part_x: e.part_x,
                    part_y: e.part_y,
                })
                .collect(),
            ..Default::default()
        }
    }

    fn apply(
        &mut self,
        sid: &str,
        mut output: CombatOutput,
        receipt: Option<Receipt>,
        now: i64,
        lease: &BattleLease,
    ) {
        let size = receipt.as_ref().map_or_else(
            || output.events.iter().map(Message::encoded_len).sum(),
            Message::encoded_len,
        );
        self.account_bytes(sid, now, size);
        let dirty = self.dirty.players.entry(sid.to_owned()).or_default();
        let p = self.players.get_mut(sid).expect("攻击前已校验成员");
        let m = &mut p.member;
        if let Some(receipt) = receipt {
            dirty.receipts.push(receipt.clone());
            self.history.insert(p.index, receipt, now);
            dirty.clicks += 1;
            m.click_count += 1;
            m.last_click_ms = now;
            m.last_combo = output.combo_count;
        } else {
            dirty.bleed_ticks += 1;
            dirty.bleed_events.append(&mut output.events);
        }
        if m.damage == 0 && output.damage > 0 {
            self.leaderboard = self.leaderboard.saturating_add(1);
        }
        if output.damage > 0 && self.rank_at == 0 {
            self.rank_at = now + 3000;
        }
        m.state = output.state;
        p.next_bleed = Player::next_bleed(m);
        m.damage += output.damage;
        dirty.damage += output.damage;
        self.accepted += 1;
        self.hp = output.current_hp;
        for d in output.deltas {
            self.parts[d.index as usize].current_hp = d.after_hp;
            self.changed_parts |= 1 << d.index;
        }
        if self.hp == 0 {
            self.defeat_ms = now;
        }
        if self.broadcast_at == 0 {
            self.broadcast_at = now.saturating_add(lease.debounce_ms.max(1));
        }
    }

    pub fn click(
        &mut self,
        client: &Client,
        req: ClickRequest,
        lease: &BattleLease,
        now: i64,
    ) -> bool {
        let sid = client.sid.as_str();
        let command = req.command_id.as_str();
        self.clock = self.clock.max(now);
        let now = self.clock;
        if req.session_id != sid || self.players[sid].member.banned_until_ms > now {
            self.reject(sid, command, "BATTLE_LOCKED", "当前会话无权攻击");
            return false;
        }
        if req.room_id != self.owner.room_id || req.boss_id != self.boss.id {
            self.reject(sid, command, "ROOM_GENERATION_CONFLICT", "房间或首领已切换");
            return false;
        }
        if !valid_command(command, now)
            || !(1..=25).contains(&req.slot_plus_one)
            || !req.slug.is_empty()
            || req.combo_count < 0
        {
            self.reject(
                sid,
                command,
                "ROOM_COMMAND_CONFLICT",
                "攻击命令已失效或目标无效",
            );
            return false;
        }
        let slot = (req.slot_plus_one - 1) as i32;
        let (x, y) = (slot % 5, slot / 5);
        if let Some((seq, old_slot, result)) =
            self.history.get(self.players[sid].index, command, now)
        {
            if old_slot != slot {
                self.reject(
                    sid,
                    command,
                    "ROOM_COMMAND_CONFLICT",
                    "同一命令号不能修改攻击目标",
                );
            } else if self.hp != 0 || seq != self.accepted || self.committed_hp == 0 {
                if let Some(mut ack) = result.and_then(|data| ClickAck::decode(data).ok()) {
                    ack.epoch = Some(self.owner.epoch as i64);
                    ack.committed_seq = Some(self.committed);
                    self.send(sid, Body::Ack(Box::new(ack)));
                } else {
                    let code = if seq <= self.committed {
                        "COMMAND_COMMITTED"
                    } else {
                        "COMMAND_ACCEPTED"
                    };
                    self.reject(sid, command, code, "命令已处理，正在同步战况");
                    self.snapshot(sid, now);
                }
            }
            return false;
        }
        if !self.available(now, lease) || self.history.full() {
            self.reject(
                sid,
                command,
                "ROOM_START_FAILED",
                "战斗暂停，正在等待权威同步",
            );
            return false;
        }
        let Some(index) = self
            .parts
            .iter()
            .position(|p| p.x == x && p.y == y && p.current_hp > 0)
        else {
            self.reject(sid, command, "BOSS_PART_DEAD", "目标部位不存在或已击破");
            return false;
        };
        if self.rate_limit(sid, lease, now) {
            self.reject(sid, command, "CLICK_RATE_LIMITED", "点击过快，请稍后再试");
            return false;
        }
        let Ok(out) = self.calculate(sid, Some(index), now) else {
            self.reject(sid, command, "BATTLE_LOCKED", "战斗状态无效");
            return false;
        };
        let m = &self.players[sid].member;
        if !out.changed || m.click_count == i64::MAX || m.damage.checked_add(out.damage).is_none() {
            self.reject(sid, command, "BATTLE_LOCKED", "不能推进战斗计数");
            return false;
        }
        let ack = Box::new(self.make_ack(sid, req, &out));
        let receipt = Receipt {
            command_id: ack.command_id.clone(),
            accepted_at_ms: now,
            x,
            y,
            seq: self.accepted + 1,
            result: ack.encode_to_vec().into(),
        };
        self.apply(sid, out, Some(receipt), now, lease);
        if self.hp == 0 {
            self.kill = Some((sid.to_owned(), ack));
        } else {
            self.send(sid, Body::Ack(ack));
        }
        self.full() || self.defeat_ms > 0
    }

    pub fn expire_lease(&mut self) {
        self.tickets.clear();
        for p in self.players.values_mut() {
            p.conn = None;
        }
    }

    pub fn schedule(&mut self, now: i64, lease: &BattleLease) -> Option<i64> {
        if lease.until_ms <= now {
            return None;
        }
        let mut next = lease.until_ms;
        if self.hp > 0 {
            for at in [self.broadcast_at, self.rank_at] {
                if at > 0 {
                    next = next.min(at);
                }
            }
        }
        if self.available(now, lease) {
            for player in self.players.values() {
                next = next.min(player.next_bleed);
            }
        }
        if let Some(at) = self.history.next_expiry() {
            next = next.min(at);
        }
        self.timer_at = next;
        Some(next)
    }

    pub fn reschedule(&mut self, sid: &str) -> bool {
        if self.broadcast_at == 0 || self.hp == 0 || self.frozen {
            return false;
        }
        let mut next = self.broadcast_at.min(self.players[sid].next_bleed);
        if self.rank_at > 0 {
            next = next.min(self.rank_at);
        }
        if next < self.timer_at {
            self.timer_at = next;
            return true;
        }
        false
    }

    pub fn tick(&mut self, now: i64, lease: &BattleLease) -> bool {
        self.clock = self.clock.max(now);
        let now = self.clock;
        if now >= lease.until_ms {
            self.expire_lease();
            return false;
        }
        self.history.clear_expired(now);
        if self.available(now, lease) {
            let mut due: Vec<_> = self
                .players
                .iter()
                .filter(|(_, p)| p.next_bleed <= now)
                .map(|(sid, p)| (p.next_bleed, sid.clone()))
                .collect();
            due.sort_unstable();
            for (_, sid) in due {
                if !self.available(now, lease) {
                    break;
                }
                if let Ok(out) = self.calculate(&sid, None, now)
                    && out.changed
                    && self.players[&sid]
                        .member
                        .damage
                        .checked_add(out.damage)
                        .is_some()
                {
                    self.apply(&sid, out, None, now, lease);
                    self.snapshot(&sid, now);
                }
            }
        }
        if self.broadcast_at > 0 && self.broadcast_at <= now && self.hp > 0 {
            self.broadcast(false);
        }
        if self.rank_at > 0 && self.rank_at <= now && self.hp > 0 {
            self.publish_rank();
        }
        self.full() || self.defeat_ms > 0
    }
}
