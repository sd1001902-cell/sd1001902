# 开荒 · 山海行 05

[进入游戏](https://sd1001902-cell.github.io/sd1001902/kaihuang-demo/party05/) · [进度](../../docs/kaihuang/PROGRESS.md) · [设计](../../docs/kaihuang/PROJECT.md) · [待办](../../docs/kaihuang/TODO.md)

改功能先从下表找文件。网页入口 [index.html](index.html) 由构建脚本生成，保留原来的网址、资源路径和浏览器存储键。图鉴和音频文件继续放在原处。

## 流波海墟专项

[同种子对照与验收](../../docs/kaihuang/team/LIUBO-B.md)。正式 05 目录运行下列命令。五队使用相同的 T3、一阶核心和熟练度 11。固定按键只用于评估操作收益，不能等同于真人。

```sh
node tests/live-liubo-test.cjs index.html
node tests/live-atlas-weekly.cjs index.html --map=liubo --jobs=3
node tests/live-atlas-weekly.cjs index.html --map=liubo --pilot --jobs=3
node tests/live-atlas-weekly.cjs index.html --map=liubo --pilot --first=daxie --week=0 --jobs=2
```

## 正式六图 · 2026-12-29

[运行与验收记录](../../docs/kaihuang/team/SIX-LIVE.md) · [地图制作与验收规则](../../docs/kaihuang/PROJECT.md#所有地图的制作与验收标准) · [上次整合历史](../../docs/kaihuang/team/INTEGRATION.md)

正式入口始终是本目录 `index.html`。用原来的角色进入第三章或在集合石开启满级秘境。旧试玩地址自动返回 05。不要在这里写入单图演练角色。

| 入口与代码 | 正式行为 |
| --- | --- |
| [幽都山](live/youdu.cjs)、[场景交接](chapters/ridge/cloud-bridge.js)、[山街行程](chapters/ridge/letters.js) | 沿用 18 区和 30 项任务。救下第五位驿卒后从冰镜湖上云，回信进度随角色保存。地面回到原雪山，原第四章和回城通道保留 |
| [五图组装](live/atlas.cjs)、[战场切换](live/engine.js) | 满级镇石开本选中对应新版地图。回城、切图和下一局还原回调。普通五人本与团本保持原规则 |
| [共享渲染](live/render.cjs)、[通行栅格](live/routes.cjs)、[水域和结算事件](live/water.cjs) | 共用角色和镜头，保留前景遮挡、点地、摇杆、自动寻怪、水线与两张水域图的视线判定。先登记同拍阵亡的整组，再处理团灭 |
| [凶水泽](preview/xiong/)、[北极天柜](preview/tiangui/)、[星陨遗迹](preview/starfall/)、[黑水玄宫](preview/palace/)、[流波海墟](preview/liubo-full/) | 可任选前两王顺序。第三王和镇压分别判定，允许尾王后补怪。正常结算、装备、镇石和异常中断使用 [正式秘境入口](src/ui/keystone.js) |
| [地形资源](art/atlas/)、[制作脚本](live/bake.cjs) | 改动原画、分片或地标后，在 05 根目录按五图说明分别运行各自的 `bake.cjs`，再运行 `node live/bake.cjs` 和主构建。同交产物与指纹。日常构建从库中读取成品，无需烘图 |

`preview/` 目录保留地图源码和本机开发工具。单图的 `build.cjs` 只生成被忽略的 `dist/` 诊断页。正式编译不引入 `play.js`、`isolation.js` 或测试建角逻辑。旧书签页通过 `node preview/pack-release.cjs --check` 核对，若需重建这些静态跳转页可去掉参数。

用 `node build.cjs --check` 核对入口和离线缓存，`node build.cjs --find 函数名` 查 `src/`，在本表所列目录中查共享模块。仓库根目录执行 `node docs/kaihuang/team/regression.cjs --jobs=3` 跑完整回归。新增回归保留 `-test.cjs` 后缀和所需参数。指定旧 11 区的测试通过 [本地夹具](tests/linear-trail.cjs) 固定原布局。正式五图的当前版本用 [实战](tests/live-atlas-test.cjs)、[首领](tests/live-boss-test.cjs)、[同拍](tests/live-wipe-test.cjs)、[水域](tests/live-water-test.cjs)、[首屏](tests/live-atlas-loading-test.cjs)、[幽都山](tests/live-youdu-test.cjs) 和下列专项复查。

```sh
node tests/live-atlas-test.cjs index.html <旧版入口文件>
node tests/live-atlas-weekly.cjs index.html --jobs=3
node tests/live-maps-browser.cjs
node tests/live-youdu-browser.cjs index.html --trek
node tests/live-youdu-browser.cjs index.html --trek --alt
node tests/live-youdu-upgrade.cjs <旧版05目录>
```

地形回归需要 `@napi-rs/canvas` 和 `pngjs`。浏览器专项需要 `playwright`，使用独立的本地临时角色。安装 Edge 时可设置 `KH_BROWSER_CHANNEL=msedge`。仍可单跑 `node tests/star-scenes-browser.cjs index.html` 复查南境实际画面。

## 主城、区域地图与世界传送

新角色先进入松风村或桃溪村。正式角色登录和常规回城进入本方的钟塔城或扶桑营。角色菜单在城内、青岚泽、其他野外使用同一套六个页签。主城底栏保留聊天、好友、公会、坐骑、收藏、集合石和六个角色页签。每座主城广场只设四名常驻接待员，左侧为竞技场与军需官或货郎，右侧为副本与战场。点人直接办理，也可点区域图右栏的接待员自动走到他身前。坐骑和集合石从底栏进入。街区保留剧情、收集和渡船。

点击右上角小地图或按 M 先开[当前区域](chapters/region.js)。南境、主城、青岚泽水面与水下、幽都山、涿鹿之野共用画布、地点栏和缩放手势。轻点可达地面、地名或敌方红叉自动寻路，拖动摇杆接手。点右上「世界地图」才切换到世界图。副本战术图独立。世界图使用 [山海大陆原画](art/world.webp)。点击地名传送到安全落点，点击「当前区域」查看本地地图。回城后选择「继续探索」返回上次野外，水下进度和脚点保留。旧地图、旧任务与原有追踪入口已移除。

[城市服务](chapters/capital.js) 临时退出场景再进入需要空闲角色的界面。关闭后回原城原地。[世界地图](chapters/world.js) 负责交互，[旅程](chapters/journey.js) 校验等级、战斗状态和返程。10 级可通过南境归舟渡或世界地图前往青岚泽，20 级开放幽都山，30 级开放涿鹿之野。青岚泽的行记、同伴与潜水从任务页访问。

构建应同时保留 `src/`、`chapters/`、`art/` 以及现有资源目录。运行 `node build.cjs` 后运行 `node build.cjs --check` 和 `node tests/world-journey.cjs index.html`。章节入口见 [chapters/journey.js](chapters/journey.js)，南境与青岚泽各自的代码放在 [south](chapters/south/) 和 [qing](chapters/qing/)。增减分区图时核对缓存清单。

### 幽都山与涿鹿之野

[第三、四章](chapters/ridge/)各有 18 个分区，任务见 [据点任务](chapters/posts/README.md)。幽都山允许在当前场景起飞，摇杆可接管方向，在可通行地面降落。涿鹿之野随剧情解锁巨犀、猛虎和巨猿，按住化身按钮切换。战斗怪沿用原有游戏美术，按移动距离走步。分区坐标、地图原画和总览图由 [maps.json](chapters/ridge/maps.json) 和 [assets.json](chapters/ridge/assets.json) 对应。地形有变时要一起更新总览图及缓存指纹。

每个角色的 ridgeV1 分别保存两章的步骤、支线追踪、奖励和落脚点。普通传送前往分区安全点，继续探索可恢复上次野外脚点。旧角色保留等级、装备、货币、已领取标记、原有角色与副本解锁。旧任务不再接受或追踪，已达标未交的旧记录单独保留，南境对应步骤会核对一次领取资格。旧存档的旧图返程点会映射到新版地图。

在本目录运行以下回归。使用内存存档，从本章起始等级自动跑完各个据点，战斗、寻路和窗口都是正式的。

```sh
node tests/posts-ridge.cjs index.html youshan hunter
node tests/posts-ridge.cjs index.html zhuolu warrior
node tests/posts-ridge-ui.cjs index.html
```

## 装备平权与英雄全本测试

玩家与 AI 按实穿装备和相同属性规则结算。装等本身不再给攻击、治疗、护盾、减伤或额外穿透。保留装备属性、技能效果、套装与真实橙装收益。

### 共工与秘境多阵容验收

英雄共工验证同圈接柱顺序、撞伤轮换、分摊补位、119 码边界、泄压与普通模式隔离。秘境验证首拉、改路、镇压和远程目标优先级。团本复验要打完整八王，去掉 SINGLE。秘境高层主样本为五套队伍、五图、八组词缀，固定同周的随机种子和两处岔路。计时含死亡罚时。标准模拟不设置 QA_OBSERVE 或 QA_OBSERVE_LAG。

```sh
node tests/land-fair-mechanics-test.cjs index.html
node tests/ks-focus-test.cjs index.html
node tests/gear-parity-test.cjs index.html 20
QA_HTML=index.html QA_PARTS=2 node tests/ks-same-team.cjs
node tests/keystone-pull-plan-test.cjs index.html
ROSTER=warrior RAID=tianqing BAND=1 PACE=standard SEED=23779 CAP=6 node tests/parity-route.cjs index.html
QA_HTML=index.html QA_PARTS=1 node tests/ks-real-route.cjs '[{"id":"xuangong","gear":"T3c","lv":20,"cls":"warrior","ti":1,"wk":1,"xp":11,"a":4,"b":10,"seed":90817}]'
```

### 天倾墟三祝与秘境词缀复验

天倾墟完整线路保留初始队伍、清怪、六处精英、八首领、重整与重试。主控 ROSTER 可选 guard（铁壁）、healer（圣疗），以及下节四队。FIGHT 中 council.bond 为同源累计秒数，split/combos 是水锤分担与共鸣次数，不代表免死。不要把单场测试或六次失败的止步时间计入通关均值。

```sh
node tests/sky-relay-test.cjs index.html
node tests/keystone-affix-test.cjs index.html
ROSTER=guard RAID=tianqing BAND=1 PACE=standard SEED=45119 CAP=6 node tests/parity-route.cjs index.html
ROSTER=healer RAID=tianqing BAND=1 PACE=standard SEED=78838 CAP=6 node tests/parity-route.cjs index.html
QA_HTML=index.html QA_PARTS=1 node tests/ks-real-route.cjs '[{"id":"tiangui","gear":"T3c","lv":20,"cls":"mage","ti":0,"wk":1,"xp":11,"a":4,"b":10,"seed":90817}]'
```

秘境每次 11 区、3 首领、镇压 100%，按含死亡罚时的结算时间判限时。固定地图、分支、装备、种子并轮换八组词缀，另与五图常规样本分别对照。QA_PILOT=1 仅代表脚本模拟按键，不能当作真人数据。

### 王庭装备上限与固定验收阵容

本作当前的装备上限为 T3 英雄毕业加两件三阶橙装。永夜王庭没有更高装备档位。装备评分不能代替套装和橙装阶位。按同档十人实穿、同种子、同输入策略比对，角色和 AI 的装备都有十四个真实栏位。橙武另计，专精核心与职业通用橙装各占一个实际部位。

| 验收档 | 每人装备 | 核心 / 通用 | PROFILE | BAND | FIRST_ORANGE |
| --- | --- | --- | --- | --- | --- |
| 一，零橙 | T2 英雄 | 0 / 0 | t2h0 | 0 | 0 |
| 一，单橙 | T2 英雄 | 1 / 0 | t2h1 | 0 | 1 |
| 二 | T3 普通 | 1 / 0 | t3n1 | 1 | 不适用 |
| 三 | T3 英雄 | 1 / 0 | t3h1 | 2 | 不适用 |
| 四 | T3 英雄 | 3 / 3 | t3max | 3 | 不适用 |

单橙按一阶专精核心橙实测。职业、专精和种族仍有本身的差别。高装备评分不替玩家或 AI 解锁橙装。AI 保留已记录的橙装进度，以五人本、秘境与团本实际履历解锁和升阶。改版前仅因装等临时激活且没有已记录资格的伙伴，按通关实绩重算。

在本目录用 Node 运行。测试独立创建内存角色。以下命令对照英雄王庭五组装备。

```sh
node tests/gear-parity-test.cjs index.html
node tests/raid-growth-test.cjs index.html
node tests/independent-gear-test.cjs index.html
node tests/guild-parity-test.cjs index.html
node tests/earned-orange-test.cjs index.html
node tests/heroic-enrage-test.cjs index.html
node tests/crown-breach-test.cjs index.html --heroic --real-kit
RAID=night BAND=0 FIRST_ORANGE=0 SEED=45119 CAP=6 node tests/parity-route.cjs index.html
RAID=night BAND=0 FIRST_ORANGE=1 SEED=45119 CAP=6 node tests/parity-route.cjs index.html
RAID=night BAND=1 SEED=45119 CAP=6 node tests/parity-route.cjs index.html
RAID=night BAND=2 SEED=45119 CAP=6 node tests/parity-route.cjs index.html
RAID=night BAND=3 SEED=45119 CAP=6 node tests/parity-route.cjs index.html
```

`parity-route.cjs` 自动选英雄难度，清怪、行军、重整和首领战均计时，固定 UTC。王庭在入场与首领开战时核对装备与生效橙装。CAP 限制同一王连续失败数，达到后保留 BLOCKED 记录并以状态 2 退出。加 `SINGLE=nt_dragon` 等目标 ID 只做独立单王补测，不计全本。王庭用满配组核对约一小时的熟练团队目标。35 至 40 分钟的跨代目标只用于有真实更高代装备的较早副本。幽都狱和天倾墟的 BAND 从本代普通、本代英雄、下一代英雄依次排列，最高 T3 英雄。不能生成假想 T4/T5 物品。

### 幽都狱与词缀交叉复验

同装备、同专精、同种族的属性和实际伤害不能随手动、自动、AI 身份或装等标签变化。刑天没有自动坦克专属减伤。T3 使用本季可掉落职业武器。设置 ROSTER 为 mage、warrior、rogue 可分别使用炎法远程、破阵近战、淬毒混合阵容，留空走原精准猎人队。示例用本季真实装备，完整复测时不要设置 SINGLE。

```sh
node tests/kit-source-test.cjs index.html
node tests/march-alive-test.cjs index.html
node tests/ks-neutral-test.cjs index.html
ROSTER=mage RAID=youdu BAND=2 PACE=bold SEED=45119 CAP=6 node tests/parity-route.cjs index.html
ROSTER=warrior RAID=tianqing BAND=1 PACE=standard SEED=78838 CAP=6 node tests/parity-route.cjs index.html
QA_HTML=index.html QA_PARTS=3 node tests/ks-real-route.cjs '[{"id":"liubo","gear":"T3c","lv":20,"cls":"mage","ti":0,"wk":2,"xp":11}]'
```

幽都狱英雄激进的守军交火必须连续命中两轮才将间隔从 8 秒缩短至 4 秒。落空与失守都会打断。激进行军和首领易伤都不读取装等。秘境按 720 秒含死亡罚时结算。QA_OBSERVE 与 QA_OBSERVE_LAG 仅用于复盘旧版保护中断，不能作通关成绩。

### 三本与秘境平衡复验

两座早期团本的四档均实穿。BAND 为 0、1、2、3 时依次使用本代普通一橙、本代英雄一橙、下一代英雄一橙、T3 英雄双满阶。英雄王庭用上面的五组。主测标准行军，额外指定 PACE=bold 用于激进对照。

```sh
for raid in youdu tianqing; do
  for band in 0 1 2 3; do
    RAID="$raid" BAND="$band" SEED=45119 CAP=6 node tests/parity-route.cjs index.html
  done
done
QA_PARTS=3 node tests/ks-real-route.cjs check
QA_PARTS=3 node tests/ks-real-route.cjs weekly
QA_PARTS=3 QA_PILOT=1 node tests/ks-real-route.cjs weekly
```

秘境 check 覆盖十档各五图，weekly 每个轮换周抽一图。按键由脚本模拟，限时用结算时间，死亡一次加五秒。周序 2 自动样本与主测重合。

### 英雄前哨与反击

集合石选幽都狱或天倾墟，点「策略 · 标准」切到激进。战斗和重整中锁定。开战后要让双坦血量保持在 45% 以上，双治疗与至少九人存活。守军交火仅波及坦克附近已经参战且受伤的敌人。躲圈和进泉允许最多两人站错，分摊须凑够人数。连续达标三轮，首领易伤 30%，持续 15 秒。继续达标延长至 20、25 秒，失败就中断。幽都狱连过五轮后，若首领仍高于 16% 血且可反击，狱阵按首领生命上限的 8% 反击。玩家和队友按相同规则结算。

```sh
node tests/land-counter-test.cjs index.html
for raid in youdu tianqing; do
  for band in 2 3; do
    for seed in 45119 78838 90817; do
      RAID="$raid" BAND="$band" PACE=bold CAP=6 SEED="$seed" node tests/parity-route.cjs index.html
    done
  done
done
```

## 十人首领战的一键指挥

在小地图下方点「指挥」左侧出现的战术。可转火、开团减、留爆发或集中爆发。遇险可点「重点保T」「强抬团血」或按机制补位。忽略时队友仍会正常作战。长途移动和个人打断、机关等仍由玩家操作。原六令轮盘保留。

- 建议筛选和下令在 `src/raid/tactics.js`，首领适配在同目录的 `quick-lands.js`、`quick-night.js`，救场逻辑在 `quick-rescue.js`。触控和绘制在 `src/ui/tactics.js`。
- 构建后可在本目录运行以下命令。全本脚本用同档十人队模拟猎人输入，`RAID` 支持 `youdu`、`tianqing`、`night`，`PLAN` 可用 `tap` 点首项、`second` 双选时点第二项、`skip` 忽略新提示。去掉 `--heroic` 测普通。查看 `TACTICS` 的逐战建议和实际发令，结合 `REPORT` 的进度和重整情况核对。

```sh
node tests/quick-lands-test.cjs index.html
node tests/quick-night-test.cjs index.html
node tests/quick-rescue-test.cjs index.html
node tests/tactic-touch-test.cjs index.html
RAID=youdu PLAN=tap SEED=45119 node tests/tactic-route.cjs index.html --heroic
```

## 三座十人团本的精英复测

- 标准策略允许常规小队互相支援，精英及其随从独立交战。谨慎策略逐队处理，激进策略允许拉入精英。两波敌人可以连续开战。统计精英耗时按当帧存活且在战的成员计算，不能只看脱战间隔。
- 幽都、天倾全程脚本的 `REPORT.separation.elites` 分别给出整组、队长和与邻队同时交战的秒数。`recovery` 记录回血，`anomalies` 为需结合原始记录复核的情况。天倾并封冲锋的预警与落点限制在驻地范围，主动拉离营地仍会重置。
- 王庭按 `node tests/court-elite-test.cjs index.html` 检查合拉规则、汲取和治疗。全程脚本可用 `GRADE=0 SEED=45119 node tests/court-separation-test.cjs index.html` 逐帧统计。保留 `court-route.cjs` 原始关卡断言。
- 三本的行军与首领战不读取超装等倍率。王庭的普通与英雄守军共用相同的组血量预算，英雄仍按怪物基础参数调整。

## 幽都狱与天倾墟全程回归

两张地图各 16 区、8 王。编队及战斗事件在 `src/raid/land-forces.js`，追招与重击在 `land-bosses.js`，行军、周锁和掉落在 `land-progress.js`，取景与环境在 `src/render/land-ambience.js`。测试脚本不会进入发行包。

- 用 `RAID=youdu GRADE=0 SEED=45119 PACE=standard node tests/land-route.cjs index.html`。天倾用 tianqing。幽都允许 0、1、2，天倾允许 0、1。英雄加 `--heroic`。
- 猎人主控，固定十人队，队友操作 0.82，初始首领熟练度 11。逐帧执行实际行动，计时包含转场和重试。
- 运行 `node tests/raid-lands-test.cjs index.html`、`node tests/land-forces-test.cjs index.html`、`node tests/land-progress-test.cjs index.html` 检查行军、掉落及周锁。运行 `node tests/land-bosses-test.cjs` 检查普通和英雄的独立首领战。旧首领固定布局用例可显式传入 `landRun:false`，正常游戏使用完整守军。
- 安装 Python Playwright 与 Chromium 后执行 `python3 tests/land-art.py ../shots`。可用 `--browser` 指定浏览器程序。输出 32 张游戏画布和一份取景记录，固定站位只用于视觉回归，不参与全程计时。

## 王庭全程回归

- 在集合石的永夜王庭策略里选择谨慎、标准或激进。可在副本设置中调整策略。侧门与正门共用同一组门卫的周进度。
- 主路 16 组普通敌人、6 支具名精英队、3 场事件。两翼顺序会使一队撤退。按永久成员键记进度，支线不计入主路装备掉落。单组首清回复 22% 法力。
- 路线回归可执行 `PROFILE=t3max SEED=45119 PACE=standard node tests/court-route.cjs index.html --heroic`。实际验收按上文五组命令执行。
- 运行 `node tests/court-progress-test.cjs` 和 `node tests/night-life-test.cjs` 检查掉落、断线、跨周、两翼顺序和支线隔离。运行 `node tests/night-route-sim.cjs` 验证连续拉怪、移动间距、法力和重整。
- 新配置在 `src/raid/court-packs.js`、`court-tactics.js`、`court-progress.js`、`court-bosses.js`。护甲收益只看穿戴、目标和难度，不随计时或首领剩余生命变化，黑龙不使用该收益。

## 本轮验证

- **团本同装对照**用 `QA_RAID=1 node tests/party-equality-test.cjs` 验证三座团本、两档难度、18 个主修的装备、绿字、技能与重绑。用 `QA_RAID=1 QA_GEAR=T1 QA_ROUNDS=3 node tests/party-auto-test.cjs` 验证同输入下的出手顺序、伤害、治疗、承伤和仇恨，再将 T1 换成 T3。只有测试靶场允许玩家席位自动操作。
- **团本平衡**用 `node tests/boss-run.cjs --arg='{"matrix":6,"master":12,"parts":4,"part":0}'`。分片编号 0 至 3 全部执行，共 24 个首领 × 两档难度 × 六组种子。追加 `--html=旧版网页路径` 作对照，按首领、难度和序号匹配，核对 roster、seed、hpMax。改为 `"matrix":3,"master":0` 测初见，或 `"matrix":3,"master":6,"lower":true` 测低一档装备。模拟冰法主动响应，独立开怪，无沿途小怪，英雄和普通共用该团装档，其他成员按本人资格穿橙装。全队秒伤取本场伤害合计除以交战秒数。
- **成长队回放**用 `node tests/boss-run.cjs --arg='{"data":"snap.json","matrix":4,"from":0}'`。输入为离线逐周模拟生成的阵容数组，按首领与难度过滤后从第 0 组开始，逐人还原散件、套装、橙装和首领熟练度。另取 `"from":16,"matrix":3` 做独立复测。低一档装备可用 `"from":7,"matrix":3,"lower":true,"master":6`。回放只读本地模拟数据，禁止提交玩家存档。分别统计普通和英雄的单次击杀、获胜用时和失败原因。永夜黑龙按四阶段验收，其余 23 名首领用 rounds 计数。

- **战士首领战**按命中前生命结算。首领生命至少 30% 时，破阵和狂澜的常规伤害分别降低 17% 和 14%，免费斩杀保留原威力。低于 30% 后常规伤害恢复，低于 30%、20%、10% 时斩杀主击分别提高 75% / 105% / 140%（破阵）或 85% / 110% / 140%（狂澜），各档不叠加。仅限野外和副本首领，普通目标、坦克和玩家对战沿用原规则。
- 用 `node tests/orange2-sim.cjs phases warrior1,warrior2 --gear=H3x --seconds=180 --n=24` 比较各血量段的个人秒伤。单体木桩匀速降血，模拟手动出手，另加 `--html=旧版入口路径` 可用同一批种子复测。T0 为五人装，T1、T2、T3 和 H3 为无橙六件，H3x 为英雄 T3 六件加双三阶橙。省略主修列表可对比全部输出主修。
- [战士、刺客、牧师三阶双橙兑换](src/player/hunter-voucher.js) 用 `node tests/raid-gifts-test.cjs index.html` 检查同档追加、八栏保护、旧码独立、两阵营九主修、三阶双橙、英雄 T1 六件、三件普通 T2 散件和原始封印橙武。使用内存存档和随机礼码。
- [中配战士兑换](src/player/warrior-voucher.js)用 `node tests/mid-warrior-redeem-test.cjs index.html 上一版网页路径` 验证旧六人存档追加、满配战士保留、三系预设、战斗、集合石、重复领取和写入失败回滚。省略上一版路径可用当前构建生成样本。
- [战士斩杀与双流血](src/combat/warrior-rogue.js)用 `node tests/war-attacks-test.cjs index.html` 检查 30% 血线、20 至 50 怒气、预按与猝死、重伤和撕裂。用 `node tests/war-bar-test.cjs index.html` 检查旧栏、切系、补主修和试用角色，可再传上一版入口。用 `node tests/war-fx-test.cjs index.html` 验证触发倒计时、图标和落刃动作。装备联动见 `tests/suit-v2-melee-test.cjs` 与 `tests/legend-forms-test.cjs`。
- 用 `node tests/rotation-sim.cjs index.html --war=3 --spec=1 --mode=manual --seconds=120 --runs=12 --targets=1` 比较破阵和狂澜。主修序号 1、2，套装阶数 1、2、3。固定战士试用角色的其他装备、专属橙装和英雄橙武，只替换英雄套装六件，按出手前主目标血量低于 30% 分段。改为 `--mode=raid --seconds=180 --runs=48 --details` 复查英雄梼杌受走位和死亡影响的场次。新旧版均使用本版脚本和同一批种子。
- [基础自动](src/combat/skills.js)用 `node tests/basic-only-test.cjs index.html` 检查六职业、十八主修在野外、五人本、团本、秘境、竞技场和战场的基础技白名单。三印审判、满星处决、淬毒和灼魂留给玩家。野外和副本中，15 级以上的破阵、惩戒、刺客、猎人、咒牧、火法和冰法从连续第 4 次基础自动起提高主目标直伤，破阵须有 80 怒、惩戒须满印、刺客须满星。切换目标、间隔超过三秒、手动施放或爆发期间重新计数。
- [惩戒技能](src/combat/talents.js)用 `node tests/ret-attacks-test.cjs index.html` 核对直线、近身范围、斩杀刷新、三印与装备联动。用 `node tests/ret-bar-test.cjs index.html` 检查双栏、旧默认栏迁移、手调保留和切系。
- [循环对照](tests/rotation-sim.cjs)用 `node tests/rotation-sim.cjs index.html --mode=manual --ret=low --targets=1 --seconds=120 --runs=12`。低配为英雄 T1，mid 用普通 T3，t2 将中配六件替换为普通 T2，high 用原 58.7 英雄毕业样本。三目标用 `--targets=3`。对比旧版时用同一份测试脚本读取两版入口，manual 为脚本主动出招，auto 为游戏全自动。基础自动另测。
- [同伴成长](src/guild/progression.js) 用 `node tests/crew-progress-test.cjs index.html` 复核同阶配装、贪婪备装、每周套装补缺、双橙进阶、存档和公会英雄出团。集合石的「成长」可以查看个人进度。自主训练按个人实力每天最多挑战一次，不消耗跟队秘境保底。公会出团用独立的战力估算，不计作玩家通关。
- 用 `node tests/crew-month-sim.cjs index.html 30 4319` 从满级绿装、固定九名普通旅人开始逐日模拟。每天读写内存存档，含整趟五人本和普通团本首领，跳过团本小怪。4319 为可替换的随机种子。末尾加 `--no-orange` 可限制玩家全程不穿橙装。单次结果只代表这一队。
- [队友橙装](src/guild/equipment.js) 用 `node tests/bot-orange-test.cjs index.html` 检查 18 个主修的资格（满级装等 50，或装等 48 且已通关 5 次满级五人本或秘境）、绑定不改装备记录、换主修与掉档、八种效果由队友触发并各自记账、同主修互不相扰、敌方与竞技场不生效。战斗逻辑在 [combat/orange.js](src/combat/orange.js)，玩家和队友同一套。

- [低配刺客兑换](src/player/hunter-voucher.js) 用 `node tests/rogue-redeem-test.cjs index.html` 核对英雄幽都装备、三系橙装、实战触发、角色追加及防重。四栏已满时只为本次刺客兑换追加一格。正式码用标准输入验证。

- [圣骑士中配兑换](src/player/hunter-voucher.js) 用 `node tests/paladin-redeem-test.cjs index.html` 在内存存档验证双阵营、满栏、防重、惩戒实战与三系配装切换。默认使用临时礼码，正式礼码仅通过标准输入核验。

- [猎人低配兑换](src/player/hunter-voucher.js) 用 `node tests/low-hunter-redeem-test.cjs index.html 上一版网页路径` 核对两档独立领取、八人上限、三系切换、橙弓封存和存档恢复。三系均穿英雄穷奇翼六件、三件普通天倾墟散件、两件英雄幽都散件和一阶核心与通用橙装。默认使用临时码。

- [猎人中配兑换](src/player/hunter-voucher.js) 用 `node tests/hunter-redeem-test.cjs index.html` 验证双阵营追加、满栏与防重、三系普通毕业配装、打桩和重载。测试默认使用随机临时码。请勿将个人礼码写入源码、文档或日志。
- 团本按[首领与难度](src/combat/tuning.js)分别调整。用 `node tests/boss-hp-test.cjs index.html`、`node tests/night-throne-test.cjs index.html` 和 `node tests/expedition-health-test.cjs index.html` 检查团队生命、黑龙分段与公会自主出团。
- [秘境首领](src/raid/keystone.js)用 `node tests/keystone-boss-hp-test.cjs index.html` 核对五图 2～20 层、双禽、召唤和团灭重开。用 `node tests/keystone-scale-sim.cjs index.html H3 15 3` 对照 15 层的全自动通关与限时情况。
- [套装绿字](src/gear/suit-stats.js) 按主修逐件换算。用 `node tests/suit-stats-test.cjs index.html` 检查 648 种部位组合、混穿、预览和重载，用 `node tests/suit-bot-stats-test.cjs index.html` 检查队友进本、分装和自主出团。
- [技能图标](src/art/icons/skills.js)、[远程与刺客](src/art/icons/skills-wild.js) 和 [天赋图标](src/art/icons/talent-skills.js) 用 `node tests/skill-art-test.cjs index.html` 检查 90 项技能、11 个变招及 198 个天赋节点。依赖 `@napi-rs/canvas`。
- [传说武器形态](src/gear/legend-forms.js) 由主修决定。用 `node tests/legend-forms-test.cjs index.html` 检查六职业 108 种组合、换装、升阶、战斗与存档，用 `node tests/legend-ui-test.cjs index.html` 检查山海志预览、计数和冷却。`warrior-card-test.cjs` 也覆盖旧预设迁移和自定义栏保留。
- 用 `node tests/mount-shared-test.cjs index.html` 检查旧档、新建角色、独立骑乘、图鉴来源、删除回滚与跨档隔离。用 `node tests/gold-gift-test.cjs index.html` 检查金币入账、跨角色防重、存档冲突和失败回滚，使用临时生成的礼码。
- 用 `node tests/warrior-redeem-test.cjs index.html` 验证主城粘贴、签名校验、选角、三系换装、异常回滚及与角色文件互斥。测试使用临时密钥和虚拟存档。入口见 [战士兑换](src/player/warrior-voucher.js)。
- 用 `node tests/warrior-card-test.cjs index.html` 检查单角色文件的预览、追加、重载、三系预设、橙装实战触发及异常回滚。入口位于「存档与换机 → 导入文件」，按钮显示「添加战士」。原 .kh05 仍是全档替换。
- 橙装（核心 18 件、通用 6 件）的说明见 [双橙改版](../../docs/kaihuang/ORANGE2.md)。每个职业的效果用 `node tests/orange2-warrior-test.cjs index.html` 检查，另有 paladin、hunter、rogue、priest、mage 五份。佩戴、发放、升阶和存档用 `orange2-gear-test.cjs`，掉落、保底与 13 个输出主修的提升用 `orange-test.cjs`，电脑队友用 `bot-orange-test.cjs`，24 种战斗画面用 `orange2-fx-test.cjs`，橙装格位、临时图标和窄屏点击用 `orange-states-test.cjs`。后两条命令可在末尾追加一个 PNG 输出路径。总输出和团本胜率的对照用 `node tests/orange2-sim.cjs`，用法写在文件开头。
- [核心增益](src/ui/core-states.js) 在血条上方只画一排，最多三格，日常增益缩成小圆圈，规矩见 [设计](../../docs/kaihuang/PROJECT.md)。用 `node tests/core-states-test.cjs index.html` 检查 54 套真战斗里位置不跳、数字会动，以及四件、六种屏幕和说明卡。前面加 `SHOW=1` 会打印每一套数过哪些数。用 `node tests/hunt-cues-test.cjs index.html` 检查游猎瞬爆、蛇瞳和三档套装，含无橙、转火、技能键去重与基础自动。
- 橙武封存由 [`KH_LEGEND_ON`](src/player/mounts.js) 控制，用 `node tests/legend-seal-test.cjs index.html` 检查封存和打开两种状态。套装力度表 [`KH_SUIT_K`](src/gear/suits.js) 用 `node tests/suit-half-test.cjs index.html` 核对文字与实战。
- [套装外观](src/art/fusion/suits.js) 与 [装备图标](src/art/icons/suits.js) 使用同一色板。运行 `node tests/suit-shape-test.cjs` 核对 36 组剪影，`node tests/suit-icons-test.cjs` 核对 108 件及英雄复用。两个命令都可在脚本名后追加 `index.html` 和输出 PNG 路径。
- 套装使用 `node tests/suits-test.cjs`、`node tests/suit-ranks-test.cjs` 和 `node tests/suits-ai-test.cjs` 验证 4096 种槽位组合、各档独立计件、54 套队友触发和换装重置。三个专项测试为 `node tests/suit-v2-melee-test.cjs`、`node tests/suit-v2-holy-test.cjs` 和 `node tests/suit-v2-ranged-test.cjs`。用 `node tests/suit-effects-test.cjs` 验证战斗绘图与降级，`node tests/suit-gift-test.cjs` 验证普通王庭六件的领取、满包与回滚。
- `node tests/ice-mage-test.cjs index.html` 验证冰法：爆发给五层玄霜、寒弹照常读条、冰刺占大头、队友和竞技场不变，以及寒弹图标。
- 秘境队伍与续打见 `keystone-roster-test.cjs`、`keystone-save-test.cjs` 和 `keystone-ui-test.cjs`，六个词缀见 `keystone-affix-test.cjs`，秘境碑及复盘见 `keystone-records-test.cjs`，橙装试炼与升阶见 `orange-test.cjs`。运行方式为 `node tests/keystone-records-test.cjs index.html`，按需替换文件名。
- 五本对照可执行 `node tests/keystone-scale-sim.cjs index.html H3 12 4 all dps`，将末项分别换成 tank 和 heal。通关与限时分开记录。
- 使用 Node 22 或更新版执行下方构建和回归。验证扩容与满包、分解、兑换和保底可运行 `node tests/workshop-test.cjs index.html`。旧档容量仍为 48 格。
- `node tests/keystone-scale-sim.cjs index.html G:A 2,3,5 3 all tank` 可将最后一项替换为 heal 或 dps。G:A 表示玩家刚满级，申请人按实际装等和分数选取，队友起始熟练度低。另以 T3,H3 验证高层。
- `node tests/friends-test.cjs index.html` 验证好友。可追加旧版入口路径检查双向读取。频道、手机模式、世界轮换和离线备份分别见 channel、mobile-care、world-growth、vault 测试。
- 1–40 级按 6–8 小时在线游戏时间校准。任务、选做狩猎、自由练级和五人本可以互相补足。旧存档保留原等级、经验、装备与任务进度。
- 南境主线结束后的 8–9 级，行记优先显示未完成的推荐委托。全自动远程追踪普通猎物会留开火距离。青岚泽地表全自动在同区找不到路线时，先试短距离绕开障碍。用 `node tests/leveling-test.cjs index.html` 检查推荐、追踪落点和双环石门无干预寻怪。
- `node tests/rest-xp-test.cjs index.html`、`node tests/cloud-test.cjs index.html` 和 `node tests/mobile-care-test.cjs index.html` 覆盖设备校时、保存失败、应急备份、云端接档和后台恢复。使用隔离时钟和模拟存储，不需改系统时间。
- 玩家下线后只积攒休息额度，每小时按当前一级需求的 1/16 计算，最多存 1.5 级。野怪、五人本首领奖励额外消耗等量额度，余额不足就只加剩余部分。任务和探索不消耗。用 `node tests/rest-xp-test.cjs index.html` 检查。
- `node tests/leveling-sim.cjs index.html all 5019 seal --check` 用猎人、法师、战士分别从新建角色跑完四张地图。可将 all 换成单个职业 hunter、mage 或 warrior，star 可测另一阵营。按战斗时钟统计跑图、交互和击杀，脚本选择对话、加点和换装。青岚泽带猎人同伴，其余默认独行。无休息加成，不计阅读、网络与离开游戏的时间。可选副本另测。

## 从哪里改

| 任务 | 首先查看 |
| --- | --- |
| 团本套装与队友 | [件数与数值](src/gear/suits.js)、[触发](src/combat/suits.js)、[六件表现](src/combat/suit-ranks.js)、[战士刺客](src/combat/suit-melee.js)、[法师猎人](src/combat/suit-ranged.js)、[骑士牧师](src/combat/suit-holy.js)、[战斗绘图](src/render/suit-effects.js)、[状态](src/ui/suits.js) |
| 网页结构、样式、初始化顺序 | [页面](src/page.html.in)、[样式](src/styles/)、[脚本顺序](src/game.js)、[启动和输入](src/core/main.js) |
| 职业、天赋、地图和副本数据 | [data](src/data/)、[角色](src/player/character.js) |
| 技能、伤害、队友 AI、战斗节拍 | [combat](src/combat/)，法师炎爆可查 [技能](src/combat/skills.js) 和 [职业连携](src/combat/mage-hunter.js) |
| 主修爆发 | [18 个爆发及冷却](src/combat/burst.js)、[轮盘](src/ui/hud.js)、[按键](src/core/main.js)、[技能说明](src/ui/skills.js) |
| 永夜王庭 | [双翼路线、近路、场地边缘和续打](src/raid/night-court.js)、[王庭地图数据](src/data/endgame.js)、[压场招式（全场骑阵、环、半场、分散、承伤圈和队友躲避）](src/raid/night-terror.js)、[战斗流程](src/raid/night.js)、[长桥](src/raid/night-bridge.js)、[内庭](src/raid/night-manor.js)、[教堂](src/raid/night-chapel.js)、[王座](src/raid/night-throne.js)、[场景与职责](src/render/night.js) |
| 五人本连续地图 | [通行、寻路与跟随](src/combat/five-map.js)、[地面与小地图](src/render/five-map.js)、[操作](src/core/main.js) |
| 秘境集合石 | [自组、甲乙队、导入和专精](src/raid/keystone-roster.js)、[出战面板](src/raid/recruit.js)、[申请与补位](src/social/keystone.js)、[入场核对](tests/keystone-roster-test.cjs) |
| 星陨遗迹秘境 | [怪群、镇压、断壁和寻路](src/combat/star-route.js)、[流程](tests/keystone-star-test.cjs) |
| 山海秘境（镇石） | [镇石、词缀、队友应对、结算](src/raid/keystone.js)、[层数数值](src/combat/tuning.js) `KH_KEYSTONE`、[计时条和结算界面](src/ui/keystone.js)、[集合石的秘境一类](src/raid/recruit.js)、[找队伍、来申请、频道话术和带人](src/social/keystone.js)；第一期已做完，`KS_ON` 线上默认打开，网址加 `?ks=0` 关掉 |
| 装备收益与首领血量 | [绿字分段](src/gear/stats.js)、[换装差值](src/ui/wardrobe.js)、[副本倍率](src/combat/tuning.js)、[首领生成](src/combat/engine.js) |
| 团队副本、集合石、周进度 | [raid](src/raid/)、[招募](src/raid/recruit.js)、[周进度](src/raid/weekly.js) |
| 竞技场、战场 | [pvp](src/pvp/)、[界面](src/ui/)、[天赋与全自动出招回归](tests/pvp-talents-test.cjs) |
| 套装、掉落、分装、坐骑 | [gear](src/gear/)、[坐骑](src/player/mounts.js)、[骑乘画面](src/art/mounts.js) |
| 天赋橙装（每个天赋一件） | [物品、掉落、150 次保底、秘境判定](src/gear/orange.js)、[18 种效果](src/combat/orange.js)、[画面](src/ui/orange.js)、[回归](tests/orange-test.cjs) |
| 公会、离线出团、组队和聊天 | [guild](src/guild/)、[social](src/social/) |
| 山海见闻和人物生平 | [人生目标](src/social/aspirations.js)、[关系和公会](src/social/kin.js)、[记录和校验](src/social/saga.js)、[来信](src/social/reunions.js)、[街景](src/render/street-life.js)、[见闻界面](src/ui/chronicle.js) |
| 故交录 | [性格与记忆](src/social/bonds.js)、[战斗与校验](src/social/events.js)、[私信与约队](src/social/letters.js)、[师徒与重逢](src/social/journey.js)、[公会议事](src/guild/affairs.js)、[界面](src/ui/bonds.js)、[样式](src/styles/bonds.css) |
| 手机桌面图标 | 换 [原图](src/art/images/icon.png)（180×180 PNG），再运行 `node build.cjs`。别直接改 `apple-touch-icon.png` |
| 离线缓存（断网也能打开） | [缓存逻辑模板](src/sw.js.in)，`node build.cjs` 填上网页版本、图片和音乐清单、逐个文件的大小，生成 `sw.js`（别直接改 `sw.js`）；[注册、存档页「离线」一栏、「下载全部」和首页提示](src/save/offline.js)；[缓存回归](tests/offline-sw-test.cjs)、[下载流程回归](tests/mobile-care-test.cjs) |
| Supabase 云存档 | [上传、取回和并发保护](src/save/cloud.js)、[配对与冲突界面](src/ui/cloud.js)、[样式](src/styles/cloud.css)、[离线回归](tests/cloud-test.cjs) |
| 本机存档、导入、换机 | [本机读写](src/save/local.js)、[校验](src/save/validate.js)、[备份与安装](src/save/backup.js)、[加密与中转](src/save/transfer.js)、[换机页面](src/ui/home-transfer.js) |
| 人物融合稿 | [绘制和取景](src/art/fusion.js)、[职业和 NPC](src/art/fusion/)、[种族](src/art/races.js)、[战斗缓存](src/render/actors.js) |
| 画面、动作、界面、音效 | [原画](src/art/)、[三张原图](src/art/images/)、[场景与动画](src/render/)、[界面](src/ui/)、[混音](src/audio/sound.js) |

源码按功能分文件，组装后仍在原私有作用域中执行。保留跨文件的变量可见性、重复声明的先后顺序和事件注册时机。部分旧注释提到的编号文件名只作历史参考。

## 秘境组队和地图回归

电脑坦克按[队况和熟练度](src/trails/pull-plan.js)选一到三组，沿[当前路线](src/trails/pull-chain.js)逐组接怪。组队时能看拉怪性格。进本选全自动，或在手动、基础自动下点原有的「坦克开怪」。摇杆、选目标和手动技能能随时接管，玩家当坦克时不会代选组数。

5 层起，每个首领前的指定怪群有一名[头领](src/trails/guardians.js)，打断怒号后集火。15 层起按地图加入[首领走位](src/trails/high-boss.js)，18 层起尾王降至 55% 后尝试追加一轮。20 层前两王在 (30%,55%]、间隔满 8 秒且没有冲突时也可追加，巴蛇除外。18 至 20 层站错时首轮基础伤害为最大生命的 39%、45%、51%，第二轮为 49%、55%、61%。20 层九婴啼读条 3 秒内，施法者与 420 码内接战小怪临时减伤，搭配相柳、刑天、毕方分别为 35%、65%、75%。打断、死亡、脱战或读条结束即解除。与毒池、狂怒取较强保护，首领、头领及召唤物不参与。其他层与其他周不受护体影响。小怪曲线在 [difficulty.js](src/trails/difficulty.js)。队友按当前秘境的词缀熟练度自行处理。

`balance` 按八周跑 T0 的 5 层、T1 的 12 层、T2 的 12 和 15 层、T3 的 18 层，每档五图共 40 局。`top-weeks` 单列 20 层。两组 20 层的周次、路线、配装和初始种子相同。`QA_PILOT=1` 支持炎法（`QA_TI=0`）和雷法（`QA_TI=2`），按手动模式走原本的摇杆、选择目标、开怪和技能输入，借用游戏站位算法，结果不能当作真人胜率。

`pulls` 固定炎法与激进战士铁山，在五图覆盖初见与熟练、12 与 20 层，共 25 局。新入口额外检查逐场伤害和整趟读数相符。雷法对照招募同族同专精队友，双方穿相同六件套和双橙，按整趟时间计算秒伤。`QA_SWEEP=1` 跑五图两档，旧入口对照增加 `QA_BASE=1` 并把文件名换成旧版入口。

以下模拟只用内存角色。每局的 `pulls` 记录预计组数、实际接战组数、聚怪时间和战斗时长。按 `count` 统计，`end=packed` 表示已聚好，`hold` 包含单组和中途收手。看限时结果用 `inTime`，超时也可能通关。

```sh
node tests/keystone-affix-test.cjs index.html
node tests/keystone-trail-affix-test.cjs index.html
node tests/keystone-guardians-test.cjs index.html
node tests/keystone-high-boss-test.cjs index.html
node tests/keystone-pull-plan-test.cjs index.html
node tests/keystone-pull-combat-test.cjs index.html
QA_PARTS=3 node tests/ks-trail-runs.cjs pulls
# 216 项面板和施法检查。下方四种组合共 288 对单体和三目标战斗。
node tests/party-equality-test.cjs index.html
for gear in T1 T3; do
  for ks in 0 1; do
    QA_KS=$ks QA_GEAR=$gear QA_ROUNDS=2 node tests/party-auto-test.cjs index.html
  done
done
QA_SWEEP=1 QA_PILOT=1 node tests/keystone-thunder-test.cjs index.html
QA_SWEEP=1 node tests/keystone-thunder-test.cjs index.html
QA_PARTS=5 QA_CLASS=mage QA_TI=0 node tests/ks-trail-runs.cjs all
QA_PARTS=5 QA_CLASS=mage QA_TI=0 node tests/ks-trail-runs.cjs balance
QA_PARTS=5 QA_CLASS=mage QA_TI=0 QA_GEAR=T3 node tests/ks-trail-runs.cjs top-weeks
QA_PILOT=1 QA_PARTS=5 QA_CLASS=mage QA_TI=0 QA_GEAR=T3 node tests/ks-trail-runs.cjs top-weeks
QA_PARTS=5 QA_CLASS=priest QA_TI=0 node tests/ks-trail-runs.cjs smoke
QA_PARTS=5 QA_CLASS=warrior QA_TI=0 node tests/ks-trail-runs.cjs smoke
```

在 05 目录执行以下命令。触控脚本使用 `@napi-rs/canvas`，可在 `index.html` 后追加临时目录保存画面。社交抽查覆盖两个阵营、三种职责和各时段。王庭路线测试覆盖普通和英雄、两种通关顺序、周进度、门和近路，首领技能另由各分区测试和 `night-crew-sim.cjs` 验证。

```sh
node build.cjs --check
node tests/keystone-roster-test.cjs index.html
KS_MATRIX=1 node tests/keystone-social-test.cjs index.html
node tests/keystone-ui-test.cjs index.html
node tests/keystone-star-test.cjs index.html
node tests/night-court-test.cjs index.html
node tests/night-input-test.cjs index.html
node tests/weekly-test.cjs index.html
node tests/heroic-weekly-test.cjs index.html
```

## 幻化、伙伴与主城天色

- 角色头像左上角点「幻化」。选择穿着的部位，试穿收藏并选色，可与原装对照。点「应用」后才会保存。见[幻化数据](src/gear/vanity.js)和[试穿界面](src/ui/vanity.js)。
- 主城点「故交 → 相册」或从具体人物的共同经历进入双人相册。合影按已有记录和当前装束重绘，支持左右滑动。见[人物身份](src/art/fusion/identity.js)和[相册](src/ui/album.js)。
- 主城点「观景」，左上角切换清晨、白昼、黄昏、夜晚和晴雨。按自动或返回恢复正常循环。见[天气](src/render/atmosphere.js)。

## 预览装备与招式

角色页点「套装」→「外观预览」。切换职业、T1 至 T3 和初装、2、4、6 件，点下方技能名演示。可在未获得装备时比较造型，不改当前穿戴和背包。件数与徽纹在 [insignia.js](src/art/fusion/insignia.js)，招式时序在 [skill-pose.js](src/render/skill-pose.js)，动作在 [motion.js](src/art/fusion/motion.js) 和各甲种的绘制文件。

## 主修技能与战斗循环

学习天赋时保留已经上栏的主修关键技能。旧冰法如果使用原始单栏且冰刺被副修替换，读档会补回冰刺。两套自选方案都保留，脱战后可在技能页用「补主修」补回当前方案的缺招。仅补已学技能。

[选招入口](src/combat/party-ai.js)先处理打断和机制，再检查施法者的 PvE 主修。普通五人本和五座秘境里，玩家全自动和队友共用主修循环、强化与爆发时机。手动仍可接管。熟练度影响反应与判断，满熟练为 12。按职业查看[法师](src/combat/rotation-mage.js)、[猎人](src/combat/rotation-hunter.js)、[近战](src/combat/rotation-melee.js)和[圣骑士与牧师](src/combat/rotation-holy.js)。基础自动在交战、静止且没有手动输入时只使用已装备的职业基础技。移动技能槽位不改变选择，卸下基础技则停用。十人团本中仍需玩家操作。驭兽三阶「心灵相通」在强化扑咬命中时恢复 30 专注，不改变被动普攻、流血和普通扑咬。

## 主修爆发与永夜王庭

3 级起点技能轮盘顶端或按键盘 `8` 开启爆发。六职业各三系，技能页可查看对应效果。换主修时自动切换，三系共用 60 秒冷却。七个常规技能仍可自由配置，原职业增益会自动续期。十人团本需要手动开启爆发。

五人本和团本的 AI 队友拥有独立的主修爆发。团本按当前首领的个人熟练度决定施放时机，玩家仍自行按键。详见[爆发判断](src/combat/burst.js)和[队友选招](src/combat/party-ai.js)。

永夜王庭普通与英雄从集合石直接进 17 区。普通远征手记第 9 版，英雄第 10 版。骑士破门后队伍自动追过桥，过三个检查点时别掉队，到墓园躲开首次锁魂。击败伪王后过桥引出黑龙。攀城护柱避息，两层碎甲换坦。断桥分队折翼，先打完的一侧拉链争取 4 秒。落地救人可打断余震。最后接齐四束晨光，每次选全团守护或龙心易伤。见[王庭规则](../../docs/kaihuang/PROJECT.md#2026-12-27--永夜王庭全本与四阶段黑龙)和[手机攻略](src/ui/guide-raid.js)。

在 05 目录用以下命令复测。前两项按正式入口逐区推进并检查击杀存档和续打。末项固定阵容，对比按时与延误换坦。

```sh
node tests/crown-full-route.cjs index.html
node tests/crown-full-route.cjs index.html --heroic
node tests/dragon-tank-swap-test.cjs index.html
```

队友改用本人装备后，用 `node tests/night-crew-sim.cjs index.html --gear=T2,T3h,T3,H3 --master=12 --seeds=45119,47030,48941` 比较王庭八战，九名队友穿同一档装备并设为同一熟练度，每场开战前按种子重置随机数，结果可复现。追加 `--normal` 测普通，`--raid=tianqing` 或 `--raid=youdu` 测其他团本，`--boss=nt_count --details` 输出单个首领的逐场记录和失误来源。T3h 为 T2 换上 T3 头、胸、腿。普通天倾墟可用 `--normal --raid=tianqing --gear=T0,T1 --master=0 --sky=1.2` 单独模拟提高首领血量与攻击强度，该试验倍率保留 1，逐王生命加成另算。压场招式的覆盖范围、安全区、队友躲避、承伤圈、烙印、熟练度和画面由 `tests/night-terror-test.cjs` 回归（假画布）；真浏览器里看画面用 [terror-preview.html](terror-preview.html)（临时角色直接进首领战反复放一招，存档读写换成内存，不碰你的存档；参数 `boss`、`key`、`h=1` 英雄、`stage=2`、`pause` 秒数）；`--details` 的每场记录里 `terror` 一栏列出每招中了几人，带 `!` 的算关键失误。三祝的坦克分拉和顶部三条血条分别由 `tests/council-tank-test.cjs`、`tests/boss-group-hud-test.cjs` 回归，后者用假画布，不需要 canvas。

旧的 `node tests/heroic-gear-sim.cjs index.html --night --full --details` 比较三档装备，追加 `--normal` 测普通的两档装备。追加 `--boss=nt_dragon --gear=T3 --class=warrior,priest,rogue --seeds=45119` 可用同一随机种子分别模拟三种职业的黑龙战。每场从满状态单独开战，结果仅供比较装备和打法。

## 十人英雄团本

主城「副本」或「集合石」选择英雄，适用于幽都狱、天倾墟和永夜王庭。沿用普通入场条件。两种难度分别记录每周击杀和开荒成绩，周一重置击杀进度。英雄首领生命基准倍率 1.485，普通和英雄另按每位首领分别调整。英雄首领的基础攻强乘 1.653125，王庭还要折算两档的独立攻强。最终普攻与机制伤害再按[逐王表](src/boss/balance.js)对应列单独结算，三祝共用一行，永夜黑龙的生命列只调前两阶段龙甲。小怪的生命和攻击强度增加 10%。固定比例伤害按招式单独计算。出现英雄落雷后 2.6 秒内走出红圈。永夜黑龙的晨光选破甲时，每层令龙心易伤 12%。

英雄同款装备增加 4 装等并提高属性，同阶套装可混穿。可在职业套装和掉落手册切换难度查看。见[难度参数](src/combat/tuning.js)、[落雷](src/raid/duties.js)、[周进度](src/raid/weekly.js)、[开荒册](src/raid/diary.js)和[英雄物品](src/gear/drops.js)。

### 狂暴时限

集合石显示下个英雄首领的时限。开荒册可逐个查看。开战后倒计时常驻，最后 30 秒、10 秒预警，永夜黑龙在普通和英雄均为 4 分 30 秒，到点直接灭团，龙心阶段另有 23 秒上限。其他英雄首领狂暴后伤害倍率乘 2.5，8 秒后仍未击败就团灭。英雄和普通团本均按每名队友自己的装备计算属性。

用 `node tests/heroic-gear-sim.cjs index.html` 快测三个尾王。加 `--full` 对三本共跑 168 场，另加 `--details` 输出逐场记录。默认使用刺客，每次从满状态单独开战，跳过行进和杂兵。T0 为北极天柜，T1 至 T3 为普通各阶套装配散件，H3 为保留普通黑龙掉落的英雄混装。

### 装备成长与回刷

所有团本共用实际穿戴属性和技能效果。首领生命、狂暴时间和阶段机制与成员装等无关。集合石保留装备信息，不显示额外强度或减伤。

用 [raid-progression-sim.cjs](tests/raid-progression-sim.cjs) 做独立技能诊断，使用职业散件武器。T 为普通，S 只升六件，H 全部升为英雄。无后缀表示无橙，c 为一阶核心，x 为双三阶。整本王庭验收以 parity-route 实穿清单为准。

```sh
node tests/raid-progression-sim.cjs tq_chiyou --gear=T2,H2,T3,S3,H3,S3x,H3x,H3x/T2 --n=12
node tests/raid-progression-sim.cjs nt_dragon --gear=T3,H3,H3x --role=priest0 --check --details
node tests/raid-growth-test.cjs index.html
```

## 团本队友熟练度

集合石点选队员，查看所选难度下一名首领的熟练度。原有 8 级会保留，最高 12 级。击杀加 2，战斗满 12 秒后团灭加 1，主动撤退不加。普通和英雄共享同一首领经验。重整后点队友头像，可以查看这次重试要重点处理的招式。

缩短反应时间、打断补位和个人纠错见[队友决策](src/raid/companion-ai.js)与[熟练度](src/raid/mastery.js)。[复盘](src/ui/statistics.js)只保留当前一轮重试记录。幽都狱的[背身、停手和喝水](src/raid/youdu.js)与[乱舞换区、吞噬时保留位移](src/combat/youdu.js)仍需队友实际移动到位，来不及时照常受伤。

用 `node tests/raid-mastery-sim.cjs index.html 8 t_yong 24 T2 4500` 比较英雄团本队友的中招次数。可换为 12 级和 `t_hundun`、`t_taotie`。每场独立开战，脚本模拟玩家，只统计完整结算的机制。

熟练度 12 级最多降低 76% 的失误倾向，每次分工保留 0.5% 的最低失误率，复练过的招只把失误率减半。满级队友明显少错，但仍会偶尔犯错。

## 山海秘境层数平衡

用 `node tests/keystone-scale-sim.cjs index.html T1,T2,T3,H3 2,5,10,15 5` 跑平衡表：一名法师加四名电脑队友穿同一档整套、全员满熟练，五个本各打 5 趟，输出每层的通关率、限时率、平均用时和团灭次数。配装写成 `T3:G` 时队友穿出生绿装；第五个参数可以只跑一个本（如 `xuangong`）。环境变量 `KS_TUNE='{"grow":1.06}'` 临时改 `KH_KEYSTONE` 试数值，`KS_DIAG=1` 逐趟列出词缀、团灭位置和各段用时。不带参数时每格只跑 2 趟，回归里用。

## 团本重置

主城「设置 → 兑换码」输入团本重置码。选择当前角色本周有击杀的一项团本难度或全部进度，点「确认重置」。每份存档限一次，取消不消耗。重打可重新获得掉落，保留原有装备和累计击杀。使用 `node tests/raid-gift-test.cjs index.html` 和 `node tests/gift-settings-test.cjs index.html` 验证，测试只用临时角色和随机码。

## 神话坐骑 · 巨鲲

- 礼码统一在主城「设置 → 兑换码」输入，新增赠礼也复用此入口。兑换后坐骑归当前角色，自动骑乘。巨鲲与鲲鹏的收藏、赠礼次数互相独立，每种赠礼每份存档一次。
- 天倾墟每种难度每周首次击败鲲鹏和共工各得 1 枚。隐藏挑战「北冥回响」要求在一次鲲鹏战斗中，在场内躲过两次坠海且在击杀时存活，额外获得 1 枚。上限 6 枚，跨周保留，在主城「坐骑 → 巨鲲」选择「碎片兑换」。收藏 → 坐骑可追踪心愿。
- [鱼身与鳍尾](src/art/jukun.js)、[鞍点](src/art/mounts.js)、[坠海](src/raid/sky.js)、[结算](src/gear/distribution.js)、[赠礼和兑换](src/player/mounts.js)、[坐骑页](src/ui/mounts.js)。个人兑换码不进仓库。多设备游玩请先在原设备保存并确认同步，两端更新页面后再继续。

## 体验山海见闻

- 主城左上角点「山海见闻」，可切换世界、故交、公会、寻人。选中人物查看生平、人脉和往事。点街上的人也可以从资料卡进入生平。
- 同一个人会在不同时间去集合石候队、逛摊或到城门碰头。带稀有坐骑在城门附近稍停，有机会引来路人打招呼。人数随时段、在线情况和画质调整。
- 遇到「有事待议」，可以调解纠纷、安排副手带新。选择「带新分团」且七天内确有合练，期满后可再选独立、结盟或留队。不自动移除公会成员。
- 旧档首次进入保留原世界和已有故交，新的经历从这次开始记录。之后离线重进按作息补最近 14 天的人生事件。无需新建角色。

## 体验故交录

在主城底栏或聊天页打开「故交」。来信可以直接回，选中在线伙伴可以打招呼。等级相差至少 5 级且有空位时，可以拜师或收徒。完成「遗迹的门」后，双方能进入同一副本、在线且队伍有空位，才可通过私信约队。实际进本后才算赴约。「江湖见闻」收录伙伴近况，公会有成员后还可以处理分装异议、研习及切磋。

## 在手机和电脑接着玩

在有最新进度的原浏览器打开游戏。进入「存档与换机 → 云存档」，等到「已同步」后查看云存档码。在另一台设备输入同一枚 KH05 云存档码，核对角色后确认绑定。云存档码可以读写整份进度，务必私下保管。原来的临时换机码仅传一次快照。两台设备的游戏进度不会自动合并。

若提示「云存档需要核对」，先在进度最新的设备导出本地备份。云端有多份记录时，按上传顺序显示，上传较晚也可能来自另一份旧进度。核对角色、装等、金币和本周首领记录。如果本机进度正确，选「保留本机并上传」，等到显示「已同步」再换设备。若误选了旧云档，可在原设备「存档与换机 → 本地备份」查看「替换前」的记录，核对后再恢复。

存盘成功后约 1.6 秒合并上传。首页启动、切回前台、恢复联网和前台约每 20 秒检查更新。服务器确认后才显示已同步。进入战斗或本机也有改动时，先在存档页比较，选择后再继续。断网时本机可继续存盘，关页时传输未完成会在下次打开时重试。建议换设备前先看同步状态。

本机主键和保护副本不变。升级前已有存档会在空间允许时额外保留。替换前自动保存本机角色，最近的手动替换备份和升级备份独立于滚动备份。导入本地文件、旧备份或临时换机快照后建立新的同步码，原云档保留。清除网站数据前请先保存云存档码并导出文件。

若提示本机存档失败，请先保留当前页面。腾出空间后点「重新保存」，战利品窗口内点「重试保存」。也可点「导出备份」保存本页最新进度，确认文件下载成功后再关页。导出的 .kh05 文件未加密，请私下保管。强制关页会丢失尚未写入且未备份的修改。

## 构建和校验

在本目录使用 Node.js 22 及以上版本。基础构建和测试只用 Node 内置模块。开始修改前先确认发布入口与源码一致。

```sh
node build.cjs --check
node build.cjs --find khWriteDisk
```

搜索只显示前 15 个命中片段。若校验失败，先查明是否有人仅修改了发布入口，保留这些改动后再重建。只改 `src/` 中的源文件。新增模块在 [game.js](src/game.js) 或所属绘图文件的相应位置添加独占一行的 `/* @include 目录/文件.js */`，路径相对 `src/`。图片用 `@@base64(art/images/home.webp)@@` 的形式在构建时还原。文本保存为 UTF-8、LF，保留末尾换行。

```sh
node build.cjs
node build.cjs --check
node tests/build-test.cjs
node tests/save-test.cjs index.html
node tests/cloud-test.cjs index.html
node tests/bonds-test.cjs index.html
node tests/saga-test.cjs index.html
node tests/kin-test.cjs index.html
node tests/reunions-test.cjs index.html
node tests/controls-test.cjs index.html
node tests/touch-test.cjs index.html
node tests/skills-test.cjs index.html
node tests/burst-test.cjs index.html
node tests/night-bridge-test.cjs index.html
node tests/night-manor-test.cjs index.html
node tests/night-chapel-test.cjs index.html
node tests/night-throne-test.cjs index.html
node tests/night-terror-test.cjs index.html
node tests/keystone-flow-test.cjs index.html
node tests/keystone-affix-test.cjs index.html
node tests/keystone-save-test.cjs index.html
node tests/keystone-ui-test.cjs index.html
node tests/keystone-social-test.cjs index.html
node tests/keystone-scale-sim.cjs index.html
node tests/talent-test.cjs index.html
node tests/projectile-test.cjs index.html
node tests/weekly-test.cjs index.html
node tests/raid-experience-test.cjs index.html
node tests/youdu-mastery-test.cjs index.html
node tests/youdu-position-test.cjs index.html
node tests/rewards-test.cjs index.html
node tests/kun-hunt-test.cjs index.html
node tests/five-atlas-test.cjs index.html
node tests/meter-test.cjs index.html
node tests/meter-fights-test.cjs index.html
node tests/retreat-test.cjs index.html
node tests/gift-settings-test.cjs index.html
node tests/heroic-combat-test.cjs index.html
node tests/heroic-enrage-test.cjs index.html
node tests/heroic-diary-test.cjs index.html
node tests/heroic-gear-test.cjs index.html
node tests/heroic-weekly-test.cjs index.html
node tests/auto-roll-test.cjs index.html
node tests/ai-gear-test.cjs index.html
node tests/ratings-test.cjs index.html
node tests/core-bar-test.cjs index.html
node tests/rotation-hunter-test.cjs index.html
node tests/rotation-holy-test.cjs index.html
node tests/rotation-mage-test.cjs index.html
node tests/rotation-melee-test.cjs index.html
node tests/fire-mage-test.cjs index.html
node tests/boss-hp-test.cjs index.html
node tests/battle-test.cjs index.html
```

构建会检查缺失、重复引用及未引用的模块，检查脚本语法和压缩还原结果，再替换入口。将源码和重建后的 `index.html`、`sw.js`、`ver.txt`、`maps/`、`apple-touch-icon.png` 一并提交。城市和副本大图按内容指纹寻址，保留旧版本引用的图。生成的 `.build/index.html.gz` 与 `.build/index.html.br` 是本地无损压缩副本，可用于支持对应内容编码的服务器。GitHub Pages 仍使用原 HTML，浏览器无需逐个加载源码模块。原有档案同步任务覆盖整个 05 目录。

## 天赋橙装

18 个天赋每个一件橙装，部位只用项链、披风、护腕、戒指、饰品，装等 60。满级击杀同级首领（北极天柜、三个团本普通和英雄）时 1% 额外掉落，掉当时主修那一系的；连续 150 次没出，第 151 次必出（计数存在 `ch.khOrPity`）。已有主修那件就掉另外两系里没有的，三件齐了给 3 枚晨星碎片。山海秘境的首领不走整箱掉落，每打倒一个首领单独判定一次，直接进背包。掉落是个人掉落（战利品一页、不用掷点），电脑队友和公会伙伴拿不到。同时只能穿一件；效果只在主修是这一系、40 级、野外和副本里生效，竞技场和战场只剩属性。

效果都挂在玩家身上，入口是 `engine.js` 的 `ev`、`dealDmg`、`healU` 和 `tick.js` 里各一行。追加伤害先排队，等最外层那一下结算完（含击杀）再打出；橙装自己的伤害、治疗带 `khOr`，不再触发橙装、传说武器和主修强化。伤害统计按物品 id 记一行，显示橙装名。

```sh
node tests/orange-test.cjs index.html
```

回归检查 18 件数据和部位、只穿一件、主修和等级、掉落资格与保底、重复和碎片、秘境判定、英雄团本个人掉落存档和弹窗、山海志、18 种效果各自打出（13 个输出系木桩占比 3%–16%，坦克龟甲减伤和圣誓护盾，三种治疗）、竞技场不生效和画面事件。

## 同装等循环对照

使用临时 40 级人类、装等 58.7、T3 六件与职业传说武器。沿用游戏的主副修顺序和默认栏，按 22 + 17 点投入。三组模拟的个人伤害均含契兽，提前团灭仍除以完整窗口。每个主修输出一行 JSON，可用 `--details` 逐场复核。对照旧版时只替换入口文件路径。

```sh
node tests/rotation-sim.cjs index.html --mode=auto --runs=100
node tests/rotation-sim.cjs index.html --mode=manual --runs=100
node tests/rotation-sim.cjs index.html --mode=raid --runs=50
```

前两组为 180 秒匀速掉血单体木桩，默认六职业增益，也可以用 `--solo` 仅保留自身增益。auto 走正式全自动。manual 由测试脚本主动调用选招并补按爆发，保留手动连携。raid 在英雄梼杌开战后截取 180 秒，由脚本调用队伍走位与选招逻辑。后两种模式只用于离线对比。法力职业每行另有 lowRes（法力低于一成的秒数）和 resEnd（结束时剩余法力），用来看是否缺蓝。

## 英雄永夜王庭的执行对照

每个首领满状态单独开战。以下命令固定三组种子，依次比较天倾墟和王庭、主动处理王庭机制和只做通用战斗。用同一脚本替换 HTML 路径可以复测旧版。

```sh
node tests/heroic-gear-sim.cjs index.html --raid=tianqing --full --gear=T3 --class=mage --details
node tests/heroic-gear-sim.cjs index.html --night --full --gear=T3,H3 --class=mage --details
node tests/heroic-gear-sim.cjs index.html --night --full --gear=H3 --class=mage --reaction=0.7 --details
node tests/heroic-gear-sim.cjs index.html --night --full --gear=H3 --class=mage --basic --details
```

`--basic` 仅在离线测试中关闭玩家专属的王庭站位、选敌与龙心爆发预留。保留原职业循环、常规转火、躲圈、打断和队友操作，区别于正式游戏里的基础自动。输出中的 `backlashPct` 记录无归属伤害占首领血量的百分比，`downAt` 记录本人首次倒地，`survivors` 记录结算时存活人数。`waves` 列出团伤预警，`enraged` 记录是否进入狂暴。加 `--normal` 检查普通模式。

`--reaction=0.7` 让玩家的王庭专属走位和选敌在新机制开始后等待 0.7 秒。内庭按点名、镜光或血蝠出现计时。通用躲圈、普通选敌、职业打断与队友仍用原逻辑。这项对照只估算开头慢一步的影响，无法模拟真机输入或全部操作延迟。

## 副本战中放弃

交战时点队伍左侧操作区的「放弃」暂停，可选继续战斗、撤回重整或放弃回城。重整后团本回本区复活点，五人本回本区入口。回城重进时团本保留本周首领进度，五人本从头开始。已获奖励保留。见[确认弹窗](src/ui/character.js)、[复活点警戒](src/raid/navigation.js)和[放弃回归](tests/retreat-test.cjs)。

## 刺客战斗提示

处决解锁后，连击点常驻核心第一格，零点也保留。淬毒六件 T1 显示毒刺进度，短时状态另用小图标。直接、持续、暴击和套装毒伤都使用独立绿字。显示标记不参与伤害计算。其他伤害全职业一套：普通和持续白字 14 号起、暴击金字 19 号起，按单下强度放大，同一目标 0.14 秒内同类合并，召唤物和契兽也一样，术士不另设字样，用 `node tests/hit-number-test.cjs index.html` 检查。用 `node tests/core-states-test.cjs index.html` 和 `node tests/visual-skills-test.cjs index.html` 核对三格布局和跳字。

## 副本实时统计

[战斗记录](src/combat/fight-log.js)从第一只怪接敌起计，连拉合算，脱战、团灭或撤退时停表。单位、技能来源和失误只保留本趟最近 60 场。五人和十人本在[统计表](src/ui/statistics.js)点场次左右箭头翻看，点队员看技能。治疗与失误沿用最后选的单场或全程范围。团灭窗口默认展开刚才的战斗，结束后可看逐场战报。

点「清零」只截取当前读数，「全程」切为「本段」。已封存的记录、结算和队友评价仍使用原始数据。用 [meter-test.cjs](tests/meter-test.cjs) 与 [meter-fights-test.cjs](tests/meter-fights-test.cjs) 复测远程开怪、连拉、翻页、清零、团灭、重试与换人。

## 五人本与配装平衡

保存换装方案后，替换下来的装备仍可还原，最后一件继续受防误卖保护。「换上更好的」、绿箭头、试穿估值和队友换装用同一套[配装算法](src/gear/outfit.js)：六个套装部位放在一起，单件分加套装效果，总分高的搭配才上身。T3 攒到四件就按它配，T1 换 T2 要六件齐，两三件新的先攒着。待领取里的也算，点按钮时领出来穿，背包满了才卖一件最便宜的杂物腾格子。同阶普通和英雄可混穿。各主修的套装收益是木桩实测表 `KH_SUIT_WORTH`，改了套装数值要重测。用 [gear-upgrade-test.cjs](tests/gear-upgrade-test.cjs) 核对。

满级角色在集合石选十人团本，金色装等表示 50 及以上。每批每个职业有一位 50+ 新旅人和一至两位过渡装旅人。点「换一批」更新人选。用 [meeting-gear-test.cjs](tests/meeting-gear-test.cjs) 检查筛选、重登、进场、换装和入会。

五人本和三个团本中，玩家换装只影响自己。队友按本人 14 栏装备计算装等。五人本及秘境用各自的实穿装备生成玩家面板，临时换上已解锁的核心和通用橙装，不覆盖伙伴原装。团本与公会出团用同一属性入口，公会出团仍按离线步长估算。玩家回低级本保留装备属性。用 [independent-gear-test.cjs](tests/independent-gear-test.cjs) 检查换装、替补、重整和固定技能伤害。

用 `node tests/raid-mastery-sim.cjs index.html 12 t_taotie 12 T2 4500 T1` 指定测试队友装备。最后一项可选 T0、T1、T2、T3、H3，省略时使用招募原装。前面的 T2 只给玩家穿。

五人和十人本脱战后，点左侧队友，再选「查看装备」或「近期获装」。队友只需求能穿且有实际提升的新装备，穿过的同款也会放弃。掷点规则和伙伴装备档案见 [companions.js](src/guild/companions.js)，发装、失败回滚和现场换装见 [equipment.js](src/guild/equipment.js)。用 [ai-gear-test.cjs](tests/ai-gear-test.cjs) 复测重进、同箱二次判断、入会与同名隔离。

在普通五人本切到「全自动」，本趟新掉落能需求就需求，否则贪婪。赢得的装备自动入包，满包转到背包的「待领取」。不会换装、出售或自动重开。通关页可展开掷点明细。手动、基础自动、十人本及读档恢复的旧奖励仍手选。自动掷点测试逐本走到通关，另测同点加掷、满包、会员获装、保存失败重试和旧奖励恢复。

五人本测试用临时角色完整跑完五张地图。另用缩短击杀的手动场景检查队友贴边跟随、指挥开怪、折返、封门、团灭与重复领奖。配装测试按可得掉落组装 14 栏，限定同阶六件，分别专堆一项。T2 只用天倾墟及之前的掉落，T3 允许永夜王庭及传说升阶。火法测试单独验证固定特效、灵光和低血阶段。

对照绿字调整前的入口，以下命令在本地内存中跑两版首领战。去掉 `--full` 可先各测 12 场。完整版每版 312 场，十人本由脚本模拟操作，击杀时间只比较同一配置下两版都获胜的战斗。

```sh
mkdir -p .build
git show 6e0d16204c28427691ac18b452057002bd7247f4:kaihuang-demo/party05/index.html > .build/pre-five.html
node tests/balance-sim.cjs .build/pre-five.html index.html --full
```

## 对照旧版

只使用可信的旧版程序和临时角色。在同一台机器上进行比较。以下命令使用拆分前的游戏提交作为基准。

```sh
mkdir -p .build
git show 4d0638d4e2ec9b8ece9db150628a46a646c76d34:kaihuang-demo/party05/index.html > .build/before.html
node tests/save-test.cjs index.html .build/before.html
node tests/battle-test.cjs index.html .build/before.html
```

需要绘图对比时，额外安装与本次验证相同的 Canvas 实现。

```sh
npm install --no-save --no-package-lock @napi-rs/canvas@0.1.100
node tests/fusion-test.cjs index.html
node tests/p0-test.cjs index.html
node tests/vfx-test.cjs index.html
node tests/mount-fit-test.cjs index.html
node tests/world-test.cjs index.html
node tests/night-input-test.cjs index.html
node tests/battle-test.cjs --art index.html .build/before.html
```

技能测试覆盖六职业的主动技能、天赋逐级生效、触发消耗、读条中断与投射物命中。特效测试单独计算屏幕落点，区分跟随人物的效果和固定地面范围。骑乘测试覆盖 14 种坐骑、6 个种族和 6 个职业。跨版本严格对照会报告所有差异。此次修改了命中时机和炎环射程，须对照变更记录复查发生变化的轨迹。

装备与动作回归覆盖两个阵营的六职业，检查同阶件数、混搭、卸装和传说武器，对照技能蓄力、释放和收招。

人物回归使用临时角色检查 36 种组合、单件替换、动作、营地 NPC 和其他人形外观，发现空图、重复角色或存储写入会报错。改画风时单独运行 `node tests/battle-test.cjs --art index.html` 检查出图，再对照旧版核实变化范围。跨版加 `--art` 的严格对比仅用于画面应当不变的修改。

存档测试在内存里模拟标签页和换机，覆盖双向读取、防覆盖、损坏恢复、备份、错误密钥及导入回滚。战斗测试按固定种子比较职业套装、骑乘、炎爆和副本开局。画面对比使用 Canvas 像素。涉及触屏、联网或实际设备差异时，另做真机测试。切勿提交真实存档或换机码。
