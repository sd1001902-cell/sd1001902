# 山海荡妖录 · 开发用源码

线上的 index.html 是把 `src/` 里的文件按顺序拼起来的（顺序写在 `build.py` 里）。改游戏：改 `src/` 里对应的文件 → `python3 build.py` → 发布 `out/index.html`、`out/mashan.woff2`。
打包要用毛笔字库 `ext/MaShanZheng-Regular.ttf`（从 Google Fonts 的 ofl/mashanzheng 下载，没放进仓库）；渲染配乐要 libfluidsynth 和 MuseScore 的 MS Basic.sf3。

- `src/00_util.js` 随机数、空间格子（按范围找妖物）
- `src/10_data.js` 全部数据：契兽、灵物、羁绊、人物、化身、妖物、凶兽、五座山、功绩
- `src/20_art_base.js` `21_art_old.js` `22_art_new.js` 画像（21 是从一刀斩搬来的笔触工具和十几只凶兽；22 是新画的妖物骨架、人物、契兽、灵物）
- `src/30_sprites.js` 预先画好的小图、每座山的地面
- `src/35_audio.js` `36_music.js` 音效合成、配乐播放和循环点
- `src/40_game.js` `41_weapons.js` `42_enemies.js` 一局的内核（不碰画面，`test/sim.js` 直接跑）
- `src/50_render.js` 战场绘制；`60_ui.js` 各页面和存档；`70_main.js` 启动、主循环、操作、调试口 `__dbg`
- `music/` 谱子（compose）和渲染（render，libfluidsynth + MuseScore 的 MS Basic.sf3）
- `test/sim.js` 机器人自动跑局：`node test/sim.js 局数 山0-4 难度0-2 人物|all 策略(syn|rand|mono:fire…) 详情1`；`AGG=1` 看每只契兽的伤害占比
