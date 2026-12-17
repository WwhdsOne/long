use super::{ECHO_WINDOW, Fight, Hit};

impl Hit {
    fn magic_damage(&self, ratio: f64, multiplier: f64, armor: i64) -> i64 {
        let base = self.stats.attack_power.max(1) as f64 * ratio.max(0.0);
        if base <= 0.0 {
            return 0;
        }
        let armor =
            (armor.max(0) as f64 * (1.0 - self.magic.armor_blunt_percent.clamp(0.0, 0.95))) as i64;
        let damage = (base - armor as f64)
            * (1.0 + self.stats.all_damage_amplify.max(0.0))
            * multiplier.max(0.0);
        (damage.round() as i64).max(1)
    }
}

impl Fight {
    pub(super) fn magic(&mut self, hit: &Hit) {
        let m = &hit.magic;
        if m.main_ratio <= 0.0 || hit.stats.attack_power <= 0 || !self.magic_proc(hit) {
            return;
        }
        let i = hit.index;
        let main = hit.magic_damage(m.main_ratio, m.damage_multiplier, self.parts[i].armor);
        if main > 0 && self.parts[i].current_hp > 0 {
            let damage = self.damage(i, main);
            self.event(
                Some(i),
                "magic_core",
                "奥术爆裂",
                "magic_burst",
                damage,
                "主目标奥术爆裂",
            );
            if self.now >= self.state.magic_ultimate_cooldown_at {
                let count = self
                    .state
                    .part_magic_trigger_count
                    .entry(hit.key.into())
                    .or_default();
                *count = count.saturating_add(1);
            }
            self.output.damage_type = "magic".into();
        }
        if let Some(index) = self.nearest(i) {
            let splash =
                hit.magic_damage(m.splash_ratio, m.splash_multiplier, self.parts[index].armor);
            if splash > 0 {
                let damage = self.damage(index, splash);
                self.event(
                    Some(index),
                    "magic_core",
                    "奥术余波",
                    "magic_burst",
                    damage,
                    "邻近部位受击",
                );
                self.output.damage_type = "magic".into();
            }
        }
        if m.ultimate_trigger_count <= 0
            || m.ultimate_main_ratio <= 0.0
            || self.now < self.state.magic_ultimate_cooldown_at
            || self
                .state
                .part_magic_trigger_count
                .get(hit.key)
                .copied()
                .unwrap_or(0)
                < m.ultimate_trigger_count
        {
            return;
        }
        self.state
            .part_magic_trigger_count
            .insert(hit.key.into(), 0);
        self.state.magic_ultimate_cooldown_at = self.now.saturating_add(m.ultimate_cooldown_sec);
        let blast = hit.magic_damage(
            m.ultimate_main_ratio,
            m.damage_multiplier,
            self.parts[i].armor,
        );
        let splash = (blast as f64 * m.ultimate_splash_share).round() as i64;
        for idx in 0..self.parts.len() {
            let amount = if idx == i { blast } else { splash };
            if self.parts[idx].current_hp > 0 && amount > 0 {
                self.damage(idx, amount);
            }
        }
        self.event(
            Some(i),
            "magic_ultimate",
            "星陨潮爆",
            "magic_starfall",
            0,
            "星陨潮爆席卷全场",
        );
        self.output.damage_type = "magic".into();
    }

    fn magic_proc(&mut self, hit: &Hit) -> bool {
        let m = &hit.magic;
        let s = &mut self.state;
        if self.now > s.magic_echo_expires_at {
            s.magic_echo_expires_at = 0;
        }
        let active = s.magic_echo_expires_at > self.now;
        if !active && s.magic_echo_target_part != hit.key {
            hit.key.clone_into(&mut s.magic_echo_target_part);
            s.magic_echo_stacks = 0;
        }
        if m.echo_cooldown_sec > 0
            && self.now >= s.magic_echo_cooldown_ends_at
            && s.magic_echo_expires_at == 0
        {
            s.magic_echo_stacks = s.magic_echo_stacks.saturating_add(1);
            if m.echo_required_hits > 0 && s.magic_echo_stacks >= m.echo_required_hits {
                s.magic_echo_stacks = 0;
                s.magic_echo_expires_at = self.now + ECHO_WINDOW;
                s.magic_echo_cooldown_ends_at =
                    s.magic_echo_expires_at.saturating_add(m.echo_cooldown_sec);
                self.event(
                    Some(hit.index),
                    "magic_echo_mark",
                    "回响刻印",
                    "magic_rupture",
                    0,
                    "奥术裂解已就绪",
                );
                return true;
            }
        }
        let threshold = (hit.stats.magic_proc_rate * 10000.0).round() as usize;
        active || (threshold > 0 && self.dice.below(10000) < threshold)
    }

    fn nearest(&self, index: usize) -> Option<usize> {
        let center = &self.parts[index];
        self.parts
            .iter()
            .enumerate()
            .filter_map(|(i, p)| {
                let dx = p.x.abs_diff(center.x);
                let dy = p.y.abs_diff(center.y);
                (i != index && p.current_hp > 0 && dx <= 1 && dy <= 1).then_some((
                    dx + dy,
                    p.y,
                    p.x,
                    i,
                ))
            })
            .min()
            .map(|(_, _, _, i)| i)
    }
}
