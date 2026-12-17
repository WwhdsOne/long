pub mod pb {
    tonic::include_proto!("room.v1");
}

pub mod realtime {
    tonic::include_proto!("realtime");
}

pub mod combat;
