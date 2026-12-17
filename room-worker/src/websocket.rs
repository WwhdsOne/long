//! grpc-websockets 仅负责把二进制帧接入 Battle.Play，不对外暴露管理服务。
use crate::direct::BattleRoom;
use futures_util::{SinkExt, StreamExt};
use http_body::Frame;
use http_body_util::StreamBody;
use long_room::realtime::{BattleInput, BattleOutput, battle_server::Battle};
use prost::{Message, bytes::Bytes};
use std::{convert::Infallible, io, sync::Arc, time::Duration};
use tokio::{
    net::{UnixListener, UnixStream},
    sync::{OwnedSemaphorePermit, Semaphore, mpsc},
    time::{Instant, timeout},
};
use tokio_stream::wrappers::ReceiverStream;
use tokio_tungstenite::{
    WebSocketStream, accept_hdr_async_with_config,
    tungstenite::{
        Message as Ws,
        handshake::server::{ErrorResponse, Request, Response},
        http::{HeaderValue, StatusCode},
        protocol::WebSocketConfig,
    },
};
use tonic::{Code, Streaming, codec::BufferSettings};
use tonic_prost::ProstCodec;

type Socket = WebSocketStream<UnixStream>;
const PROTOCOL: &str = "grpc-websockets";
const INPUT_LIMIT: usize = 2048;
const HANDSHAKE: Duration = Duration::from_secs(4);
const WRITE_TIMEOUT: Duration = Duration::from_secs(2);

pub async fn serve(listener: UnixListener, room: BattleRoom) -> io::Result<()> {
    let slots = Arc::new(Semaphore::new(256));
    let handshakes = Arc::new(Semaphore::new(32));
    let path: Arc<str> = format!("/battle/{}/realtime.Battle/Play", room.id()).into();
    loop {
        let (stream, _) = listener.accept().await?;
        let (Ok(slot), Ok(pending)) = (
            slots.clone().try_acquire_owned(),
            handshakes.clone().try_acquire_owned(),
        ) else {
            continue;
        };
        let (room, path) = (room.clone(), path.clone());
        tokio::spawn(async move {
            let _slot = slot;
            if let Ok(Ok(ws)) = timeout(HANDSHAKE, handshake(stream, path)).await {
                let _ = exchange(ws, room, Some(pending)).await;
            }
        });
    }
}

fn allowed(req: &Request, path: &str) -> bool {
    if req.uri().path() != path || req.uri().query().is_some() {
        return false;
    }
    let headers = req.headers();
    let Ok(host) = headers.get("host").map_or(Ok(""), HeaderValue::to_str) else {
        return false;
    };
    if host.is_empty()
        || headers.get_all("host").iter().count() != 1
        || headers.get_all("origin").iter().count() > 1
    {
        return false;
    }
    if let Some(origin) = headers.get("origin") {
        let Ok(origin) = origin.to_str() else {
            return false;
        };
        if !origin
            .strip_prefix("https://")
            .or_else(|| origin.strip_prefix("http://"))
            .is_some_and(|o| o.eq_ignore_ascii_case(host))
        {
            return false;
        }
    }
    headers.get_all("sec-websocket-protocol").iter().any(|v| {
        v.to_str()
            .is_ok_and(|s| s.split(',').any(|p| p.trim() == PROTOCOL))
    })
}

async fn handshake(stream: UnixStream, path: Arc<str>) -> Result<Socket, ()> {
    let config = WebSocketConfig::default()
        .read_buffer_size(2048)
        .write_buffer_size(0)
        .max_write_buffer_size(128 * 1024)
        .max_message_size(Some(INPUT_LIMIT + 6))
        .max_frame_size(Some(INPUT_LIMIT + 6));
    let mut ws = accept_hdr_async_with_config(
        stream,
        #[allow(clippy::result_large_err)]
        move |req: &Request, mut response: Response| {
            if !allowed(req, &path) {
                let mut deny = ErrorResponse::new(None);
                *deny.status_mut() = StatusCode::FORBIDDEN;
                return Err(deny);
            }
            response
                .headers_mut()
                .insert("sec-websocket-protocol", HeaderValue::from_static(PROTOCOL));
            Ok(response)
        },
        Some(config),
    )
    .await
    .map_err(|_| ())?;
    let Some(Ok(Ws::Binary(headers))) = ws.next().await else {
        return Err(());
    };
    let metadata = std::str::from_utf8(&headers).map_err(|_| ())?;
    if !metadata.is_ascii()
        || !metadata.lines().any(|line| {
            line.split_once(':').is_some_and(|(name, value)| {
                name.eq_ignore_ascii_case("content-type")
                    && matches!(
                        value.trim(),
                        "application/grpc-web+proto" | "application/grpc-web"
                    )
            })
        })
    {
        return Err(());
    }
    send(
        &mut ws,
        headers_frame(b"content-type: application/grpc-web+proto\r\n"),
    )
    .await?;
    Ok(ws)
}

fn headers_frame(data: &[u8]) -> Ws {
    let mut buf = Vec::with_capacity(5 + data.len());
    buf.push(0x80);
    buf.extend_from_slice(&(data.len() as u32).to_be_bytes());
    buf.extend_from_slice(data);
    Ws::Binary(buf.into())
}

fn message_frame(message: &BattleOutput) -> Result<Ws, ()> {
    let size = message.encoded_len();
    if size > 96 * 1024 {
        return Err(());
    }
    let mut buf = Vec::with_capacity(size + 5);
    buf.push(0);
    buf.extend_from_slice(&(size as u32).to_be_bytes());
    message.encode(&mut buf).map_err(|_| ())?;
    Ok(Ws::Binary(buf.into()))
}

async fn send(ws: &mut Socket, msg: Ws) -> Result<(), ()> {
    timeout(WRITE_TIMEOUT, ws.send(msg))
        .await
        .map_err(|_| ())?
        .map_err(|_| ())
}

async fn exchange(
    mut ws: Socket,
    room: BattleRoom,
    mut pending: Option<OwnedSemaphorePermit>,
) -> Result<(), ()> {
    let (tx, rx) = mpsc::channel::<Result<Frame<Bytes>, Infallible>>(1);
    let mut input = Some(tx);
    let stream = Streaming::new_request(
        ProstCodec::<BattleOutput, BattleInput>::raw_decoder(BufferSettings::new(2048, 2048)),
        StreamBody::new(ReceiverStream::new(rx)),
        None,
        Some(INPUT_LIMIT),
    );
    let mut output = room
        .play(tonic::Request::new(stream))
        .await
        .map_err(|_| ())?
        .into_inner();
    let mut ping = tokio::time::interval(Duration::from_secs(15));
    ping.tick().await;
    let mut last_read = Instant::now();
    let mut window = last_read;
    let mut count = 0u32;
    let code = loop {
        tokio::select! {
            biased;
            item = output.next() => match item {
                Some(Ok(msg)) => {
                    // 第一条响应意味着已消费入场票据。仅完成 HTTP 升级仍占握手额度。
                    pending.take();
                    send(&mut ws, message_frame(&msg)?).await?;
                }
                Some(Err(e)) => break e.code(),
                None => break Code::Ok,
            },
            frame = ws.next() => {
                let Some(Ok(frame)) = frame else {return Err(())};
                last_read = Instant::now();
                if window.elapsed() >= Duration::from_secs(1) {
                    window = last_read;
                    count = 0;
                }
                count += 1;
                if count > 160 {
                    break Code::ResourceExhausted;
                }
                match frame {
                    Ws::Binary(data) if data.as_ref() == [1] => { input.take(); }
                    Ws::Binary(data) if data.len() >= 6 && data[0] == 0 && data[1] == 0
                        && data[2..6] == ((data.len() - 6) as u32).to_be_bytes() => {
                        let Some(tx) = input.as_ref() else {break Code::InvalidArgument};
                        // 第一个字节是浏览器传输层控制位。保留 gRPC 长度头供 tonic 解析。
                        // 网络合包时最多暂存下一条，等待本连接的消费端腾出位置，不阻塞其他玩家。
                        if tx.send(Ok(Frame::data(data.slice(1..)))).await.is_err() {
                            input.take();
                        }
                    }
                    Ws::Ping(_) | Ws::Pong(_) => {}
                    Ws::Close(_) => return Ok(()),
                    _ => break Code::InvalidArgument,
                }
            }
            _ = ping.tick() => {
                if last_read.elapsed() >= Duration::from_secs(45) {
                    break Code::DeadlineExceeded;
                }
                send(&mut ws, Ws::Ping(Bytes::new())).await?;
            }
        }
    };
    send(
        &mut ws,
        headers_frame(format!("grpc-status: {}\r\n", code as i32).as_bytes()),
    )
    .await?;
    send(&mut ws, Ws::Close(None)).await
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::direct::tests::{click, install, invite, lease, owner};
    use crate::runtime::now_ms;
    use long_room::pb::{CheckpointAck, CheckpointRequest, direct_server::Direct};
    use long_room::realtime::{battle_input::Body as Input, battle_output::Body as Output};
    use tokio_tungstenite::{client_async_with_config, tungstenite::client::IntoClientRequest};

    const PATH: &str = "/battle/2/realtime.Battle/Play";

    fn request() -> ClientRequest {
        let mut req = format!("ws://localhost:5173{PATH}")
            .into_client_request()
            .unwrap();
        req.headers_mut()
            .insert("sec-websocket-protocol", HeaderValue::from_static(PROTOCOL));
        req.headers_mut()
            .insert("origin", HeaderValue::from_static("http://localhost:5173"));
        req
    }
    type ClientRequest = tokio_tungstenite::tungstenite::http::Request<()>;

    async fn open(room: &BattleRoom) -> Socket {
        let (server, client) = UnixStream::pair().unwrap();
        let room = room.clone();
        tokio::spawn(async move {
            let socket = handshake(server, PATH.into()).await.unwrap();
            let _ = exchange(socket, room, None).await;
        });
        let cfg = WebSocketConfig::default()
            .read_buffer_size(2048)
            .write_buffer_size(0);
        let (mut client, resp) = client_async_with_config(request(), client, Some(cfg))
            .await
            .unwrap();
        assert_eq!(resp.headers()["sec-websocket-protocol"], PROTOCOL);
        client
            .send(Ws::Binary(Bytes::from_static(
                b"content-type: application/grpc-web+proto\r\nx-grpc-web: 1\r\n",
            )))
            .await
            .unwrap();
        assert_eq!(
            read(&mut client).await,
            headers_frame(b"content-type: application/grpc-web+proto\r\n")
        );
        client
    }

    async fn read(ws: &mut Socket) -> Ws {
        timeout(Duration::from_secs(2), ws.next())
            .await
            .unwrap()
            .unwrap()
            .unwrap()
    }

    async fn send_input(ws: &mut Socket, body: Input) {
        let input = BattleInput { body: Some(body) };
        let mut data = vec![0, 0];
        data.extend_from_slice(&(input.encoded_len() as u32).to_be_bytes());
        input.encode(&mut data).unwrap();
        ws.send(Ws::Binary(data.into())).await.unwrap();
    }

    async fn response(ws: &mut Socket) -> Output {
        let Ws::Binary(data) = read(ws).await else {
            panic!("缺少 Protobuf 二进制响应")
        };
        assert_eq!(data[0], 0);
        assert_eq!(data[1..5], ((data.len() - 5) as u32).to_be_bytes());
        BattleOutput::decode(data.slice(5..)).unwrap().body.unwrap()
    }

    #[tokio::test]
    async fn websocket_stream_deals_damage_and_kill_waits_for_direct_confirm() {
        let now = now_ms();
        let room = BattleRoom::new(owner());
        room.renew(tonic::Request::new(lease(now))).await.unwrap();
        room.install(tonic::Request::new(install(20, now)))
            .await
            .unwrap();
        room.invite(tonic::Request::new(invite("A", "ticket", now)))
            .await
            .unwrap();
        let mut client = open(&room).await;
        send_input(&mut client, Input::Ticket("ticket".into())).await;
        assert!(
            matches!(response(&mut client).await,Output::Snapshot(s) if s.accepted_seq==10 && s.committed_seq==10)
        );
        assert!(matches!(response(&mut client).await,Output::Rank(r) if r.count==0));
        let mut duplicate = open(&room).await;
        send_input(&mut duplicate, Input::Ticket("ticket".into())).await;
        assert!(
            matches!(response(&mut duplicate).await,Output::Error(e) if e.code=="INVALID_TICKET")
        );
        send_input(&mut client, Input::Click(click("A", now))).await;
        assert!(
            matches!(response(&mut client).await,Output::Ack(ack) if ack.boss_damage==10 && ack.accepted_seq==Some(11))
        );
        send_input(&mut client, Input::Click(click("A", now + 1))).await;
        let req = CheckpointRequest {
            owner: Some(owner()),
            boss_id: "首领".into(),
            freeze: false,
        };
        let batch = timeout(
            Duration::from_millis(500),
            room.next(tonic::Request::new(req)),
        )
        .await
        .unwrap()
        .unwrap()
        .into_inner();
        assert_eq!(batch.current_hp, 0);
        assert_eq!(batch.seq, 12);
        assert!(
            timeout(Duration::from_millis(10), client.next())
                .await
                .is_err()
        );
        room.confirm(tonic::Request::new(CheckpointAck {
            owner: Some(owner()),
            boss_id: "首领".into(),
            seq: 12,
        }))
        .await
        .unwrap();
        assert!(
            matches!(response(&mut client).await,Output::Ack(ack) if ack.committed_seq==Some(12))
        );
        assert!(
            matches!(response(&mut client).await,Output::Delta(delta) if delta.full && delta.runtime.as_ref().unwrap().current_hp==0)
        );
        client
            .send(Ws::Binary(Bytes::from_static(&[1])))
            .await
            .unwrap();
        assert_eq!(
            read(&mut client).await,
            headers_frame(b"grpc-status: 0\r\n")
        );
    }

    #[tokio::test]
    async fn coalesced_attacks_keep_their_order() {
        let now = now_ms();
        let room = BattleRoom::new(owner());
        room.renew(tonic::Request::new(lease(now))).await.unwrap();
        room.install(tonic::Request::new(install(1000, now)))
            .await
            .unwrap();
        room.invite(tonic::Request::new(invite("A", "burst", now)))
            .await
            .unwrap();
        let mut client = open(&room).await;
        send_input(&mut client, Input::Ticket("burst".into())).await;
        assert!(matches!(response(&mut client).await, Output::Snapshot(_)));
        assert!(matches!(response(&mut client).await, Output::Rank(_)));
        for n in 0..16 {
            send_input(&mut client, Input::Click(click("A", now + n))).await;
        }
        for n in 0..16 {
            assert!(matches!(response(&mut client).await,Output::Ack(ack) if ack.click_count==n+1));
        }
    }

    #[tokio::test]
    async fn room_drain_disconnects_the_battle_stream_and_rejects_new_attack() {
        use long_room::pb::room_server::Room;
        let now = now_ms();
        let runtime = crate::runtime::Runtime::new(owner());
        let room = runtime.battle();
        room.renew(tonic::Request::new(lease(now))).await.unwrap();
        room.install(tonic::Request::new(install(20, now)))
            .await
            .unwrap();
        room.invite(tonic::Request::new(invite("A", "drain", now)))
            .await
            .unwrap();
        let mut client = open(&room).await;
        send_input(&mut client, Input::Ticket("drain".into())).await;
        assert!(matches!(response(&mut client).await, Output::Snapshot(_)));
        assert!(matches!(response(&mut client).await, Output::Rank(_)));
        let status = runtime
            .drain(tonic::Request::new(owner()))
            .await
            .unwrap()
            .into_inner();
        assert!(!status.ready);
        assert_eq!(status.boss_id, "首领");
        assert_eq!(status.committed_seq, 10);
        assert_eq!(
            read(&mut client).await,
            headers_frame(b"grpc-status: 0\r\n")
        );
        assert_eq!(
            room.invite(tonic::Request::new(invite("A", "2", now)))
                .await
                .unwrap_err()
                .code(),
            Code::Unavailable
        );
        assert!(room.renew(tonic::Request::new(lease(now))).await.is_err());
    }

    // 客户端和服务端共用同一线程。测量 Unix 套接字、gRPC 编解码、房间计算与检查点编码。
    // 每个客户端同一时刻只发一条，令客户端的排队开销与 socket 往返时间都计入延迟。
    #[tokio::test]
    #[ignore = "仅用于显式运行的 Rust 房间极限测试"]
    async fn load_battle_streams() {
        let clients = 256;
        let rounds = 120;
        let now = now_ms();
        let room = BattleRoom::new(owner());
        room.renew(tonic::Request::new(lease(now))).await.unwrap();
        let mut setup = install(1_000_000_000, now);
        setup.members.clear();
        setup.committed_seq = 0;
        room.install(tonic::Request::new(setup)).await.unwrap();
        let timers = room.clone();
        tokio::spawn(async move { timers.timers().await.unwrap() });
        let mut users = Vec::with_capacity(clients);
        let start = Instant::now();
        for i in 0..clients {
            let sid = format!("{i:026}");
            let mut token = invite(&sid, &sid, now);
            token.client_id = sid.clone();
            room.invite(tonic::Request::new(token)).await.unwrap();
            let mut socket = open(&room).await;
            send_input(&mut socket, Input::Ticket(sid.clone())).await;
            assert!(matches!(response(&mut socket).await, Output::Snapshot(_)));
            assert!(matches!(response(&mut socket).await, Output::Rank(_)));
            users.push((sid, socket, Instant::now()));
        }
        let handshakes = start.elapsed();
        let mut times = Vec::with_capacity(clients * rounds);
        let mut bytes = 0;
        let mut confirmed = 0;
        let mut damage = 0;
        let mut batches = 0;
        let start = Instant::now();
        for round in 0..rounds {
            for (sid, socket, sent) in &mut users {
                *sent = Instant::now();
                send_input(socket, Input::Click(click(sid, now + round as i64))).await;
            }
            for (_, socket, sent) in &mut users {
                loop {
                    match response(socket).await {
                        Output::Ack(ack) => {
                            times.push(sent.elapsed().as_micros());
                            assert_eq!(ack.click_count, 1 + round as i64);
                            damage += ack.boss_damage;
                            break;
                        }
                        Output::Error(e) => panic!("攻击未受理 {e:?}"),
                        _ => {}
                    }
                }
            }
            if (round + 1) * clients % 4096 == 0 || round + 1 == rounds {
                let freeze = round + 1 == rounds;
                let cp = room
                    .next(tonic::Request::new(CheckpointRequest {
                        owner: Some(owner()),
                        boss_id: "首领".into(),
                        freeze,
                    }))
                    .await
                    .unwrap()
                    .into_inner();
                assert_eq!(cp.previous_seq, confirmed);
                assert_eq!(cp.seq, ((round + 1) * clients) as i64);
                assert_eq!(cp.current_hp, 1_000_000_000 - damage);
                let raw = cp.encode_to_vec();
                assert!(raw.len() < 4 << 20);
                bytes += raw.len();
                confirmed = cp.seq;
                room.confirm(tonic::Request::new(CheckpointAck {
                    owner: Some(owner()),
                    boss_id: cp.boss_id,
                    seq: cp.seq,
                }))
                .await
                .unwrap();
                batches += 1;
            }
        }
        let elapsed = start.elapsed().as_secs_f64();
        times.sort_unstable();
        let percentile = |p: usize| times[(times.len() * p).div_ceil(100) - 1];
        println!(
            "连接数 {clients}，握手总计 {handshakes:?}，受理 {confirmed}，{batches} 批次共 {bytes} 字节，吞吐 {:.0} 次/s，p50 {} µs，p95 {} µs，p99 {} µs",
            confirmed as f64 / elapsed,
            percentile(50),
            percentile(95),
            percentile(99)
        );
    }

    #[tokio::test]
    async fn reject_cross_origin_wrong_room_and_malformed_envelopes() {
        let req = request();
        assert!(allowed(&req, PATH));
        assert!(!allowed(&req, "/battle/1/realtime.Battle/Play"));
        let mut bad = req.clone();
        bad.headers_mut()
            .insert("origin", HeaderValue::from_static("http://other:5173"));
        assert!(!allowed(&bad, PATH));
        let mut bad = req.clone();
        *bad.uri_mut() = format!("{PATH}?ticket=token").parse().unwrap();
        assert!(!allowed(&bad, PATH));
        let mut bad = req.clone();
        bad.headers_mut().remove("sec-websocket-protocol");
        assert!(!allowed(&bad, PATH));
        for input in [
            vec![0, 0, 0, 0, 0, 9, 1],
            vec![0, 1, 0, 0, 0, 0],
            vec![2, 0, 0, 0, 0, 0],
        ] {
            let mut client = open(&BattleRoom::new(owner())).await;
            client.send(Ws::Binary(input.into())).await.unwrap();
            assert_eq!(
                read(&mut client).await,
                headers_frame(b"grpc-status: 3\r\n")
            );
        }
    }
}
