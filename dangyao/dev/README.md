# 山海荡妖录 · 开发用源码（第二版：土豆兄弟式；2.1 起人物有本命兵器；2.2 加升阶二选一、词条、无尽、集市曲；2.3 加到十座山，第三档难度换成「炼狱」）

线上的 index.html 是把 `src/` 里的文件按顺序拼起来的（顺序写在 `build.py` 里）。改游戏：改 `src/` 里对应的文件 → `python3 build.py` → 发布 `out/index.html`、`out/mashan.woff2`、`out/music/`。
（作品页里附带的这份，`.py.txt`、`.sh.txt` 是脚本，用的时候去掉 `.txt`。）

玩法：15 波一局。每波 20～60 秒，打完先开灵物匣、升级加属性（并在一页），再逛集市；第 5、10 波有凶兽路过，第 15 波打山主。打完山主可以接着打无尽。
魂玉既是钱也是经验。契兽可以重复带，两只同名同阶的合成升一阶（凡 → 灵 → 仙 → 神，神阶即觉醒）。
**人物是输出核心**：每人一件本命兵器，自己出手，不占契兽位置；1 / 5 / 10 / 15 级对应凡 / 灵 / 仙 / 神（觉醒），每升一级伤害再 +3%，算一只凑羁绊。契兽是辅助（伤害整体 ×`BEAST_K`）。
**2.3 新加的**：
- 山头从 5 座加到 10 座：昆仑、大泽、令丘、幽都、北冥（`STAGES`）。29 种新妖物（`ENEMIES` 后半段）、14 只新凶兽（`BOSSES` 后半段），最后一座北冥的山主是鲲（血掉到一半背上生出翅膀）；东海的山主改名「鹏」。
- 新画像都在 `src/24_art_v3.js`：妖物还是「骨架 + 零件」的写法（`Object.assign(MART, …)`），新骨架 `mMulti`（多首的鸟）、`mTwin`（前后都有头）、`mCrab`（蟹）；凶兽大多是把骨架放大（`big(骨架, 零件, 倍数)`），相柳、祝融、九凤、颙、鲲是单独画的；登记表 `BART3`。新山的地面配色在 `30_sprites.js` 的 `GROUND`，山头卡片配色在 `60_ui.js` 的 `STG_TONE`，配乐先借前五座山的（`70_main.js` 的 `STG_MUS`）。
- 妖物的新花样：`ai: 'blink'`（隔几秒闪到人身边）；`ai: 'charge'` 加 `orb: 1`（先绕着人转再俯冲）；`ai: 'shoot'` 加 `fan: 3`（散射三发）；`puddle: 1`（死后必留一滩毒水）。
- 第三档难度从「煞」换成「炼狱」（`DIFFS[2]`，带 `hell: 1`）：妖物小图和地面另烤一套染了尸毒的（`bakeMonster(id, true)`、`bakeGround(id, true)`、`tintHell`），凶兽每帧画到离屏画布上染色；妖物死后有 `HELL_POOL` 的几率留一滩毒水（`G.ez` 里 `kind: 'corpse'`），有 `HELL_RISE` 的几率诈尸（`e.down` 倒地 1.8 秒后带一半血再起来，只一次）。
**2.2 新加的**：
- 升阶二选一：5、10、15 级升阶后，那一波打完弹一页，两条路挑一条（`10_data.js` 的 `SIG_UP`，十二个人物各三次；改动汇总进 `G.sig.m`，各人物自己的开关在 `41_weapons.js` 里用 `sf('名字')` 读）。核心里状态是 `sigup`，挑完调 `sigPick(0|1)`。
- 波间流程：`sigup`（有升阶才有）→ `loot`（灵物匣和升级并在一页，`crateTake` / `choose` 在这个状态里都能调）→ `shop`。
- 词条（`AFFIX`，六条）：第三波起、不是凶兽的那几波有一半几率（`AFF_P`）带一条，下一波的词条在集市抬头就写出来。无尽里每波都带。
- 无尽：通关结算页点「打无尽」→ `goEndless()`。第 15 波之后每波 60 秒，每五波一只凶兽路过；妖物血量每波 ×`HP_G2`、伤害每波 ×`DMG_G2`，越跑越快、越来越不吃控制（`G.ccK`），过了第 23 波每波按两波算（`endN`）。最远波数记在存档的 `endless` 里。
- 集市有自己的曲子（`music/compose_shop.py` → `shop.mid` → `render.py shop`）；`music/check.py` 给所有曲子做体检（削波、响度、循环接缝、静音、和声相撞）。

- `src/00_util.js` 随机数、空间格子（按范围找妖物）
- `src/10_data.js` 全部数据：16 项属性、28 只契兽（四阶）、54 件灵物、11 组羁绊（2/4/6 只）、12 个人物、12 件本命兵器（`SIGS`）和升阶二选一（`SIG_UP`）、词条（`AFFIX`）、化身、妖物、凶兽、五座山、功绩
- `src/24_art_v3.js` 2.3 的画像（见上）
- `src/20_art_base.js` `21_art_old.js` `22_art_new.js` `23_art_v2.js` 画像（21 是从一刀斩搬来的笔触工具和十几只凶兽；22 是妖物骨架、头六个人物、头十六只契兽；23 是第二版新增的六个人物、十二只契兽、灵物和属性图标）
- `src/30_sprites.js` 预先画好的小图、每座山的地面
- `src/35_audio.js` `36_music.js` 音效合成、配乐播放和循环点
- `src/40_game.js` 一局的内核：属性汇总、一波的开始结束、波间几步（升阶选择 / 匣子和升级 / 集市）、词条、无尽、品级和价钱、化身。不碰画面
- `src/41_weapons.js` 28 只契兽的招式（`WFN`）和 12 件本命兵器的招式（`SIGFN`）；`42_enemies.js` 妖物走法、凶兽招式、每一波怎么出怪
- `src/50_render.js` 战场绘制；`60_ui.js` 各页面和存档；`70_main.js` 启动、主循环、操作、调试口 `__dbg`
- `music/` 谱子（compose）和渲染（render，libfluidsynth + MuseScore 的 MS Basic.sf3）

## 桌面图标

`tools/icon.py` 用游戏自己的画法画一张图标（宣纸底、红日、远山、后羿张弓），出 `icon-512.png`、`icon-192.png`、`apple-touch-icon.png`、`icon-32.png`、`maskable-512.png`（四周留白，安卓裁成圆也不露边）。页面头部（`src/index.tpl.html`）声明了这些图标和 `manifest.webmanifest`。清单里 `display` 故意写 `browser`：从桌面点开还是普通网页，存档和在浏览器里玩的是同一份；改成 `standalone` 的话，苹果手机上会另开一份存档。想换人物：改 `icon.py` 里的 `'houyi'`。

## 调数值

- 每波的强度在 `40_game.js` 开头：`HP_G`（妖物血量每波乘多少）、`DMG_K` / `waveDmg`、`waveRate`（每秒出几只）、`waveCap`（场上最多几只）、`WAVE_T`（每波几秒）、`BOSS_K`
- 每座山、每档难度的倍率在 `10_data.js` 的 `STAGES`、`DIFFS`
- 品级概率、价钱在 `40_game.js` 的 `rollTier`、`priceK`；契兽基础价 `WPRICE`
- `test/sim.js` 机器人自动跑局（会逛集市）：`node test/sim.js 局数 山0-4 难度0-2 人物|all 策略(syn|same|rand|mono:fire…) 详情1`；
  环境变量 `START=契兽id` 指定起手、`SKILL=0.5` 走位差的机器人、`AGG=1` 看每只契兽的伤害占比、`HPG=1.45` 临时改血量成长；
  `SIGPICK=0|1|r` 升阶二选一全挑第一条 / 全挑第二条 / 随机（默认随机），用来比两条路强弱；`AFFP=0` 不带词条、`AFFP=1` 每波都带、`AFF=zhong` 每波都带指定的那条；`ENDLESS=1` 通关后接着打无尽，末尾打印各局撑到第几波（`HPG2`、`DG2` 临时改无尽的血量和伤害成长）
- `test/ladder.sh 6 0 syn 5 9` 各座山跑一轮只看通关数（每个人物 6 局，难度 0，从第 5 座到第 9 座；山从 0 数起）；炼狱的两个几率可以用 `HPOOL=`、`HRISE=` 临时改
- `test/solo.sh nvwa 1 6` 28 只契兽逐只单练（只买同名的），看强弱差距；`tools/wscale.py qizhong=0.8` 按倍数缩放某只契兽的基础伤害和系数
- 跑局结果里的「本命 N%」是本命兵器占总输出的比例（目标四成上下）；`tools/sigscale.py houyi=1.2 dayu=0.8` 按倍数缩放某个人物本命兵器的基础伤害和系数；`BK=0.75` 临时改契兽折扣、`DK=1.5` 临时改妖物伤害成长

## 浏览器里测

先在 `out/` 下起一个本地服务（`python3 -m http.server 8765`），再跑：
- `test/flow.py` 真点真拖走一遍：标题 → 出征 → 第一波 → 开匣升级 → 集市买东西 → 第二波
- `test/new22.py` 2.2 的新页面逐个点一遍并截图（两种屏幕）：出征页看升阶的路、升阶二选一、开匣升级并页、集市的词条和角标、带词条的一波、通关 → 打无尽 → 无尽结算
- `test/soak.py` 整局自动打八局看报错；`test/soak2.py` 把全部契兽（凡阶、神阶）、人物、化身、山头真画一遍；`test/soak3.py` 十二件本命兵器的凡阶、觉醒后两条路各画一遍；`test/soak4.py` 五座新山各自动打一局、四座山的炼狱各打一局并截图；`test/sheet.py` 把新妖物（平常和染毒的样子）、新凶兽排成两张图检查画像
- `test/joy.py` 摇杆：一推全速、回拉 32 像素掉头、化身键没攒满时不挡手（参数在 `70_main.js` 的 `JR`、`JDEAD`）
- `test/steps.py` 按步骤执行 JS 并截图；`test/perf.py` 后期满场时一帧的耗时
- 调试口：`__dbg.start('houyi',0,0,'bo','fenghuang')`、`__dbg.auto(8,'shop')`（自动打到第 8 波前的集市）、`__dbg.auto(99,'sigup')`（打到第一次升阶选择）、`__dbg.auto(9,null,20)`（打到第 9 波第 20 秒）、`__dbg.give(id,阶)`、`__dbg.item(id,件数)`、`__dbg.gold(n)`、`__dbg.unlockAll()`
