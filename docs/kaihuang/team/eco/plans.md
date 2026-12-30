# 生产图纸与导师任务

`eco30-plans` · 采集组 · 2026-12-30。本组在 `codex/kh-eco30-plans` 从生产与制品交易候选 `885aafa8` 接续。开工只读核对远程主线 `04f9709d`。含待领取预留的本组版本为 `395d5e854160`，入口 SHA-256 为 `564185482b5ef103ecebc16c22aeee8cff6743dbda39c9186081619ead1b923f`。最终提交见共享交接登记。未推送、部署或更改旧入口。

## 已定规则

- 采集和生产各选五门中的两门。生产导师亲授本门三种初级配方。其余三档每种商品一张图纸，五门共 45 个商品编号。熟练度达标、旧档有成品、持有未学习的图纸，均不会自动学会。
- 学习要求当前角色、在职、熟练度足够、脱战、此前未学且库存可扣。确认后永久学会该张配方，消耗一张。其他纸张仍可上拍。换行保留熟练度、已学记录、成品和余纸，重新拜师后才能再做。保留旧版原始熟练度和物品，旧成品可用可卖。
- 未学对应职业也能持有和交易图纸。上架暂扣，已学的知识不能上架。旧版的原料、半成品和成品拍卖不改。跨玩家真实联网交易不在本地模拟拍卖范围内。

## 本轮暂定数值

用户要求提高熟练度门槛。以下数值用于首轮平衡，初级均为 0，单件仍涨 1 至 3 点，生产上限由 50 提到 200。采集的角色等级与次数规则保持上轮。

| 生产 | 中级 | 高级 | 特级 |
| --- | ---: | ---: | ---: |
| 锻造 | 25 | 75 | 150 |
| 炼金 | 30 | 80 | 160 |
| 制皮 | 20 | 60 | 120 |
| 木工 | 25 | 70 | 140 |
| 烹饪 | 35 | 90 | 175 |

- 中级可向本门导师购入一张（100 金）或交付同款初级成品领取一张。三种任务按本门配方顺序分别交 4、3、1 件。每角色每张各限购一次、任务一次，两城和转行共用，不重复刷新。购入和交任务不直接学习。
- 高级为野外精英 4%、普通副本首领 18%。特级为普通团本 22%、英雄团本 30%、伏雷原雷兕 35%。每次有效机会最多出一张，同档 15 张等概率。当前五人本没有英雄模式。没有单独的稀有世界首领分类，特级野外来源暂用涿鹿之野伏雷原 g17 的支线精英雷兕实际死亡，排除引开、召唤与旧装备别名。
- 三档交易参考价为 100、500、1500 金，实际挂单、供货和结算由拍卖行负责。暂未用真实玩家长期数据调整掉率、价格或成长速度。

## 代码与跨组依赖

- 本组只交 `src/economy/craft.js`、`craft/ledger.js`、`craft/panel.js`、`profession.js`、`gather/records.js`、`plans.js`、`plans/{ledger,panel}.js` 和图纸、生产测试及生成物。由生产模块包含图纸模块。合入总控基线时保留其野外动作、地图和背包增量，重新构建 05，不使用本分支的整页替换总控版本。
- `p=khEco.get('plans')`。对象目录 `p.catalog` 按 `plan-原配方编号` 索引。每行含 id、recipe、job、tier、name、skill、price、detail、source、icon()，中级另有 quest。图纸注册完以 `market.addPlans(Object.values(p.catalog))` 登记，拍卖组 `eco30-marketplans` 维护筛选与交易。
- `p.roll(tier,随机小数,source)` 取 elite、normal、raid、heroic、world，返回图纸编号或空串。战利品组 `eco30-plandrop` 判定有效事件、保存一次抽取结果、负责领取、导入外层校验和背包显示。独立候选不含这两组新代码。
- 唯一账本是角色 `khEco.gather.plans`，四张表 stock、known、bought、done，旧档可缺。查询 `p.count(d,id)` 和 `p.pending(ch,id)`，限额 `p.stockMax=9999`。草稿增减用 `p.change(d,id,delta)`，调用者负责外层 `khEco.tx`。入库核对当前角色同编号的野外凭据及首领箱，领取时先移除本次凭据，其余待领项继续预留。入库失败不扣金、不销单，超额退回等腾位后重试。校验存档时使用被校验角色，不以当前角色代入。
- `p.inspect(ch,id)` 返回 planCount、learnedPlan、canLearn、learnReason、source、bought、done。`p.learn(ch,id)` 与 `p.obtain(ch,id,'buy' 或 'quest')` 各自负责一次保存。`craft.inspect(ch,recipeId)` 返回 planId、planCount、learnedPlan、canLearn、learnReason、source、xp、need、input、unlocked、canMake、canUse 等，制作时再次检查资格。界面用 `p.open(ch,id,back)`，返回时带所选图纸编号。

## 验收

Windows 本地，05 目录使用 `node build.cjs`、`node build.cjs --check`，673 个输入，源码与生成物一致。独立临时角色和内存档，无真实存档及游戏网络读写。

- 单组最终版本执行 `node tests/名称.cjs index.html` 共 21 项通过。名称为 `eco-plans-test`、`eco-profession-test`、`eco-gather-test`、`eco-craft-test`、`eco-market-test`、`eco-integration-test`、`economy-core-test`、`eco-loot-test`、`eco-art-test`、`eco-field14-test`、`eco-field23-test`、`eco-places-test`、`workshop-test`、`save-test`、`city-view-test`、`controls-test`、`touch-test`、`world-controls-test`、`world-growth-test`、`world-south-test`、`world-journey`。
- 新专项覆盖初级亲授、任务与限购、取消、门槛差一点、到点未学、学一张扣一张、重复与写盘失败、异常导入、重学、全部图纸。五种来源各均匀取 15,000 个测试值，检查命中区间和同档 15 张分布。读取上版 `885aafa8` 实际入口创建的满级临时档，生产熟练度 50、两门库存与原料挂单无损。旧特级成品可用，达标的中级配方仍需图纸。
- 复制总控 `ee6d92ce` 基线及三组开发快照在隔离目录构建 `48fc2e872c8a`，681 个输入，SHA-256 `233c0e14c54e668a729f27b1efb26039d7726b9b54010937e5332d6c529b80e7`。构建校验、eco-plans、eco-plandrop、eco-market、eco-loot、eco-bag、eco-profession、eco-craft 和 save 八项通过。测试脚本名均带 `-test.cjs`。覆盖真实模块掉落领取、背包学习、45 种上架和退回、买断、竞价、离线和回滚。另在野外击杀事件测试中保留正式随机抽取，拾取高级增益料理图纸、上架、重进、撤单、学习、禁止再卖、制作、重进均通过。
- 预留初验发现旧的战利品测试预期仍允许凭据被挤占，战利品组更新后通过。三组齐备时 eco-plans-test 另跑两名角色的同图预留，第一名持有 9996 张，野外待领两张和首领箱一张。另一名可以持满 9999 张，第一名买入和撤单受阻，流拍留单，三张正常领取后持有 9999 张。腾出一格只退回一次。
- Edge 离线触控模拟，568×320 由锻造导师进入工坊、批量制造 25 件初级磨刀石、交 4 件、领图、学图、做中级磨刀石、购买另一张图纸、上架、撤单并返回。已修正工坊有图且达标时学习按钮被禁用。图纸面板另核 640×360、844×390、1024×768 和 390×844，均无外层溢出，未报游戏或脚本错误。

## 后续

以上三组结果来自隔离快照，最终分支仍待总控合并复验，野外路线预设需由总控按新门槛及逐图学习调整。未跑全套、未验实体手机和长线平衡。后续观察各职业升阶耗时、图纸可获得性和市场供给。
