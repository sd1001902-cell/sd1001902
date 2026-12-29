# 北极天柜 · 五区三王独立试玩

从南麓冰川谷口入山。向西横过伏波巢找巴蛇，向东游过寒泉渡找龙螭，或沿巨象径上山再选一侧。峡谷两岸可过悬链栈，也可走云巅雪道。往北到天门关，从西侧风雪台或东侧北极天阶登上九凤云台。五区、14 个地标都在同一张可往返的地图上。

## 游玩

打开 `dist/tiangui-full.html` 即可离线运行。仅需复制这一个文件。也可以用下方的本机服务打开 <http://127.0.0.1:41707/>。试玩与正式存档隔离，刷新或重开会清空本趟进度，无须登录。

- 默认 40 级法师、3 层、基础自动。按 M 或点小地图看全图，选地面寻路，点怪或首领名可过去接战。键盘 WASD、方向键或摇杆可随时接管。按 V 骑乘。浅滩涉水，深水游过，坐骑入水收起，浮冰是外海边界。
- 按 G 或点击队伍下方的模式按钮切换手动、基础自动和全自动。基础自动在交战后施放基础技能，目的地由你选择。全自动会找怪、选路和继续前进。
- 巴蛇和龙螭任选先后，同一时间只接战一王。巴蛇「伏听」时停步，「循迹」时避开队友。对龙螭要绕到鳞缝一侧，坦克可将它引到镇龙符上。
- 击败前两王后可战九凤。脚下起火及时移动，「九首环顾」时停步。血量见底后九凤化成火茧，15 秒内打破才能阻止涅槃。
- 首战起表，12 分钟限时，倒地一次加 5 秒，超时可继续。23 组小怪合计 294%，每组清完才加镇压，上限 100%。三王击败、镇压满且脱战才完成。可先打九凤再折返补怪。
- 全图显示发现进度。「说明与重开」可换战士，或在地址末尾加 `#warrior`。团灭重整保留击杀和计时，重新开始则清空。

## 本地制作

从 `kaihuang-demo/party05` 运行。使用 Node 24，地表烘焙需要 `@napi-rs/canvas@0.1.100`，可将 `NODE_PATH` 指向含此依赖的独立目录。构建前先检查正式入口，试玩不写入正式入口、缓存清单或版本号。

```sh
node build.cjs --check
node preview/tiangui/bake.cjs
node preview/tiangui/scene-test.cjs --views
node preview/tiangui/build.cjs
node preview/tiangui/serve.cjs
```

`habitat.js` 共用崖壁、桥面和障碍物边界。`bake.cjs` 使用 `art/` 的十一张原画烘焙 108 张切片及同源全图。修改原画、地貌或烘焙逻辑后重新烘焙，调整其余试玩脚本只需重跑试玩构建。生成物放在 `dist/`，不入库。启动脚本限本机访问，按 Ctrl+C 停止服务。

### 近景巡检

`shore.cjs` 处理冰崖、海岸和积雪。`roads.cjs` 连接两端石道与悬链栈，并沿天门关双柱铺斜阶。`plates.cjs` 分开处理地标轮廓和地砖过渡。九凤云台上侧的凤雕、火盆避让走位椭圆，天阶通路中只保留原画内的两侧灯柱。

`scenery.cjs` 根据 `habitat.js` 的脚点校验支承面和画幅，预采样图集并绘制投影。`scenery.js` 让树木、沉船、遗骨等物件与角色按脚点排序。水域与骑乘共用水深。倒海陵鱼的初始落点应在水中，鸣浪蠃鱼保留飞行。近景巡检检查 53 件物品底座，带 `--views` 会在 `dist/inspection` 生成 24 处近景与逐件巡检图，并测试 12 棵树前后和侧面遮挡。调整位置后复查水线、人物、战斗范围和路径。

`terrain.js` 放置地标、落点、怪群和巡逻线。`geometry.js` 处理通行、视线和寻路。`land.js` 按镜头解码邻近切片，`details.js` 绘制灯光、风幡、落雪、海浪与飞火。`swim.js` 接入青岚泽的原生水中动作。`movement.js` 管点地、接管与脱战寻敌，`encounters.js` 管三王机制、重整与结算，`view.js` 和 `play.js` 连接地图、临时队伍与重开。试玩构建以 `isolation.js` 和页面安全策略隔离持久化和网络。

## 回归

```sh
node preview/tiangui/paths-test.cjs
node preview/tiangui/test.cjs
node preview/tiangui/test.cjs --walk --west --bridge
node preview/tiangui/test.cjs --walk --warrior --bridge
node preview/tiangui/test.cjs --walk --snow
node preview/tiangui/test.cjs --walk --west
node preview/tiangui/test.cjs --packs
node preview/tiangui/test.cjs --packs --west
node preview/tiangui/test.cjs --auto
node preview/tiangui/test.cjs --auto --warrior
node tests/five-map-test.cjs index.html
```

`paths-test.cjs` 检查导航网格、巡逻与三档行走速度，未模拟战斗。默认 `test.cjs` 含构造击杀和团灭，用于核对流程与奖励去重。`--walk` 从谷口出发，按指定方向点名，可选中途经桥或雪道。`--packs` 依次选怪。`--auto` 只开启全自动。加 `--week=0` 到 `--week=3` 分别检查毕方、饕餮、相柳和刑天。以上三种行进测试由引擎逐帧战斗，均不传送、改伤害或直接击杀。地表、预警、触控和实际设备表现需另开试玩文件检查。
