# 山海契 · 开发用（第二版：类阴阳师回合制）

- `src/`：源码。`head.html` 是样式和页面骨架，其余按 core → data → battle → stages → state → brush → art → art2 → art3 → art_aw → paint → audio → ui → story → fight → gacha → main 的顺序拼进去。
  - `data.js` 十八只异兽（凡/灵/神）、技能、觉醒、首领
  - `battle.js` 回合制战斗内核（行动条 + 冷却 + 怒气 + 起手/收招），不碰画面，模拟脚本也直接用
  - `stages.js` 主线三章 36 关、不周山 30 层、四个秘境
  - `state.js` 存档、主角等级、挂机、抽卡、升技能、觉醒、扫荡
  - `art*.js` 异兽、首领、觉醒形态全部是这个游戏自己画的（不借别的游戏）
  - `story.js` 主线剧情；`fight.js` 战斗画面；`gacha.js` 抽卡动画
- 字体：完整字体（OFL 授权）从 https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/mashanzheng/MaShanZheng-Regular.ttf 下载，放到 `fonts/` 下（5.8MB，不进仓库）。
- 打包：`python3 tools/font.py fonts/mashan.woff2`（只取游戏里用到的字），再 `python3 tools/build.py ../index.html`（同时把字体拷到 ../mashan.woff2）。
- 数值模拟：`node tools/sim.js 16`（16 个玩家按每天几次上线推主线、抽卡、升级、爬塔，看多久打到哪）；`node tools/duel.js`（每只异兽换进基准队后的胜率）。
- 画面测试（Playwright）：`play.py` 新手流程、`adv.py` 觉醒和首领、`bosses.py` 六个首领和秘境王、`stress.py` 连抽/升级/推关/扫荡。截图写到当前目录的 `out/`。
- 存档 key：`shq_v2`（浏览器 localStorage），和第一版不通用。
- 配乐是游戏里现场合成的五声音阶，不用外部音频文件。
- 桌面图标：`tools/icon.html` 用游戏里的凤皇画，`python3 tools/icon_shot.py k=fenghuang aw=1 size=512 out=../icons/icon-512.png`（192、180 同理；安卓自适应图标加 `mask=1`）。
