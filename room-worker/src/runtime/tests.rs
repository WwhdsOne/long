use super::*;
use long_room::pb::{CombatPart, CombatStats};
use tonic::Code;

fn owner() -> Owner {
    Owner {
        room_id: "1".into(),
        epoch: 17,
        instance_id: "f".repeat(32),
    }
}

fn command() -> Command {
    Command {
        owner: Some(owner()),
        command_id: "a".repeat(64),
        session_id: "玩家会话".into(),
        previous_seq: 71,
        deadline_ms: now_ms() + 10_000,
        restore: true,
        input: Some(CombatInput {
            boss_id: "首领一".into(),
            max_hp: 1000,
            current_hp: 1000,
            parts: vec![CombatPart {
                kind: "soft".into(),
                current_hp: 1000,
                max_hp: 1000,
                ..Default::default()
            }],
            now_ms: 1_700_000_000_000,
            stats: Some(CombatStats {
                attack_power: 100,
                ..Default::default()
            }),
            click_count: 17,
            combo_count: i64::MAX,
            ..Default::default()
        }),
        ..Default::default()
    }
}

fn after(mut cmd: Command, reply: &Reply) -> Command {
    cmd.previous_seq = reply.seq;
    cmd.restore = false;
    cmd.command_id.push('b');
    let input = cmd.input.as_mut().unwrap();
    input.current_hp = reply.output.as_ref().unwrap().current_hp;
    input.parts[0].current_hp = input.current_hp;
    input.now_ms += 123;
    cmd
}

#[test]
fn only_matching_owner_and_fresh_commands_may_restore() {
    let room = Runtime::new(owner());
    for (change, code) in [
        (0, Code::PermissionDenied),
        (1, Code::PermissionDenied),
        (2, Code::PermissionDenied),
        (3, Code::DeadlineExceeded),
        (4, Code::FailedPrecondition),
        (5, Code::InvalidArgument),
        (6, Code::InvalidArgument),
        (7, Code::InvalidArgument),
        (8, Code::OutOfRange),
        (9, Code::InvalidArgument),
    ] {
        let mut cmd = command();
        match change {
            0 => cmd.owner.as_mut().unwrap().room_id.push('2'),
            1 => cmd.owner.as_mut().unwrap().epoch += 1,
            2 => cmd.owner.as_mut().unwrap().instance_id.clear(),
            3 => cmd.deadline_ms = now_ms() - 1,
            4 => cmd.restore = false,
            5 => cmd.input = None,
            6 => cmd.previous_seq = -1,
            7 => cmd.session_id.clear(),
            8 => cmd.previous_seq = i64::MAX,
            _ => cmd.command_id = "a".repeat(257),
        }
        assert_eq!(room.execute(1, true, cmd).unwrap_err().code(), code);
        assert_eq!(room.status().unwrap().committed_seq, 0);
    }
}

#[test]
fn server_overrides_client_combo_and_preserves_tick_sequence() {
    for (gap, expected) in [(-1, 1), (0, 25), (4999, 25), (5000, 1), (5001, 1)] {
        let room = Runtime::new(owner());
        let mut cmd = command();
        cmd.last_click_ms = cmd.input.as_ref().unwrap().now_ms - gap;
        cmd.last_combo = 24;
        let reply = room.execute(1, true, cmd.clone()).unwrap();
        let out = reply.output.as_ref().unwrap();
        assert_eq!(out.combo_count, expected);
        assert_eq!(out.damage, if expected == 25 { 110 } else { 100 });
        let mut tick = after(cmd, &reply);
        tick.input.as_mut().unwrap().bleed_tick = true;
        tick.last_click_ms = 0;
        let same = room.execute(1, false, tick.clone()).unwrap();
        assert_eq!(same.seq, reply.seq);
        assert!(!same.output.as_ref().unwrap().changed);
        assert_eq!(same.output.as_ref().unwrap().combo_count, 0);
        let mut next = after(tick, &same);
        next.input.as_mut().unwrap().bleed_tick = false;
        next.last_combo = expected;
        next.last_click_ms = 1_700_000_000_000;
        let out = room.execute(1, false, next).unwrap();
        assert_eq!(out.seq, reply.seq + 1);
        assert_eq!(out.output.unwrap().combo_count, expected + 1);
    }
}

#[test]
fn candidate_requires_confirmation_and_restore_discards_uncommitted_damage() {
    let room = Runtime::new(owner());
    let mut cmd = command();
    let old = room.execute(1, true, cmd.clone()).unwrap();
    assert_eq!(old.seq, 72);
    assert_eq!(room.status().unwrap().committed_seq, 71);

    cmd.restore = false;
    cmd.deadline_ms += 10;
    assert_eq!(room.execute(1, false, cmd.clone()).unwrap(), old);
    cmd.session_id.push('x');
    assert_eq!(
        room.execute(1, false, cmd.clone()).unwrap_err().code(),
        Code::AlreadyExists
    );
    let confirmed = after(cmd.clone(), &old);
    let mut stale = confirmed.clone();
    stale.previous_seq -= 1;
    assert_eq!(
        room.execute(1, false, stale).unwrap_err().code(),
        Code::FailedPrecondition
    );
    let mut stale = confirmed.clone();
    stale.input.as_mut().unwrap().parts[0].current_hp -= 1;
    assert_eq!(
        room.execute(1, false, stale).unwrap_err().code(),
        Code::FailedPrecondition
    );
    let mut stale = confirmed.clone();
    stale.input.as_mut().unwrap().boss_id.push('二');
    assert_eq!(
        room.execute(1, false, stale).unwrap_err().code(),
        Code::FailedPrecondition
    );

    // 失败的恢复不能顶掉仍在执行的有效流。
    let mut invalid = command();
    invalid.input.as_mut().unwrap().target = 10;
    assert!(room.execute(2, true, invalid).is_err());
    let second = room.execute(1, false, confirmed.clone()).unwrap();
    assert_eq!(second.seq, 73);
    assert_eq!(room.status().unwrap().committed_seq, 72);

    // 第二次的结果尚未提交。用旧血量、相同命令号和更新后的权威时间恢复。
    let mut restored = confirmed.clone();
    restored.restore = true;
    restored.input.as_mut().unwrap().now_ms += 500;
    let retry = room.execute(3, true, restored).unwrap();
    assert_eq!(retry, second);
    assert_eq!(
        room.execute(1, false, after(confirmed, &retry))
            .unwrap_err()
            .code(),
        Code::FailedPrecondition
    );
    assert!(room.execute(2, true, command()).is_err());
}

#[tokio::test]
async fn drain_fences_play_and_wrong_owner_cannot_drain() {
    let room = Runtime::new(owner());
    assert!(room.drain(Request::new(Owner::default())).await.is_err());
    assert!(
        room.inspect(Request::new(owner()))
            .await
            .unwrap()
            .get_ref()
            .ready
    );
    room.execute(1, true, command()).unwrap();
    let status = room
        .drain(Request::new(owner()))
        .await
        .unwrap()
        .into_inner();
    assert_eq!(status.committed_seq, 71);
    assert!(!status.ready);
    assert_eq!(
        room.execute(2, true, command()).unwrap_err().code(),
        Code::Unavailable
    );
    tokio::time::timeout(Duration::from_millis(100), room.stopped())
        .await
        .unwrap();
}
