# 凶水泽 · 自由探索试玩

此目录从 05 已构建的 `index.html` 生成一张独立地图，正式游戏不引用这里的脚本。只用临时角色，屏蔽联网、云同步、离线缓存及真实存储。刷新或重开清空本趟进度。独立试玩不验证正式角色的进度与返程。

## 运行

从 `kaihuang-demo/party05` 运行。制图使用 Node 24 和 `@napi-rs/canvas@0.1.100`。依赖可安装到临时目录，设 `NODE_PATH` 指向其中的 `node_modules`。构建和游玩本身不需要 Canvas 包。

```sh
node build.cjs --check
node preview/xiong/bake.cjs
node preview/xiong/build.cjs
node preview/xiong/serve.cjs
```

打开 <http://127.0.0.1:41705/>，或直接双击生成的 `dist/xiong.html`。服务仅绑定本机，按 Ctrl+C 停止。可把单个 HTML 复制到其他位置离线运行。默认法师，网址加 `#warrior` 用战士。点大地图的「试玩说明」也能切换职业。3 层、40 级、临时装备，初始为基础自动。未使用正式角色的物品和奖励。

- 方向键、WASD、左侧摇杆或点地移动。M 或右上角小地图打开全泽，轻点地面寻路，拖摇杆接手。V 骑乘。入水自动收起坐骑，上岸恢复。
- 点击怪物或靠近接战。橙色点巡游，红色点驻守。可绕行、连拉或回头。手动与基础自动由玩家带路。切到全自动后会就近寻怪、绕障，脱战后再选目标。点地、点怪或推摇杆可以接管，切回手动或基础自动会停止自动追击。打开大地图时暂停带路。
- 优先顺路清怪，不要求固定路线。主路驻军每组五只给 8%，支路小队每组三只给 4.8%，整组清完才记一次。目标是正常选路击败九婴时有 80%～100% 镇压，主动避战仍能提前挑战九婴。
- 毕方、双禽任选先后。两场都完成后可打九婴。三场完成且镇压 100% 后脱战结算，尾王后可以继续补怪。当前样图沿用 12 分钟限时，补怪照常计时。
- 验收路线可从沉灯渡桥头绕到芦苇岸，横渡镜泽，检查双禽崖西南的坡脚，再从九婴东南岸向北走入潭中。检查五名成员和契兽分别涉水、游泳、停游、出水，观察预警和头顶标记。全图没有强制行进顺序。

沉灯渡两组主路驻军保持五人，东岸三人小队沿树根外侧巡逻。沉木滩第二组向东错开导航格，避免重整和点怪时目标落在树根上。

## 制作与回归

三座秘境的试玩共用[地表加载](tiles.js)和[遮挡绘制](../jade/cover.js)。凶水泽与黑水玄宫共用[外围林带](../palace/fringe.cjs)。改动分片或林带后先运行烘焙再重建独立页。树冠可以盖在角色前方，树根与石脚必须避开可走区。

[全地图规则](../../../../docs/kaihuang/PROJECT.md#所有地图的制作与验收标准)适用于每个分区。地貌和水线在 `habitat.js`，地标原画在 `art/`。改变两者或制图脚本后重新执行烘焙与构建。烘焙输出 54 块 1024 像素的 WebP 和同源小地图。仅改玩法或渲染时重跑试玩构建即可。生成物留在 `dist/`。构建器检查 05 接入点是否唯一，正式引擎变化时先复核接入点。水面动作直接使用已编入 05 的 [QSwim](../../chapters/qing/swim.js)，不启用第二章任务或独立潜水层。

```sh
node preview/xiong/test.cjs
node preview/xiong/test.cjs --combat
node preview/xiong/test.cjs --walk
node preview/xiong/test.cjs --walk --fire
node preview/xiong/cover-test.cjs
node preview/xiong/tiles-test.cjs xiong
node preview/xiong/test.cjs --auto
node preview/xiong/test.cjs --auto --warrior
node preview/xiong/melee-test.cjs
node tests/five-map-test.cjs
```

默认回归检查脚点、视线、可达性、巡逻、拉怪、重整及结算，部分进度用例直接构造击杀。`--combat` 把猎人放至每场首领附近，逐帧战斗。`--walk` 从渡口点地、点怪完整通关，默认双禽先，加 `--fire` 毕方先。`--auto` 从渡口切换全自动后不再输入，默认法师，加 `--warrior` 战士。两类整图测试均核对尾王镇压和最终结算。`melee-test.cjs` 检查近远程起手、契兽跟随、切换模式、看图暂停、目标丢失及玩家接管。

## 20 层难度复测

```sh
node preview/xiong/balance.cjs auto main
node preview/xiong/balance.cjs fire main
node preview/xiong/balance.cjs twins main
node preview/xiong/balance.cjs twins pilot
node preview/xiong/balance.cjs twins north-pilot
```

- `main` 用普通 T3、一阶核心橙、队友熟练 11。炎法、精准、破阵、淬毒、圣疗各八周。复用 05 实穿装备和逐帧引擎，按周配对。每趟输出一行 JSON，`tail.sup` 除以 100 是九婴倒下时的镇压百分比，`time` 含倒地罚时，`inTime` 取正式结算结果。限时 720 秒，三王、100% 镇压并脱战才结算。
- `auto` 为无人全自动，断言点地与点怪输入都为零。`fire`、`twins` 分别按毕方、双禽优先带路，约 1.5 秒一次脱战输入，两次点怪仍未接战才点地靠近。带路时的战斗默认全自动。
- `pilot` 走原炎法模拟按键，`twins north-pilot` 在最后缺一小组时优先飞瀑潭北岸。模拟只能比较策略，熟练手动需真人实测。`bare`、`bare-pilot` 单测普通 T3 零橙炎法、熟练 12。`auto levels` 抽查十组层数和装备，`auto smoke` 只跑首周五队。
- 本图 6～20 层非召唤小怪额外生命从每层约 1.03% 逐步累加到 15.5%。首领数值、计时和其他地图不变。正式接入前仍需检查实体设备手势、旧角色进度及返程。
