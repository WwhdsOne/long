use long_room::pb::{BattleLease, RateRule};
use std::collections::VecDeque;
use tonic::Status;

const MAX_SAMPLES: i64 = 4096;

pub(super) fn validate(lease: &BattleLease, now: i64) -> Result<(), Status> {
    if lease.until_ms <= now
        || lease.until_ms > now + 60_000
        || lease.debounce_ms < 0
        || lease.rules.len() > 32
        || lease.rules.iter().any(|r| {
            !(1..=MAX_SAMPLES).contains(&r.limit) || !(1..=86_400_000).contains(&r.window_ms)
        })
    {
        return Err(Status::invalid_argument("租期、广播间隔或频控规则无效"));
    }
    Ok(())
}

// 同一条滑动窗口记录同时供多条规则使用，按第 N 条记录的时间判断，插入和单规则查询均为常数时间。
#[derive(Default)]
pub(super) struct Window {
    samples: VecDeque<u32>,
    last: i64,
}

impl Window {
    pub fn exceeded(&self, now: i64, rules: &[RateRule]) -> i64 {
        if now.saturating_sub(self.last) >= 86_400_000 {
            return 0;
        }
        rules
            .iter()
            .filter(|rule| {
                self.samples
                    .get(rule.limit as usize - 1)
                    .is_some_and(|&sample| {
                        (now as u32).wrapping_sub(sample) < rule.window_ms as u32
                    })
            })
            .count() as i64
    }

    pub fn add(&mut self, now: i64, rules: &[RateRule]) {
        let cap = rules.iter().map(|r| r.limit).max().unwrap_or(0) as usize;
        if cap == 0 {
            return;
        }
        if now.saturating_sub(self.last) >= 86_400_000 {
            self.samples.clear();
        }
        self.last = now;
        self.samples.truncate(cap - 1);
        self.samples.push_front(now as u32);
    }
}
