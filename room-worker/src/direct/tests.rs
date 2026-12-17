use super::*;
use long_room::{
    pb::{BattleMember, CombatBleed, CombatPart, CombatState, CombatStats, RateRule},
    realtime::{BossPartStatic, BossStatic, ClickRequest, battle_output::Body},
};
use prost::Message;
use tokio::sync::mpsc::Receiver;
use tonic::Code;

pub(crate) fn owner() -> Owner {
    Owner {
        room_id: "2".into(),
        epoch: 17,
        instance_id: "b".repeat(32),
    }
}

fn member(sid: &str) -> BattleMember {
    BattleMember {
        nickname: format!("玩家{sid}"),
        session_id: sid.into(),
        membership_version: format!("版本{sid}"),
        stats: Some(CombatStats {
            attack_power: 10,
            ..Default::default()
        }),
        state: Some(CombatState::default()),
        ..Default::default()
    }
}

pub(crate) fn install(hp: i64, now: i64) -> BattleInstall {
    let boss = BossStatic {
        id: "首领".into(),
        room_id: "2".into(),
        max_hp: hp,
        parts: vec![BossPartStatic {
            x: 2,
            y: 1,
            max_hp: hp,
            r#type: "soft".into(),
            ..Default::default()
        }],
        ..Default::default()
    };
    BattleInstall {
        owner: Some(owner()),
        boss_id: boss.id.clone(),
        committed_seq: 10,
        current_hp: hp,
        max_hp: hp,
        parts: vec![CombatPart {
            x: 2,
            y: 1,
            kind: "soft".into(),
            current_hp: hp,
            max_hp: hp,
            ..Default::default()
        }],
        boss_static: boss.encode_to_vec(),
        members: vec![member("A"), member("B")],
        checkpoint_ms: now,
        ..Default::default()
    }
}

pub(crate) fn lease(now: i64) -> BattleLease {
    BattleLease {
        owner: Some(owner()),
        until_ms: now + 20_000,
        debounce_ms: 50,
        ..Default::default()
    }
}

pub(crate) fn invite(sid: &str, ticket: &str, now: i64) -> BattleInvite {
    BattleInvite {
        owner: Some(owner()),
        boss_id: "首领".into(),
        member: Some(member(sid)),
        ticket: ticket.into(),
        expires_ms: now + 10_000,
        client_id: "同一地址".into(),
    }
}

pub(crate) fn click(sid: &str, now: i64) -> ClickRequest {
    ClickRequest {
        session_id: sid.into(),
        room_id: "2".into(),
        boss_id: "首领".into(),
        slot_plus_one: 8,
        command_id: format!("{now}.12345678-abcd-4abc-9876-123456789123"),
        combo_count: i64::MAX,
        ..Default::default()
    }
}

type Inbox = Receiver<Result<BattleOutput, Status>>;
fn receive(rx: &mut Inbox) -> Body {
    rx.try_recv().unwrap().unwrap().body.unwrap()
}

fn connect(g: &mut Game, sid: &str, now: i64) -> (Client, Inbox) {
    let (tx, mut rx) = mpsc::channel(16);
    g.invite(invite(sid, sid, now), now).unwrap();
    let client = g.register(sid, &tx, now).unwrap();
    assert!(matches!(receive(&mut rx), Body::Snapshot(_)));
    assert!(matches!(receive(&mut rx), Body::Rank(_)));
    (client, rx)
}

#[test]
fn accepted_prefix_is_isolated_from_commit_and_kill() {
    let now = now_ms();
    let mut g = Game::install(install(30, now), &owner(), now).unwrap();
    let l = lease(now);
    let (a, mut rx) = connect(&mut g, "A", now);
    let (b, mut ry) = connect(&mut g, "B", now);
    let req = click("A", now);
    g.click(&a, req.clone(), &l, now);
    let Body::Ack(ack) = receive(&mut rx) else {
        panic!("首击未返回回执")
    };
    assert_eq!((ack.delta, ack.boss_damage, ack.click_count), (1, 10, 1));
    assert_eq!((ack.accepted_seq, ack.committed_seq), (Some(11), Some(10)));
    g.click(&a, req.clone(), &l, now + 1);
    assert_eq!(receive(&mut rx), Body::Ack(ack));
    let mut attempt = req.clone();
    attempt.slot_plus_one = 2;
    g.click(&a, attempt, &l, now + 2);
    assert!(matches!(receive(&mut rx),Body::Error(e) if e.code=="ROOM_COMMAND_CONFLICT"));
    g.click(&b, req, &l, now + 2);
    assert!(matches!(receive(&mut ry),Body::Error(e) if e.code=="BATTLE_LOCKED"));
    let first = g.checkpoint(now + 3);
    assert_eq!(first.players[0].last_combo, 1);
    assert_eq!(first.previous_hp, 30);
    g.click(&a, click("A", now + 4), &l, now + 4);
    assert!(matches!(receive(&mut rx),Body::Ack(ack) if ack.my_boss_damage==20));
    assert!(g.click(&b, click("B", now + 5), &l, now + 5));
    assert_eq!(g.checkpoint(now + 10), first);
    assert!(g.confirm(13).is_err());
    g.tick(now + 100, &l);
    assert!(ry.is_empty());
    g.confirm(11).unwrap();
    assert!(rx.is_empty());
    assert!(ry.is_empty());
    let second = g.checkpoint(now + 101);
    assert_eq!(
        (
            second.previous_seq,
            second.seq,
            second.previous_hp,
            second.current_hp
        ),
        (11, 13, 20, 0)
    );
    assert_eq!(second.players[0].last_combo, 2);
    assert_eq!(second.players[0].clicks, 1);
    assert_eq!(second.players[1].last_combo, 1);
    g.confirm(13).unwrap();
    assert!(
        matches!(receive(&mut ry),Body::Ack(ack) if ack.accepted_seq==Some(13) && ack.committed_seq==Some(13))
    );
    assert!(
        matches!(receive(&mut ry),Body::Delta(d) if d.full && d.runtime.as_ref().unwrap().status=="defeated")
    );
    assert!(matches!(receive(&mut rx),Body::Delta(d) if d.full && d.committed_seq==Some(13)));
    g.confirm(13).unwrap();
    assert!(ry.is_empty());
    let empty = g.checkpoint(now + 110);
    assert_eq!(
        (empty.seq, empty.previous_seq, empty.defeated_at_ms),
        (13, 13, 0)
    );
    assert!(empty.players.is_empty());
}

#[test]
fn restore_recovers_receipts_and_reconnect_preserves_player_and_timer() {
    let now = now_ms();
    let mut setup = install(200, now);
    let mut g = Game::install(setup.clone(), &owner(), now).unwrap();
    let l = lease(now);
    let (a, mut rx) = connect(&mut g, "A", now);
    let req = click("A", now);
    g.click(&a, req.clone(), &l, now);
    let cp = g.checkpoint(now + 1);
    let p = &cp.players[0];
    let player = &mut setup.members[0];
    player.last_click_ms = p.last_click_ms;
    player.last_combo = p.last_combo;
    player.click_count = p.clicks;
    player.damage = p.damage;
    player.receipts = p.receipts.clone();
    player.state = p.state.clone();
    player.state.as_mut().unwrap().bleeds.insert(
        "2-1".into(),
        CombatBleed {
            started_at_ms: now,
            next_tick_at_ms: now + 200,
            ends_at_ms: now + 1000,
            tick_interval_ms: 200,
            total_ticks: 5,
            total_damage: 25,
            duration_ms: 1000,
            ..Default::default()
        },
    );
    setup.committed_seq = cp.seq;
    setup.current_hp = cp.current_hp;
    setup.parts = cp.parts;
    let mut new_owner = owner();
    new_owner.epoch += 1;
    let mut g = Game::install(setup, &new_owner, now + 2).unwrap();
    let (old, mut inbox) = connect(&mut g, "A", now + 3);
    let (new, mut restored) = connect(&mut g, "A", now + 4);
    assert_eq!(g.progress().online, 1);
    g.snapshot("A", now + 5);
    let Body::Snapshot(snapshot) = receive(&mut restored) else {
        panic!("重连后未收到完整状态");
    };
    assert_eq!(snapshot.combo_count, 1);
    assert_eq!(snapshot.combo_remaining_ms, 4995);
    assert_eq!(
        snapshot.talent_combat_state.unwrap().bleeds["2-1"].next_tick_at_ms,
        now + 200
    );
    assert!(!g.connected(&old));
    assert!(matches!(receive(&mut inbox),Body::Error(e) if e.code=="SESSION_REPLACED"));
    assert!(g.register("A", &mpsc::channel(1).0, now + 5).is_err());
    g.click(&new, req, &l, now + 6);
    assert!(
        matches!(receive(&mut restored),Body::Ack(ack) if ack.epoch==Some(18) && ack.committed_seq==Some(11))
    );
    assert!(matches!(receive(&mut rx), Body::Ack(_)));
    assert_eq!((g.hp, g.accepted), (190, 11));
    g.tick(now + 199, &l);
    assert_eq!(g.hp, 190);
    g.tick(now + 200, &l);
    assert_eq!(g.hp, 185);
    assert_eq!(g.players["A"].member.last_combo, 1);
    g.disconnect("A");
    g.tick(now + 1000, &l);
    assert_eq!(g.hp, 165);
    let cp = g.checkpoint(now + 1001);
    assert_eq!(cp.players[0].bleed_ticks, 2);
    assert_eq!(cp.players[0].clicks, 0);
    assert_eq!(cp.players[0].damage, 25);
    assert_eq!(cp.players[0].last_click_ms, now);
    assert!(cp.players[0].state.as_ref().unwrap().bleeds.is_empty());
}

#[test]
fn pause_only_dirty_after_ten_seconds_and_keep_address_hits_separate() {
    let now = now_ms();
    let mut g = Game::install(install(1000, now), &owner(), now).unwrap();
    let mut l = lease(now + 12_000);
    l.rules.push(RateRule {
        limit: 1,
        window_ms: 5000,
    });
    let (a, mut rx) = connect(&mut g, "A", now);
    let (b, mut ry) = connect(&mut g, "B", now);
    let time = now + 11_000;
    g.tick(time, &l);
    g.click(&a, click("A", time), &l, time);
    assert!(matches!(receive(&mut rx), Body::Ack(_)));
    g.click(&a, click("A", time + 1), &l, time + 1);
    g.click(&b, click("B", time + 2), &l, time + 2);
    assert!(matches!(receive(&mut rx),Body::Error(e) if e.code=="CLICK_RATE_LIMITED"));
    assert!(matches!(receive(&mut ry),Body::Error(e) if e.code=="CLICK_RATE_LIMITED"));
    assert_eq!((g.players["A"].hits, g.players["B"].hits), (1, 0));
    let cp = g.checkpoint(time + 5000);
    assert_eq!(cp.players[0].rate_hits, 1);
    g.click(&a, click("A", time + 5000), &l, time + 5000);
    assert_eq!(g.accepted, 12);
    g.click(&a, click("A", time + 10_000), &l, time + 10_000);
    assert_eq!(g.accepted, 12);
    g.confirm(11).unwrap();
    g.click(&a, click("A", time + 10_001), &l, time + 10_001);
    assert_eq!(g.accepted, 13);
    g.tick(l.until_ms, &l);
    assert!(!g.connected(&a));
}

#[test]
fn empty_room_sleeps_until_lease_and_broadcast_uses_configured_time() {
    let now = now_ms();
    let mut lease = lease(now);
    lease.debounce_ms = 15;
    let mut game = Game::install(install(300, now), &owner(), now).unwrap();
    assert_eq!(game.schedule(now, &lease), Some(lease.until_ms));
    let (a, mut inbox) = connect(&mut game, "A", now);
    game.click(&a, click("A", now), &lease, now);
    assert!(matches!(receive(&mut inbox),Body::Ack(ack) if ack.talent_combat_state.is_some()));
    assert!(game.reschedule("A"));
    assert_eq!(game.schedule(now, &lease), Some(now + 15));
    game.tick(now + 14, &lease);
    assert!(inbox.is_empty());
    game.tick(now + 15, &lease);
    assert!(
        matches!(receive(&mut inbox),Body::Delta(d) if d.accepted_seq==Some(11) && d.committed_seq==Some(10))
    );
    assert_eq!(game.schedule(now + 15, &lease), Some(now + 3000));
    game.tick(lease.until_ms, &lease);
    assert!(!game.connected(&a));
    assert_eq!(game.schedule(lease.until_ms, &lease), None);
}

#[tokio::test]
async fn lease_loss_rejects_writes_before_or_after_renewal() {
    let now = now_ms();
    let room = BattleRoom::new(owner());
    room.renew(Request::new(lease(now))).await.unwrap();
    room.install(Request::new(install(300, now))).await.unwrap();
    let (a, _rx) = {
        let mut host = room.lock().unwrap();
        host.lease.until_ms = now;
        let game = host.game("首领").unwrap();
        let client = connect(game, "A", now);
        game.invite(invite("B", "stale", now), now).unwrap();
        client
    };
    let req = BattleInput {
        body: Some(battle_input::Body::Click(click("A", now))),
    };
    assert!(room.handle(&a, req.clone()).is_err());
    assert!(
        room.invite(Request::new(invite("A", "scope", now)))
            .await
            .is_err()
    );
    room.renew(Request::new(lease(now))).await.unwrap();
    assert!(room.handle(&a, req).is_err());
    assert!(room.register("stale".into(), &mpsc::channel(1).0).is_err());
    assert_eq!(room.progress().unwrap().accepted_seq, 10);
}

#[test]
fn slow_reader_is_disconnected_without_blocking_other_players() {
    let now = now_ms();
    let lease = lease(now);
    let mut game = Game::install(install(300, now), &owner(), now).unwrap();
    let (a, _stalled) = connect(&mut game, "A", now);
    let (b, mut inbox) = connect(&mut game, "B", now);
    for _ in 0..17 {
        game.broadcast(true);
        assert!(matches!(receive(&mut inbox), Body::Delta(_)));
    }
    assert!(!game.connected(&a));
    assert!(game.connected(&b));
    game.click(&b, click("B", now), &lease, now);
    assert!(matches!(receive(&mut inbox),Body::Ack(ack) if ack.boss_damage==10));
}

#[tokio::test]
async fn freeze_wakes_waiting_reader_and_fences_old_owner() {
    let now = now_ms();
    let room = BattleRoom::new(owner());
    room.renew(Request::new(lease(now))).await.unwrap();
    room.install(Request::new(install(100, now))).await.unwrap();
    let req = CheckpointRequest {
        owner: Some(owner()),
        boss_id: "首领".into(),
        freeze: false,
    };
    let waiter = {
        let (room, req) = (room.clone(), req.clone());
        tokio::spawn(async move { room.next(Request::new(req)).await.unwrap().into_inner() })
    };
    tokio::task::yield_now().await;
    let mut bad = req.clone();
    bad.owner.as_mut().unwrap().epoch += 1;
    assert_eq!(
        room.next(Request::new(bad)).await.unwrap_err().code(),
        Code::PermissionDenied
    );
    {
        let mut host = room.lock().unwrap();
        let g = host.game("首领").unwrap();
        let (a, _) = connect(g, "A", now);
        g.click(&a, click("A", now), &lease(now), now);
    }
    let repeated = room
        .install(Request::new(install(100, now)))
        .await
        .unwrap()
        .into_inner();
    assert_eq!(repeated.accepted_seq, 11);
    let batch = room
        .next(Request::new(CheckpointRequest {
            freeze: true,
            ..req
        }))
        .await
        .unwrap()
        .into_inner();
    assert_eq!(batch.current_hp, 90);
    let original = tokio::time::timeout(Duration::from_millis(300), waiter)
        .await
        .unwrap()
        .unwrap();
    assert_eq!(original, batch);
    let ack = CheckpointAck {
        owner: Some(owner()),
        boss_id: "首领".into(),
        seq: 11,
    };
    let progress = room.confirm(Request::new(ack)).await.unwrap().into_inner();
    assert!(progress.frozen);
    assert_eq!(progress.accepted_seq, progress.committed_seq);
}

#[test]
fn cold_replay_never_reapplies_damage_or_overrides_a_command() {
    let now = now_ms();
    let mut setup = install(300, now);
    let mut game = Game::install(setup.clone(), &owner(), now).unwrap();
    let lease = lease(now);
    let (a, mut inbox) = connect(&mut game, "A", now);
    let req = click("A", now);
    game.click(&a, req.clone(), &lease, now);
    assert!(matches!(receive(&mut inbox), Body::Ack(_)));
    let mut batch = game.checkpoint(now);
    game.click(&a, req.clone(), &lease, now + 8000);
    assert!(matches!(receive(&mut inbox),Body::Error(e) if e.code=="COMMAND_ACCEPTED"));
    assert!(
        matches!(receive(&mut inbox),Body::Snapshot(s) if s.my_boss_stats.as_ref().unwrap().damage==10)
    );
    assert_eq!(game.accepted, 11);
    game.confirm(11).unwrap();
    assert!(matches!(receive(&mut inbox), Body::Delta(_)));
    game.tick(now + 8200, &lease);
    game.click(&a, req.clone(), &lease, now + 8300);
    assert!(matches!(receive(&mut inbox), Body::Rank(_)));
    assert!(matches!(receive(&mut inbox),Body::Error(e) if e.code=="COMMAND_COMMITTED"));
    assert!(matches!(receive(&mut inbox),Body::Snapshot(s) if s.committed_seq==11));
    let mut receipt = batch.players.remove(0).receipts.remove(0);
    receipt.result = Default::default();
    setup.members[0].receipts.push(receipt);
    setup.members[0].damage = 10;
    setup.members[0].click_count = 1;
    setup.current_hp = batch.current_hp;
    setup.committed_seq = batch.seq;
    setup.parts = batch.parts;
    let mut new = Game::install(setup, &owner(), now + 10_000).unwrap();
    let (a, mut inbox) = connect(&mut new, "A", now + 10_001);
    new.click(&a, req.clone(), &lease, now + 10_100);
    assert!(matches!(receive(&mut inbox),Body::Error(e) if e.code=="COMMAND_COMMITTED"));
    assert!(matches!(receive(&mut inbox),Body::Snapshot(s) if s.accepted_seq==11));
    let mut bad = req;
    bad.slot_plus_one += 1;
    new.click(&a, bad, &lease, now + 10_200);
    assert!(matches!(receive(&mut inbox),Body::Error(e) if e.code=="ROOM_COMMAND_CONFLICT"));
    assert_eq!((new.hp, new.accepted), (290, 11));
}

#[test]
fn hot_records_degrade_without_releasing_command_ids() {
    use super::history::History;
    use long_room::pb::Receipt;
    let now = now_ms();
    let mut history = History::default();
    let id = |i: usize| format!("{now}.{i:032x}");
    for i in 0..4097 {
        history.insert(
            0,
            Receipt {
                seq: i as i64 + 1,
                accepted_at_ms: now,
                command_id: id(i),
                result: vec![1; 16].into(),
                ..Default::default()
            },
            now,
        );
    }
    assert!(matches!(history.get(0, &id(0), now), Some((1, 0, None))));
    assert!(history.get(1, &id(0), now).is_none());
    assert!(matches!(history.get(0, &id(1), now), Some((2, 0, Some(_)))));
    history.insert(
        0,
        Receipt {
            seq: 4098,
            accepted_at_ms: now,
            command_id: id(4097),
            result: vec![1; 2 << 20].into(),
            ..Default::default()
        },
        now,
    );
    assert!(matches!(
        history.get(0, &id(4097), now),
        Some((4098, 0, None))
    ));
    history.clear_expired(now + 74_999);
    assert!(matches!(history.get(0, &id(0), now), Some((1, 0, None))));
    history.clear_expired(now + 75_000);
    assert!(history.get(0, &id(0), now).is_none());
}

#[test]
#[ignore = "仅用于显式验证 98304 项恢复与去重边界"]
fn restore_full_history() {
    use long_room::pb::Receipt;
    let now = now_ms();
    let mut setup = install(1_000_000_000, now);
    setup.members.clear();
    setup.committed_seq = MAX_RECEIPTS as i64;
    let id = |n: usize| format!("{now}.12345678-abcd-4abc-9876-{n:012x}");
    for index in 0..MAX_PLAYERS {
        let mut m = member(&format!("{index:026}"));
        for serial in (index..MAX_RECEIPTS).step_by(MAX_PLAYERS) {
            m.receipts.push(Receipt {
                command_id: id(serial),
                accepted_at_ms: now - 5000,
                x: 2,
                y: 1,
                seq: serial as i64 + 1,
                result: Default::default(),
            });
        }
        setup.members.push(m);
    }
    let raw = setup.encode_to_vec();
    drop(setup);
    assert!(raw.len() < CONTROL_LIMIT);
    let start = std::time::Instant::now();
    let input = BattleInstall::decode(raw.as_slice()).unwrap();
    let n = raw.len();
    drop(raw);
    let mut g = Game::install(input, &owner(), now).unwrap();
    let restore = start.elapsed();
    assert!(g.history.full());
    for i in 0..MAX_RECEIPTS {
        let old = g.history.get((i % MAX_PLAYERS) as u8, &id(i), now).unwrap();
        assert_eq!(old, (i as i64 + 1, 7, None));
    }
    let purge = std::time::Instant::now();
    g.history.clear_expired(now + 70_000);
    let elapsed = purge.elapsed();
    assert!(!g.history.full());
    println!(
        "恢复 {MAX_RECEIPTS} 条冷回执，输入 {n} 字节，解码和安装 {restore:?}，集中删除耗时 {elapsed:?}"
    );
}
