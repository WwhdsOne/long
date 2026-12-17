fn main() -> Result<(), Box<dyn std::error::Error>> {
    for file in ["combat.proto", "room.proto"] {
        println!("cargo:rerun-if-changed=../proto/room/v1/{file}");
    }
    tonic_prost_build::configure()
        .build_client(false)
        .compile_protos(&["../proto/room/v1/room.proto"], &["../proto"])?;
    Ok(())
}
