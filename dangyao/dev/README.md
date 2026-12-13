# 山海荡妖录 · 开发用源码（第二版：土豆兄弟式；2.1 起人物有本命兵器）

线上的 index.html 是把 `src/` 里的文件按顺序拼起来的（顺序写在 `build.py` 里）。改游戏：改 `src/` 里对应的文件 → `python3 build.py` → 发布 `out/index.html`、`out/mashan.woff2`、`out/music/`。
（作品页里附带的这份，`.py.txt`、`.sh.txt` 是脚本，用的时候去掉 `.txt`。）

玩法：15 波一局。每波 20～60 秒，打完依次开灵物匣、升级加属性、逛集市；第 5、10 波有凶兽路过，第 15 波打山主。
魂玉既是钱也是经验。契兽可以重复带，两只同名同阶的合成升一阶（凡 → 灵 → 仙 → 神，神阶即觉醒）。
**人物是输出核心**：每人一件本命兵器，自己出手，不占契兽位置；1 / 5 / 10 / 15 级对应凡 / 灵 / 仙 / 神（觉醒），每升一级伤害再 +3%，算一只凑羁绊。契兽是辅助（伤害整体 ×`BEAST_K`）。

- `src/00_util.js` 随机数、空间格子（按范围找妖物）
- `src/10_data.js` 全部数据：16 项属性、28 只契兽（四阶）、54 件灵物、11 组羁绊（2/4/6 只）、12 个人物、12 件本命兵器（`SIGS`）、化身、妖物、凶兽、五座山、功绩
- `src/20_art_base.js` `21_art_old.js` `22_art_new.js` `23_art_v2.js` 画像（21 是从一刀斩搬来的笔触工具和十几只凶兽；22 是妖物骨架、头六个人物、头十六只契兽；23 是第二版新增的六个人物、十二只契兽、灵物和属性图标）
- `src/30_sprites.js` 预先画好的小图、每座山的地面
- `src/35_audio.js` `36_music.js` 音效合成、配乐播放和循环点
- `src/40_game.js` 一局的内核：属性汇总、一波的开始结束、波间三步（匣子 / 升级 / 集市）、品级和价钱、化身。不碰画面
- `src/41_weapons.js` 28 只契兽的招式（`WFN`）和 12 件本命兵器的招式（`SIGFN`）；`42_enemies.js` 妖物走法、凶兽招式、每一波怎么出怪
- `src/50_render.js` 战场绘制；`60_ui.js` 各页面和存档；`70_main.js` 启动、主循环、操作、调试口 `__dbg`
- `music/` 谱子（compose）和渲染（render，libfluidsynth + MuseScore 的 MS Basic.sf3）

## 调数值

- 每波的强度在 `40_game.js` 开头：`HP_G`（妖物血量每波乘多少）、`DMG_K` / `waveDmg`、`waveRate`（每秒出几只）、`waveCap`（场上最多几只）、`WAVE_T`（每波几秒）、`BOSS_K`
- 每座山、每档难度的倍率在 `10_data.js` 的 `STAGES`、`DIFFS`
- 品级概率、价钱在 `40_game.js` 的 `rollTier`、`priceK`；契兽基础价 `WPRICE`
- `test/sim.js` 机器人自动跑局（会逛集市）：`node test/sim.js 局数 山0-4 难度0-2 人物|all 策略(syn|same|rand|mono:fire…) 详情1`；
  环境变量 `START=契兽id` 指定起手、`SKILL=0.5` 走位差的机器人、`AGG=1` 看每只契兽的伤害占比、`HPG=1.45` 临时改血量成长
- `test/solo.sh` 28 只契兽逐只单练（只买同名的），看强弱差距
- 跑局结果里的「本命 N%」是本命兵器占总输出的比例（目标四成上下）；`tools/sigscale.py houyi=1.2 dayu=0.8` 按倍数缩放某个人物本命兵器的基础伤害和系数；`BK=0.75` 临时改契兽折扣、`DK=1.5` 临时改妖物伤害成长

## 浏览器里测

先在 `out/` 下起一个本地服务（`python3 -m http.server 8765`），再跑：
- `test/flow.py` 真点真拖走一遍：标题 → 出征 → 第一波 → 升级 → 集市买东西 → 第二波
- `test/soak.py` 整局自动打八局看报错；`test/soak2.py` 把全部契兽（凡阶、神阶）、人物、化身、山头真画一遍；`test/soak3.py` 十二件本命兵器的凡阶和觉醒各画一遍
- `test/joy.py` 摇杆：一推全速、回拉 32 像素掉头、化身键没攒满时不挡手（参数在 `70_main.js` 的 `JR`、`JDEAD`）
- `test/steps.py` 按步骤执行 JS 并截图；`test/perf.py` 后期满场时一帧的耗时
- 调试口：`__dbg.start('houyi',0,0,'bo','fenghuang')`、`__dbg.auto(8,'shop')`（自动打到第 8 波前的集市）、`__dbg.auto(9,null,20)`（打到第 9 波第 20 秒）、`__dbg.give(id,阶)`、`__dbg.item(id,件数)`、`__dbg.gold(n)`、`__dbg.unlockAll()`
