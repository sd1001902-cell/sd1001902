# 05 统一候选 · 2026-12-29

[Claude 入口](../../../CLAUDE.md) · [Codex 入口](../../../AGENTS.md) · [协作手册](README.md) · [发布清单](RELEASE.md) · [整合前盘点](BOARD.md)

## 范围

主线基线 `657c33d7`，原入口 `ff84d7ce9a9c`。候选分支 `codex/kh-integration-1229`，当前构建 `94eabe6495d2`。用户已授权在回归后推送。候选同步、主线合入和正式服读回分别记录。上一次本地盘点中的暂不发布决定仅适用于该阶段。

| 交接来源 | 已整合到哪里 | 与其他分支的边界 |
| --- | --- | --- |
| `500ba086` | 南境和涿鹿的地图、任务、地形和测试 | 逐文件核对野外组 356 项，井下边界已经包含。保留新版 8–9 级推荐和按需加载 |
| `4d1de22f`、`af74c3c4` | 男女六职业、旧角色补选、装备显示、人物动作及测试 | 玩家取消种族加成，性别只影响外观。保留双阵营与非玩家角色设定。南境景物沿用角色组的适配 |
| `bb9fac8b`、`807821aa` | 骑乘比例、战斗挂点、南境骑姿，凶水、石庭、玄宫与流波地图 | 保留主线团本渲染、预警、完整地图依赖及水深遮挡 |
| `0a7533f6` | 幽都山十八区独立试玩 | 修复裁掉第四章后缺少涿鹿场景依赖，以及新版战士画笔与滑翔姿势不匹配 |
| `ee438782`、`5c3504af` | 凶水泽寻怪、近战、巡逻与镇压 | 在东岸树根外微调驻点，保留美术和目标组编制 |
| `1bcebcb2` | 北极天柜的奖励、破茧与镇压 | 与 `d4257e8f` 合并。保留增援，调整驻点及浅沟，让陵鱼留在水域内 |
| `5285ff90` | 星陨遗迹的奖励、远程、自由路线 | 西线因新碰撞少拉怪，调整四组站位。三层矿洞 62% → 81%，直穿 73% → 82%，验收线不变 |
| `13cffdb2` | 黑水玄宫跟队、走位与驻军 | 跟队逻辑限全宫，保留石庭和原有挡药机制 |
| `6f66fd25`、`bb9fac8b` | 流波全境与潮汐专项 | 另加与其他四图一致的 20 层自动复验。三地样图可单独构建 |

短哈希标识开发机的来源快照，部分只存在于原开发分支。已按文件合入最终差异。保留手写交接内容与专项测试，未上传本机临时存档、浏览器目录、个人路径或聊天入口。生成物从合并后的源码重新构建。

## 如何进入

- [游戏入口](../../../kaihuang-demo/party05/index.html)使用正式存档流程。玩家建角、旧角色补选、南境、涿鹿、角色动作和骑乘从此入口验收。
- [地图试玩](../../../kaihuang-demo/party05/preview/index.html)包含幽都山和五张独立秘境。每张图单独加载，使用临时角色，刷新重开。战利品和进度不会写回正式角色。新版地图尚未替换正式存档中的秘境与第三章，接入时需另验进退本、掉落、返程和旧进度。
- [各组初始任务](BOARD.md)是整合前快照，不能用于判断此次部署。后续协作以本页、最新提交和[登记快照](tasks.json)为准。

## 复测方法

Node 24，依赖按 [05 说明](../../../kaihuang-demo/party05/README.md)准备。仓库根目录运行以下命令。全量清单会为每项创建临时目录，输出用例、退出码、耗时和入口指纹。使用临时角色，不接触真实存档。

```sh
node docs/kaihuang/team/regression.cjs --list
node docs/kaihuang/team/regression.cjs --jobs=3
node --test docs/kaihuang/team/desk.test.cjs
node .github/scripts/kaihuang-sync.test.cjs
node .github/scripts/kaihuang-sync.cjs --check
```

05 目录的补充复验包括下列命令。各自的 README 还包含场景和浏览器操作。烘图与构建分开，发布包在六张全图分别完成构建后生成。发行校验核对临时存储、离线网络策略、入口版本、字节数和 SHA-256。开发时不能手改发行文件。

```sh
node build.cjs --check
node tests/player-sex-test.cjs index.html --motion
node tests/river-road-run.cjs index.html seal
node tests/river-road-run.cjs index.html star
node tests/star-scenes-browser.cjs index.html
node tests/leveling-sim.cjs index.html all 5019 seal --check
node tests/leveling-sim.cjs index.html all 22041 star --check
node preview/xiong/balance.cjs auto main
node preview/tiangui/weekly-test.cjs auto --jsonl
node preview/starfall/weekly-test.cjs --jsonl
node preview/palace/weekly-test.cjs --jsonl
node preview/liubo-full/weekly-test.cjs --jsonl
node preview/pack-release.cjs
node preview/pack-release.cjs --check
```

封星和逐星各用战士、法师、猎人，逐星猎人额外用 `KH_QING_NO_SWAP=1` 对照。秘境采用 20 层普通 T3、一阶核心、熟练度 11，五队八周，各图 40 趟。无指路自动实走，通关和 12 分钟限时分开。熟练手动仍须单独验证。

## 本轮验收

构建、六份独立单文件的内容校验和双阵营野外实走通过。完整回归、秘境五队八周与浏览器复测进行中。这里记录候选进度，最终以主线核验记录为准。
