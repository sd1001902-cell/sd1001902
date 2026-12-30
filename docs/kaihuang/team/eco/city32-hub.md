# 双城 · 上线交接 city32-hub

2026-12-30，主线基线 4fc84477，正式版 6fb9a75336db，入口 SHA-256 前缀 05eea2ac4d47。用户已明确同意上线。主线 78559515，自动更新四档后 [Pages 发布成功](https://github.com/sd1001902-cell/sd1001902/actions/runs/52741125169)。

## 接续范围

合入美术 11eac34b、ea738e6e，底栏 20800916，装备服务 731df021，地图 116a2093，资源 d5fddea9，工坊 ef0ae049 的源码、相关测试和独立交接，统一构建生成物。青岚泽保留原底图。完整经济分支仍暂停，不引入新的价格或加工费。

用户认可人物与陈设后，追加要求按建筑分开，宁可多走几步。早期截图中的集中点位已替换。广场四岗移到建筑前，两个城市都采用侧前方停靠，生活导师与办理人各有脚点，路人单独绕开摊位。主城底栏按后续沟通增加工坊。导师首屏突出职业、名额和初级示例，说明折叠。背包可按具体装备寻路，玩家直接点远处服务人员会先走近。地图列表或标记到达后按原交互键办理。

## 检查路径

- 05 目录运行 `node build.cjs --check`。以 `node tests/city32-hub-test.cjs index.html` 复测两城位置、停靠、行人路径、打断、服务和竞技切场。另跑 `node tests/city32-map-test.cjs index.html --full`、`node tests/world-journey.cjs index.html`。旧图集测试只补足模拟 DOM 的按钮查询接口。
- 本版 46 项相关脚本全部通过。除 world-journey 外，以下为 tests/ 下去掉 -test.cjs 的脚本名。

- city32-hub、city32-art、city32-map、eco-profession、city32-forge、city32-bar、city32-craft、eco-gather
- eco-integration、eco-plans、eco-places、dress-ui、world-controls、world-south、eco31-market、eco31-gear
- eco31-wear、eco31-hub、eco-loot、eco-loot50、eco-ui、eco-art、eco-market、eco-market50
- eco-market-search、eco-craft、eco-craft50、eco-plandrop、eco-bag、gear-parity、gear-upgrade、auto-roll
- save、offline-sw、workshop、legend-seal、city-view、mount-fit、mount-shared、city32-resources
- dress-collection、friends、world-day、live-atlas、live-atlas-loading

- Edge 离线临时角色，844×390 与 568×320。每档钟塔城、扶桑营各十岗与十位导师，合计 80/80 骑马从地图到站，每次只有对应按钮，脚点和来客都在干地。前后图保存在本机双城验收页。调整前为步行，调整后使用坐骑。当前目标之外的远端名牌仍可能进入屏幕边缘的任务栏范围。
- 两阵营两档实走锻造拜师、工坊、军需官、洗练、主城和副本入口维修，重载保留地图偏好。四章 168 点、13 层地图和 75 组筛选通过。服务组终版竞技场、战场、副本、秘境共 134 个记录点，含 24 次远点；前一版另验商铺和外观 72 项、旧按钮重现 16 项、拍卖两城触控。
- 原来在 tick 中打开竞技场会提前释放主城，重现空场景异常。现仅三类切场入口排至当前帧后，检查仍在本城、未打断、未开始新行程，保留当前帧事件。两城已重验。
- 旧传说实物在封存与展示切换时保留签发档位，仅允许已绑定传说装备跨两档展示，保留已支付洗练单。未调整新办理价格。传说封存与反复读档已验。

## 发布复核

主线与基线一致，独立候选直接快进。六组分支按文件整合，地图、采集标注、工坊的源码和测试一致。底栏由五项增至六项，扶桑铁匠炉台移开灯架，装备服务按最终岗位更新名称及旧单校验。分组生成物由总控统一构建。四档自动记录及入口指纹核对通过。

直接访问[正式入口](https://sd1001902-cell.github.io/sd1001902/kaihuang-demo/party05/)并用独立查询再验。目录首页、index.html、ver.txt、sw.js 均为 HTTP 200，逐字节与本次构建相同。独立 Edge 会话可到开始页，无页面异常。未使用真实角色。实体手机、长时运行与真人联机未测，完整经济接续时仍需核对主循环增量。
