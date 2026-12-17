use super::{Fight, Hit, OMEN_CAP, STRIKE_WINDOW};

impl Fight {
    pub(super) fn after_physical(&mut self, hit: &Hit, weak: bool) {
        let c = &hit.crit;
        if !hit.critical {
            return;
        }
        if weak || self.parts[hit.index].kind == "weak" {
            self.state.omen_stacks = self
                .state
                .omen_stacks
                .saturating_add(c.omen_per_weak_crit)
                .clamp(0, OMEN_CAP);
        }
        if c.skinner_chance <= 0.0 || self.now < self.state.skinner_cooldown_ends_at {
            return;
        }
        let mut indices = [0; 25];
        let mut n = 0;
        for (i, p) in self.parts.iter().enumerate() {
            if p.current_hp > 0
                && p.kind != "weak"
                && self
                    .state
                    .skinner_parts
                    .get(p.key())
                    .is_none_or(|&end| end <= self.now)
            {
                indices[n] = i;
                n += 1;
            }
        }
        if n > 0 && self.dice.below(100) < (c.skinner_chance * 100.0).round() as usize {
            let pick = if n > 1 { self.dice.below(n) } else { 0 };
            let key = self.parts[indices[pick]].key();
            self.state
                .skinner_parts
                .insert(key.into(), self.now.saturating_add(c.skinner_duration));
            self.state
                .skinner_duration_by_part
                .insert(key.into(), c.skinner_duration);
            self.state.skinner_cooldown_ends_at = self.now.saturating_add(c.skinner_cooldown);
            self.state.skinner_cooldown_duration = c.skinner_cooldown;
        }
    }

    pub(super) fn trigger_physical(&mut self, hit: &Hit, base: i64, weak: bool) {
        // 顺序与 Go 编译的天赋触发器一致，后置天赋读取前置天赋更新后的部位状态。
        if hit.normal.trigger_count > 0 {
            self.chase(hit, base);
        }
        if hit.armor.collapse_trigger > 0 && self.parts[hit.index].kind == "heavy" {
            let clicks = self
                .state
                .part_heavy_click_count
                .entry(hit.key.into())
                .or_default();
            *clicks = clicks.saturating_add(1);
            if *clicks >= hit.armor.collapse_trigger && !self.collapsed(hit) {
                self.collapse(hit);
                self.event(
                    Some(hit.index),
                    "armor_core",
                    "灭绝穿甲",
                    "collapse_trigger",
                    0,
                    &format!("结构崩塌！护甲归零 {} 秒", hit.armor.collapse_duration),
                );
                self.state.part_heavy_click_count.insert(hit.key.into(), 0);
            }
        }
        if hit.armor.auto_strike_trigger > 0 {
            self.strike(hit, base);
        }
        if hit.armor.ultimate_trigger > 0 && self.parts[hit.index].kind == "heavy" {
            self.judgment(hit, base, weak);
        }
        if hit.crit.bleed_duration > 0 {
            self.start_bleed(hit, base);
        }
        let c = &hit.crit;
        if c.final_cut_omen_trigger > 0
            && c.final_cut_damage_ratio > 0.0
            && self.state.omen_stacks >= c.final_cut_omen_trigger
            && self.parts[hit.index].current_hp > 0
        {
            self.state.omen_stacks = 0;
            self.state.last_final_cut_at = self.now;
            let cut = self.damage(
                hit.index,
                (base.max(1) as f64 * c.final_cut_damage_ratio) as i64,
            );
            self.event(
                Some(hit.index),
                "crit_final_cut",
                "终末血斩！",
                "final_cut",
                cut,
                "终末血斩！",
            );
            self.output.damage_type = "doomsday".into();
        }
        if c.doom_mark_count > 0 {
            self.doom(hit);
        }
    }

    fn chase(&mut self, hit: &Hit, base: i64) {
        let n = &hit.normal;
        let count = self
            .state
            .part_storm_combo_count
            .entry(hit.key.into())
            .or_default();
        *count = count.saturating_add(1);
        if *count < n.trigger_count {
            return;
        }
        let burst =
            (base.max(1) as f64 * n.chase_ratio * n.extra_hits.max(1) as f64).floor() as i64;
        if burst <= 0 {
            return;
        }
        *count = (n.trigger_count as f64 * n.retain_percent) as i64;
        let actual = self.damage(hit.index, burst);
        self.event(
            Some(hit.index),
            "normal_core",
            "暴风连击",
            "storm_combo",
            actual,
            &format!("追击爆发 {} 段伤害", n.extra_hits),
        );
    }

    fn collapsed(&self, hit: &Hit) -> bool {
        self.state.collapse_ends_at > self.now
            && self.state.collapse_parts.contains(&(hit.index as i32))
    }

    fn collapse(&mut self, hit: &Hit) {
        let duration = hit.armor.collapse_duration;
        if duration <= 0 {
            return;
        }
        if !self.state.collapse_parts.contains(&(hit.index as i32)) {
            self.state.collapse_parts.push(hit.index as i32);
        }
        self.state.collapse_ends_at = self.now.saturating_add(duration);
        self.state.collapse_duration = duration;
    }

    fn reset_strike(&mut self) {
        self.state.auto_strike_target_part.clear();
        self.state.auto_strike_combo_count = 0;
        self.state.auto_strike_expires_at = 0;
    }

    fn strike(&mut self, hit: &Hit, base: i64) {
        if self.parts[hit.index].kind != "heavy" {
            self.reset_strike();
            return;
        }
        let s = &mut self.state;
        if s.auto_strike_target_part != hit.key
            || (s.auto_strike_expires_at > 0 && self.now > s.auto_strike_expires_at)
        {
            hit.key.clone_into(&mut s.auto_strike_target_part);
            s.auto_strike_combo_count = 0;
            s.auto_strike_expires_at = 0;
        }
        if s.auto_strike_expires_at == 0 {
            s.auto_strike_expires_at = self.now + STRIKE_WINDOW;
        }
        s.auto_strike_combo_count = s.auto_strike_combo_count.saturating_add(1);
        if s.auto_strike_combo_count < hit.armor.auto_strike_trigger {
            return;
        }
        self.reset_strike();
        if self.parts[hit.index].current_hp > 0 {
            let amount = self.damage(
                hit.index,
                (base as f64 * hit.armor.auto_strike_ratio) as i64,
            );
            self.event(
                Some(hit.index),
                "armor_auto_strike",
                "自动打击触发",
                "auto_strike",
                amount,
                "碎甲重击触发",
            );
            self.output.damage_type = "pursuit".into();
        }
    }

    fn judgment(&mut self, hit: &Hit, base: i64, weak: bool) {
        let a = &hit.armor;
        if let Some(&last) = self.state.judgment_day_used.get(hit.key)
            && last > 0
        {
            if self.now - last < a.ultimate_cooldown {
                return;
            }
            self.state.judgment_day_used.remove(hit.key);
            self.state.part_judgment_day_count.insert(hit.key.into(), 0);
        }
        let count = self
            .state
            .part_judgment_day_count
            .entry(hit.key.into())
            .or_default();
        *count = count.saturating_add(1);
        if *count < a.ultimate_trigger {
            return;
        }
        *count = 0;
        let mut adjusted = base.max(1);
        if !self.collapsed(hit) {
            let current = self.resolved(hit, weak, self.parts[hit.index].armor);
            let mut no_armor = self.resolved(hit, weak, 0);
            if a.collapse_amp > 1.0 {
                no_armor = (no_armor as f64 * a.collapse_amp) as i64;
            }
            adjusted = ((adjusted as f64 * no_armor as f64 / current as f64).round() as i64).max(1);
        }
        self.collapse(hit);
        let amount = self.damage(
            hit.index,
            (adjusted as f64 * a.ultimate_damage_ratio) as i64,
        );
        self.state
            .judgment_day_used
            .insert(hit.key.into(), self.now);
        self.event(
            None,
            "armor_ultimate",
            "审判日",
            "judgment_day",
            amount,
            &format!("审判日！×{:.1} 攻击力", a.ultimate_damage_ratio),
        );
        self.output.damage_type = "judgement".into();
    }

    fn doom(&mut self, hit: &Hit) {
        let c = &hit.crit;
        if !self.state.has_triggered_doom
            && self.hp <= (self.max_hp as f64 * c.doom_mark_threshold) as i64
        {
            let count = (c.doom_mark_count as usize).min(self.parts.len());
            let mut marks = Vec::with_capacity(count);
            while marks.len() < count {
                let idx = self.dice.below(self.parts.len()) as i32;
                if !marks.contains(&idx) {
                    marks.push(idx);
                }
            }
            self.state.doom_marks = marks;
            self.state.has_triggered_doom = true;
        }
        if self.parts[hit.index].current_hp == 0
            && self.state.doom_marks.contains(&(hit.index as i32))
        {
            self.state.omen_stacks = self
                .state
                .omen_stacks
                .saturating_add(c.doom_omen_per_mark)
                .clamp(0, OMEN_CAP);
            self.state.doom_marks.retain(|&v| v != hit.index as i32);
            self.event(
                Some(hit.index),
                "crit_doom_judgment",
                "末日审判",
                "doom_mark",
                0,
                &format!("标记触发！+{} 死兆", c.doom_omen_per_mark),
            );
            self.output.damage_type = "doomsday".into();
        }
    }

    pub(super) fn silver_storm(&mut self, hit: &Hit, total: i64) {
        let n = &hit.normal;
        if self.state.silver_storm_active
            && n.silver_storm_damage_ratio > 0.0
            && self.parts[hit.index].current_hp > 0
        {
            let amount = (total.max(1) as f64 * n.silver_storm_damage_ratio) as i64;
            if amount > 0 {
                let actual = self.damage(hit.index, amount);
                self.event(
                    Some(hit.index),
                    "normal_ultimate",
                    "白银风暴",
                    "",
                    actual,
                    "银风斩击",
                );
            }
        }
        if self.parts[hit.index].current_hp == 0 && n.silver_storm_duration > 0 {
            self.state.silver_storm_active = true;
            self.state.silver_storm_remaining = n.silver_storm_duration.min(i32::MAX as i64) as i32;
            self.state.silver_storm_ends_at = self.now.saturating_add(n.silver_storm_duration);
            self.event(
                None,
                "normal_ultimate",
                "silverstorm",
                "silver_storm",
                0,
                &format!("白银风暴激活！持续 {} 秒", n.silver_storm_duration),
            );
        }
    }
}
