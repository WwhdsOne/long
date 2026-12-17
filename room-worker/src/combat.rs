//! 单次战斗计算。输入由权威服冻结，纯计算仅使用传入的时间与种子。
use crate::pb::{
    ArmorRules, CombatDelta, CombatEvent, CombatInput, CombatOutput, CombatPart, CombatState,
    CombatStats, CritRules, MagicRules, NormalRules,
};

mod bleed;
mod magic;
mod talents;

#[cfg(test)]
mod tests;

const OMEN_CAP: i32 = 150;
const STRIKE_WINDOW: i64 = 5;
const ECHO_WINDOW: i64 = 2;

// 同一命令重试复用 seed。分支顺序与 Go 的伤害计算保持一致。
struct Rolls(u64);

impl Rolls {
    fn below(&mut self, limit: usize) -> usize {
        self.0 = self.0.wrapping_add(0x9e3779b97f4a7c15);
        let mut z = self.0;
        z = (z ^ (z >> 30)).wrapping_mul(0xbf58476d1ce4e5b9);
        z = (z ^ (z >> 27)).wrapping_mul(0x94d049bb133111eb);
        ((z ^ (z >> 31)) % limit as u64) as usize
    }

    fn critical(&mut self, rate: f64, multiplier: f64) -> bool {
        if rate <= 0.0 || multiplier <= 1.0 {
            return false;
        }
        if (rate * 1e6).round() / 1e6 == rate.round() {
            self.below(100) < rate as usize
        } else {
            self.below(600) < (rate * 6.0).round() as usize
        }
    }
}

pub fn attack(input: CombatInput) -> Result<CombatOutput, String> {
    if input.boss_id.is_empty()
        || input.parts.is_empty()
        || input.parts.len() > 25
        || input.current_hp <= 0
        || input.current_hp > input.max_hp
        || input.now_ms < 0
        || input.state.as_ref().is_some_and(|s| s.bleeds.len() > 25)
    {
        return Err("战斗快照无效".into());
    }
    let mut remaining = input.current_hp;
    let mut mask = 0_u32;
    for p in &input.parts {
        if !(0..5).contains(&p.x)
            || !(0..5).contains(&p.y)
            || p.current_hp < 0
            || p.current_hp > remaining
            || (p.max_hp > 0 && p.current_hp > p.max_hp)
        {
            return Err("战斗部位无效".into());
        }
        let bit = 1 << (p.x + 5 * p.y);
        if mask & bit != 0 {
            return Err("战斗部位坐标重复".into());
        }
        mask |= bit;
        remaining -= p.current_hp;
    }
    if remaining != 0 {
        return Err("部位与总血量不匹配".into());
    }
    let mut fight = Fight {
        parts: input.parts,
        max_hp: input.max_hp,
        hp: input.current_hp,
        state: input.state.unwrap_or_default(),
        now_ms: input.now_ms,
        now: input.now_ms / 1000,
        dice: Rolls(input.seed),
        output: CombatOutput::default(),
    };
    if input.bleed_tick {
        fight.bleed();
    } else {
        let index = input.target as usize;
        let target = fight.parts.get(index).ok_or("攻击目标越界")?;
        if target.current_hp == 0 {
            return Err("目标部位已击破".into());
        }
        let stats = input.stats.ok_or("缺少战斗属性")?;
        let critical = if input.roll_critical {
            fight
                .dice
                .critical(input.critical_rate, stats.crit_damage_multiplier)
        } else {
            input.critical
        };
        let rules = input.rules.unwrap_or_default();
        let hit = Hit {
            index,
            key: target.key(),
            critical: critical && !target.magic_only,
            combo: input.combo_count.max(0),
            stats,
            normal: rules.normal.unwrap_or_default(),
            armor: rules.armor.unwrap_or_default(),
            crit: rules.crit.unwrap_or_default(),
            magic: rules.magic.unwrap_or_default(),
        };
        fight.hit(&hit, input.click_count > 0);
    }
    fight.output.damage = input.current_hp - fight.hp;
    fight.output.current_hp = fight.hp;
    fight.output.defeated = fight.hp == 0;
    fight.output.state = Some(fight.state);
    Ok(fight.output)
}

struct Fight {
    parts: Vec<CombatPart>,
    max_hp: i64,
    hp: i64,
    state: CombatState,
    now_ms: i64,
    now: i64,
    dice: Rolls,
    output: CombatOutput,
}

struct Hit {
    index: usize,
    key: &'static str,
    critical: bool,
    combo: i64,
    stats: CombatStats,
    normal: NormalRules,
    armor: ArmorRules,
    crit: CritRules,
    magic: MagicRules,
}

impl CombatPart {
    fn key(&self) -> &'static str {
        // attack 在读取前已验证坐标，固定 5 × 5 棋盘无需逐格格式化和分配。
        const KEYS: [[&str; 5]; 5] = [
            ["0-0", "0-1", "0-2", "0-3", "0-4"],
            ["1-0", "1-1", "1-2", "1-3", "1-4"],
            ["2-0", "2-1", "2-2", "2-3", "2-4"],
            ["3-0", "3-1", "3-2", "3-3", "3-4"],
            ["4-0", "4-1", "4-2", "4-3", "4-4"],
        ];
        KEYS[self.x as usize][self.y as usize]
    }
}

impl Fight {
    fn damage(&mut self, index: usize, amount: i64) -> i64 {
        let part = &mut self.parts[index];
        let before_hp = part.current_hp;
        let actual = amount.clamp(0, before_hp);
        part.current_hp -= actual;
        self.hp -= actual;
        self.output.deltas.push(CombatDelta {
            index: index as i32,
            damage: actual,
            before_hp,
            after_hp: part.current_hp,
        });
        actual
    }

    fn event(
        &mut self,
        index: Option<usize>,
        id: &str,
        name: &str,
        effect: &str,
        extra_damage: i64,
        message: &str,
    ) {
        let (part_x, part_y) = index
            .map(|i| (self.parts[i].x, self.parts[i].y))
            .unwrap_or_default();
        self.output.events.push(CombatEvent {
            talent_id: id.into(),
            name: name.into(),
            effect_type: effect.into(),
            message: message.into(),
            extra_damage,
            part_x,
            part_y,
        });
    }

    fn hit(&mut self, hit: &Hit, trigger: bool) {
        self.output.changed = true;
        self.output.combo_count = hit.combo;
        self.output.critical = hit.critical;
        if self.state.silver_storm_active && self.state.silver_storm_ends_at > 0 {
            let seconds = (self.state.silver_storm_ends_at - self.now).max(0);
            self.state.silver_storm_remaining = seconds.min(i32::MAX as i64) as i32;
            if seconds == 0 {
                self.state.silver_storm_active = false;
                self.state.silver_storm_ends_at = 0;
            }
        }
        let index = hit.index;
        let initial_hp = self.hp;
        let magic_only = self.parts[index].magic_only;
        let weak = self
            .state
            .skinner_parts
            .get(hit.key)
            .is_some_and(|&end| end > self.now);
        let amount = if magic_only {
            0
        } else {
            self.physical(hit, weak)
        };
        let base = self.damage(index, amount);
        if !magic_only {
            self.after_physical(hit, weak);
        }

        if trigger {
            if !magic_only {
                self.trigger_physical(hit, base, weak);
            }
            self.magic(hit);
            if self.state.collapse_ends_at > 0 && self.now >= self.state.collapse_ends_at {
                self.state.collapse_parts.clear();
                self.state.collapse_ends_at = 0;
            }
            // 基础攻击击破部位后未造成额外伤害的触发只保留事件。
            if initial_hp - self.hp == base {
                self.output.deltas.truncate(1);
            }
        }
        if !magic_only {
            self.silver_storm(hit, initial_hp - self.hp);
        }
        if self.output.damage_type.is_empty() {
            self.output.damage_type = self.damage_type(hit, initial_hp - self.hp).into();
        }
        self.thresholds(hit);
    }

    fn resolved(&self, hit: &Hit, weak: bool, armor: i64) -> i64 {
        let stats = &hit.stats;
        let kind = if weak {
            "weak"
        } else {
            self.parts[hit.index].kind.as_str()
        };
        let (coeff, bonus) = match kind {
            "soft" => (100, stats.part_type_damage_soft),
            "heavy" => (40, stats.part_type_damage_heavy),
            "weak" => (250, stats.part_type_damage_weak),
            _ => (100, 0.0),
        };
        let armor =
            ((armor as f64 * (1.0 - stats.armor_pen_percent.clamp(0.0, 0.8))) as i64).max(0);
        let scaled = (stats.attack_power.max(1) as i128 * coeff / 100).min(i64::MAX as i128) as i64;
        let base = (scaled - armor).max(1);
        let mut amp = stats.all_damage_amplify + bonus;
        let alive = self.parts.iter().filter(|p| p.current_hp > 0).count();
        amp += alive as f64 * stats.per_part_damage_percent.max(0.0);
        if stats.low_hp_multiplier > 1.0
            && stats.low_hp_threshold > 0.0
            && self.hp as f64 / self.max_hp as f64 <= stats.low_hp_threshold
        {
            amp += stats.low_hp_multiplier - 1.0;
        }
        let k = if hit.critical {
            stats.crit_damage_multiplier.max(1.0)
        } else {
            1.0
        };
        ((base as f64 * (1.0 + amp) * k) as i64).max(1)
    }

    fn physical(&self, hit: &Hit, weak: bool) -> i64 {
        let part = &self.parts[hit.index];
        let collapsed = self.state.collapse_parts.contains(&(hit.index as i32));
        let mut damage = self.resolved(hit, weak, if collapsed { 0 } else { part.armor });
        // 旧版暴击取独立的暴击伤害，连击仅加成普通攻击。
        if !hit.critical && hit.combo >= 25 {
            damage = (damage as f64 * (1.0 + (hit.combo / 25) as f64 * 0.10)) as i64;
        }
        if collapsed && hit.armor.collapse_amp > 1.0 {
            damage = (damage as f64 * hit.armor.collapse_amp) as i64;
        }
        let omen = self.state.omen_stacks;
        let crit = &hit.crit;
        if omen > 0 && part.current_hp as f64 / (self.max_hp as f64) < crit.omen_kill_threshold {
            damage = (damage as f64 * (1.0 + omen as f64 * crit.omen_kill_dmg_per_omen)) as i64;
        }
        if hit.critical && omen > 0 && crit.omen_resonate_per_omen > 0.0 {
            damage = (damage as f64 * (1.0 + omen as f64 * crit.omen_resonate_per_omen)) as i64;
        }
        if hit.critical && (weak || part.kind == "weak") && crit.weakspot_insight_mult > 1.0 {
            damage = (damage as f64 * crit.weakspot_insight_mult) as i64;
        }
        for (&threshold, &mult) in crit
            .omen_reap_thresholds
            .iter()
            .zip(&crit.omen_reap_damage_mults)
            .rev()
        {
            if omen >= threshold {
                if mult > 1.0 {
                    damage = (damage as f64 * mult) as i64;
                }
                break;
            }
        }
        damage
    }

    fn damage_type(&self, hit: &Hit, total: i64) -> &'static str {
        let target = &self.parts[hit.index];
        let ratio = total as f64 / self.max_hp as f64;
        if target.magic_only && total == 0 {
            "physicalInvalid"
        } else if ratio >= 0.2 {
            "doomsday"
        } else if hit.critical && ratio >= 0.1 {
            "judgement"
        } else if hit.critical && target.kind == "weak" {
            "weakCritical"
        } else if hit.critical {
            "critical"
        } else if self.state.collapse_parts.contains(&(hit.index as i32)) {
            "trueDamage"
        } else if target.kind == "heavy" {
            "heavy"
        } else {
            "normal"
        }
    }

    fn thresholds(&mut self, hit: &Hit) {
        let s = &mut self.state;
        if hit.normal.trigger_count > 0 {
            s.normal_trigger_count = hit.normal.trigger_count;
        }
        if hit.armor.collapse_trigger > 0 {
            s.armor_trigger_count = hit.armor.collapse_trigger;
        }
        if hit.armor.auto_strike_trigger > 0 {
            s.auto_strike_trigger_count = hit.armor.auto_strike_trigger;
            s.auto_strike_window_sec = STRIKE_WINDOW;
        }
        if hit.armor.ultimate_trigger > 0 {
            s.judgment_day_trigger_count = hit.armor.ultimate_trigger;
            s.judgment_day_cooldown_sec = hit.armor.ultimate_cooldown;
        }
        if hit.magic.echo_required_hits > 0 {
            s.magic_echo_window_sec = ECHO_WINDOW;
            s.magic_echo_required_hits = hit.magic.echo_required_hits;
            s.magic_echo_cooldown_sec = hit.magic.echo_cooldown_sec;
        }
        if hit.magic.ultimate_trigger_count > 0 {
            s.magic_ultimate_trigger = hit.magic.ultimate_trigger_count;
            s.magic_ultimate_cooldown = hit.magic.ultimate_cooldown_sec;
        }
    }
}
