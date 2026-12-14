# 交接：开荒「开到 30 级 / 第三张地图 / 试玩选等级」

写给接手的帮手。写这份的是「甲」，第二张地图「青岚泽」和 20 级是甲做的（已合进主线 0.7.1）。
这次的活甲还没动代码：只把主线同步到了 `4853153`（0.7.1）。分支 `jia` 和主线一样，多出来的只有这一份文件。

先读 `/home/claude/kh_brief.md`（共同规矩），再读 `kaihuang/dev/README.md` 里「等级开到 20、第二张野外地图」那一节。

---

## 1. 多张野外地图是怎么搭的

**数据**在 `src/14_zone2.js`，**画面**在 `src/75_zone2.js`。拼装顺序在 `build.py`：`14_zone2` 在 `20_sim` 前面，`75_zone2` 排在最后。

- `ZONES = { wastes, marsh }` 放着所有野外地图。`ZONE_LIST = ['wastes', 'marsh']` 管顺序：出城选图的牌、`zoneFor` 都按它排。
- `ZONE`（在 `12_mobs.js`，是 `let`）指「当前这一张」。`setZone(id)` 切图；`newField(ps, fac, seed, { zone: id })` 会先切再建。旧代码里写 `ZONE.xxx` 的地方不用改。要固定指荒原就写 `ZONES.wastes`。
- `zoneOpen(ch, id)` 的判断是 `ch.lv >= Z.lv[0]`。`zonesOpen(ch)` 列出能去的图，`zoneFor(ch)` 给出能去的里最后一张。
- 上次去的图记在角色存档的 `ch.zone` 里。

### 加第三张图要动哪些地方
1. **`ZONES.xxx = {...}`**，照 `ZONES.marsh` 抄。字段：
   - 必填：`id`、`n`、`lv: [下限, 上限]`、`w`、`h`、`camp: { seal: [x,y], star: [x,y] }`、`areas`、`elites`。
   - 可选：
     - `gate`：副本门坐标，`null` = 没有门。
     - `gateN`：大地图上门的名字。
     - `spots` / `spotN`：探路任务要走到的地标和它的名字。
     - `relics` / `relicSpr`：地上能捡的东西的坐标和画法。
     - `scene`：用 `SCENE_FN` 里哪套画法。
     - `pick`：出城选图牌上画哪三只妖物，写 MOB 的键。
   - `areas` 每项的写法：`{ id, n, mobs, lv: [a,b], x, y, r, packs, size: [1,1] }`。`size: [1,2]` 表示有 35% 的窝是两只。
   - 坐标原点在地图正中，y 往下是南。营地放西南、东南，越往北越难。
2. **`ZONE_LIST`** 末尾加上新图的 id。
3. **营地的人**：`NPC.seal.push(...)` 和 `NPC.star.push(...)`，每人带 `zone: 'xxx'`。三个人的 `id` 不能跟别的图重，青岚泽用的是 `cap2 / shop2 / scout2`，新图可以用 `cap3 / shop3 / scout3`。卖药的人加 `shop: 1`。
4. **任务**：`QUEST.push(...)`，每个带 `zone: 'xxx'`。任务 id 青岚泽用的是 `m1…m13`，新图换个前缀。现成能用的类型：
   - `talk`
   - `kill { mobs, n, at }`：`at` 写区域 id，或者区域 id 的前缀，比如 `'reed'` 能匹配 `reedW / reedE`。
   - `collect { mobs, n, p, item, u }`：`u` 是量词。
   - `relic { n, at, item, u, spr }`：要有地图的 `relics`。
   - `elite { mob, at }`：`at` 写精英的 MOB 键。
   - `reach { at, spr, txt, done }`：`at` 写 `spots` 里的键。
   - `boss { mob, at: 'gate' }`
   - 奖励写法：`rew: { xp, gold, pot, slot, t }`，`t` 是绿装档。`trk: '物品id'`；`bw: 'b_xx_'` 表示按职业发蓝武器，id 是前缀加上武器类型。
5. **妖物**：`Object.assign(MOB, {...})`，`art: ['dy', id, 倍数]`。数值写的是 10 级时的数，内核按 `lvK(等级)` 缩放。**精英**写 `elite: 1, drop: '蓝装id'`。
6. **画面**：在 `75_zone2.js` 里写一个 `sceneXxx(fac)`，登记进 `SCENE_FN.xxx`，地图上写 `scene: 'xxx'`。
   - 地皮照 `bakeTileMarsh` 抄（640×640 一块，四边要接得上）。
   - 色调图照 `bakeTintMarsh` 抄（十分之一大小，小地图和大地图也用它）。`AC` 里按区域 id 给颜色。
   - 景物用 `add(k, x, y, sp, { sc, glow: [颜色, 高, 大小, 亮度], ph })` 往里放。`k === 'tree'` 的景物挡住自己时会变淡。
   - 精英脚下要清出空地，`sceneMarsh` 最后那行就是干这个的。
   - SPR 缓存键别跟别的重。
7. **出城选图的牌**：`paintZoneCard(cv, id)` 里写死了两张图的 `tint`，取法是 `id === 'wastes' ? 'tint' : 'tint_' + id`。现在只认得 `bakeTintMarsh`，第三张图要在这里加一个分支，选对这张图的色调画法。
   - `.zpick` 是横排的，三张牌放得下，但每张 `cvs(..., 236, 112)`，三张加间距会超过 700 宽。要缩到 200 左右，在 844×390 的手机横屏上截图确认。
8. **`test/load.js`**：要在 node 里用的新名字加进 `names`。

### 副本门（凶水泽要接进青岚泽）
- 荒原的门写死在 `70_main.js` 的 `slowTick` 里，就是 `gd < 170` 那一行：只认 `ZONE.gate`，里面有 `qBump(CH, 'q11')`，还会出「进入 星陨遗迹」。
- 青岚泽现在是 `gate: null`。古祭坛只是 `spots.altar`，配一个 `reach` 任务 `m13`。
- **建议的做法**，不往那条长行里塞东西：
  1. 地图上加 `dg: 'xiong'`，同时把 `gate` 设成祭坛坐标 `[20, -1110]`。
  2. 在 `75_zone2.js` 里写一个函数，比如 `fieldGate(P)`：门在附近、而且当前图的 `dg` 不是 `ruins` 时，自己设 `HUD.ctxOn = { s: '进入 凶水泽', fn: () => { saveGame(); enterDungeon('xiong') } }`。
  3. 在 `slowTick` 里 `fieldSpots(P);` 的下一行单独加一行调用它。
  4. 把原来那条长行的条件改成 `if (gd < 170 && (ZONE.dg || 'ruins') === 'ruins')`，这是唯一要碰旧长行的地方。
  - `enterDungeon(id)` 已经能带副本 id（乙加的）。主城选副本在 `60_ui.js` 的 `openDgPick`，判断能不能进在 `dgWhy`。
- 九婴任务照荒原 `q12` 写：`{ k: 'boss', mob: 'jiuying', at: 'gate' }`。`qWhere` 对 `at === 'gate'` 会返回 `Z.gate`，所以青岚泽有了 `gate` 就能指过去。
- 满级提示在 `70_main.js` 的 `onLevelUp` 末尾：现在是 `满级了。这一版到 N 级`，还有 `CH.lv === ZONES.marsh.lv[0]` 时提示去青岚泽。

---

## 2. 经验、每天足额、装备档次的算法

都在 `25_char.js`。

- **升一级要的经验** `xpNeed(L)`：
  - `L < 10`：`(45+12L)(3+2L+.75L²)`
  - `L >= 10`：`(45+12L) × (80 + 2(L−10))`，也就是同级怪 80 只起，每级多 2 只。
  - 往 30 级延伸，照这个式子算下去就行：20 级每级 100 只同级怪，29 级 118 只。要调节奏，就改 80 和 2 这两个系数。
- **同级怪给的经验** `mobXp`：`45+12L`。高 3 级以上 ×1.2，低 3 级 ×0.5，低 5 级 ×0.1。精英 ×4，召出来的小怪 ×0.3。
- **每天打怪的足额经验** `dayXp(lv)`：`lv < 10` 是 12000，以后是 `100 × (45+12lv)`。超过只给一成。任务经验不算在里面。
- **离线挂机** `idleCalc`：每小时顶 4 只同级怪，最多攒 12 小时，记作 `'idle'`，不占足额经验。
- 20 级时的数：10→20 级总共要 196,890 经验，青岚泽任务给 74,200（三成八）。每天挂机 12 小时，模拟要 4 天。
- **绿装档次**：
  - `tierOf(lv) = clamp(floor((lv−1)/2), 0, TIER_MAX)`，`TIER_MAX` 在 `14_zone2.js`，现在是 9。
  - 第 t 档的装等是 `(t+1)×2`，所以 9 档是装等 20。
  - 30 级要再加五档 10–14（装等 22–30），并把 `TIER_MAX` 改成 14。
  - 名字在 `TIER_N / WPN_N` 里，每种甲、每种武器一个数组。`14_zone2.js` 用 `push` 往后接，第三张图照那段写法再接 5 个名字，戒指单独一个数组。
  - 属性由 `addItem` 按装等、部位、品质自动算，不用手写。
- **强度对怪的比例**：玩家强度 = `16 + 5×等级 + 装备`；怪的系数 = `lvK(L) = (16+8.4L)/100`。
  - 20 级一身 9 档绿装大约是强度 186 对怪 184。
  - 30 级大约 270 对 268。照这个比例，怪的数值不用特意加强。
- **凶水泽的掉落**是装等 22–24 的蓝装，绿装的档别越过它太多。

---

## 3. 练级模拟（`test/sim.js level`）

- 一天一天地过：
  - 当天的足额经验拿满就收工，过一夜。
  - 过夜按 `IDLE` 小时挂机，默认 12，`IDLE=0` 是不挂机。
  - 做任务按当前图的 `qZone` 来；当前图的任务做完、等级又够下一张图了，就 `goZone(zoneFor(ch))`。
  - 没任务可做时，挑「下限 ≤ 当前等级、上限 ≤ 当前等级 + 1」里最后一片区域刷怪。
- `TO=级数` 练到几级停，默认 `LV_CAP`。`TAL=old` 天赋按三系的先后点，默认先点输出系，并且不让新学的技能顶掉主要输出技能。
- 现在的输出只分「1→10」「10→满级」两段，在 `at10` 那里记。扩到 30 级时照着加一个 `at20`，把 10→20、20→30 分开报；最后那行平均值也一样分开。
- 有两处是写死的：
  - 地上捡东西走的是 `Z().relics[0]`，然后直接 `qBump` 记够数。
  - 探路用 `K.qWhere`。
  - 第三张图要是有新任务类型，得在 `while` 里补。
- 碰到 `boss` 任务会跳过（模拟里不打副本）。凶水泽那个任务加上以后，它也会被跳过，不会卡住。
- 其他几个模式：
  - `node test/sim.js field all 2`：单刷同级怪，表 `tests` 在文件开头，`ZONE=marsh` 只跑这一张。
  - `node test/sim.js elite all 4`：只跑 `ZONES.marsh.elites`，要扩就改成循环所有图。
- `test/all.sh` 里跑的是 `level all 1`。
  - 现在六个职业到 20 级约 35 秒（两核的机器）。到 30 级大概翻一倍，可以接受。
  - **别在 all.sh 里加 `IDLE=0`**，不挂机那一档要多跑好几倍时间。

### 现在的数（0.7.1，`level all 1`，挂机 12 小时）

| 职业 | 10→20 级打怪 | 战斗 | 死 |
|---|---|---|---|
| 战士 | 433 只 | 78 分钟 | 2 |
| 圣骑士 | 424 只 | 78 分钟 | 1 |
| 猎人 | 436 只 | 68 分钟 | 3 |
| 刺客 | 429 只 | 82 分钟 | **8** |
| 牧师 | 438 只 | 62 分钟 | 1 |
| 法师 | 440 只 | 61 分钟 | 3 |

**刺客死得多，甲没查原因。** 单刷数据（`ZONE=marsh node test/sim.js field rogue 3`）里，刺客在 11、16、18 级每 10 分钟死 2.5–3.8 次，别的职业大多是 0。
- 可疑的点，未核实：刺客是近战布甲（皮甲 `arm0 .05`），身上血最少的近战。`soloAI` 里「血低于 85% 先歇着、35% 喝药」对所有职业一样。刺客会被远程怪和读条怪一起打。
- 查的办法：在 `field` 模式里看刺客死的时候身边有几只怪、是不是一拉一串。
- 要改就改刺客野外生存那一层，比如 `soloAI` 里按职业的歇息线，或者 `charStats` 里刺客的护甲或血量。**别动副本数值。** 改完跑 `dg all 2` 和 `builds.js 1`，确认副本没变。

---

## 4. `test/zone2.py`（第二张图的真点检查）

用法：

```
cd kaihuang/dev/out && python3 -m http.server 8781
cd kaihuang/dev && python3 test/zone2.py http://localhost:8781/index.html
```

- 按顺序走：建 13 级试玩 → 点「出城」→ 弹几张牌、哪张标了「合适」→ 进青岚泽 → 营地的人和「！」→ 捡灵芝 6 朵 → 18 级探路到古祭坛 → 大地图 → 浅滩自动打 2 分钟 → 三只精英各打一场 → 6 级角色出城直接进荒原。
- 打精英前会按等级点满天赋。不点天赋的话，法师、猎人打不过判木和镇渊（README 里写了）。
- 截图存在 `out/zone2_*.png`。
- 扩到第三张图：
  - 选图要变成三张牌，断言「弹几张图」应该是 3。
  - 再加一段：建 25 级 → `__dbg.zone('新id')` → 各片区域 `__dbg.tp(x,y)` 截图 → 三只精英。
- 用得上的调试口：
  - `__dbg.mkLv(职业, 种族, 阵营, 等级)`：建指定等级的试玩角色，一身该等级的绿装，前面的任务算做完。
  - `__dbg.zone(id)`：进某张图。
  - `__dbg.field()`：去荒原。
  - `__dbg.tp(x, y)`、`__dbg.auto(1)`（之后把 `__dbg.G.autoOpt.r` 设成 `1e6`，就不只在原地打）。
  - `__dbg.ff(秒)`：快进。
  - `__dbg.pick()`：等于点出城。
  - `__dbg.lv(n)`：改等级。

### 试玩选等级（建角色页）
- 现在是 `index.tpl.html` 里的 `#ctest` 复选框「直接 10 级试玩」。`70_main.js` 的 `#cok` 点击里调 `testChar(fac, race, cls)`，这个函数在 `25_char.js`，写死 10 级。
- `75_zone2.js` 里已经有 **`testCharAt(fac, race, cls, lv)`**：按等级给一身绿装（饰品 13 级起 `g_trk_3`、18 级起 `g_trk_4`），把 `Q.lv < lv` 的非副本任务都算做完。
- 改成选 10/20/30：
  1. 复选框换成三个小牌子（数字加一个小图，选中描金边），记在 `NEW.tlv`。
  2. `#cok` 那行改成调 `testCharAt(..., NEW.tlv)`。
  3. `60_ui.js` 的 `#tnote` 提示文字和 `openCreate` 里的 `$('#ctest').checked = false` 跟着改。
- 注意：`testChar` 把 `ch.test = 1`。`dgWhy` 认 `CH.test`，荒原的门要做完任务才开，试玩角色可以直接进。30 级饰品要加一件新的。

---

## 5. 妖物还剩哪些（`DY.ids()` 60 种，减去所有 `src/*.js` 里用过的）

**还没用过的 19 种：**
haozhi 豪彘、tulou 土蝼、min 鴖、jiao 狡、menghuai 孟槐、ershu 耳鼠、nafu 那父、heyu 合窳、qiuyu 犰狳、mafu 马腹、jiaochong 骄虫、huan 讙、yiji 㺔即、chishu 蚩鼠、xuanhu 玄狐、qique 鬿雀、xuanbao 玄豹、xuanhuT 玄虎、xixi 鳛鳛鱼

- 凶水泽用掉了 bibi、yonghe、shengyu、qitu、shuima、xuangui、heluo、ranyi、tiaoyu。
- 猎人契兽用了 tiangou。
- 用掉这 19 种以后，`DY` 里的小妖物就全用完了，乙的团本小怪只能用凶兽或重复用。分的时候可以先跟总管说一声。
- 中文名和《山海经》原文在 `../../dangyao/dev/src/10_data.js` 里（搜 id）。
- 体型大的几只（原游戏 `xp: 4`）是 jiao、nafu、heyu、xuanhuT，适合放大了当精英，`art: ['dy', id, 1.7]` 上下。
- 甲原本想好的主题（仅供参考）：**幽都山**，雪岭加黑水。《山海经》：「北海之内，有山，名曰幽都之山，黑水出焉，其上有玄鸟、玄蛇、玄豹、玄虎、玄狐蓬尾」。玄狐、玄豹、玄虎都还没用，雪白配黑水，跟荒原的褐色、青岚泽的绿色都分得开。
- 凶兽（`dyb`）没用过的还有二十多只。乙在做团本，别从里面挑。

### 精英招式在野外单人能用哪些（`20_sim.js` 的 `mobAbil`）
- **能用**：`cone`、`pbaoe`、`circleT`（照旧写 `self: 1`）、`line`、`cast`（`bolt` / `shock` / `heal`，`intr: 1` 能打断）、`summon`、`frenzy`、死后的 `burst`。
  - `shock` 每放一次怪的 `dmgK` 会 ×1.08，拖久了越打越疼。
- **`dot` 在单人野外放不出来**：它只挑「不是当前目标」的队友，单人时没人可挑。精英别用它，不然那一招等于没有。
- `fixate`、`pcharge`、`soak`、`pads`、`beam` 和凶水泽那几种是副本机制，别用在野外。
- 已经用过的组合：
  - 判木：`pbaoe` + `cast`
  - 白蓑：`line` + `cone` + `frenzy`
  - 镇渊：`circleT` + `summon`
- 精英血量大约是同级普通怪的 4 倍才放得出招（青岚泽的是 11000–13500）。
- 模拟验证：`elite` 模式会统计每趟每招出了几次，按等级点天赋单挑大约 20–40 秒为宜。

---

## 6. 踩过的坑

1. **别在长行中间加 `//` 注释。** `70_main.js` 的 `__dbg` 一行、`slowTick` 里那几行都是一整行写到底的，在中间加 `//` 会把后面的 `auto()`、`pause()` 等全注释掉，还不报语法错，只会在测试里报「`__dbg.auto` is not a function」。挂进旧流程就单独加一行，注释放在行尾。改完可以用这个查语法：

   ```
   node -e "new Function(require('fs').readFileSync('out/index.html','utf8').match(/<script>([\s\S]*)<\/script>/)[1])"
   ```

   查不出被注释吞掉的代码，所以还得跑一遍浏览器测试。
2. 用 python 做字符串替换改源码时，**先把所有要换的地方都核对一遍、都能找到，再一起写回**。甲第一次改到一半断言失败，文件只改了一半。
3. **存档兼容测试**别在游戏页里写 localStorage 再刷新：页面关掉时会 `saveGame()`，把你写的覆盖掉。先打开同域名下一个不存在的页面（404 页），写进去，再打开游戏页。甲的脚本在 `/tmp/jia/oldsave.py`（拿线上旧版 `file:///home/claude/sd1001902/kaihuang/index.html` 存档，再读进新版），重启机器就没了，思路照上面。
4. `paintZoneCard` 里 `pick` 写的是 MOB 的键，不是 DY 的 id。写成 `heju` 这种 DY id，`MOB[m]` 是 `undefined`，整页报错。
5. `ZONE` 从 `const` 改成了 `let`。在 node 的 `vm` 里拿不到 `let` 变量的最新值，`test/load.js` 里用 `zone: () => ZONE` 取当前图。
6. 新图景物太密会挡住怪和精英，红枫、竹子这种大树最明显。精英脚下要清空地，景物数量控制在 400 件上下。
   - 帧时间在这台没显卡的机器上抖得很厉害，荒原和青岚泽都是 20–70 毫秒，只能大致比一比。
   - 量法：`requestAnimationFrame` 数 2.5 秒。
7. 精英的 `circleT` 照青岚泽写上 `self: 1`。不写的话，单人时 `pool` 是空的，会退回到所有活着的人，也能点到你，只是「隔一次必点玩家」那条不起作用，写上更稳。`cast heal` 只在有同伴血低于七成时才放。
8. `test/sim.js` 的 `charAt` 给的装备比等级低一档（9、10 级除外）。`field` 模式在青岚泽会按等级点天赋，在荒原不点，这样荒原的数还能跟以前比。

---

## 7. 交接时的状态
- 分支 `jia` = 主线 `4853153`，多出来的只有这份 `HANDOFF.md`。
- 没有改过任何源码。
- 没有起服务：8781 空着。
- `README.md` 里「等级开到 20…」那一节是甲写的，加第三张图时在它后面接一节。
