//! 单房间单线程，管理流和直连战斗流分别使用私有 Unix 套接字。
mod direct;
mod runtime;
mod websocket;

use direct::CONTROL_LIMIT;
use long_room::pb::{Owner, direct_server::DirectServer, room_server::RoomServer};
use runtime::{MAX_FRAME, Runtime};
use std::{
    env, fs, io,
    os::unix::fs::{FileTypeExt, MetadataExt},
    path::PathBuf,
    time::Duration,
};
use tokio::{
    net::UnixListener,
    signal::unix::{SignalKind, signal},
};
use tokio_stream::wrappers::UnixListenerStream;
use tonic::transport::Server;

struct SocketGuard {
    path: PathBuf,
    metadata: fs::Metadata,
}

impl Drop for SocketGuard {
    fn drop(&mut self) {
        if let Ok(file) = fs::symlink_metadata(&self.path)
            && file.file_type().is_socket()
            && self.metadata.dev() == file.dev()
            && self.metadata.ino() == file.ino()
        {
            let _ = fs::remove_file(&self.path);
        }
    }
}

fn parse_args(mut args: impl Iterator<Item = String>) -> Result<(PathBuf, Owner), &'static str> {
    let usage = "用法 long-room <套接字绝对路径> <房间号> <代次> <实例编号>";
    let path = PathBuf::from(args.next().ok_or(usage)?);
    let room_id = args.next().ok_or(usage)?;
    let epoch = args
        .next()
        .ok_or(usage)?
        .parse::<u64>()
        .map_err(|_| usage)?;
    let instance_id = args.next().ok_or(usage)?;
    if !path.is_absolute()
        || !room_id
            .parse::<u32>()
            .is_ok_and(|n| n > 0 && n.to_string() == room_id)
        || epoch == 0
        || instance_id.len() != 32
        || !instance_id
            .bytes()
            .all(|b| matches!(b, b'0'..=b'9' | b'a'..=b'f'))
        || args.next().is_some()
    {
        return Err(usage);
    }
    Ok((
        path,
        Owner {
            room_id,
            epoch,
            instance_id,
        },
    ))
}

fn bind(path: PathBuf) -> io::Result<(UnixListener, SocketGuard)> {
    let listener = UnixListener::bind(&path)?;
    let metadata = fs::symlink_metadata(&path)?;
    let guard = SocketGuard { path, metadata };
    if guard.metadata.mode() & 0o777 != 0o600 {
        return Err(io::Error::new(
            io::ErrorKind::PermissionDenied,
            "房间套接字权限必须为 0600",
        ));
    }
    Ok((listener, guard))
}

#[tokio::main(flavor = "current_thread")]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let (path, owner) = parse_args(env::args().skip(1))?;
    let mut term = signal(SignalKind::terminate())?;
    let mut interrupt = signal(SignalKind::interrupt())?;

    // SAFETY: 单线程专用进程，仅在启动时收紧权限，不影响父进程。
    unsafe { libc::umask(0o177) };
    let battle_path = env::var_os("LONG_BATTLE_SOCKET")
        .map(PathBuf::from)
        .unwrap_or_else(|| path.with_file_name("battle.sock"));
    let (listener, _guard) = bind(path)?;
    let (ws, _ws_guard) = bind(battle_path)?;
    let runtime = Runtime::new(owner);
    let battle = runtime.battle();
    let direct = DirectServer::new(battle.clone())
        .max_decoding_message_size(CONTROL_LIMIT)
        .max_encoding_message_size(CONTROL_LIMIT);
    let service = RoomServer::new(runtime.clone())
        .max_decoding_message_size(MAX_FRAME)
        .max_encoding_message_size(MAX_FRAME);
    let shutdown = runtime.clone();
    let server = Server::builder()
        .max_concurrent_streams(6)
        .http2_max_header_list_size(8192)
        .initial_stream_window_size(64 * 1024)
        .initial_connection_window_size(128 * 1024)
        .add_service(service)
        .add_service(direct)
        .serve_with_incoming_shutdown(UnixListenerStream::new(listener), async move {
            shutdown.stopped().await;
        });

    tokio::pin!(server);
    tokio::select! {
        result = &mut server => return result.map_err(Into::into),
        result = websocket::serve(ws, battle.clone()) => return result.map_err(Into::into),
        result = battle.timers() => return result.map_err(Into::into),
        _ = term.recv() => runtime.stop(),
        _ = interrupt.recv() => runtime.stop(),
        _ = runtime.stopped() => {}
    }
    // 排空回复，避免异常客户端长时间持有旧进程。
    if let Ok(result) = tokio::time::timeout(Duration::from_secs(1), server).await {
        result?;
    }
    Ok(())
}
