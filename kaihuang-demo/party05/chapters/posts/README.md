# 据点任务：四章共用的约定

## 用户定的调（照这个做，别加戏）
- 「这种游戏，就是接任务，打怪，偶尔探索一下，采集一下的模式。」「任务多做点打怪的，不然都不知道任务在干嘛。」
- 「一个地图，就是几个据点，每个据点都有一些任务，基本以打怪为主，每个据点做到最后就告诉我去另外一个据点，全部据点做完，差不多就完成等级的80%，剩下的20%引导打1-2次副本就行了。」
- 「据点要有npc，由npc发任务，头上带感叹号，容易辨认。」
- 全等级升级所需经验是原来的 85%（2026-12-31 用户定，先前用过 50%、75%）。
- 2027-01-02 用户定：章末副本打两趟就够。每章最后一轮交差时，经验至少补到本章的等级（`core.js` 的 `rest`），所以不用再补打；任务栏写「还剩 N 趟」。涿鹿两座本各一趟。
- 不出题、不选答案、不转盘。任务名一眼看懂：「猎杀狙如 3 / 8」。一次只记一个据点的事。
- 旧的主线剧情和支线剧情全部退出任务栏和行记。
- 2026-12-31 用户定：水下、云上山街这些做得好的特色地方要做进主线，用任务推着玩家去探索。「第二章不是有水下的地图吗，你做主线任务，不把这种特色地图加上吗？那就太浪费了吧，还有第三章云上小镇做得也很好。」「要把这些值得探索的地方做进主线任务里面。」路边小活动仍是可去可不去。

## 文件和归属
| 文件 | 谁改 |
|---|---|
| `chapters/posts/core.js` 进度、奖励、窗口流程 | 主控。要加接口先说，不要各自改 |
| `chapters/posts/art.js` `posts.css`、`src/ui/hud.js` 里的 khTrackDraw / khTrackHit | 界面组 |
| `chapters/posts/book-south.js`、`chapters/south/**` | 第一章组 |
| `chapters/posts/book-qing.js`、`chapters/qing/**` | 青岚泽组 |
| `chapters/posts/book-youshan.js`、`chapters/ridge/**` | 幽都山组 |
| `chapters/posts/book-zhuolu.js` | 涿鹿组 |
| `src/player/character.js` `src/save/**` `src/data/world.js`、`tests/level-*.cjs` `tests/leveling-*.cjs` `tests/posts-*.cjs` | 数值组 |

## 名册（book-*.js）
```js
KhPosts.define('south',{n:'陨星荒原',from:1,to:10,k:1,   // k 是本章任务经验的总倍率，调快慢用
  end:{t:'过北桥，去青岚泽',s:'10 级开放'},             // 本章走完后任务栏显示的两行
  posts:[…] 或 {seal:[…],star:[…]}})
据点 {id 全局唯一、定了不改, name, zone 本章认得的地图号, lv:[从,到], npc:{name,title,cls,race,at}, bg 窗口底图名, next 做完后指路的话, waves:[…]}
一轮 {say 发任务的话, done 交任务的话, wait? 没做完时的话, jobs:[…1–3 项], gift:{gold,pot,gear:'hands'|'g_trk_2'|'weapon'…,t:装备档}}
任务 {id 全局唯一, k, t 任务名 ≤12 字, lv 怪的等级, x 任务经验折合几只同级怪(可不写), at 地点}
  k:'kill'    mobs:['wolf','juru'], n:8          普通怪，另写 packs:[…] 出生点
  k:'boss'    mob:'greymane', name:'灰鬃'        接了任务才出现的精英，只出一只
  k:'pick'    icon:'herb|ore|crate|water|shell|feather|wood|paper|reed|sack|peach|bamboo', thing:'止血草', n:4, spots:[…]
  k:'look'                                       走到就算
  k:'dungeon' dg:'ruins', n:2                    打通一次加一。计数由数值组在副本结算处调 KhPosts.clear(dg)
```
任何一种任务都可以带 `trip`，表示要去特色地方做：`deep` 水下、`well` 井下、`cloud` 云上山街、`fly` 滑翔、`rhino` `tiger` `ape` 化身。
- 种类照旧（boss / kill / pick / look），图标、任务栏和计数都不用另写。怎么去、怎么算数由各章自己接：`aim`、`go`、全自动、地图标记都要认得 `trip`。
- `KhPosts.kill(章,CH,怪编号,trip)` 带上现在在哪；host 给 `trip(任务)`，人到了那里（或变了身）返回真，自动战斗才去打。
- 本次补路的目标在原轮末尾追加，标记 `route:1`，同一轮保留原委托。已经领取的旧任务沿用原要求和奖励。新接任务在本轮进度写入 `route:1`，交差后清除。青岚泽新增目标排序在旧地面目标之后，以保留原先的刷怪种子。
- 新的一轮只能加在一个据点的最后，不能插在中间，也不能加新据点。存档按第几个据点、第几轮记，插在中间会让玩到一半的人错位。

坐标写各章自己的写法：第一章是地点名或 {x,y}；青岚泽、幽都山、涿鹿写 [地点号, x, y]（底图像素，走 QL.smooth）。
话要短、直白、说清去哪打什么，不超过 48 字，不卖关子，不写剧情。怪名用游戏里已有的山海经名。

配比：每章 4–5 个据点，末尾那个是副本门口。每个据点 2–3 轮，每轮最多 3 项；七成打怪，剩下采集和探路；每个据点最后一轮要有精英。
用 `node tests/posts-budget.cjs index.html south` 核账，据点全部做完（副本前）按 85% 的门槛约占本章经验的七成，剩下的靠打怪和副本。

## 每章要接的（adapter）
启动时 `KhPosts.attach('south',{…})`，host 要有：
| 方法 | 干什么 |
|---|---|
| `on()` | 当前这张图归不归这一章 |
| `go(id?)` | 自动走去当前目标；给了任务编号就先 `KhPosts.focus`。目标是 NPC 就走到面前自动开口（调 `talk()`）；是打怪就走到最近那只该打的怪旁边，没有活的就走到怪窝；是采集就走到最近一个没捡的；跨图也要能一路走过去 |
| `near()` | 站在当前据点 NPC 面前没有 |
| `talk()` | `KhPosts.talk(host)` |
| `stop()` `save()` `after()` | 停下寻路、存档、关窗后刷新任务栏和按键 |
| `award?(r)` | 本章有自己的结算飘字就给，没有就不写，用共用的 |

还要做到：
1. NPC 站在据点里看得见的空地，周围是安全区，不会有怪和敌对冒险者打断说话。头顶用 `KhPosts.sign(c,x,y,KhPosts.mark(v),t,s)`，每帧画，在人物和景物之上。只有当前据点的 NPC 有记号。
2. 走近 NPC（手动也算）屏幕下方出按键「和海因说话」；点 NPC 走过去并开口；自动寻路到了直接开口。
3. 任务栏用 `HUD.track=KhPosts.lines(章,CH,在赶路)`；点按用 `khTrackHit(p)` 拿到行，`row.id==='npc'|'head'` 走 `go()`，是任务编号走 `go(row.id)`；正在赶路时再点一下是停下。`HUD.mark` 指向当前目标。
4. 打死怪时调 `KhPosts.kill(章,CH,怪编号)`，返回值不为空就飘一行「猲狙 3 / 5」，`full` 时响一声，`all` 时提示回去找谁。队友打死的、自己有份的都算。敌方冒险者抢走的不算。
5. 自动战斗挑怪只挑 `KhPosts.prey(章,CH)` 里的（为空就照旧）。做满一项后接着找下一项的怪；任务全做完就不再打怪，全自动自己走回去交差、接下一轮；没开全自动的停下等玩家。
6. 怪要够密：每项打怪任务的怪窝同时有 6–9 只，散在一片能走到的空地上，隔开 25 以上（按本章的距离单位换算成大约半个屏幕能看到 3–4 只），死后 15–20 秒补。怪的等级写任务里的 lv，不比玩家高 2 级以上。
7. 精英在接到任务后出现在 at 附近，做完就没；离开或倒下后回来要还在。打死调 `KhPosts.hit(章,CH,任务编号)`，照常掉落。
8. 采集：地上用 `KhPosts.thing` 画，走近 14 单位内站定，`KhPosts.ring` 转满约 1 秒算一个，调 `hit`。捡过的 30 秒后重新长。点一下会走过去；自动寻路时捡完自动去下一个。
9. 探路：走到 24 单位内调 `hit`。
10. 任务页用 `KhPosts.pageHTML / bindPage`，旧的主线、支线、拾遗卡片拿掉。可去可不去的玩法（井下、潜水、滑翔、路边活动）收成任务页底部的小入口。
11. 旧剧情的代码、对话、专用怪、题目删干净，不留死代码；世界停在「事情已经解决」的样子（河里有水、桥通了、灯亮了）。
12. 老角色：等级、金币、装备、已完成记录一律不动；做到一半的旧任务按等级对到据点（core 已处理）；做完没领的旧奖励照发；地图开放条件只看等级。

## 规矩
- 只在自己的工作目录和分支里改，不推送，不碰别人的目录，不碰真实存档，不建线上表。
- 本机只有 2 个核：开浏览器一律 `KH_LOCAL=1`（自动排队），测试只跑和自己有关的，不跑整套。
- 生成文件 index.html、sw.js、ver.txt 不用提交，由主控合并后统一生成。提交前 `git checkout index.html sw.js ver.txt`。
- 给玩家看的字一律中文、短、白话。

## 画面（art.js、posts.css）
各章调用的画法，都不用自己存图，每帧画就行：
| 函数 | 画什么 |
|---|---|
| `KhPosts.sign(c,x,y,KhPosts.mark(v),t,s)` | 头顶记号。`(x,y)` 是头顶，头顶上有名字的 `y` 传名字的上沿。`s` 传镜头缩放 |
| `KhPosts.pin(c,x,y,k,h=17)` | 小地图和文字里的小号记号，`(x,y)` 是正中，`h` 是高 |
| `KhPosts.thing(c,x,y,icon,t,s)` | 地上可捡的东西，`(x,y)` 是贴地那一点 |
| `KhPosts.ring(c,x,y,f,s)` | 采集进度，`(x,y)` 是圆心，建议放在东西正中偏上 14 单位 |
| `KhPosts.tick(r,name?)` | 打怪计数飘字。`r` 直接传 `hit` / `kill` 的返回值，为空时不画；`name` 可写刚打死的怪名。整轮做完会自己多一行「回去找某某」。只画不出声 |

任务窗口左边的画：名册里的 `bg` 可以不写，会按「章-据点编号」自己找到实景。要换就写下面的名字：
- 第一章：`south-pine` 松风村、`south-peach` 桃溪村、`south-camp` 落星驿、`south-river` 枯河床水井、`south-arch` 断拱、`south-ruins` 陨坑裂口
- 青岚泽：`qing-ferry` 长桥渡口、`qing-rain` 听雨村鱼市、`qing-grove` 竹棚、`qing-heishui` 黑水关、`qing-xiong` 古祭坛
- 幽都山：`youshan-songxue` 雪驿信铺、`youshan-fenglu` 铁匠炉、`youshan-yunti` 雪阶、`youshan-xueyi` 雪驿仓房、`youshan-heishui` 黑水宫门
- 涿鹿：`zhuolu-zhushui` 毡帐、`zhuolu-yinma` 饮马槽、`zhuolu-yuanqi` 掌印石和溪水、`zhuolu-guimu` 草棚、`zhuolu-duanji` 断戟门
- 通用（`src/art/plates/`）：`camp` `boat` `gate` `forge` `arch` `stone` `hall` `shop` `war` `night` `dg-ruins` `dg-xiong` 等
新加据点想要自己的实景，放一张 360×434 的 `art/posts/章-据点编号.webp` 就会用上，不用改代码。

小图标名：`herb` 草药 `ore` 矿石 `crate` 货箱 `water` 水囊 `shell` 贝壳 `feather` 羽毛 `wood` 木料 `paper` 信件 `reed` 芦根、甘草、谷穗 `sack` 盐袋、粮袋 `peach` 桃花 `bamboo` 青竹，另有 `map` 探路、`hunt` 打怪、`dg` 副本、`skull`。别的名字画不出来。
