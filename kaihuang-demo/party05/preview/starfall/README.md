# 星陨遗迹 · 矿区双王独立试玩

五人小队从地下矿道的星盘出发。往西绕过残破山门到朱厌巢穴，往东沿地下暗河前往诸怀兽栏和登星长阶。中间有两条路，水晶矿洞要先破墙，矿坑吊桥随时能走。三片共八处地标，在同一张地图上往返。

## 怎么玩

直接打开 `dist/starfall.html`，或在本机启动下方服务后访问 <http://127.0.0.1:41708/>。单文件可以离线运行。角色和战绩只存在本局内存中，刷新、换人或从头再来都会清空进度。

- 默认 40 级法师，秘境 3 层，基础自动。按 **M** 或点小地图看全图。点地面寻路，点怪物或右侧首领按钮前往接战，点「走矿洞」「走吊桥」选择过坑路线。WASD、方向键和摇杆都能接管，按 V 上下马。
- 想先看完整流程，进场按一次 **G** 开启全自动。点队伍下的模式键也能切换。想亲自带队，在「说明与重开」里换战士，或在地址末尾加 `#warrior`。
- **西崖猿巢**　朱厌追猎时沿巢边绕圈。啸聚后先清狌狌。
- **北壁晶矿**　当坦克时站到并封和裂墙之间，红线锁定后横移。并封提前死了，等 6 秒炸开。缺口双向通行，重整会保留。若走吊桥，可在桥头等巡逻队走远再过桥。
- **东坡兽栏**　诸怀冲撞时躲到石柱后，让它撞晕。震地时进入金圈一起分摊。
- 两王任选先后，一次只能接战一王。击败两王并脱战就能结算。首战开始计时，限时 12 分钟，倒地一次加 5 秒，超时仍可继续。本版 15 组小怪共 89% 镇压，整组清完才计分，镇压选做。
- 本次只开放这三片，南缘外城、坑心星台和碎星巨像留待完整地图。地下暗河沿岸通行，驻防固定。

## 本机制作

从 `kaihuang-demo/party05` 运行。使用 Node 24，烘焙地面需要 `@napi-rs/canvas@0.1.100`，可以将 `NODE_PATH` 指向已有依赖目录。

```sh
node build.cjs --check
node preview/starfall/bake.cjs
node preview/starfall/build.cjs
node preview/starfall/serve.cjs
```

`bake.cjs` 从 `art/` 的 11 张原画生成 72 块地表与同源全图。`habitat.js` 维护崖岸和障碍边界，`terrain.js` 放置地标、怪物与巡逻线，`geometry.js` 管通行、视线和寻路。`land.js` 随镜头解码，`details.js` 绘制风幡、落叶、晶尘、柱饰和爆破碎屑。调整原画、地表边界或烘焙脚本后需重新烘焙。

`encounters.js` 管接战、破壁、重整和结算，`movement.js` 管点地、选路和自动寻敌，`view.js` 与 `play.js` 管地图、提示、临时队伍和重开。`build.cjs` 读取校验过的 05 入口，用 `isolation.js` 与页面安全策略隔离存储及外部请求。脚本改动后重新生成试玩即可。生成物在忽略的 `dist/`，正式入口、版本号和缓存清单不变。服务只监听回环地址，按 Ctrl+C 停止。

## 回归

```sh
node preview/starfall/paths-test.cjs
node preview/starfall/test.cjs
node preview/starfall/test.cjs --walk
node preview/starfall/test.cjs --walk --west --warrior
node preview/starfall/test.cjs --auto
node preview/starfall/test.cjs --auto --bridge --warrior
node preview/starfall/test.cjs --auto --reroute
node tests/five-map-test.cjs index.html
```

寻路测试覆盖开墙前后、八处重整点与三档行进速度。无参数战斗测试构造误杀、团灭、柱后冲撞、超时和重复结算等边界。`--walk` 按目标实走，默认先诸怀，`--west` 先朱厌。`--auto` 自动探索，`--bridge` 选桥，`--reroute` 破墙后改走桥。可加 `--week=0` 到 `--week=3` 切换四周词缀。浏览器另验离线打开、点按、提示、重开、存储隔离和首领结算。
