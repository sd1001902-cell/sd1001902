# 流波海墟 · 残帆滩试玩

本地独立的五人战斗样图。使用 05 原战斗、固定俯视镜头、临时 40 级角色和 3 层镇石。残帆滩、断龙骨、珊瑚浅海连续可走，另可发现断桅港、珠贝滩。本次没有首领，不进入正式存档或发放正式奖励。刷新重开。

- 点地、摇杆、WASD 或方向键移动，点怪出手。M 或右上角小地图打开整张海图，点地寻路，点击敌人标记接战。右栏「试玩说明」可切换职业。默认法师，地址末尾加 `#warrior` 可直接用战士开局。
- 看小地图左上角的潮位。低沙洲会从干地变浅水，再没入深水。潮水一趟来回 48 秒，过海不用等。浅处能看见露出的肋木，高水位可以直接从它上面游过。断龙骨的高船舷始终能挡人和视线。
- 试着从南面绕过残帆滩驻军，在船舷东端探身点鲛人。等第一发炎弹离手，退回南边船后，它会绕过来。想合拉可再点向岸边游的旋龟。两队巡游会留下尾浪。战斗时不被潮流强制搬位。
- 左侧「基础自动」点一次切「全自动」，队伍会自己找怪、绕障和出手。点地、摇杆、移动键可以接管。七群共 21 只，驻留五群、巡游两群。首次清群 20% 或 22%，任选五群满镇压，脱战后可继续探索或结算，继续后也可在「试玩说明」结算。全部清完自动结束。

## 构建

在 05 目录执行。离线海床烘焙和水线测试需要 `@napi-rs/canvas`，浏览器测试需 `playwright` 和 Chrome。可直接打开生成的单文件 `preview/liubo/dist/liubo.html` 或使用本机服务。正式入口不加载试玩代码。

```sh
node build.cjs --check
node preview/liubo/bake.cjs
node preview/liubo/build.cjs
node preview/liubo/serve.cjs 41735
```

## 回归

战斗地面使用 24 块低潮原片、15 块变化潮坪和向外连续采样的 24 块外海。总览图仅用于地图。船骸、岸礁和珊瑚按脚点排序，人物从背后经过时只让出重叠处。水线回归同时检查五名成员的步行、上马、接战、过水和复骑尺寸。

```sh
node preview/liubo/water-test.cjs
node preview/liubo/cover-test.cjs
node preview/xiong/tiles-test.cjs liubo
node preview/liubo/tide-route-test.cjs
node preview/liubo/pull-test.cjs
node preview/liubo/auto-test.cjs
node preview/liubo/browser-test.cjs
node tests/five-map-test.cjs
```

[潮坪](habitat.js)用同一海床控制岸线、水深、动作和低滩。高舷和礁石的边界不参与潮位变化。战斗地面由[两套地表](bake.cjs)和[按水深裁切的动态层](land.js)组成。[船骸与礁石](art/ORIGIN.md)共用一份图集。沿用青岚泽原版游水骨骼，独立适配[水线与骑乘](swim.js)、[浪花与尾迹](waves.js)。点图、仇恨、弹道和追击复用石庭的视线逻辑和凶水泽的导航。水线测试用指定脚点查动作，行进和战斗回归由真实指令推进，不改坐标、仇恨或伤害。
