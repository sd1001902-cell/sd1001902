# city32-map · 双城导览和地图筛选

本地分支 `codex/kh-city32-map`，基线 `4fc84477`。本组改 05 的 `chapters/region.js`、`chapters/region.css` 与 `tests/city32-map-test.cjs`，随源码构建入口。总控汇总四档、重建正式候选和复验，未发布。

## 使用与接线

- 钟塔城和扶桑营点小地图进服务图。服务页列出城务与出征，导师页按采集、生产两列配对，地标页保留任务、原地名和船务。放大、拖动、复位、纯图和世界地图仍在。密集处沿细线找真实位置。
- 图标、名称和列表用同一目的地。岗位从 `Capital.locals(z)` 与 `Capital.tutors(z)` 读取，通过 `Capital.approach(kind,z)` 及 `d.walk` 走到人物身前，在场景内办理。仅当前行程附 `d.trip.cityService` 给 HUD，推摇杆取消。未改变剧情、交互半径、通行和角色档。
- 右上方筛选有自己、任务、地点、敌方、资源及恢复默认。组合版读总控的 `khMapFilters`，本机与小地图共用。关任务隐藏任务图标、路线和目的地，保留实际追踪和行程。关地点隐藏服务、导师与地标图签，仍能用列表。关闭筛选弹层、切换标签和恢复默认均无需重开地图。
- 野外按 `khResourceMap.legend(g)`、`khResourceMap.drawRegion(g,c,v,blocks)` 绘制。标记让开地名，点按时以返回的 `dot.at` 走到脚点，资源状态由野外组提供。仅寻路，抵达后手动采集。

## 验收

独立入口 `1b48c80f0657` 依基线用两城原四岗和十导师，筛选为会话内回退。构建及校验、地图专项、`world-journey.cjs`、`eco-profession-test.cjs`、`hollow-journey-test.cjs` 通过，覆盖旧版两城共 28 处、九张区域图、缩放和世界切换。

隔离组合 `f5161d49efcc` 加总控十岗、行程提示和筛选、主城五键及野外标记。临时角色通过构建校验、下列三项以及 Edge 离线触控模拟。两城 40 人逐一走到，出现对应交互。图签关闭不拦点，右栏可用，关闭任务时寻路继续。松风村同一草点未学、可采、冷却均到正确脚位，无自动采集。两城 568×320、844×390 及 320×568 旋转分别点图标和名称共 240 次，目标 240 次正确。两档横屏另验五开关、恢复、Esc、列表和重开路线。切页沿用 140 毫秒防连点。

```sh
node tests/city32-map-test.cjs index.html --full
node tests/eco-profession-test.cjs index.html
node tests/eco-trail23-test.cjs index.html --learn
```

组合操作未纳入美术和工坊完整增量。总控需在最终版复验岗位接待、主城地图与小地图同步、跨章和真机。旧 `world-journey.cjs` 的四岗与底栏断言需在整合时更新。
