# 山海契 · 开发用（第三版）

主角团是山海经异兽，两排三列的回合制，打各路妖物。页面全部按「漆、帛、云气」的设计语言做。

- `src/`：拼成一个 index.html 的顺序写在 `tools/build3.py` 里；页面骨架和样式在 `head3.html`。
  - `han.js` 设计语言的零件：配色、云气纹、回纹、帛和漆的底子、小图标
  - `art0.js` 画像公共部分；`art_hi.js`（九尾狐、帝江、穷奇、烛龙）、`art_hi2.js`（凡品七只）、`art_hi3.js`（灵品六只、凤皇、陆吾，以及卡面取景和觉醒点睛）是十九只异兽的立绘；`art3.js` 首领；`art_aw.js` 觉醒的光
  - `grid.js` 回合制内核（不碰画面）：站位、招式范围、状态、等级/进阶/技能等级的加成
  - `kits.js` 十只异兽和六个首领的类型、天赋、三个招；三套流派 `PRESETS`；一键上阵 `autoPlace`
  - `more.js` 后加的异兽（应龙、夔……）：名录、天赋、三个招，用 `addBeast` 登记；后加的流派。以后新式神都加在这里，立绘加在 `art_hi4.js`，动作加在 `fight3.js` 的 `CH`
  - `foes.js` 妖物（六个身架子换零件画出来：四足、人形、鸟、蛇、一团、虫）在 `MONS` 表里，一行一种；精英（书里的凶兽）在 `ELITES` 表里；还有其余九只异兽的招。加新妖物就是往表里加一行，再写进 `game.js` 里那一章的 `mons`
  - `card.js` 卡面、圆头像、招式范围小图
  - `game.js` 存档、数值、挂机、抽卡、进阶、升技能、主线十五章、不周山三百层、归墟、悬赏、四个秘境（不碰画面，模拟脚本直接用）
  - `home.js` 首页山海图；`fight3.js` 战斗画面（`M` 动作、`fx…` 特效、`CH` 每只每招怎么演、`SIZE3` 体型）；`app.js` 各个页面
- 字体：完整的马善政毛笔字（OFL）从 https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/mashanzheng/MaShanZheng-Regular.ttf 下载放到 `fonts/`（不进仓库）。
- 打包：`python3 tools/font.py fonts/mashan.woff2 && python3 tools/build3.py ../index.html`
- 看画：`python3 tools/shot4.py "prev4.html?raw=1&k=luwu,zheng&a=0,.9" out.png 1080 260`（`card=1` 看卡面，`aw=1` 看觉醒，`bb=1` 量外框）；`python3 tools/fshot.py 队伍 "mainStage(3)" 前缀` 截一张战斗。`python3 tools/mv4.py 异兽 招 前缀` 把某一招连拍成一条；`bash tools/strips.sh 输出名 "xingxing 2 150 7" …` 一次拍几条。
- 数值：`node tools/sim4.js 30`（每一关各种队伍要几级才打得过，和只靠主线经验能到几级对一下）；`node tools/sim3.js 200`（三套流派对两个样板敌阵的胜率）。
- 测试（Playwright）：`python3 tools/play4.py`（新号走一遍：开场、十连、打三关、进阶、升技能、秘境、设置）；`python3 tools/all4test.py`（十九只异兽、二十种敌人的招全放一遍）；`python3 tools/narrow4.py`（360、320、375 宽的小屏上每个页面有没有横向溢出）；`python3 tools/story4.py`（首领前后的剧情和配乐切换）。
- 名单和章节规划：项目文档「山海契-一百五十个的名单」。
- 加了新字以后跑一下 `python3 tools/fontcheck.py`，看有没有毛笔字库里没有的字（会掉回系统字体），山名能换就换。
- 存档 key：`shq_v3`（和前两版不通用）。

## 第五轮以后加的（2026-12-07）

- 现在的规模：式神 60（凡 20、灵 24、仙 10、神 6），敌人 92（杂兵 62、精英 14、首领 16），主线 15 章 150 关。`node tools/list4.js` 点数。
- 品级四档：凡、灵、仙、神（`BK[k].r` 是 0 到 3，三围倍数在 `grid.js` 的 `RARM`）。神品只有六只，名单在 `more.js` 末尾的 `GODS`；召唤概率和保底在 `game.js` 的 `G3.rate`、`pity10 / pity60 / pityGod`。
- 上阵最多六只。阵容体系七套在 `more.js` 末尾的 `PRESETS`，`node tools/sim5.js 30 4 -2` 看各套在几个首领关的胜率。
- 立绘：`art_hi6.js` 是最后十五只和小兽、人形、带翼的蛇、带豪的猪几副骨架；`art_hi7.js` 是重做的四足骨架 `quadRig`（`QPOSE` 里是姿势）、`headCat / headHorse / headDragon` 三种头、`birdRig2`（鸟的姿势）、三只猿。人面的兽一律画成兽头，不要再画人脸。
- 妖物：`foes.js` 的 `MONS` 一行第九项可以写自己的天赋；身架子多了 `hydra`（九头蛇）、`naga`（蛇身带上半身）和借我方骨架的 `cat / ape / rbird / rbird2`。四个老首领（鼓、狍鸮、九凤、共工）在文件末尾按新画法换掉了。
- 引擎新钩子（`grid.js`）：`hurt(d, a)` 挨打按来者增减、`struck(X, d, a)` 每挨一下、`death(X, d, a)` 倒下的那一刻、`ward(p, d, k)` 替队友挡坏状态；`sp.atkx / sp.spdx` 给归墟的天象用。
- 玩法（`game.js`）：`towerStage` 不周山三百层、`abyssStage` 归墟（没有底）、`bountyStage` 每日悬赏三张榜、`daily3` 里签到给符。`node tools/sim6.js 20` 看各种队伍能打到哪。
- 测试多了：`tools/end4.py`（通关那一下）、`tools/ui6.py`（六只上阵、四档卡面、召唤页，顺带抽两万次看概率）、`tools/modes6.py`（不周山、归墟、悬赏、签到、兽魂换符）。改文件用 `tools/patch.py` 里的 `sub`（替换前确认原文只出现一次）。

## 第六轮：御魂、等级只涨 2%、三个新玩法、数值重排（2026-12-07）

- **等级**：每升一级三围只涨 2%（`grid.js` 的 `LVG`，原来 6.5%）。基础三围整体乘了十（数字好看一点，不影响强弱）。成长主要靠御魂。
- **妖物的倍数**（每一关的 `mul`）：气血全吃，攻击只吃六成（`MUL_ATK`），防御只吃一半（`MUL_DEF`）。攻击全吃的话后期妖物一下一个，只有带奶带控的阵容活得下来；防御全吃的话除了神品谁都打不动。
- **打满 160 手**：对面合起来剩不到一半的血、我方剩得比它多，算赢；不然算没打过（`grid.js` 的 `endTurn` 里）。
- **御魂**（`game.js` 后半）：每只四个位置（壹攻击、贰气血、叁防御、肆自选），八种在 `SOULS`；两件加属性、四件出套装效果（四件套的效果写在 `grid.js` 里，搜 `s4`）。
  一件御魂：`{ id, set, slot, star(1-6), lv(0-15), m 主属性, subs 两条副属性, on 谁穿着, inv 强化花掉的玉屑 }`，都在 `S.souls` 里，最多 240 件。
  `gearOf(k)` 把一只身上的加起来；`soulAuto(k)` 一键配（星高的优先）；`soulUp` 强化（花玉屑 `S.yu`，每五级涨一条副属性）；`soulBreak` 化掉（强化花的还七成）。
  新加了暴击、暴击伤害两项属性（`u.crit`、`u.cdmg`，没御魂是 10% 和 150%）。`stdGear(k, 星, 强化)` 是按类型配的标准御魂，演武场的对手和模拟用。
  主线打过二十关（第二章）开；老存档按进度补发一套（`grantSouls`）。界面在 `soului.js`。
- **相柳之渊**（御魂副本，`soulStage / winSoul`）：十层，层数越高掉的星越高，能指定求哪一种；和秘境共用每天的次数（现在每天 20 次、最多攒 60）。
- **三个新玩法**（`modes.js`，规则和页面都在里面）：
  - 讨伐凶神：每天一只，打不死（`raid` 标记：打空一条命再来一条，气血多 8%、攻击多 10%，它每出一次手攻击再涨 5%），120 手里看打掉几条命，按档给奖（`RAID_T / RAID_R`）。
  - 演武场：对手是按积分生成的阵容（`arenaFoe`，分数越高等级、阶数、御魂越好），赢了加分输了扣 8 分，七个段位（`ARENA_T / ARENA_N`）。
  - 山海游：每天一趟十二场，气血带着走，赢一场三选一拿加持（`BLESS`），倒下的这一趟不能再上。用自己的一套阵 `S.rogue.team`，不动平时的。
- **挑战页**改成一屏入口（`app.js` 的 `CH_MODES`），点进去是各个玩法，右下角返回。打完怎么结算在 `MODES` 和 `startFight` 里。
- **数值是怎么定的**（改了招式、御魂、掉落以后要重新量）：
  1. `node tools/journey.js 40 种子 pace q`：一个新号照进度表（`PACE`：第几天打完第几章）玩四十天，每天把能做的都做了，把打每一章之前的队伍存到 `out/snap_种子.json`。跑七个种子（7 11 23 42 99 5 61）。
  2. `node tools/cal10.js main|tower|abyss|soul|land|bounty|rogue|raid|arena`：看这七支队伍在各处能扛多大的倍数，取第三弱的。量出来的数再手工压一压填进 `MAIN_MUL / TOWER_MUL / ABYSS_MUL / SOUL_MUL / LAND_MUL / BOUNTY_M / ROGUE_M`（前十章、各玩法的入口都往下压过，新号不卡）。
  3. `node tools/cal10.js arch`：七个流派照「玩到这一章该有的养成」（表在脚本里的 `AT`）各能扛多少，取第四强的，叫流派线。主线第六章起，第 2 步的数和流派线取小的——自动玩的号最后都是六只神品，只照它定的话别的流派全过不去。
  4. `node tools/journey.js 45 种子`：不照进度表、自由推，看每一章实际第几天打完。现在的结果：每天都上线、每件事都做到最好、永远上最强六只的号，主线十天到十六天打完；不周山三百层二十几天到四十天；归墟四十天下到一百一二十重。
  - `tools/sim7.js`、`tools/sim9.js` 是更早的量法（拿固定的参照队量），`sim7.js pre / pcal` 还能用来看七个流派是不是都过得去。
- **灵符的账**（收过一轮）：主线前三章普通关 2、精英 5、首领 15，往后 1 / 3 / 10；不周山三十层往上每层 1、精英 2、首领 5；悬赏 1+2+3；讨伐最多 6；演武赢一场 1、每天按段位 1 到 4；山海游 4；挂机一天六七张；签到 5。后期一天三十多张。
- 测试多了：`tools/soul8.py`（御魂从开到穿到强化到扫荡走一遍）、`tools/modes9.py`（讨伐、演武、山海游各走一遍）。测试里要一支有御魂的队伍，用 `gearAll(星, 强化)`。
