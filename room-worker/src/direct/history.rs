use super::{MAX_RECEIPT_BYTES, MAX_RECEIPTS, player::valid_command};
use long_room::{
    pb::{BattleMember, Receipt},
    realtime::ClickAck,
};
use prost::{Message, bytes::Bytes};
use std::{
    cmp::Reverse,
    collections::{BTreeMap, BinaryHeap, HashMap, HashSet},
    sync::Arc,
};
use tonic::Status;

const HOT_LIMIT: usize = 4096;

// 首字节是本场不可复用的玩家编号，余下是原始命令号。保留大小写和 UUID 格式，不能让哈希碰撞误判命令。
type Id = [u8; 51];
fn identity(index: u8, command: &str) -> Id {
    let mut key = [0; 51];
    key[0] = index;
    key[1..=command.len()].copy_from_slice(command.as_bytes());
    key
}

struct Hot {
    key: Arc<Id>,
    accepted: i64,
    size: usize,
    result: Bytes,
}

#[derive(Default)]
pub(super) struct History {
    // 去重索引与过期堆共享同一份原始命令号；恢复时玩家分组，跨玩家未必按时间排序。
    seen: HashMap<Arc<Id>, (i64, u8)>,
    expiry: BinaryHeap<Reverse<(i64, Arc<Id>)>>,
    hot: BTreeMap<i64, Hot>,
    bytes: usize,
}

impl History {
    fn prune_hot(&mut self, now: i64) {
        while self.hot.first_key_value().is_some_and(|(_, old)| {
            self.hot.len() > HOT_LIMIT
                || self.bytes > MAX_RECEIPT_BYTES
                || now - old.accepted >= 8000
        }) {
            if let Some((_, old)) = self.hot.pop_first() {
                self.bytes -= old.size;
            }
        }
    }

    pub fn clear_expired(&mut self, now: i64) {
        self.prune_hot(now);
        while self
            .expiry
            .peek()
            .is_some_and(|Reverse((at, _))| now - at >= 75_000)
        {
            if let Some(Reverse((_, key))) = self.expiry.pop() {
                self.seen.remove(&key);
            }
        }
    }

    pub fn full(&self) -> bool {
        self.seen.len() >= MAX_RECEIPTS
    }

    // 记录在读取时按毫秒校验，空闲回收按整秒合并，避免为每次点击单独唤醒。
    pub fn next_expiry(&self) -> Option<i64> {
        let hot = self
            .hot
            .first_key_value()
            .map(|(_, item)| item.accepted + 8000);
        let cold = self.expiry.peek().map(|Reverse((at, _))| at + 75_000);
        hot.into_iter()
            .chain(cold)
            .min()
            .map(|at| (at + 999) / 1000 * 1000)
    }

    pub fn get(&self, index: u8, id: &str, now: i64) -> Option<(i64, i32, Option<Bytes>)> {
        let key = identity(index, id);
        let &(seq, slot) = self.seen.get(&key)?;
        let result = self
            .hot
            .get(&seq)
            .filter(|entry| *entry.key == key && now - entry.accepted < 8000)
            .map(|entry| entry.result.clone());
        Some((seq, i32::from(slot), result))
    }

    pub fn insert(&mut self, index: u8, receipt: Receipt, now: i64) {
        let key = Arc::new(identity(index, &receipt.command_id));
        self.seen.insert(
            key.clone(),
            (receipt.seq, (receipt.y * 5 + receipt.x) as u8),
        );
        self.expiry
            .push(Reverse((receipt.accepted_at_ms, key.clone())));
        if !receipt.result.is_empty() && receipt.accepted_at_ms > now - 8000 {
            let size = receipt.encoded_len();
            self.bytes += size;
            self.hot.insert(
                receipt.seq,
                Hot {
                    key,
                    accepted: receipt.accepted_at_ms,
                    size,
                    result: receipt.result,
                },
            );
            self.prune_hot(now);
        }
    }

    pub fn restore(
        &mut self,
        index: u8,
        member: &mut BattleMember,
        committed: i64,
        now: i64,
    ) -> Result<(), Status> {
        let receipts = &mut member.receipts;
        receipts.retain(|r| r.accepted_at_ms > now - 75_000);
        if receipts.len() + self.seen.len() > MAX_RECEIPTS {
            return Err(Status::resource_exhausted("回执超过单房容量"));
        }
        let mut ids = HashSet::new();
        let mut last = 0;
        for receipt in receipts.iter() {
            if receipt.seq <= last
                || receipt.seq > committed
                || receipt.accepted_at_ms > now + 10_000
                || !ids.insert(receipt.command_id.as_str())
                || !valid_command(&receipt.command_id, receipt.accepted_at_ms)
                || !(0..5).contains(&receipt.x)
                || !(0..5).contains(&receipt.y)
            {
                return Err(Status::invalid_argument("恢复的命令编号或目标无效"));
            }
            last = receipt.seq;
            if !receipt.result.is_empty()
                && (self.hot.contains_key(&receipt.seq)
                    || !ClickAck::decode(receipt.result.clone()).is_ok_and(|ack| {
                        ack.command_id == receipt.command_id
                            && ack.accepted_seq == Some(receipt.seq)
                            && ack
                                .part_state_deltas
                                .first()
                                .is_some_and(|part| part.x == receipt.x && part.y == receipt.y)
                    }))
            {
                return Err(Status::invalid_argument("恢复的攻击回执无效"));
            }
        }
        for mut receipt in std::mem::take(receipts) {
            // 从安装大包中拆出回执，避免一条历史重放引用整份房间快照。
            if !receipt.result.is_empty() {
                receipt.result = Bytes::copy_from_slice(&receipt.result);
            }
            self.insert(index, receipt, now);
        }
        Ok(())
    }
}
