# 开荒 · 山海行｜变更记录

[设计](PROJECT.md) · [进度](PROGRESS.md) · [待办](TODO.md) · [变更](CHANGELOG.md)

日期按越南时间（UTC+7）记录。上方保留后续游戏提交，下方是建档前的关键节点。提交链接可用于找回对应版本。

## 后续提交

<!-- kh-head:61e52073a93be7a2fc601c16217743cdc5586a54 -->

- 2026-12-17 · [`61e52073`](https://github.com/sd1001902-cell/sd1001902/commit/61e52073a93be7a2fc601c16217743cdc5586a54) 开荒 05 · 六职业六种族与全体人形 NPC 启用融合稿
  - 设计 · 统一地图、头像、试穿、骑乘与战斗，按种族和职业区分眉眼身形，营地人物按身份换色与佩饰。保留八部位、专属武器、现有存储键和战斗属性。
  - 验证 · 426 帧、684 次取景、24 名营地人物通过。54 组属性与 10 组轨迹一致，四槽临时旧档读写结果一致。两档横屏 Chromium 离线点按、团战对照、模拟云同步及故交回归通过。
  - 当时的下一步 · 实体 iPhone 长时团战、发热、前后台恢复与骑鹿时长武器的遮挡仍待实测。

- 2026-12-16 · [`f2338156`](https://github.com/sd1001902-cell/sd1001902/commit/f23381567d0fe594bee9ae42bf5cf7a1256a1a39) 开荒 05 · 故交录，加入性格记忆、来信约队、师徒公会与久别重逢
  - 设计 · 主城及聊天进入故交录。按角色追加可选关系档，记录共同经历、师徒、结伴和久别重逢。新增分装议事、团长研习与公会切磋。保留原存档键、换机方式及三团本。
  - 验证 · 临时角色 120 天模拟、赠装回退、跨设备备份还原和离线云同步异常测试通过。WebKit 两种横屏可操作，54 组装备、10 组战斗轨迹、73 幅原画面对照一致。
  - 当时的下一步 · 在实体 iPhone 上验收持续团战、切后台及重新联网，并与电脑复查师徒、来信和公会状态的双向同步。

- 2026-12-16 · [`afdddcf4`](https://github.com/sd1001902-cell/sd1001902/commit/afdddcf4ec1ff42ce54d064f3514e7cab2aa070f) 开荒 05 · 接入原 Supabase，支持手机电脑持续同步、断网补传和冲突保护
  - 设计 · 05 采用分模块源码构建单页，保留本机主键和临时换机。新增独立云码、加密快照、并行进度选择及升级备份。
  - 验证 · 独立测试角色在原 Supabase 双向读写和补传通过。手机及电脑模拟界面与离线冲突测试通过，54 组装备、10 组轨迹、73 幅画面对比一致。
  - 当时的下一步 · 核对 Pages 发布，完成 iPhone 与电脑真机切后台及断网换机复测。

## 2026-12-16 · 发布后确认

- [上线验收](https://github.com/sd1001902-cell/sd1001902/commit/2e80eb923229af70aba9194d06cca3d5dd3e8a61)已核对原试玩链接，手机和电脑实体设备的长期复测仍在[待办](TODO.md)。
- 保留三个团本和临时换机功能。依据 [坐骑清单](../../kaihuang-demo/party05/src/player/mounts.js) 修正设计档为 13 种，早期 12 种的历史节点保留。此次交接没有变更游戏、存档或掉率。
- [原档案任务](https://github.com/sd1001902-cell/sd1001902/actions/runs/49822263695)已在云存档提交后[写回四份档案](https://github.com/sd1001902-cell/sd1001902/commit/1781555709176487b7015c249ce4c8658af93642)。本次补上按目录生成的源码索引、逐条保留的后续事项及只读一致性检查。

## 建档前的关键节点

### 2026-12-16

| 提交 | 主要变化 |
| --- | --- |
| [`4d0638d4`](https://github.com/sd1001902-cell/sd1001902/commit/4d0638d4e2ec9b8ece9db150628a46a646c76d34) | 新增首页、16 位加密换机码和本地存档恢复 |
| [`e6143739`](https://github.com/sd1001902-cell/sd1001902/commit/e614373999fb791e85b629d6507e54cb6311c5ea) | 移除调试入口，统一战斗模式切换，团本限制为手动与基础自动 |
| [`a7f55822`](https://github.com/sd1001902-cell/sd1001902/commit/a7f558226c7615dd7dbeb5b66f62220953441586) | 修复法师连珠误强化基础炎弹，焰心只作用于炎爆，保留手动施法所需法力 |
| [`9d36bfa7`](https://github.com/sd1001902-cell/sd1001902/commit/9d36bfa72ad541a7c55ea42bf2be1bc038f97aa4) | 公会自主出团、离线首领战、分装、会长任命与日报 |
| [`4d20149b`](https://github.com/sd1001902-cell/sd1001902/commit/4d20149b39b97f870f88a4a90c96d128c754e6d7) | 防止旧页面覆盖新的公会和伙伴进度 |
| [`c8e860fa`](https://github.com/sd1001902-cell/sd1001902/commit/c8e860fab94851c5730a34b8ffb2b23fe936727d) · [`eb0ac179`](https://github.com/sd1001902-cell/sd1001902/commit/eb0ac179898a632a4416a7548498aa971abef06e) | 伙伴作息、搭档记忆、邀请和组队，修复频道消息停更 |
| [`80f153a4`](https://github.com/sd1001902-cell/sd1001902/commit/80f153a419b9f885043a3f582cb58dad633bc47d) · [`991bedb5`](https://github.com/sd1001902-cell/sd1001902/commit/991bedb5c760c6bcb6e8eeb37c7a2d0bdd5b8745) | 统一职业名称，改善主城帧率、平板与桌面显示，细化首领表现 |
| [`55d1b2b5`](https://github.com/sd1001902-cell/sd1001902/commit/55d1b2b5f6319e24209a85a8aba82ac6dad1213f) | 开放永夜王庭、T3，校准 1–40 级成长 |
| [`3345ecb5`](https://github.com/sd1001902-cell/sd1001902/commit/3345ecb5253a3889a0adde15e797ba2826d73c15) · [`28d60ead`](https://github.com/sd1001902-cell/sd1001902/commit/28d60eadf905aa28ba36727219b560f09d979f0f) | 更新首领外观和战斗取景，完善六职业十八主修与手动施放 |
| [`176301ee`](https://github.com/sd1001902-cell/sd1001902/commit/176301eed77b6e7aeffec3df4550b644bd304694) · [`cc96b0ab`](https://github.com/sd1001902-cell/sd1001902/commit/cc96b0ab01fac6ff8f69f0a1a9357529bb035122) · [`7b820ac9`](https://github.com/sd1001902-cell/sd1001902/commit/7b820ac955b2d2fe4bab945701c36b300c1f3fbc) | 公会成员装备和赠予、主城步行、扇形技能盘、团本机制预警 |
| [`1a96ebc5`](https://github.com/sd1001902-cell/sd1001902/commit/1a96ebc5ebe8756aaa2024f74df68c406302757f) · [`a2d591c8`](https://github.com/sd1001902-cell/sd1001902/commit/a2d591c864879df12b4534ca2a1d2ed614c70d6a) | 双阵营主城、14 栏装备、绿字属性、六件套、传说掉落和 12 种坐骑 |

### 2026-12-15

- [`97a977d8`](https://github.com/sd1001902-cell/sd1001902/commit/97a977d8bffbdcdd2601c1f25c016bd2b433c84d) 建立独立 05 试玩入口，加入集合石、手动团本、T1/T2、逐件掷点和场景配乐。


## 2026-12-16 · 云同步上线前的核对记录

以下仅供查旧版本。当前 05 已接入云同步，见[进度](PROGRESS.md)。

| 对象 | 确认到的状态 | 证据与限制 |
| --- | --- | --- |
| 05 主程序 | 首页、角色、五人本、十人本、公会、坐骑和装备系统已有实现 | [`4d0638d4`](https://github.com/sd1001902-cell/sd1001902/commit/4d0638d4e2ec9b8ece9db150628a46a646c76d34)。按 Git 文件内容核对，未重跑完整游戏 |
| 本机进度 | 浏览器 localStorage 主键 `kh_party05_save_v2`，有跨页保护和导入前备份 | 检查 `khWriteDisk`、`KH_GUARD_KEY`、`KH_PRIOR`。换浏览器不会自动带走本机进度 |
| 跨设备 | 05 的 16 位换机码传递生成时的加密快照，另有本地文件导出与恢复 | 入口 `khCreateOffer`、`khReceiveOffer`、`khBackupFile`。后续进度需再次传送 |
| 持续同步候选版 | 开发工作区曾有 `release.html`、`cloud.js`、`cloud-test.cjs`，包含自动同步、冲突处理、旧档恢复逻辑 | 候选 HTML 的 Git blob 前缀 `c6320d18`。未在当时的主分支找到相同文件，服务器与双设备实测待确认 |
| 入口统一 | 当时仓库中 05 与早期入口并存 | 旧版仍需迁移评估，建档没有切换入口或删除任何游戏文件 |
