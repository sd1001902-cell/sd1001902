# 流波海墟 · 巨鲲潮印独立修复

任务 eco30-sea-tide，负责人秘境甲，分支 codex/kh-eco30-sea-tide。总控本地 7ee55454，正式入口 e4ff7ff22d5d，SHA256 前缀 7d40b0d370cb。远端 main 同步核对为 04f9709d。只交本地，未发布。

## 交接边界

本组独立树由总控登记 src/render/sea-read.js、src/render/boss-effects.js 和 tests/eco-sea-tide-test.cjs。提前绘制时保留原有调用，分支生成入口 84f80f44e90c 能独立运行。**完整修复须接入下列两行差异。** 公共 battle.js 按约定仅在 QA 副本试接，分支的提前绘制仍可能被后画的姓名和数字压住。未将公共源码改入本组提交。

## 总控接入

取本组两个渲染源文件和新专项。下列两处一起改，源文件只保留一处 khSeaRead.tide 调用。可直接在目标仓库根目录核对和应用 QA 中的 connect.patch。若公共文件已更新，按函数位置移接。由总控在 05 目录重新构建并校验，勿直接覆盖总控与其他组的构建产物。

1. src/render/boss-effects.js，drawMechTop5 的流波分支保留 khSeaRead.tideFeet，移除下列一行。

```diff
     khSeaRead.tideFeet(c,G,Mk);
-    khSeaRead.tide(c,G,Mk);
```

2. src/render/battle.js，render 的 khSampleBeacon 之后加一行，传入当帧真实的队友名牌占位。

```diff
   if(selfMark)khSampleBeacon(c,G,selfMark,slope,inDanger);
+  if(G.m5?.mark&&khSeaRead.active(G,'liubo'))khSeaRead.tide(c,G,G.m5.mark,occupied);
```

## 改动与核验

脚圈按原坐标绘制，标牌与引线独立排版，个人读秒优先贴肩。回圈箭头按整段浮动高度留空，预留姓名、头像、按键、提示空间。肩侧拥挤时向周围找空位，引线不跨技能键中心。不改 live/water.cjs 的回圈条件、受击、潮位、镜头、引导与输入。

- 旧入口新专项因三角与潮印重叠而失败。分支重建后 build.cjs --check、eco-sea-tide、eco-sea-read、live-water 通过。
- QA 接入版本 bc2def7f6cda，SHA256 前缀 12304b261fb0。build.cjs --check 和七项测试通过。新专项执行 node tests/eco-sea-tide-test.cjs index.html --late，另有 eco-sea-read、eco-art-read、eco-ui-read、live-water、live-liubo、eco-north-touch。
- 正式入口浏览器对照使用临时猎人五人队、流波第三层。定点移动队伍至巨鲲并预置前两只首领已击败，接战后由正式全自动战斗、镜头和绘制推进。两种子 1798614600000（金印）和 1798614600486（青印）在 568×320、844×390 各跑前后版本。四组各 316 步，100 毫秒一拍。所有步骤的角色和首领坐标、血量、技能键、镜头、潮位、印色与倒数前后一致。未重跑全局套件或整趟通关。
- 每组有 60 个带印时刻，修复后 240/240 四枚文字签齐全。青印两种尺寸各 26 次回圈三角压字，接入后均为 0。原 568 金印队友缺签 1 次，青印缺签 28 次，接入后均为 0。截取每枚文字签刚绘制和整帧完成时的内部区域，修复后 960 枚均未见大于 60 的单通道像素差异。回圈文字、提示箭头、治疗飘字在重点时刻目视复查。金印密集站位仍会短距离换位。
- 总控核对材料在本轮 QA 的 sea-tide 下。compare.html 包含 60 对同一时刻的战斗原图，after-summary.json、regress.log 记录结果。仅浏览器触屏环境，实体手机和用户最终验收待做。
