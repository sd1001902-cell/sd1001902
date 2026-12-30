# city32-bar · 主城五键导航

从 4fc84477 接续。两座实景主城共用聊天、社交、集合石、角色、背包。社交聚合好友邮件、申请和公会通知，可再次点开关、点取消、点地图空地或按 Esc 关闭。点空地收起时拦住本次寻路。角色显示未分天赋，背包沿用原提升和待领判断。技能、任务、天赋和设置从角色页签进入，收藏从角色图鉴进入。沿用原地图、坐骑和周常。

总控在 chapters/capital.js 的 refresh 旧绑定后调用 khCityBar.mount(service)，tick 末调用 khCityBar.tick()。原地往返委托 Capital.service。五个按钮的 data-k 依次为 chat、social、stone、char、bag。社交展开后 data-city-action 为 friends、guild、cancel。请同步更新 world-journey 的旧底栏断言及坐骑页入口。

独立构建 3de04f05e18d 校验通过。city32-bar-test.cjs 用原服务主动挂载，在钟塔城、扶桑营验证五键、天赋与背包提示、社交通知独立消退、取消防走、过期按钮、原地返回和未解锁集合石。world-journey.cjs 原回归在独立基线通过。Edge 568×320 以内存接线的正式入口和临时角色复核钟塔城，底栏约 299×45，水平中心 284，取消、点空地和 Esc 都保留原位。未改公共接线。组合版两档截图、完整回归、四档由总控汇总。仅本地。
