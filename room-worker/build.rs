fn main() -> Result<(), Box<dyn std::error::Error>> {
    println!("cargo:rerun-if-changed=../backend/internal/realtimepb/realtime.proto");
    for file in ["combat.proto", "room.proto", "direct.proto"] {
        println!("cargo:rerun-if-changed=../proto/room/v1/{file}");
    }
    tonic_prost_build::configure()
        .build_client(false)
        .bytes(".room.v1.Receipt.result")
        // 两套协议共用相同的天赋状态布局，发送回执时直接使用战斗输出。
        .extern_path(".realtime.TalentCombatState", "crate::pb::CombatState")
        .extern_path(".realtime.TalentBleedState", "crate::pb::CombatBleed")
        .boxed(".realtime.BattleOutput.body.ack")
        .boxed(".realtime.BattleOutput.body.snapshot")
        .compile_protos(
            &[
                "../proto/room/v1/direct.proto",
                "../backend/internal/realtimepb/realtime.proto",
            ],
            &["../proto", "../backend/internal/realtimepb"],
        )?;
    Ok(())
}
