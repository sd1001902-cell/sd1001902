# 山海契 · 样板（2026-12-06）

给用户看样子用的：新设计语言、首页「山海图」、新卡面和三张重画的立绘、两排三列的上下对阵战斗（每只每招有自己的出手动作和特效）。正式的游戏在上一层 `../`，这里定了样子再并回去。

- `src/`：按 core → data → brush → art → art2 → art3 → art_aw → han → art_hi → grid → kits → card → audio → home → fight3 → app 的顺序拼成一个 index.html，页面骨架和样式在 `head3.html`。
  - `han.js` 设计语言的零件：配色、云气纹、回纹、帛和漆的底子、小图标
  - `art_hi.js` 重画的九尾狐、帝江、穷奇，新画的烛龙
  - `card.js` 卡面（框按品质分、榜题、类型印、品质印、描墨线）、圆头像、招式范围小图
  - `grid.js` 回合制内核（两排三列，不碰画面）；`kits.js` 十只异兽的类型、天赋、三个招；六种敌人（凶兽，契主收不到）；两个敌阵（群凶、首领共工）；三套流派 `PRESETS`；一键上阵
  - `home.js` 首页山海图；`fight3.js` 上下对阵的战斗画面：`M` 是身子的动作（冲撞、扑跃、俯冲、旋身、施法、扬蹄、蹦跳），`fx…` 是特效，`CH` 表里排着每只每招怎么演；`app.js` 页签、异兽页、卡详情、布阵
- 字体：完整的马善政毛笔字（OFL）从 https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/mashanzheng/MaShanZheng-Regular.ttf 下载放到 `fonts/`（不进仓库）。
- 打包：`python3 tools/font.py fonts/mashan.woff2 && python3 tools/build3.py ../index.html`
- 模拟：`node tools/sim3.js 300`（默认阵、乱站、换一只上来、三套流派各打两个敌阵的胜率和手数）；`node tools/sim3.js 80 tune '[[1,2.2],[1.05,2.4]]'` 扫几档敌人强度和血量。
- 截图测试（Playwright）：`python3 tools/play3.py`（走一遍各页）、`python3 tools/fight3test.py`（大招特写、手动出招、两个敌阵打完）、`python3 tools/choreo3test.py`（九只二十七个招全放一遍，再给几个大招截图）；`tools/prev3.html?k=jiuwei&raw=1` 单看一只兽。
- 存档 key：`shq_yb3`（只存阵容和设置）。
- 战斗里兽的大小在 `fight3.js` 的 `SIZE3`（按体型有大有小）。
