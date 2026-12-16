# 开荒 · 山海行｜变更记录

[设计](PROJECT.md) · [进度](PROGRESS.md) · [待办](TODO.md) · [变更](CHANGELOG.md)

日期按越南时间（UTC+7）记录。上方保留后续游戏提交，下方是建档前的关键节点。提交链接可用于找回对应版本。

## 后续提交

<!-- kh-head:afdddcf4ec1ff42ce54d064f3514e7cab2aa070f -->

- 2026-12-16 · [`afdddcf4`](https://github.com/sd1001902-cell/sd1001902/commit/afdddcf4ec1ff42ce54d064f3514e7cab2aa070f) 开荒 05 · 接入原 Supabase，支持手机电脑持续同步、断网补传和冲突保护。设计调整 · 保留 05 本机主键和临时换机，新增独立云码、加密快照、并行进度选择及升级备份，源码按模块维护。。验证记录 · 独立测试角色在原 Supabase 双向读写和补传通过。手机及电脑模拟界面与离线冲突测试通过，54 组装备、10 组轨迹、73 幅画面对比一致。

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
