# 2027-01-01 · 好友、聊天、公会、组队 · jan01-social-ui

本地候选从 `2b4cd497`（游戏 `9251ba2fb839`）续接，独立入口 `2c10dcff19aa`，SHA-256 前缀 `273236b7b3dc`。只改社交显示、交互布局和测试。没有新增存档字段、改变招募条件、出团和入会逻辑、奖励或战力。没有发布。

## 界面约定

沿用 Claude 同类页面的 KhPlate、乌木铜框、暗绢、旧纸与朱漆主按钮。用现有阵营城门、会馆、装备间、副本实景、真实头像及物品品质区分场景。优先显示人、物和动作。小屏收起装饰，保留层数、职业和关键按钮；旋转时保留双向滑动。

- 好友 `src/ui/bonds.js`、`src/styles/bonds.css`。好友列表、私信、搜索、好友申请和空态按实际对象呈现。分享装备保留品质、装等与详情，邀请用目的地和首领图，返回保留滚动位置。互助仍走既有核对与确认。
- 频道与公会 `src/social/chat.js`、`src/social/panels/hall.js`、`src/guild/equipment.js`、`src/guild/reports.js`。消息内展示装备，主城短行仍为轻量文本。可从头像查看成员实际穿戴，返回键在滚动区外；建会预览名称、申请、成员近况、搭档、职务、出团规则和战报采用原有美术。保留旧信、点名、输入法、频道草稿及长名单。未重启旧公会页面。
- 组队 `src/social/party.js`、`src/raid/recruit.js`、`src/raid/keystone-roster.js`。集合石、秘境、队员与换人候选沿用原选人流程，显示实景、角色、实际穿戴与表现。秘境队伍详情与申请键分区滚动，镇石名称和层数优先。
- `tests/friends-screen-sim.cjs` 原入口在基线和新版均复现可走主城仍持有 G、因而未打开好友页。改用正式主城服务，兼容 Windows 分隔符及浏览器查找。原断言保留，新增 568×320。新增 `tests/jan01-social-ui-test.cjs` 检查两阵营渲染、装备与消息转义、申请只读、空态与满员、任命和队员图。

## 验收

- `node build.cjs` 与 `node build.cjs --check` 通过。依次用 `node tests/<名称>-test.cjs index.html` 验证 friends、bonds、keystone-social、crew-idle-hidden、meeting-gear、keystone-roster、keystone-ui、trial-meeting、world、guild-parity、world-automation、ui34-touch、eco31-social、jan01-social-ui 共 14 项。
- `node tests/friends-screen-sim.cjs index.html` 通过 568×320、667×375、844×390、1180×820。核对未读、装备、回复和加入五层黑水玄宫。
- 本地 Edge 触控模拟，所有请求由临时页面拦截，均使用临时角色。568×320、844×390 各 27 个常规画面，实点装备与返回、搜索、点名、草稿与发送、会徽、建会、接受和拒绝申请、任命选项、职业筛选、秘境队伍、换装记录和换人。各 5 张入会卡文字无溢出，两个尺寸的镇石标题均无截断。修正首测的单轴滑动、等级折行和按钮压字后复验。
- 两尺寸另用临时公会，按既有 crew-progress 测试的装备配置组建十人队，实际运行 khAutoPlan 与 khAutoRun 生成英雄幽都狱 8 个首领的日报，依次点开战斗、掉落、伤害、治疗、频道。该场景用于检查战报显示，不衡量实际难度。
- 独立分支不注册完整经济。在 QA 将既有经济联测副本的市场、生产、维修、存档与本次社交源码合并，生成 `d7574f42537b`，实际经主城好友和副本队员入口触发互助。两档都收到止血散 1 份、可交易 0、好友剩余 2，探路成功；宴席从 1 减到 0，队员增益 3%，角色金币保持 300。
- 证据在本机本组 QA 的 `social-ui/compare.html`，38 个场景，21 组前后对照，双尺寸合计 118 张 PNG，已逐张核对可加载与尺寸。核验记录见 `verified.txt`、`verified-tap.log`、`report.log`、`verified-aid.log`。实机均为桌面 Edge 移动视口，非实体手机。

## 交接与余项

总控以原互助提交为前置，合并时对照成员装备页的其他改动、统一重新生成入口，复验经济组合、两端触控与全量回归。本组未做实体手机软键盘、线上或全套回归，未访问玩家存档。风格和界面标准由总控统一归档。
