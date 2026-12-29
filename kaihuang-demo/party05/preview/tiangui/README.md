# 北极天柜 · 山腰双王试玩

西侧巴蛇冰窟和东侧螭蟠台以两条山路相连。出生在悬链栈中央。沿桥向左去冰脊关，向右到风鸣台。走到两座首领场北侧可沿云巅雪道绕过峡谷。两条路全程可折返。南麓海口、峰顶与九凤留待后续。

## 游玩

打开 `dist/tiangui.html` 即可离线运行。仅需复制这一个文件。也可以用下方的本机服务打开 <http://127.0.0.1:41706/>。试玩与正式存档隔离，刷新或重开会清空本趟进度，无须登录。

- 默认 40 级法师、3 层、基础自动。按 M 或点小地图看全图，选地面寻路，点怪或右侧首领名可过去接战。键盘 WASD、方向键或摇杆可随时接管。按 V 骑乘。
- 按 G 或点击队伍下方的模式按钮切换手动、基础自动和全自动。基础自动在交战后施放基础技能，目的地由你选择。全自动会找怪、选路和继续前进。
- 两王任选先后，同一时间只接战一王。巴蛇「伏听」时停步，「循迹」时避开队友。对龙螭要绕到鳞缝一侧，坦克可将它引到镇龙符上。打完两王并脱战即结算。镇压选做，首战起计时，沿用 12 分钟限时与原死亡罚时。
- 全图左上显示发现进度。「说明与重开」可换战士，或在地址末尾加 `#warrior`。团灭重整保留击杀和计时，重新开始则清空。

## 本地制作

从 `kaihuang-demo/party05` 运行。使用 Node 24，地表烘焙需要 `@napi-rs/canvas@0.1.100`，可将 `NODE_PATH` 指向含此依赖的独立目录。构建前先检查正式入口，试玩不写入正式入口、缓存清单或版本号。

```sh
node build.cjs --check
node preview/tiangui/bake.cjs
node preview/tiangui/build.cjs
node preview/tiangui/serve.cjs
```

`habitat.js` 共用崖壁、桥面和障碍物边界。`bake.cjs` 使用 `art/` 的六张原画烘焙 54 张切片及同源全图。修改原画、地貌或烘焙逻辑后重新烘焙，调整其余试玩脚本只需重跑试玩构建。生成物放在 `dist/`，不入库。启动脚本限本机访问，按 Ctrl+C 停止服务。

`terrain.js` 放置地标、落点、怪群和巡逻线。`geometry.js` 处理通行、视线和寻路。`land.js` 按镜头解码邻近切片，`details.js` 绘制灯光、风幡与落雪。`movement.js` 管点地、接管与脱战寻敌，`encounters.js` 管两王机制、重整与结算，`view.js` 和 `play.js` 连接地图、临时队伍与重开。试玩构建以 `isolation.js` 和页面安全策略隔离持久化和网络。

## 回归

```sh
node preview/tiangui/paths-test.cjs
node preview/tiangui/test.cjs
node preview/tiangui/test.cjs --walk --west --bridge
node preview/tiangui/test.cjs --walk --warrior --bridge
node preview/tiangui/test.cjs --walk --snow
node preview/tiangui/test.cjs --walk --west
node preview/tiangui/test.cjs --auto
node preview/tiangui/test.cjs --auto --warrior
node tests/five-map-test.cjs index.html
```

`paths-test.cjs` 检查导航网格、巡逻与三档行走速度，未模拟战斗。默认 `test.cjs` 含构造击杀和团灭，用于核对流程与奖励去重。`--walk` 从桥上出发，按指定方向点名，可选中途经桥或雪道。`--auto` 只开启全自动。后两种测试由引擎逐帧战斗，均不传送、改伤害或直接击杀。地表、预警、触控和实际设备表现需另开试玩文件检查。
