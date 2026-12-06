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
  - `game.js` 存档、数值、挂机、抽卡、进阶、升技能、主线三十关、不周山三十层、四个秘境（不碰画面，模拟脚本直接用）
  - `home.js` 首页山海图；`fight3.js` 战斗画面（`M` 动作、`fx…` 特效、`CH` 每只每招怎么演、`SIZE3` 体型）；`app.js` 各个页面
- 字体：完整的马善政毛笔字（OFL）从 https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/mashanzheng/MaShanZheng-Regular.ttf 下载放到 `fonts/`（不进仓库）。
- 打包：`python3 tools/font.py fonts/mashan.woff2 && python3 tools/build3.py ../index.html`
- 看画：`python3 tools/shot4.py "prev4.html?raw=1&k=luwu,zheng&a=0,.9" out.png 1080 260`（`card=1` 看卡面，`aw=1` 看觉醒，`bb=1` 量外框）；`python3 tools/fshot.py 队伍 "mainStage(3)" 前缀` 截一张战斗。`python3 tools/mv4.py 异兽 招 前缀` 把某一招连拍成一条；`bash tools/strips.sh 输出名 "xingxing 2 150 7" …` 一次拍几条。
- 数值：`node tools/sim4.js 30`（每一关各种队伍要几级才打得过，和只靠主线经验能到几级对一下）；`node tools/sim3.js 200`（三套流派对两个样板敌阵的胜率）。
- 测试（Playwright）：`python3 tools/play4.py`（新号走一遍：开场、十连、打三关、进阶、升技能、秘境、设置）；`python3 tools/all4test.py`（十九只异兽、二十种敌人的招全放一遍）；`python3 tools/narrow4.py`（360、320、375 宽的小屏上每个页面有没有横向溢出）；`python3 tools/story4.py`（首领前后的剧情和配乐切换）。
- 名单和章节规划：项目文档「山海契-一百五十个的名单」。
- 加了新字以后跑一下 `python3 tools/fontcheck.py`，看有没有毛笔字库里没有的字（会掉回系统字体），山名能换就换。
- 存档 key：`shq_v3`（和前两版不通用）。
