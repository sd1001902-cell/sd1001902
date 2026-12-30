# eco31-wear · 战斗组精简交接

起点 e9bf6467。独立构建 ab529fb11d6a，HTML 摘要前缀 c174665796d9。仅本地候选。

- combat/tick.js 在有效 PvE 拍内查敌人交战，南境使用本队仇恨判定。combat/engine.js 在本人存活转倒地时扣 6，复活、团灭和他人死亡不再扣。竞技场、战场先隔离，待定案。
- gear/repair.js 引入 gear/durability.js。依赖 khEco.get('gearTrade').equipped(ch) 返回实例数组，按 q、dur、wearMs 计算，每件满 100。交战按等级折算，120 秒扣 1。只对破损跨零刷新绿字相关属性，保留当前生命、药水和技能冷却。
- 白绿蓝紫橙满修分别为 40、80、170、230、320 金。只修当前穿戴件，保留时间零头。入口先加 20%，整单向上取整。钱包走 khEco.tx，写盘失败恢复原件耐久。
- ui/city.js 引入 ui/repair.js，旧城展开可用铁匠。总控注册 khGearRepair 为 repair，调用 open('city',back) 或 open(back) 进入两城商人，open('entry',back) 从副本选择页进入。回调由原页面保留难度。quote(mode,ch) 返回 cost、count、min、rows。未接入工具、居民、市场调控。

## 核查

node build.cjs --check 通过。node tests/eco31-wear-test.cjs index.html 使用隔离内存档与测试实物，覆盖八处等级边界、换件分计、本人重复死亡、队友死亡、野外重置、五档价格、入口与主城、重复确认、余额不足和写盘失败。12 紫 2 橙各损失 60 点，两个渠道实扣 2040 和 2448 金。

单独 QA 组合装备组 player/character.js 及 gear 下 instances、stats、trade、reforge 模块，临时注册后再跑同一专项通过。实物项链跨零只减自身两项绿字，修复恢复原点数，读回耐久 100 与 8 毫秒零头。组合代码未带入本组提交。正式注册、存档校验、两座实景主城及副本入口返回留总控复验。未跑浏览器或全量回归。
