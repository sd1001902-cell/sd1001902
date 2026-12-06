# 山海契 · 开发用

- `src/`：源码。`head.html` 是样式和页面骨架，其余按 core → data → battle → state → brush → art → paint → audio → ui → fight → gacha → main 的顺序拼进去。
- 打包：`python3 tools/font.py fonts/mashan.woff2`（取游戏里用到的马善政毛笔字），再 `python3 tools/build.py ../index.html`（同时把字体拷到 ../mashan.woff2）。
- 数值模拟：`node tools/sim.js 30`（按每天 8/12/16/20/23 点上线推关、抽卡、升级，看多久打到哪关）；`node tools/duel.js`（每只异兽换进基准队后的强度）。
- 存档 key：`shq_v1`（浏览器 localStorage）。配乐借 `../yidaozhan/music/`。
