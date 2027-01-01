# 《开荒 · 山海行》协作入口

仅适用于本仓库的《开荒》。不改同仓库的其他游戏、网站或业务。Claude 和 Codex 使用同一份规范，避免各存一份数值表。用户明确下达的本次要求优先。2026-12-29 整合版已发布，授权已用完。后续发布需另有用户授权。

**开工先读[产品定位](docs/kaihuang/PROJECT.md#产品定位)。** 目标玩家是有家庭、要上班、怀念打本的魔兽老玩家。最终要让他们约上当年的朋友一起开荒。做取舍时保留战术配合，减少等人和重复准备，考虑中途离开后怎样继续。真人组队尚在研究，现有模拟补位与真人联机分开验收。

## 开始前

1. 先读 [AGENTS.md](AGENTS.md) 和 [协作手册](docs/kaihuang/team/README.md)。查看[整合与回归记录](docs/kaihuang/team/INTEGRATION.md)、[分组看板](docs/kaihuang/team/BOARD.md)、[登记快照](docs/kaihuang/team/tasks.json)。
2. 读取[设计](docs/kaihuang/PROJECT.md)、[进度](docs/kaihuang/PROGRESS.md)、[待办](docs/kaihuang/TODO.md)，按日期查[变更](docs/kaihuang/CHANGELOG.md)。玩法、地图八条与数值以设计档为准，怪物动作和比例另见[美术规范](docs/kaihuang/MONSTER-ART.md)。从 [05 目录](kaihuang-demo/party05/README.md)定位实现与测试。
3. 从 GitHub 最新 `main` 接手，在独立任务分支和目录上工作。幽都山和五个满级秘境已共用正式角色，见[六图接入与验证](docs/kaihuang/team/SIX-LIVE.md)。`live/` 在构建时引用 `preview/` 内的地图源码。修改这些文件也会改变正式游戏。旧书签只负责跳转，禁止恢复单独试玩发布流程。
4. 同一台电脑优先用共享登记工具。远程或其他机器无法共享本机锁，先按相同任务号对照 GitHub 最新登记，由总控确认交叉文件的负责人。用自有分支交付变更、提交号、范围、依赖、测试与未验项。不要同时改同一套生成文件、任务登记和公共参数。不要向共享分支强推。
5. 新做或返修小地图，按[小地图制作与验收标准](docs/kaihuang/PROJECT.md#小地图制作与验收标准)和[已验收样图](docs/kaihuang/team/map-reference/README.md)逐区复核，交双尺寸实拍和点按结果。

## 交付前

- 在 `kaihuang-demo/party05` 先执行 `node build.cjs --check`，用 `node build.cjs --find 函数名` 查源文件。按 README 构建、验证并同交源文件与对应生成物。只用临时角色，保护旧档。不要上传个人路径、凭据、真实档案、原始聊天链接和私人报告。
- 按变更范围更新四份交接档案，保留自动区域。每次游戏提交用一行中文摘要，空行后各写一行 `KH-Design:`、`KH-Test:`、`KH-Next:`。区分本地通过、已同步候选、已合入主线、线上读回。
- 按[统一发布清单](docs/kaihuang/team/RELEASE.md)交总控复验。后续专项未经用户明确授权不得合入主线或部署。
