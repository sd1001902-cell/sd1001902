# 星陨遗迹 · 五区三王独立试玩

从南缘外城的破碎广场出发，沿陨坑顺行或逆行。西崖猿巢和东坡兽栏之间可以经过北壁晶矿。两翼的残破山门、登星长阶都能折入坑心星台，经观星殿抵达碎星巨像的封印星台。五区共十四处地标，全程同图往返。

## 怎么玩

直接打开 `dist/starfall-full.html`，或在本机启动下方服务后访问 <http://127.0.0.1:41709/>。临时五人队和战绩只存在本局内存中，刷新或换职业会重开。早期[矿区双王试玩](https://github.com/sd1001902-cell/sd1001902/tree/7dea56c30b4675d0e07ad851eaecbd3c39e69a78/kaihuang-demo/party05/preview/starfall)的 `dist/starfall.html` 不覆盖。

- 默认 40 级法师，秘境 3 层，基础自动。按 **M** 或点小地图看全图，点地面寻路、点怪接战。按 **V** 上下马，WASD、方向键或触屏摇杆随时接管。地图上的「说明与重开」可以换战士，也可在地址末尾加 `#warrior`。
- 想先看完整流程，进场按一次 **G** 开全自动。也可点队伍下的模式键切换。基础自动由你带路，全自动按当前可走路径寻敌。地图左列能指定外城支路和北壁过坑路线，右列能选王和就近补怪。
- 首战起计 12 分钟，每次倒地加 5 秒，超时仍可继续。击败三王、镇压达到 100% 并脱战后结算。37 组小怪共 228%，每组清完才记一次，首领与召唤物不计分。巨像倒下后可继续补怪。重整保留计时、击杀、驻防和破壁进度。

正常走法在巨像倒下时希望已获得 80% 至 100% 镇压。广场废车道、山门、矿洞与坑心斜坡有额外守卫，仍可绕过。远程领队在视线通畅的直线路段接近目标时，坦克和近战跟到前列。拐角、点地、隔墙和交战中仍按原队形。重整补记的首领击杀在恢复后第一帧交还奖励流程，不重复掷取。

## 沿途机制

| 区域 | 路线与战斗 |
| --- | --- |
| 南缘外城 | 广场西面三条路均接山门。首条清完的支路影响暗河驻防。古树祭坛消除裂片死爆，星陨大道使第二组少一名信徒，悬崖栈道使信徒不再狂暴。东行沿废车道可先打诸怀。先在暗河接战会锁定原驻防。 |
| 西崖猿巢 | 朱厌追猎时沿巢边跑圈，啸聚后先清狌狌。 |
| 北壁晶矿 | 坦克站到并封和裂墙之间，红线锁定后横移。并封提前死了，等 6 秒炸开。洞口双向通行。也可以在桥头等巡逻走远后过吊桥。 |
| 东坡兽栏 | 诸怀冲撞时躲到石柱后，让它撞晕。震地时进入金圈分摊。 |
| 坑心星台 | 朱厌、诸怀任选先后。两王皆败后才能接战巨像，无须先满镇压。晶座亮起时分头踩足两秒，光束扫场时顺着旋转方向跑。打断星骸震荡，半血崩解后清理裂片，再集火暴露的核心。 |

## 本机制作

从 `kaihuang-demo/party05` 运行。使用 Node 24，烘焙地面需要 `@napi-rs/canvas@0.1.100`，可以将 `NODE_PATH` 指向已有依赖目录。

```sh
node build.cjs --check
node preview/starfall/bake.cjs
node preview/starfall/scene-test.cjs --views
node preview/starfall/build.cjs
node preview/starfall/serve.cjs
```

`bake.cjs` 和 `south.cjs` 从 `art/` 的 18 张原画生成 144 块地表与同源全图。`habitat.js` 维护崖岸和障碍边界，`terrain.js` 放置地标、怪物与巡逻线，`geometry.js` 管通行、视线和寻路。`land.js` 随镜头解码，`details.js` 绘制风幡、落叶、晶尘、柱饰和爆破碎屑。调整原画、脚点、地表边界或烘焙脚本后需重新烘焙。

### 近景与落脚点

- 地形负值为陆地。烘焙时去掉两座木桥的通行带，单独在谷地上铺板。星台浑仪下有与岩壁连为一体的石托。崖口与岩壁在 `shore.cjs`，路面在 `roads.cjs`，原画地面过渡和建筑轮廓在 `plates.cjs`。兽栏先画，长阶后画，以免盖掉牛角柱。巢穴残木与兽栏铜墙独立落在北侧台地。两处首领的战斗地面和怪物中心保持对齐。
- 树、矿车、灯座等在 `habitat.js` 的 `tgStands` 逐件定位。`tgFeet` 量取树根、轮脚和底座。门楼与石狮已画在广场里，给它们留出占地。`scenery.cjs` 检验底座、生成投影、图集和总览，`scenery.js` 把景物按脚点排进战斗画面，队员走到后面时让遮挡变淡。低清回退与地表切片均不含这些立体物件。
- `scene-test.cjs` 不带参数时检查底座、碰撞、桥面和原画预留区域。`--views` 需要烘焙后的切片，生成 `dist/inspection/` 内的 24 个无人物近景、总览和所有摆件底座图。每次改地形都应复查这组图，再验证实机角色遮挡、移动视差和关卡通行。

`encounters.js` 管驻防、接战、破壁、重整和结算，`movement.js` 管点地、选路和自动寻敌，`view.js` 与 `play.js` 管地图、提示、临时队伍和重开。`build.cjs` 读取校验过的 05 入口，用 `isolation.js` 与页面安全策略隔离存储及外部请求。脚本改动后重新生成试玩即可。生成物在忽略的 `dist/`，正式入口、版本号和缓存清单不变。服务只监听回环地址，按 Ctrl+C 停止。

## 回归

```sh
node preview/starfall/reward-test.cjs
node preview/starfall/paths-test.cjs
node preview/starfall/test.cjs
node preview/starfall/test.cjs --walk
node preview/starfall/test.cjs --walk --west --warrior
node preview/starfall/test.cjs --walk --west --direct --warrior
node preview/starfall/test.cjs --auto
node preview/starfall/test.cjs --auto --bridge --warrior
node preview/starfall/test.cjs --auto --reroute
node preview/starfall/test.cjs --auto --branch=3
node preview/starfall/test.cjs --walk --bridge
node tests/five-map-test.cjs index.html
```

寻路测试覆盖 120 处碰撞中心、开墙前后、十四处重整点与三档行进速度。近景巡检另验 19 棵树的前后与侧面遮挡。无参数战斗测试构造驻防锁定、误杀、团灭、柱后冲撞、晶座、超时和重复结算等边界。`--walk` 按目标实走，默认先诸怀，`--west` 先朱厌。`--auto` 自动探索，可用 `--branch=3`、`4` 或 `5` 指定支路。`--bridge` 选桥，`--reroute` 破墙后改走桥。可加 `--week=0` 到 `--week=3` 切换四周词缀。浏览器另验离线打开、点按、提示、重开、存储隔离和首领结算。

### 20 层对照

```sh
node preview/starfall/weekly-test.cjs
node preview/starfall/weekly-test.cjs --pilot
node preview/starfall/weekly-test.cjs --pilot --direct
```

低层 `test.cjs --walk --west` 会点并封过矿洞，加 `--direct` 只指向三位首领。两者分开对照。20 层以普通 T3、一阶核心、熟练度 11 跑五队八周，默认全自动。炎法 `--pilot` 固定走栈道、矿洞和长阶，`--pilot --direct` 先点诸怀再朱厌和巨像。可加 `--jsonl` 输出逐局结果。按键脚本只用于比较，不能代表真人。超时和未完成分开记录。
