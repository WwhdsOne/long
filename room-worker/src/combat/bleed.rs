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
            hit.key.clone(),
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
        // 多格同时出血时按坐标稳定排序，重试回执的事件顺序不受散列表迭代顺序影响。
        let mut keys: Vec<_> = self.state.bleeds.keys().cloned().collect();
        keys.sort_unstable();
        for key in keys {
            let Some(mut b) = self.state.bleeds.remove(&key) else {
                continue;
            };
            let Some(i) = self.parts.iter().position(|p| p.key() == key) else {
                self.output.changed = true;
                continue;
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
                continue;
            }
            if self.now_ms < b.next_tick_at_ms {
                self.state.bleeds.insert(key, b);
                continue;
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
                self.state.bleeds.insert(key, b);
            }
        }
    }
}
