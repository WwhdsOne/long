use super::{Fight, Hit};
use crate::pb::CombatBleed;

impl Fight {
    pub(super) fn start_bleed(&mut self, hit: &Hit, base: i64) {
        let damage = (base as f64 * hit.crit.bleed_ratio) as i64;
        if !hit.critical
            || self.parts[hit.index].current_hp == 0
            || hit.crit.bleed_duration <= 0
            || damage <= 0
        {
            return;
        }
        let duration = hit.crit.bleed_duration.saturating_mul(1000);
        self.state.bleeds.insert(
            hit.key.into(),
            CombatBleed {
                started_at_ms: self.now_ms,
                next_tick_at_ms: self.now_ms.saturating_add(200),
                ends_at_ms: self.now_ms.saturating_add(duration),
                duration_ms: duration,
                tick_interval_ms: 200,
                total_ticks: (duration / 200).max(1),
                total_damage: damage,
                ..Default::default()
            },
        );
        self.event(
            Some(hit.index),
            "crit_bleed",
            "致命出血",
            "bleed",
            0,
            "致命出血（持续3秒）",
        );
    }

    pub(super) fn bleed(&mut self) {
        // 每格只有一项流血。原地保留后续跳数，避免逐项复制键、删除再插入。
        let mut bleeds = std::mem::take(&mut self.state.bleeds);
        let count = bleeds.len();
        bleeds.retain(|key, b| {
            let Some(i) = self.parts.iter().position(|p| p.key() == key) else {
                self.output.changed = true;
                return false;
            };
            if b.tick_interval_ms <= 0
                || b.total_ticks <= 0
                || b.total_damage <= 0
                || b.ends_at_ms <= b.started_at_ms
                || b.applied_ticks < 0
                || b.applied_ticks >= b.total_ticks
                || self.parts[i].current_hp == 0
                || self.parts[i].magic_only
            {
                self.output.changed = true;
                return false;
            }
            if self.now_ms < b.next_tick_at_ms {
                return true;
            }
            let due = ((self.now_ms.saturating_sub(b.next_tick_at_ms)) / b.tick_interval_ms)
                .saturating_add(1)
                .min(b.total_ticks - b.applied_ticks);
            let next = b.applied_ticks + due;
            // 按累计伤害做差，避免补算多跳时损失尾数，使用 i128 保持大血量精度。
            let total_at = |ticks: i64| {
                ((b.total_damage as i128 * ticks as i128) / b.total_ticks as i128) as i64
            };
            let accrued = total_at(next);
            let pending = accrued - total_at(b.applied_ticks);
            self.output.changed = true;
            if pending > 0 {
                if self.output.deltas.is_empty() {
                    self.output.deltas.reserve_exact(count);
                    self.output.events.reserve_exact(count);
                }
                let actual = self.damage(i, pending);
                self.event(
                    Some(i),
                    "crit_bleed",
                    "致命出血",
                    "bleed",
                    actual,
                    "出血结算",
                );
            }
            if next < b.total_ticks
                && self.now_ms < b.ends_at_ms
                && self.parts[i].current_hp > 0
                && accrued < b.total_damage
            {
                b.applied_ticks = next;
                b.applied_damage = accrued;
                b.next_tick_at_ms = b
                    .next_tick_at_ms
                    .saturating_add(due.saturating_mul(b.tick_interval_ms));
                return true;
            }
            false
        });
        self.state.bleeds = bleeds;
        // 各部位独立扣血，统一按坐标排列回执，消除散列表迭代顺序造成的差异。
        self.output
            .events
            .sort_unstable_by_key(|ev| (ev.part_x, ev.part_y));
        self.output.deltas.sort_unstable_by_key(|delta| {
            let part = &self.parts[delta.index as usize];
            (part.x, part.y)
        });
    }
}
