# 流波海墟 · 全境三王试玩

05 本地独立试玩。临时 40 级五人队使用 3 层镇石，默认法师。网址加 `#warrior` 可用战士入场。重开即清空，本地角色、正式存档、掉落和返程不受影响。[三地无首领样图](../liubo/README.md)保留。

## 怎么玩

- 点地、摇杆、WASD 或方向键移动。点小地图或按 M 看海图。点地寻路，点怪出手，右侧能选首领、看战果或打开试玩说明切职业。移动键和摇杆可以随时接手。
- 西北的夔和东南的大蟹可任选先后。东北蓝渊可以游过去。前两王倒下后主动点鲲开战。普通水域不掉血，鲲的潮墙收拢时要回圈。
- 连续海面有 14 个地标。沙洲从露出变到可游，潮汐每 48 秒一轮。深水随时可过，人物与宠物各自入水，坐骑入水收起、出水恢复。高船舷和露出的礁石挡人、挡视线，沉入水下的肋木可以游过。
- 试着从断龙骨一端点鲛人，第一发弹道离手后回到船舷后，看它绕行。继续点沿岸游来的旋龟可合拉。远行途中接敌会先停步，手动可以继续引怪。
- 12 群驻留、6 群随潮巡游。整群首次清完得 18%、20% 或 22%。三王击败、镇压达到 100% 且脱战后结算。可先打鲲再补怪。蓝渊外四群共 82%，珊瑚浅海北边另有 22%。
- 左侧「基础自动」点一下进入全自动，自动选怪、绕障、打首领和补镇压。全自动整队倒地后最多重整两次，再次团灭由玩家决定。重整保留本趟战果和罚时。

## 构建和验收

从 `kaihuang-demo/party05` 执行。地表烘焙及水线、遮挡、首领画布测试依赖 `@napi-rs/canvas`。浏览器测试使用 `playwright` 和 Chrome。先核对正式入口，地形或地表绘制变更后重烘，其余修改只需重建单文件。

```sh
node build.cjs --check
node preview/liubo-full/bake.cjs
node preview/liubo-full/build.cjs
node preview/liubo-full/serve.cjs 41745
```

用浏览器打开 `http://127.0.0.1:41745/`，也可直接打开 `preview/liubo-full/dist/liubo.html`。本机服务只提供这一个页面。临时产物在 `dist/`，不纳入 Git。

| 验收 | 命令 |
| --- | --- |
| 可走格、群坐标、重整点和巡逻线 | `node preview/liubo-full/terrain-test.cjs` |
| 四种潮位的点地实走 | `node preview/liubo-full/tide-route-test.cjs` |
| 水线、浪花、骑姿比例和上岸恢复 | `node preview/liubo-full/water-test.cjs` |
| 实体底座、前后遮挡和战斗预警 | `node preview/liubo-full/cover-test.cjs` |
| 冷切、折返、外海和战斗原片 | `node preview/xiong/tiles-test.cjs liubo-full` |
| 首领机制、脱战清理、团灭和结算 | `node preview/liubo-full/boss-test.cjs` |
| 直点两序、绕怪横穿鲲背、杀鲲后自动补分 | `node preview/liubo-full/walk-test.cjs` |
| 两职业全自动、接管、绕舷单拉合拉与回位 | `node preview/liubo-full/auto-test.cjs` |
| Chrome 成品鼠标、触屏两种方式点全自动到结算 | `node preview/liubo-full/browser-test.cjs` |

战斗测试通过同一构建器接入原模拟。机制边界可单独布置局面。实走和全自动测试由临时队伍正常移动与战斗，浏览器测试只向页面发送实际输入。移动端模拟不能代替实体手机的发热、内存和长时间跨区验证。
