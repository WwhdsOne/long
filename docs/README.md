# 项目文档索引

当前运行方式与开发命令见[项目入口](../README.md)，协作规则见 [AGENTS.md](../AGENTS.md)。浏览器直连 Rust/Tokio 战斗房间，Go 处理准入、同步和结算。宿主机执行器按房间启动容器。

## 房间服务化

1. [单机运维与回退](./operations/单机战斗房间运维.md)说明开关房间、约 1 GB 的资源预算、发布验收、恢复规则及隔离测试。
2. [战斗会话与场间选择规则](./implementation/room-services/战斗会话与场间选择规则.md)定义移除挂机和体力、战斗锁、场间 30 秒选择和统一清退。
3. [直连架构和七阶段交付](./implementation/room-services/README.md)说明 gRPC-Web 双向流、准入票据、5 秒检查点、技能与连击恢复，以及 Go 和 Redis 何时参与。
4. [单机中间件取舍与配置热更新](./architecture/2026-12-14-中间件取舍与配置热更新方案.md)说明 YAML、生效时机、回滚和后续后台发布设想。
5. [直连战斗与检查点实测](./reports/2026-12-18-直连战斗与检查点实测.md)说明两种延迟、Redis 往返、九房故障、浏览器核验和容量建议，附[逐轮数据](./reports/2026-12-18-直连战斗隔离压测.csv)。
6. [玩家实时通信的早期设计](./archive/architecture/2026-12-14-房间gRPC与玩家实时通信方案.md)、[七阶段原案](./archive/implementation/room-services/README.md)和[首版逐击同步实测](./archive/reports/2026-12-17-Rust战斗房间上线与性能实测.md)仅供历史对照。
7. [增量编解码与前端状态合并](./architecture/2026-12-14-战斗增量编解码与前端状态合并优化方案.md)保留编解码对照、前端合并策略与后续评估方法。

11 月 4 日的[战斗热状态与房间分片](./archive/architecture/2026-11-04-战斗热状态内存化与房间分片演进方案.md)及[房间内存战斗与总后台数据面](./archive/architecture/2026-11-04-房间内存战斗与总后台数据面方案.md)与[初版性能评估](./archive/reports/2026-12-14-战斗性能与Rust房间服务评估.md)已归档。[首次审核与估算](./archive/reports/2026-11-05-房间架构方案审核与工期评估.md)仅供追溯。

## 开发参考与策划

| 主题 | 入口 |
| --- | --- |
| 战斗计算 | [V2 伤害链路](./developer-reference/2026-04-30-V2伤害计算链路总览.md) · [天赋数值](./developer-reference/2026-04-30-天赋技能数值总览.md) · [V2 补丁记录](./reports/2026-05-04-V2天赋系统补丁记录.md) |
| 天赋策划 | [天赋 V2](./designs/2026-04-30-天赋系统数值策划案-V2.0.md) · [魔法系列](./designs/2026-05-08-魔法系列天赋策划案.md) · [破甲树平衡](./designs/2026-05-11-破甲树40%口径平衡修复.md) |
| 装备 | [稀有度与成长规范](./specs/2026-04-23-装备稀有度与成长数值规范.md) · [掉落链路](./developer-reference/2026-04-27-装备掉落事件链路.md) · [铭刻与词条策划](./designs/2026-05-10-装备铭刻与词条系统策划案.md) |
| 战斗界面 | [伤害动画优先级](./implementation/2026-04-29-伤害动画解析优先级.md) · [部位面板复用](./developer-reference/2026-04-29-BattlePage部位状态面板复用说明.md) · [特效清单与像素约束](./effects/) · [演示页面](./demos/) |
| 本地排查 | [点击延迟脚本](./developer-reference/2026-05-06-local-click-latency-脚本使用说明.md) · [全部开发参考](./developer-reference/) |

## 待评审

- [官方客户端与挑战令牌](./architecture/2026-05-05-实时点击官方客户端接入与挑战令牌方案.md)、[房间开放时间规则](./architecture/2026-05-07-房间开放时间规则与责任链设计.md)、[鼠标轨迹风控](./architecture/2026-05-09-20Hz鼠标轨迹保守组合风控方案.md)保留为候选设计。
- 独立玩法讨论见[创意总结](./法环同人版_Brainstorm全量总结_2026-05-12.md)和[第二次设计讨论](./法环同人版设计讨论_2026-05-12.md)。

## 归档与维护

[历史归档](./archive/)集中保存已完成、已被替代或废弃的记录。查阅时可按原分类和日期定位，现行实现以代码、测试及当前规范为准。

- [架构方案](./archive/architecture/) · [实施记录](./archive/implementation/) · [历史设计规格](./archive/superpowers/specs/)
- [策划](./archive/designs/) · [开发参考](./archive/developer-reference/) · [历史规范](./archive/specs/)
- [报告与性能实验](./archive/reports/) · [服务器与迁移记录](./archive/operations/) · [版本公告](./archive/announcements/)

新文档放入现有分类目录，正式文档在这里补充入口。归档时保留子目录层次，同步更新引用。修改开发参考的路径前，先检查测试是否直接读取原文件。
