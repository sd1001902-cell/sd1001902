# 黑水玄宫 · 漆玉石庭独立试玩

只开放石庭这片外场。使用 05 的战斗、五人队、操作界面和临时角色。正式游戏不加载这个目录。启动后点地或拖动左侧摇杆，也可使用 WASD、方向键。点右上角小地图或按 M 展开全庭，点地面寻路，点怪主动出手。橙点为巡逻队。点击大地图右栏上方「试玩说明」可以换职业、重新开始。

- **绕墙。** 出生点右侧有一盏青灯。沿长墙西面走向北方，墙东的化蛇看不到队伍。可绕短墙向西，也可从南阶进入浅渠。
- **单拉。** 从青灯下方探头点化蛇，等炎弹离手，立刻点回墙背。化蛇绕到墙口才重新施法。队友先到玩家一侧，回拉停稳后留出 3.5 秒守位时间，仍可主动走位和避险。
- **合拉。** 看黑水鼍沿东侧浅渠靠近，向外再走几步接上巡逻。按相同办法收回墙角。重整保留已击杀的怪与镇压。
- **全自动。** 开局默认基础自动。点左侧按钮切至「全自动」，队伍会自己寻怪、绕墙、接战，脱战后续行。拖动摇杆随时接管。手动与基础自动都不代选下一组。
- **范围。** 三组驻守、两组巡逻共 15 只。为测清场，临时每组首清 20%，五组全清且脱战后结算。全宫的首领、15 组分布和镇压候选另验。内存角色不读写真实存档，不上传、不保存奖励。刷新重开。

## 构建与测试

石庭和全宫共用[近景遮挡](cover.js)与[密林过渡](../palace/fringe.cjs)。重新烘焙及构建后，运行 `node preview/jade/cover-test.cjs` 验证柱脚与树根、墙缝及战斗预警，运行 `node preview/xiong/tiles-test.cjs jade` 验证原片和外缘接缝。

在 `kaihuang-demo/party05` 执行。制图需要 Node.js 和 `@napi-rs/canvas`。浏览器测试另需 Playwright 与本机 Chrome。构建产物位于 `preview/jade/dist`，不会提交。

```sh
node build.cjs --check
node preview/jade/bake.cjs
node preview/jade/build.cjs
node preview/jade/serve.cjs
```

打开 [法师](http://127.0.0.1:41715/) 或 [战士](http://127.0.0.1:41715/#warrior)。默认只监听本机，可将其他端口作为 `serve.cjs` 的第一个参数。也可直接用浏览器打开生成的 `dist/jade.html` 离线游玩。

```sh
node preview/jade/test.cjs
node preview/jade/sight-test.cjs
node preview/jade/auto-test.cjs
node preview/jade/browser-test.cjs
node tests/five-map-test.cjs index.html
```

前三项为同一套 05 战斗循环的内存回归。前两项包含真实行走和构造的边界条件。全自动回归用两职业各三个战斗种子，切换后不下移动指令。浏览器测试直接打开离线页，按实际按钮，用鼠标测法师，用模拟触控测战士，等待结算，核对页面错误和网络隔离。可在命令末尾追加 `mage` 或 `warrior` 只测一个职业。

## 文件和接入

- [美术来源与提示词](art/ORIGIN.md)。`habitat.js` 统一脚点、墙基和水线，`relief.js` 定义物件落点。`bake.cjs` 生成 5760 × 3840 地表的 24 块实景及小地图。`land.js` 按镜头预取，绘制近景、落叶、水面和遮挡。`view.js` 管地图交互与预警裁剪。
- `terrain.js` 定义五处地标及重整点、怪群和巡逻折返点。`encounters.js` 负责接战、回位与结算。`sight.js` 和 `sight-patch.cjs` 在独立包接通起手、读条、威胁、追击、飞弹、同伴和治疗视线。`movement.js` 负责寻路和接管。
- `build.cjs` 只在内存拼装已校验的 05 入口，复用相邻 `preview/xiong` 的隔离脚本、通行网格与青岚泽水面适配。沿用导航函数名以便共用。依赖的正式战斗片段变化时，接入点不唯一会停止构建。归档需保留 05 工程，单文件试玩可独立携带。
