# 幽都山 · 雪驿与云上回信

[地图设计](../../../../docs/kaihuang/PROJECT.md#雪山十八区与山街环路) · [正式游戏](../../index.html) · [开荒 05](../../README.md)

## 正式游戏

角色 20 级后可从世界地图进入幽都山。第三章使用新版雪路、山民、居民近景、救援回访和滑翔动作。黑水之门仍可去黑水玄宫，东天口仍通往涿鹿。到过的分区才能传送，M 查看区域图与世界地图。

完成「第五个驿卒」救下老五后，脱战落地，点左侧「云上回信」或按 T 上山。冰镜湖旁也可点上行信篮。再次按 T 或点「返回雪山」回到原处。上山前的敌群和队伍在同一次往返中保留。云上的位置、手印信、回访、药花、风轮等按角色记在 `ridgeV1.cloud`，不改雪山的主线、支线、击杀、发现经验和奖励。回城后点「继续探索」会恢复山街，飞行中读档从上一次落脚处继续。旧档直接沿用原来雪山进度，没有新记录的角色按首次到访处理。

正式版用 [构建接入](../../live/youdu.cjs)、[场景往返](../../chapters/ridge/cloud-bridge.js) 与[云上存档](../../chapters/ridge/letters.js)。这里的山街原画按内容指纹在正式入口加载，和其他章节一起登记离线缓存。角色、技能、背包、存储、任务经验和物品仍由 05 正式系统处理。以下独立启动脚本和测试角色仅供本机诊断，公开游戏无需另开页面。

在 05 目录运行正式版回归。浏览器专项需 Playwright 和 Chrome，使用 Edge 时设置环境变量 `KH_BROWSER_CHANNEL=msedge`。

```sh
node build.cjs --check
node tests/live-youdu-test.cjs index.html
node tests/live-youdu-browser.cjs index.html
node tests/live-youdu-browser.cjs index.html --trek
node tests/live-youdu-browser.cjs index.html --trek --alt
node tests/posts-ridge.cjs index.html youshan hunter
node tests/posts-ridge.cjs index.html zhuolu warrior
node tests/posts-ridge-ui.cjs index.html
```

截图默认放在系统临时目录。两条救援路线用 28 级临时战士实际跑完 20 条主线与 10 条支线，按游戏时钟推进，未经人工加强伤害。跨版专项另用 `node tests/live-youdu-upgrade.cjs <旧版本05目录>`，旧入口实际完成救人并保存，保留站内存储，注销旧 Worker 后装新版，恢复角色，捎信，再关停回环服务器断网复验。此项只验证已到访地形的离线重开，不验证热更新或真实云账号。

## 本机诊断版

默认从松雪驿开场。按 E 走向陆伯，再按 E 交谈，查验空橇的断绳。沿雪道找回六名驿卒，把药送上山。十八区保留 05 的 20 项主线、10 项支线、野怪、骑乘和御风。救援中先落翻车坳或鹿蹄溪都能继续。

冰镜湖还有一条可选的送信路。沿西岸脚印走到寒松岭，借上升气流追一只系红绸的信篮。接篮台的风轮院有木匠等人搭手。往东进接信街，过茶摊到晒衣坡，给守铃人捎一包药花，再从回信埠沿短栈回台。上山时若替老五捎了手印信，下山可在风炉镇看回信。送药花与捎信彼此独立。

### 打开本机诊断版

在 05 目录用 Node.js 校验现有入口，再单独生成试玩。

```sh
node build.cjs --check
cd preview/youdu
node build.cjs
node build.cjs --check
```

双击生成的 `dist/youdu.html`，或在本目录执行 `node serve.cjs` 后访问 [本机试玩](http://127.0.0.1:41713/)。服务只监听本机回环地址，按 Ctrl+C 退出。单文件内含资源，可离线打开。画面使用横屏。

| 想做的事 | 键鼠或触屏 |
| --- | --- |
| 体验雪山 | 按 E 或下方操作键。雪山行记可选主线、支线、围猎和同伴。地图右栏点地名沿路走，点「探访」直接到该区。直达只在试玩开放，到访不会替玩家完成该区的剧情。 |
| 走访云上 | 脱战落地后点「云上回信」或按 T，冰镜湖东侧也有上行信篮。再按 T 回到原脚点。提前进入看到的是老五获救后的故事，山下救人照常进行。也可[直接从冰镜湖开场](http://127.0.0.1:41713/#cloud)。 |
| 走路 | 点地、拖动摇杆、按方向键或 WASD。右上任务自动寻路，推摇杆或按方向键接手。V 上下马。 |
| 看地图 | M 或右上小地图。选寒松岭可从湖边走到山口。缆绳不能步行通过。 |
| 飞行 | 左侧起飞或 F。起飞默认跟风。推摇杆或方向键转向，松手悬停。按 F 或点跟风可恢复。 |
| 落地 | 看脚下的圈。绿圈点降落或按空格，红圈无法落地。落地后再次起飞可沿缆返回。 |
| 过街口 | 点木牌或右上引导，走近按 E 或点操作键。在街上或镇里，F 引路到出口，再按一次可返回。 |
| 捎信 | 老五可托你带一张手印信。到了接篮台可以转交给分信人，也可以亲手送给街上缝衣铺的娘。下次再捎、空手上山和中途折返都可以。 |
| 看回信 | 与娘看过纸样，看看桌上和屋檐下多了什么。回湖进镇，先前抱碗暖手的老五已经戴着红拇指手套站在药橇边。镇上随时可去，回访自愿。 |
| 视野和重开 | 左侧试玩行记可轮换标准、沉浸、战术视野。重开或刷新清空本次进度。 |

### 本机诊断版的实现范围

- [构建](build.cjs)从 05 基础构建和 [ridge](../../chapters/ridge/) 取人物、移动、镜头、交互与滑翔代码，在内存副本中组装。[启动](start.js)创建 28 级临时战士，隔离[角色与存储](../tiangui/isolation.js)，关闭音频、网络与离线更新。刷新清空进度。正式游戏不运行这些临时启动脚本。
- [雪山](summit.cjs)内嵌本章十八张原画与区域图。沿用 05 任务与战斗逻辑。[雪路画笔](mountain.cjs)按道路连接地标，[山民和救援近景](mountain-life.js)按行记决定出场与前后遮挡。大地图和小地图保留原缩略地形，动态变化在场景查看。黑水之门可以走，副本、回城和下一章均不开放。
- [切换](expedition.js)在内存中分别暂停雪山与云上两个场景，保留各自位置、进度和队伍。T 不可在飞行、死亡或战斗时使用。共用同一临时角色。
- [场景](land.js)按镜头解码湖、山口和接篮台原画。轮叶和倒影共用一只风轮。树石和筐按脚点排序。地形网格、碰撞、视线、[区域图与小地图](map.js)共用 [geo.js](geo.js) 的轮廓。缆绳横跨两块分离的地面。
- [飞行](flight.js)沿用滑翔翼、御风镜头、手动转向和收翼动画。接篮台须借上升气流并在台内落地才记为到访。[云上故事](run.js)另记捎信、帮工和送药，均不写入雪山奖励。
- [街镇过渡](passage.js)保留队伍和人物，先解码再切场，完成后释放旧图。接信街、风炉镇与[晒衣坡至回信埠](art/wharf.webp)各有小地图和区域图，可骑马。村民按当前倍率绘制，[路人手势](villagers.cjs)在构建时接入 05 近臂和手套层。新增原画使用内置 imagegen，保留[生成说明](art/wharf.prompt.txt)。

- [空中边界](airspace.cjs)沿山脊和云谷展开。偏航触边时可转向或恢复跟风。[御风姿态](pilot.cjs)应用于试玩战士，起飞收起剑盾，手握翼杆，落地恢复。

- 寒松岭南路与接篮台共用首屏载入的山壁。冰镜湖北岸松石在绳栏后，渔棚沿木柱和箱桶轮廓接到原栈板。接篮台石沿跟随护栏转折，西索在台面移出镜头后仍延伸至云中。东侧木架按雪阶收脚，横梁、索端和信篮滑轮使用同一套地形坐标。

### 本机诊断版回归

在本目录运行下列命令。前两项只需要 Node.js。其余测试还需要 Playwright 和 Chrome，或用环境变量 `CHROMIUM` 指定浏览器可执行文件。

```sh
node geo-test.cjs
node flight-test.cjs
node mountain-test.cjs
node trek-test.cjs --sides
node trek-test.cjs --sides --alt
node expedition-test.cjs
node expedition-test.cjs --touch
node play-test.cjs --shots dist/controls
node post-test.cjs
node air-play-test.cjs --shots dist/edge
node pilot-test.cjs
node land-test.cjs
node rim-test.cjs
node rim-test.cjs --size 1560x600
node rim-test.cjs --detail --size 1712x1260
node street-test.cjs
node street-test.cjs --direct
node street-test.cjs --empty --touch
node street-test.cjs --loop --direct
node street-test.cjs --loop --touch
node yard-test.cjs
node yard-test.cjs --size 812x375 --view wide
```

[地形覆盖测试](land-test.cjs)离屏检查地面、松石下方 28 像素的支撑和视口裁切。另验栈台与岸石的绘制先后、台沿与景物脚点、索端与横梁的交点。[边缘定点测试](rim-test.cjs)在离线浏览器临时固定 16 个悬停点，等待镜头稳定并核对解码，保留完整界面截图到 `dist/rim/`。加 `--detail` 只看新增的四个近景。

原图复核用 1712 × 1260。位置 13、14 在借风前的渔夫上方，检查檐灯、单层渔网和绳栏。位置 15、16 在借风后的接篮台东侧，检查灯柱脚下、支架入雪和索端。定点只验证视角、飞行状态和加载，需另看截图。实飞可在冰镜湖起飞后向北靠近渔棚，按 F 跟风穿过山口，在接篮台前向南悬停，向西沿崖转向后恢复跟风落台。

[山下战斗与地形](mountain-test.cjs)逐段选关检查主线脚点、巡逻、交战与预警。另用[连续行记测试](trek-test.cjs)在同一临时角色上按游戏逻辑逐帧操作，走完两种救人顺序和支线，不跳过任务。[全图切换](expedition-test.cjs)从未注入调试脚本的页面出发，实际操作骑马、地图探访、切到冰湖取信、原地返回、飞行、降落和重开。

[街镇流程测试](street-test.cjs)用真实输入跑转交、直接送达、空手游览三条路线。加 `--loop` 时两向绕行风轮、晒衣坡、回信埠并回访。[街镇近景测试](yard-test.cjs)只在离线副本内设置起点，随后实走、骑马顶边、点地绕橇、下马，保留 23 个机位。检查缝衣铺檐口、坡口、绞盘、木埠、绳栏、犬头与人物标记的层次。截图在本地 `dist/street/` 和 `dist/yard/`。

[偏航测试](air-play-test.cjs)从接篮台返程，持续往南、西、北和东推，检查地名、落点、小地图圆点、边界与续飞。[翼身测试](pilot-test.cjs)用临时战士量测翼面与人物轮廓的距离和支索连接。

[地形测试](geo-test.cjs)覆盖两块地面、障碍物、行进和不可步行跨越的云海。[御风测试](flight-test.cjs)核对双向飞行、偏航恢复、收翼与无效落点。[操作测试](play-test.cjs)在离线浏览器用键鼠和模拟触屏分别往返，检查真实存储与网络访问。可加 `--quick` 只测键鼠或 `--touch` 只测模拟触屏。[捎信测试](post-test.cjs)实走送信和回话，检查三档视野、树后遮挡、上马起飞、地图寻路和重开。截图保留在本地 `dist/`。
