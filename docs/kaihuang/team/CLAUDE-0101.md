# Claude 交接单 · 2026-12-30 晚到 2027-01-01

给 Codex 看的。只写这段时间的改动，更早的查[变更记录](../CHANGELOG.md)。每一条的完整说明在 [PROJECT.md](../PROJECT.md) 同名小节。

- **从哪到哪**：Codex 最后一次推送 `53204fd0`（12-30 19:53）之后，到 `b7431f3d`（01-01 05:45）。共 21 次游戏提交，全部已上线。线上版本 `5b057fcac802`。
- **开工前**：从最新 `origin/main` 开分支。旧分支和本地候选落后 21 次提交，动过下面这些文件的，先合主线再交。

## 一、用户新定的规矩，别改回去

| 规矩 | 日期 |
|---|---|
| 首领机制不许反转真人的摇杆和左右。「左右不分，恶心」「人手操作，吐了」。新机制除了看电脑队友的胜率，还要按真人走法量一遍 | 01-01 |
| 首领介绍不许一句话带过。每招写清看到什么、怎么做、做错会怎样 | 01-01 |
| 狼王结阵玩法不改，要亲手按技能才算守住 | 01-01 |
| 伤害数字从怪右侧起、往上飘、往上叠，只在快进小地图时往左收住。试过换到左边和往下排，用户说违和 | 01-01 |
| 团本精英少掉装：具名精英每周每个难度最多一名掉紫装，普通守军每 20 名掉一件蓝装。首领掉落没动 | 01-01 |
| 玩家亲手选中、亲手打的那组怪随时能开，不受推进策略限制 | 01-01 |
| 打怪必须下马，野外和副本都一样，副本里全队一起上下马。唯一例外是无头骑士的纵马追逐 | 12-31 |
| 所有地图都能点地走路。坐骑按钮一直在，不能骑就变灰写原因 | 12-31 |
| 滑翔只能从起飞台起飞 | 12-31 |
| 任务就是接任务、打怪、偶尔采集探路。不出题、不选答案、不转盘。水下、云上、井下、滑翔、化身要放进主线 | 12-31 |
| 升级所需经验是原来的 85% | 12-31 |
| 折磨术士靠触发和联动，不能站着就打完。咒吃急速，抽魂只是自动放的底子 | 12-31 |
| 开区域地图、任务窗口时游戏照常走。背包、天赋、设置仍暂停 | 12-30 |
| 不再用黑框加纯文字的窗口，用下面第四节的两种样子 | 12-30 |

以前定的照旧：橙武封存；不做肉鸽式随机；队友都由玩家自己挑，不自动补齐；秘境限时 12 分钟不改；小怪数量不能删；核心增益要看得清，日常增益放小圆圈；兑换码明码不进仓库、分支和文档。

## 二、改了什么，去哪看

| 内容 | 主要文件 | 提交 |
|---|---|---|
| 第七个职业术士，折磨、召唤两系，含套装橙装 | `src/data/warlock.js` 的 `KH_WL`，`src/combat/warlock*.js`、`rotation-warlock.js`、`suit-warlock.js`、`orange-warlock.js`，`src/gear/warlock.js` | `342ac8d9` |
| 折磨重做成三咒成环，再改成吃急速 | `src/combat/warlock-ring.js` | `2ac4c44e` `b5e510ea` |
| 忘川骨笛跟着咒跳触发 | `orange-warlock.js` 的 `khWlBite` | `4d90c01f` |
| 四章据点任务，旧主线支线退出 | `chapters/posts/`，约定见[那里的 README](../../../kaihuang-demo/party05/chapters/posts/README.md) | `ebcd25d6` `eb10bdfa` |
| 五人本和秘境共用五张新地图 | `src/trails/`，难度在 `src/trails/level/` | `ebcd25d6` |
| 升级经验 75%，后来定为 85% | `src/player/character.js` 的 `xpNeed` | `ebcd25d6` `6881deb3` |
| 任务窗口、小窗、结算、掷点窗换样子 | `chapters/tale.*`、`src/ui/plate.js`、`src/styles/plate.css`、`loot.css` | `7f208f68` `52f4bb19` `ebcd25d6` |
| 野外 AI 头像框 | `chapters/mate.js` | `3e672c36` |
| 点地走路、坐骑按钮、下马打怪 | `src/ui/ground-walk.js`、`src/ui/mounts.js`、`src/player/mounts.js` | `971d90e2` `26c5fe75` `b33ff9ea` |
| 第三、四章的怪走近就动手，起飞台 | `chapters/ridge/wild.js` 的 `SIGHT`、`flight.js` 的 `pads` | `971d90e2` |
| 手机发烫，两批省电 | `src/core/main.js` 的 `khCampQuiet`，`src/render/` 的 `vista`、`crown`、`crown-palace`、`spire` | `f92a3ee4` `bcf9543b` |
| 团本亲手开第二组、精英少掉装 | `khOwnPull`、`khForceCanPull`、`khGuardLuck` | `bcf9543b` |
| 耐久低于 50% 出预警 | `src/ui/wear-alert.js` | `b8f19147` |
| 39 个首领介绍重写 | `src/data/book/`、`src/ui/boss-book.js` | `2990b50a` |
| 首领九处错误修好 | 蚩尤、梼杌、相柳、九尾狐、石像鬼等，见 `tests/boss-honest-test.cjs` | `f779b2c4` |
| 镜中女巫不再反着走 | `src/boss/nt_witch.js` | `b7431f3d` |

## 三、删掉和改名的，别再加回来

- **旧主线和支线**：`chapters/qing/story.js`、`wild.js`，`chapters/ridge/journey.js`，`chapters/south/` 的 `story`、`skirmish`、`riverRoad`、`guard8`、`basin8`、`wind8`、`interface`、`south.css`。由 `chapters/posts/` 和各章的 `posts.js` 接替。
- **旧五人本地图**：`src/art/lands/` 下五座副本的旧图，`src/render/star-route.js`，`src/trails/` 的 `nav`、`plan`、`draw`、`scenery`、`assets`、`overview`、`realm-atlas`、`realm-draw`。
- **旧首领介绍**：`KH_RELAY_GUIDE`、`KH_MAP_FIVE`。现在只读 `src/data/book/`。
- **旧规则**：清完怪两倍速赶路、坐骑页「隐藏队友坐骑」、女巫的 `both` 和 `n.reverse`。
- **改名**：`youdu-led-test.cjs`、`youdu-learning-test.cjs` 去掉了 `-test`，只在完整清单里跑。

## 四、写新东西时用这些现成的

- **确认、提示**用 `KhPlate.page`。**列表、结算**用 `plate.css` 的乌木窗。窗内收窄用 `@container`。
- 窗口打开时游戏要照常走，登记 `khKeepRolling(close)`。
- 能不能骑马统一问 `khMountHalt`。野外点地走路统一走 `khWalk`。
- 新声音接 `KHS` 的四路之一，不直接接 `AC.destination`。
- 角色列表：物品、居民、掉落池按 `CLS_LIST`（六个老职业，顺序不能动）。建角、招募、图鉴、分配按 `CLS_ALL`（七个）。

## 五、改一处要连着改的

| 改了 | 还要改 |
|---|---|
| 首领的数值、时间、招式 | `src/data/book/` 里那个首领的介绍，再跑 `map-guide-test` |
| 怪物画稿 | 重跑 `node tests/beast-frames-test.cjs --write` |
| 据点任务 | 新的一轮只加在据点最后，`id` 定了不改，不然玩到一半的存档会错位 |
| `src/`、`chapters/`、`live/`、`preview/` | `node build.cjs`，源码和生成的 `index.html`、`sw.js`、`ver.txt`、`maps/` 一起提交 |

## 六、还没做，等用户定或等真机

- 召唤术士还没有触发，要补得先把方案给用户看。
- 术士没有橙武，另外六个职业各有一把封存的，要不要补等用户定。
- 折磨打五只怪比雷法高约 8%，触发会不会太密，等用户试手感。
- 大蟹缩壳时基础自动不停手，会打壳弹伤自己。已问用户，还没回。
- 第二章同伴进队后名字和路上的人对不上。
- 发烫、字号、滚动都只在电脑浏览器和模拟里量过，没有真 iPhone 数据。

## 七、怎么验

- 完整清单：`node docs/kaihuang/team/regression.cjs --jobs=4`。我删改测试以后，这份清单从 `ebcd25d6` 起一运行就报「缺少」，这次已修好，共 350 项。
- 最近一次自带测试：`b7431f3d`，326 项过，2 项因云端缺 `pngjs`、`playwright` 没跑。清单里另外 24 项（据点走查、地形、幽都狱整场模拟）今天单独补跑过，全过。
- 测试只用临时角色，不碰玩家存档和云存档。

## 补 · 2027-01-01 晚：云存档过大

经济版上线后，用户四个角色的云端包超过 60 万字，云同步停住。修法在 `save/cloud.js` 的 `kcSeal`、`kcRead` 和 `save/backup.js` 的 `khShrink`、`khExpand`，`save/transfer.js` 的封包函数可收压缩好的字节。放不下一份时 `kcSend` 自动拆开。本机主档改存 `khDiskText`，占地减半。只改存放方式，没有动经济数值、账本字段和导出文件格式。用户 21:08 定：经济系统暂时不改，除非是 bug。

要注意的两件事：往存档里加大批记录前先跑 `tests/cloud-size-test.cjs` 看字数；改云端包格式时，旧格式必须照样能读，旧页面读到新格式要给出「换上新版」。

## 补 · 2027-01-01 晚：主城底栏加拍卖行

`src/ui/city-bar.js` 多一个 `auction` 键，`chapters/capital.js` 的 `service('auction')` 直接开市。原来的 `market` 仍是拍卖师对话，任务引路和点人都走它，不要合并。

## 坦克聚怪、接怪、拉几组（2027-01-02）

用户反馈：坦克没有聚怪技能，远程怪拉不到；玩家帮忙开两波，坦克接不住；高层玩家开怪直接被秒；想一次拉三组再开爆发。

查到的原因：
- 自由大图改成怪跟着玩家走以后，连拉再没启动过，五张图连拉次数都是 0。
- 怪被打开后，头 2.5 秒只盯开怪的人（`khPull`），只有嘲讽能拉走，电脑坦克又要等 0.8 秒才嘲讽。
- 怪的法术在起手时就锁了人，坦克嘲讽走了照样砸玩家。19 层胜遇「赤羽」一发 12760，T3 术士满血 11339。
- 断法安排（`G.intr`）一次只管一只。拉三组时三到六只同时念，其余的全漏，圣骑坦克会被一发打掉 45% 到 85%。

改动：
- `src/trails/pull-lead.js` 新文件：聚怪、接怪、提前减伤、选组、带头、灭后减组、轮流念咒。`KH_BIND` 和 `KH_LEAD` 放数值。
- `live/engine.js` 在 `twBind(g)` 后挂 `khLeadHook(g)`，手动时的按钮也在这里。
- `src/combat/party-ai.js` 先减伤、再接怪，目标经过 `khCatchAim`。`src/combat/enemies.js` 的 `cast` 起手问一次 `khCastWait`。`t2taunt` 和嘲讽技能会调 `khTauntCast`。
- `src/ui/keystone.js` 的 `ksDrawPullCue` 把拉几组和拉怪进度画成同一个气泡，挂在坦克头像旁。`khHaulTap` 点一下换数量，存在本机 `kh_party05_haul`。
- `src/ui/hud.js` 的 `HUD.dock` 表示五人队伍的合并条，`khDockHalf` 画左右两半。团队十人栏没有 `HUD.dock`，照旧两块。
- 脱战：`khLeash` 每拍把交战小怪的原位和牵引点带到玩家身边，回家前还原。原来凶水泽、星陨、天柜是玩家离怪原位 800 就回，玄宫、流波是全队离牵引点 790 满 1.4 秒就回。连拉三组测 20 趟，跑掉 11 组次：玄宫、流波 8 趟里有 7 趟，共 10 组次，有的只剩 1% 血；星陨 1 组次。改后同样 20 趟一组没跑。圣骑那一行是改脱战之前测的。普通五人本没改。
- 锁链画在 `FX.beams`，带 `chain` 字段。

19 层 T3，术士玩家，五张图各 2 趟，同一批种子（秒）。改之前用的是线上版 `584b11ac61a4`：

| 坦克 | 拉法 | 平均用时 | 限时率 | 团灭 | 每趟倒地 |
|---|---|---|---|---|---|
| 战士 | 改之前 | 770 | 30% | 1 次 | 0.8 |
| 战士 | 三组 | 670 | 80% | 0 次 | 0.4 |
| 圣骑 | 改之前 | 891 | 0% | 1 次 | 2.1 |
| 圣骑 | 三组 | 713 | 30% | 0 次 | 0.2 |

战士打凶水泽，场次从 16 场降到 8～10 场，星陨遗迹从 19～21 场降到 15 场。一次开两波再测：坦克在 300 码外，玩家会躲时 80 次 0 死，站着不动时 80 次死 2 次，都是站在红圈里。

测试：`tests/tank-lead-test.cjs`。

## 秘境指挥盘、绕行、领先直奔首领（2027-01-02）

用户要求：拉怪放到小地图下面，沿用团本指挥；秘境信息挪走，选了方案一（队伍栏右边）；全自动时镇压明显领先，坦克要会绕开小怪直接找首领。

- 改之前五张图的镇压都打超了，超出 6% 到 43%，等于白打一两组。
- 寻路：三份 `geometry.js`（凶水泽，天柜，星陨；玄宫和流波用凶水泽那份）的 A* 多收怪群周围的路费，抄近的直线也不穿怪群。`khShun` 为空时和原来完全一样。只有坦克和玩家躲，`twMove` 里取 `khShunFor`。
- 领先标准在 `KH_SHUN.quota`，绕行半径和路费在 `KH_SHUN.r / fee`。
- `khLeadPick` 决定下一步打谁：领先就是最近的首领，否则听地图，地图挑中绕行组就另找。
- 指挥：`khKsOrders` 判断能不能指挥，`khOrderOn` 是团本或秘境。`khOrderReady` 仍只管团本，战术按钮和团队减伤不会跑进秘境。
- 「跟我走」会把全自动转成基础自动。
- 秘境信息的宽度由 `ksInfoWidth` 算，不到 62 就改贴小地图下沿。

19 层 T3，术士玩家，五张图，电脑打的：

| 坦克 | 拉法 | 趟数 | 改之前 | 现在 | 限时率 |
|---|---|---|---|---|---|
| 战士 | 三组 | 10 | 670 | 613 | 80% 到 100% |
| 圣骑 | 三组 | 10 | 713 | 617 | 30% 到 100% |

战士默认两组 5 趟 618 秒。10 层散人只拉一组 5 趟 461 秒。都没有团灭和卡住。

测试：`tests/tank-lead-test.cjs` 加了指挥盘、绕行、领先直奔首领，`tests/keystone-ui-test.cjs` 改查新位置。
