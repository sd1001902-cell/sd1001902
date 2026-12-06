# 山海契 · 开发用（第三版）

主角团是山海经异兽，两排三列的回合制，打各路妖物。页面全部按「漆、帛、云气」的设计语言做。

- `src/`：按 core → data → brush → art → art2 → art3 → art_aw → han → art_hi → grid → kits → foes → card → game → audio → home → fight3 → app 的顺序拼成一个 index.html；页面骨架和样式在 `head3.html`。
  - `han.js` 设计语言的零件：配色、云气纹、回纹、帛和漆的底子、小图标
  - `art*.js` 异兽和首领的画；`art_hi.js` 是重画的九尾狐、帝江、穷奇和新画的烛龙
  - `grid.js` 回合制内核（不碰画面）：站位、招式范围、状态、等级/进阶/技能等级的加成
  - `kits.js` 十只异兽和六个首领的类型、天赋、三个招；三套流派 `PRESETS`；一键上阵 `autoPlace`
  - `foes.js` 十四种妖物（五个身架子换零件画出来）、它们的招；其余九只异兽的招
  - `card.js` 卡面、圆头像、招式范围小图
  - `game.js` 存档、数值、挂机、抽卡、进阶、升技能、主线三十关、不周山三十层、四个秘境（不碰画面，模拟脚本直接用）
  - `home.js` 首页山海图；`fight3.js` 战斗画面（`M` 动作、`fx…` 特效、`CH` 每只每招怎么演、`SIZE3` 体型）；`app.js` 各个页面
- 字体：完整的马善政毛笔字（OFL）从 https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/mashanzheng/MaShanZheng-Regular.ttf 下载放到 `fonts/`（不进仓库）。
- 打包：`python3 tools/font.py fonts/mashan.woff2 && python3 tools/build3.py ../index.html`
- 数值：`node tools/sim4.js 30`（每一关各种队伍要几级才打得过，和只靠主线经验能到几级对一下）；`node tools/sim3.js 200`（三套流派对两个样板敌阵的胜率）。
- 测试（Playwright）：`python3 tools/play4.py`（新号走一遍：开场、十连、打三关、进阶、升技能、秘境、设置）；`python3 tools/all4test.py`（十九只异兽、二十种敌人的招全放一遍）；`python3 tools/narrow4.py`（360、320、375 宽的小屏上每个页面有没有横向溢出）。
- 存档 key：`shq_v3`（和前两版不通用）。
