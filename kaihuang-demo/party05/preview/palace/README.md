# 黑水玄宫 · 五人秘境全宫试玩

从西南玄水宫门出发，西北的蛊雕和东南的九尾狐任选先后。可以走水路、穿宫心、沿北廊绕到东岸，随时折返。两场首领战结束后，点宫心猰貐主动开战。首领在场不会封路，沉睡的猰貐不会因路过、队友或溅射参战。

[法师](http://127.0.0.1:41725/) · [战士](http://127.0.0.1:41725/#warrior)。可本机服务打开或直接打开生成的 `dist/palace.html`。固定 40 级临时五人队，镇石 3 层。角色、设置、结算仅在当前页内存中生效，刷新清空。正式入口、普通五战与旧存档不受影响。

## 试试这样走

- 按 M 或点小地图看全宫。大图上红点为驻守、橙点为巡逻、菱形为首领。点地寻路，点怪或右侧首领按钮主动接近。小地图显示身边每只怪的脚点。WASD、方向键和摇杆随时接管。大图右上「试玩说明」可换职业重开。
- 从宫门往西侧绕开守卫。摸到漆玉石庭的长墙下端，隔着青灯探头点化蛇，炎弹离手就退到墙背。想多拉一组，等黑水鼍沿浅渠游来，再向东接上它们。脱战点远怪，中途接敌先停步，战中再点可继续向前合拉。
- 先往东走南浅滩也能直接见九尾狐。四座石础对应四个幻身，辨认真身看九点狐火。沿北廊转向蛊雕可以绕过药坛。蛊雕会叼人、后跳、落角羽。猰貐的药光来自六巫像，可站到光路上阻断，桎梏时拉开，潜渊时走出预警。
- 3 层 17 组 55 只，含五支往返巡逻。整组首次清完才记分，每组 18%～23%，总量 345%。部分五组组合能满，任意六组必满。首领和幻身不加分。三王已倒、镇压达到 100% 并脱战才结算。可以先打猰貐再补怪。首次开怪或走出宫门区域开始计时，限时 12 分钟，倒地一次加 5 秒。超时仍可继续。
- 默认基础自动。点左侧「基础自动」切至全自动，寻敌按脚点、实际路径、射程和视线估算。清怪、回位或巡逻换位后重选，尾王后就近补分。全自动团灭后 3 秒重整，最多两次，之后由玩家选择。重整保留已获进度和罚时。

## 全宫调校

- 正常选路击败猰貐时目标镇压为 80% 至 100%。不靠首领送分，仍可主动绕怪后回补。5 层起七组驻军有头领，分布在石庭、井边、北廊、水榭、南浅滩和守药台。怒号仍可打断。
- 10 层起南浅滩驻军靠近通往幻殿的道路，第二组视线内警戒 205 码。南浅滩两组、水榭外侧和井东岸口合计 82%，全图共 298%。10 层驻军 67 只，15 层起 79 只。超过 10 层后在原小怪成长上逐层加生命，20 层额外 118%。首领和召唤物不变。高层与低层使用同一套自由选路和限时规则。
- 在敌人视野内用摇杆走位不会持续召回队友。退墙、远离战团或点地拉回时保留收队。契兽只追逐已经接战的目标。按技能不会反复延长收队时间。

## 构建和回归

主地表和外围林带一起烘焙。镜头内的实景使用原始分片。断墙、屋檐、树木和三王地标按脚点与人物交错绘制，遮挡只在角色与预警附近让位。六座用来挡药的巫像仍允许角色站上去。

在 05 目录执行。烘图需要 Node 和 `@napi-rs/canvas`。实机浏览器脚本另需 Playwright 与 Chrome。生成目录 `dist/` 忽略提交，发行单文件可以离线携带。

```sh
node build.cjs --check
node preview/palace/bake.cjs
node preview/palace/build.cjs
node preview/palace/serve.cjs
```

服务仅监听本机，可在 `serve.cjs` 后指定端口。下列命令在另一终端运行。

```sh
node preview/palace/formation-test.cjs
node preview/palace/garrison-test.cjs
node preview/palace/reward-test.cjs
node preview/palace/terrain-test.cjs
node preview/palace/ground-test.cjs
node preview/palace/cover-test.cjs
node preview/xiong/tiles-test.cjs palace
node preview/palace/boss-test.cjs
node preview/palace/walk-test.cjs
node preview/palace/auto-test.cjs
node preview/palace/browser-test.cjs
node tests/five-map-test.cjs index.html
```

- `terrain-test` 检查实际连通格、桥栏、干湿、驻地净空、巡逻、重整、真实引怪绕墙和双拉。石庭原有隔墙出手、治疗和投射物专项可运行 `node preview/jade/sight-test.cjs`。
- `boss-test` 构造首领技能、战中撤离、团灭续行、重整、超时、重放结算等边界，也验 18 层镜裂。高层只验证专项。
- `walk-test` 在原战斗循环实走两职业、两序直点，另验绕北廊和跳怪穿宫心。可传 `bird`、`fox`、`north`、`skip` 之一，第二个参数为种子偏移。仅跳怪那局在尾王后切全自动。
- `auto-test` 包括两职业三个种子、走到南滩后启用全自动、从三王已倒零镇压的构造起点实际补分、点地与摇杆接管。支持 `mage`、`warrior`、`controls`、`extra` 单测。
- `browser-test` 直接打开离线页，法师鼠标、战士模拟触屏各按一次全自动。等待真实时间，读回结算内容并检查脚本错误及外部请求。支持单职业。验证使用独立上下文，不接触真实档案。

### 高层实走

```sh
node preview/palace/weekly-test.cjs
node preview/palace/weekly-test.cjs --pilot
node preview/palace/weekly-test.cjs --pilot --first=bird
node preview/palace/weekly-test.cjs --pilot --first=fox
```

20 层普通 T3、一阶核心、熟练度 11。默认五队八周全自动。炎法模拟按键只点选路线与使用原测试按键，默认就近选怪。指定先蛊雕或先九尾狐时按顺序点三王，必要时再就近补分。可加 `--jsonl` 输出逐局数据，`--week=0 --class=hunter` 抽测单周。契兽离队 5 秒报错。仅诊断历史版本时可加 `--observe` 延长观察到 60 秒。游戏内自动重整仍为两次，按键脚本可继续选择重整，最多观察到第八次团灭。超时计为通关但不计限时。

## 程序入口

- [地图](habitat.js)以同一岸线和障碍定义驱动 96 块地表、路网、视线、地标与青岚泽涉水。[驻地与怪群](terrain.js)只定义地标、脚点和巡逻折返。标记区域按最近地标显示，进度与走法独立。
- [战斗](encounters.js)和[首领](boss.js)复用 05 原技能、掉落与结算。四处石础和六处巫像在[画面](relics.js)与战斗中按同一套坐标放置。[地图交互](view.js)和[结算复盘](play.js)在独立页内启用。
- [构建](build.cjs)复用石庭隔离、视线补丁和移动，再接入[全宫寻敌](movement.js)。正式游戏不加载此目录。[地标原画与提示词](art/ORIGIN.md)和[石庭原画](../jade/art/ORIGIN.md)随工程保存。
