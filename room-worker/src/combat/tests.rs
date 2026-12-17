use super::*;
use crate::pb::{CombatBleed, CombatRules};
use prost::Message;

fn sample() -> CombatInput {
    CombatInput {
        boss_id: "测试首领".into(),
        max_hp: 2000,
        current_hp: 2000,
        parts: vec![
            CombatPart {
                x: 0,
                y: 0,
                kind: "soft".into(),
                current_hp: 1000,
                max_hp: 1000,
                ..Default::default()
            },
            CombatPart {
                x: 1,
                y: 0,
                kind: "heavy".into(),
                current_hp: 1000,
                max_hp: 1000,
                armor: 10,
                ..Default::default()
            },
        ],
        stats: Some(CombatStats {
            attack_power: 100,
            crit_damage_multiplier: 2.0,
            ..Default::default()
        }),
        click_count: 1,
        now_ms: 1_700_000_000_000,
        ..Default::default()
    }
}

#[test]
fn physical_combo_critical_and_lethal_cap() {
    let mut v = sample();
    v.combo_count = 25;
    assert_eq!(attack(v.clone()).unwrap().damage, 110);
    v.target = 1;
    assert_eq!(attack(v.clone()).unwrap().damage, 33);
    v.roll_critical = true;
    v.critical_rate = 100.0;
    let crit = attack(v.clone()).unwrap();
    assert_eq!(crit.damage, 60);
    assert!(crit.critical);
    v.parts[0].current_hp = 0;
    v.parts[1].current_hp = 11;
    v.current_hp = 11;
    let end = attack(v).unwrap();
    assert!(end.defeated);
    assert_eq!((end.damage, end.current_hp), (11, 0));
    assert_eq!(end.deltas[0].after_hp, 0);
}

#[test]
fn replay_is_deterministic_and_rejects_invalid_input() {
    let mut v = sample();
    v.roll_critical = true;
    v.critical_rate = 33.33;
    v.seed = 67983;
    assert_eq!(attack(v.clone()), attack(v.clone()));
    for malformed in [-1, 2] {
        v.target = malformed;
        assert!(attack(v.clone()).is_err());
    }
    v.target = 0;
    v.current_hp -= 1;
    assert!(attack(v.clone()).is_err());
    v.current_hp += 1;
    v.parts[1].x = 0;
    assert!(attack(v.clone()).is_err());
    v.parts[1].x = 5;
    assert!(attack(v).is_err());
}

#[test]
fn magic_only_and_multiple_hits() {
    let mut v = sample();
    v.parts[0].magic_only = true;
    v.critical = true;
    let blocked = attack(v.clone()).unwrap();
    assert_eq!(blocked.damage, 0);
    assert_eq!(blocked.damage_type, "physicalInvalid");
    assert!(!blocked.critical);
    v.stats.as_mut().unwrap().magic_proc_rate = 1.0;
    v.rules = Some(CombatRules {
        magic: Some(MagicRules {
            main_ratio: 1.0,
            damage_multiplier: 1.0,
            splash_ratio: 0.5,
            splash_multiplier: 1.0,
            ultimate_trigger_count: 1,
            ultimate_main_ratio: 3.0,
            ultimate_splash_share: 0.5,
            ultimate_cooldown_sec: 10,
            ..Default::default()
        }),
        ..Default::default()
    });
    let magic = attack(v).unwrap();
    assert_eq!(magic.damage_type, "magic");
    assert_eq!(magic.damage, 100 + 40 + 300 + 150);
    assert_eq!(magic.deltas.len(), 5);
    assert_eq!(
        magic.state.unwrap().magic_ultimate_cooldown_at,
        1_700_000_010
    );
}

#[test]
fn bleed_catches_up_without_rounding_losses() {
    let mut v = sample();
    v.bleed_tick = true;
    let now = v.now_ms;
    let mut s = CombatState::default();
    s.bleeds.insert(
        "0-0".into(),
        CombatBleed {
            started_at_ms: now,
            next_tick_at_ms: now + 200,
            ends_at_ms: now + 600,
            duration_ms: 600,
            tick_interval_ms: 200,
            total_ticks: 3,
            total_damage: 10,
            ..Default::default()
        },
    );
    v.state = Some(s);
    assert!(!attack(v.clone()).unwrap().changed);
    v.now_ms += 401;
    let out = attack(v.clone()).unwrap();
    assert_eq!(out.damage, 6);
    v.parts[0].current_hp -= out.damage;
    v.current_hp = out.current_hp;
    v.state = out.state;
    assert!(!attack(v.clone()).unwrap().changed);
    v.now_ms += 500;
    let out = attack(v).unwrap();
    assert_eq!(out.damage, 4);
    assert!(out.state.unwrap().bleeds.is_empty());
}

#[test]
#[ignore = "由 Go 的 TestRoomCombatRustParity 注入动态基准帧"]
fn go_replay() {
    let path = std::env::var("LONG_COMBAT_FIXTURE").expect("缺少 Go 战斗样本");
    let data = std::fs::read(path).unwrap();
    let mut raw = data.as_slice();
    let mut count = 0;
    while !raw.is_empty() {
        let input = CombatInput::decode_length_delimited(&mut raw).unwrap();
        let expected = CombatOutput::decode_length_delimited(&mut raw).unwrap();
        let actual = attack(input).unwrap();
        assert_eq!(actual, expected, "第 {count} 组 Go/Rust 计算不一致");
        count += 1;
    }
    assert!(count > 0);
}
