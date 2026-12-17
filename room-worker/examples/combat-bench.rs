//! 读取 BenchmarkRoomCombat 输出的配对帧。只用于本地发布构建基准，不参与房间进程分配。
//! cargo run --release --locked --manifest-path room-worker/Cargo.toml --example combat-bench -- /tmp/long-combat/*.pb
use long_room::{
    combat::attack,
    pb::{CombatInput, CombatOutput},
};
use prost::Message;
use std::{
    alloc::{GlobalAlloc, Layout, System},
    env, fs,
    hint::black_box,
    path::Path,
    sync::atomic::{AtomicBool, AtomicU64, Ordering::Relaxed},
    time::{Duration, Instant},
};

struct CountingAllocator;

#[global_allocator]
static ALLOCATOR: CountingAllocator = CountingAllocator;
static COUNT: AtomicBool = AtomicBool::new(false);
static BYTES: AtomicU64 = AtomicU64::new(0);
static CALLS: AtomicU64 = AtomicU64::new(0);

fn account(size: usize) {
    if COUNT.load(Relaxed) {
        CALLS.fetch_add(1, Relaxed);
        BYTES.fetch_add(size as u64, Relaxed);
    }
}

// SAFETY: 只统计分配器请求的字节数，原样转发指针和布局，不在分配路径上申请内存。
unsafe impl GlobalAlloc for CountingAllocator {
    unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
        account(layout.size());
        unsafe { System.alloc(layout) }
    }
    unsafe fn alloc_zeroed(&self, layout: Layout) -> *mut u8 {
        account(layout.size());
        unsafe { System.alloc_zeroed(layout) }
    }
    unsafe fn realloc(&self, ptr: *mut u8, layout: Layout, size: usize) -> *mut u8 {
        account(size);
        unsafe { System.realloc(ptr, layout, size) }
    }
    unsafe fn dealloc(&self, ptr: *mut u8, layout: Layout) {
        unsafe { System.dealloc(ptr, layout) }
    }
}

fn measure<T, R>(name: &str, bytes: usize, setup: impl Fn() -> T, run: impl Fn(T) -> R) {
    // 分配单独计数，计时关闭计数。每批的输入快照在计时区间外复制。
    const BATCH: usize = 256;
    let sample = setup();
    CALLS.store(0, Relaxed);
    BYTES.store(0, Relaxed);
    COUNT.store(true, Relaxed);
    black_box(run(sample));
    COUNT.store(false, Relaxed);
    let mut data = Vec::with_capacity(BATCH);
    let mut times = [0.0; 5];
    for sample in &mut times {
        let mut elapsed = Duration::ZERO;
        let mut ops = 0;
        while elapsed < Duration::from_millis(40) {
            data.resize_with(BATCH, &setup);
            let start = Instant::now();
            for value in data.drain(..) {
                black_box(run(black_box(value)));
            }
            elapsed += start.elapsed();
            ops += BATCH;
        }
        *sample = elapsed.as_nanos() as f64 / ops as f64;
    }
    times.sort_by(f64::total_cmp);
    println!(
        "{name}\t{:.1} ns/op\t{bytes} wire-B/op\t{} B/op\t{} allocs/op",
        times[2],
        BYTES.load(Relaxed),
        CALLS.load(Relaxed)
    );
}

fn codec<M: Message + Default>(case: &str, side: &str, value: &M) {
    let data = value.encode_to_vec();
    measure(
        &format!("{case}/encode_{side}"),
        data.len(),
        || value,
        |x| x.encode_to_vec(),
    );
    measure(
        &format!("{case}/decode_{side}"),
        data.len(),
        || data.as_slice(),
        |x| M::decode(x).unwrap(),
    );
}

fn main() -> Result<(), Box<dyn std::error::Error>> {
    if cfg!(debug_assertions) {
        return Err("请使用 --release 运行基准".into());
    }
    if env::args_os().len() < 2 {
        return Err("请提供 Go 基准生成的 .pb 样本路径".into());
    }
    for file in env::args_os().skip(1) {
        let raw = fs::read(Path::new(&file))?;
        let mut data = raw.as_slice();
        let input = CombatInput::decode_length_delimited(&mut data)?;
        let expected = CombatOutput::decode_length_delimited(&mut data)?;
        if !data.is_empty() || attack(input.clone())? != expected {
            return Err(format!("样本 {file:?} 与 Go 结果不一致").into());
        }
        let case = input.boss_id.as_str();
        measure(
            &format!("{case}/compute"),
            0,
            || input.clone(),
            |x| attack(x).unwrap(),
        );
        codec(case, "input", &input);
        codec(case, "output", &expected);
    }
    Ok(())
}
