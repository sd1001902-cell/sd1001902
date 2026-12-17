# 开荒 · 山海行｜设计与实现

[设计](PROJECT.md) · [进度](PROGRESS.md) · [待办](TODO.md) · [变更](CHANGELOG.md)

## 开发基线

<!-- kh:auto -->
最近游戏提交 2026-12-18 · [`9007938c`](https://github.com/sd1001902-cell/sd1001902/commit/9007938c85501074ca8f2548b506cf1da72f59ed)。05 入口最近改动 [`9007938c`](https://github.com/sd1001902-cell/sd1001902/commit/9007938c85501074ca8f2548b506cf1da72f59ed)，文件哈希 `6add3e815d4c43a64850a895030b2ad80f4f17be`。

05 源码共 187 个文件（含图片），按目录列出数量。

[根目录 · 2](../../kaihuang-demo/party05/src/) · [art · 53](../../kaihuang-demo/party05/src/art/) · [audio · 1](../../kaihuang-demo/party05/src/audio/) · [combat · 24](../../kaihuang-demo/party05/src/combat/) · [core · 2](../../kaihuang-demo/party05/src/core/) · [data · 7](../../kaihuang-demo/party05/src/data/) · [gear · 7](../../kaihuang-demo/party05/src/gear/) · [guild · 11](../../kaihuang-demo/party05/src/guild/) · [player · 2](../../kaihuang-demo/party05/src/player/) · [pvp · 2](../../kaihuang-demo/party05/src/pvp/) · [raid · 13](../../kaihuang-demo/party05/src/raid/) · [render · 22](../../kaihuang-demo/party05/src/render/) · [save · 5](../../kaihuang-demo/party05/src/save/) · [social · 11](../../kaihuang-demo/party05/src/social/) · [styles · 7](../../kaihuang-demo/party05/src/styles/) · [ui · 18](../../kaihuang-demo/party05/src/ui/)

本次设计记录 · 默认栏保留主修技能，自选双栏支持脱战补招。按职责和资源选招，保留团队副本操作限制。驭兽三阶强化扑咬命中恢复 30 专注，火法耗蓝与伤害、精准系数、对战不变。
<!-- /kh:auto -->

[打开 05 版](https://sd1001902-cell.github.io/sd1001902/kaihuang-demo/party05/) · [构建与测试](../../kaihuang-demo/party05/README.md) · [发布入口](../../kaihuang-demo/party05/index.html) · [图鉴](../../kaihuang-demo/party05/atlas.html) · [音频](../../kaihuang-demo/party05/audio/)

## 已定方向

继续开发 **05 版**，沿用原试玩地址、美术、操作手感与角色进度。**保留三个十人团本，暂不开发第四个。** 云存档用于手机和电脑持续同步，**保留临时换机**、本机备份和文件恢复。旧入口 `kaihuang/` 仍在，不能直接拿旧页面覆盖 05。根目录首页属于另一款游戏。

玩家操控一名角色，从主城接任务、野外升级，组队挑战五人本，再随公会攻克十人团本。缺人时可由电脑队友补位。保留走位、打断、分摊、主动施法和逐件分配的操作空间。

## 角色与副本

- 4 个角色位，等级上限 40。战士、圣骑士、牧师、法师、猎人、刺客共 18 个主修。使用扇形技能盘，十人团本只允许手动或基础自动。
- 五人队为 1 坦、1 治疗、3 输出。星陨遗迹 8 级并完成「遗迹的门」开放，凶水泽 18 级、黑水玄宫 24 级、流波海墟 32 级、北极天柜 38 级开放。这里记录最低等级。
- 每个五人本独立一张连续地图，五区由石桥相连。清区向北开路，未交战可折返，无重复刷怪或结算。团灭重试当前区，离本后不保存这趟地图进度。右上可放大地图。手动和基础自动可指挥坦克开怪，清区点「自动寻路」只走至下一未清区，摇杆可接管。全自动会自行过桥。队伍过桥保持世界位置，战斗机制继续用本区坐标。
- 首领本体血量按上述五人本顺序提高 1%、2%、2%、3%、3%，三个十人本各提高 1%。在原血量倍率后统一取整。小怪、野外、召唤物不额外乘该系数，共享首领血量的机制沿用主身血量。
- 十人队为 2 坦、2 治疗、6 输出。三个团本各 8 名首领，均需 40 级。角色按本地时间每周一重置击杀进度，续打从本周未击败的第一名首领开始。前置击杀看角色累计记录。

| 阶段 | 团本 | 尾王 | 40 级后的额外条件 |
| --- | --- | --- | --- |
| T1 | 幽都狱 | 饕餮 | 无 |
| T2 | 天倾墟 | 共工 | 曾击败饕餮，或平均装等 ≥ 45 |
| T3 | 永夜王庭 | 永夜黑龙 | 曾击败共工，或平均装等 ≥ 50 |

### 普通与英雄团本

- 三个十人本共用上表的入场条件。主城「副本」和集合石可切换难度，初始为普通。五人本始终走原规则。见[招募](../../kaihuang-demo/party05/src/raid/recruit.js)和[进本](../../kaihuang-demo/party05/src/core/main.js)。
- 24 名英雄首领的生命为普通的 1.65 倍，攻击强度为 1.653125 倍。生成时只计算一次倍率，生命最后取整。固定比例机制沿用原公式。地图小怪生命和强度各增加 10%。天倾墟和永夜王庭的英雄队友随装等成长上限放宽 4 级。落雷最早第 15 秒出现，常规间隔 22 秒，给 2.6 秒走出红圈。分摊、强制站位等机制优先。英雄黑龙前四束晨光全部接到，龙心额外易伤 15%，漏接可补，失去这项奖励。见[参数](../../kaihuang-demo/party05/src/combat/tuning.js)、[落雷](../../kaihuang-demo/party05/src/raid/duties.js)和[龙心](../../kaihuang-demo/party05/src/raid/night-throne.js)。
- [周进度](../../kaihuang-demo/party05/src/raid/weekly.js)和[开荒册](../../kaihuang-demo/party05/src/raid/diary.js)按难度保存。普通沿用 `raid` 与 `khBook`，英雄按需建立 `khHeroWeek` 与 `khHeroBook`。角色累计击杀和解锁条件共用，成员出勤按难度分别记录，公会离线出团仍走普通。晨星碎片和巨鲲碎片按各难度周进度结算，同一难度重进不补发。
- [掉落](../../kaihuang-demo/party05/src/gear/drops.js)生成独立英雄物品编号，沿用原画和特效，同款装等加 4 并提高已有属性。英雄传说武器按 57 → 59 → 61 升阶。同阶普通与英雄套装混穿累计件数，双戒指、双饰品禁止叠戴同款的两个难度。待分配记录保留难度和物品编号，掉落手册、套装和图鉴可分别查看。

### 英雄首领狂暴

- 挑战门槛来自限时内的实际输出和存活。没有额外装等锁，不按玩家实时装等延长或缩短倒计时。三个本各有 8 个独立时限，见[参数](../../kaihuang-demo/party05/src/combat/tuning.js)。
- [集合石](../../kaihuang-demo/party05/src/raid/recruit.js)显示下个首领的时限，[开荒册](../../kaihuang-demo/party05/src/raid/diary.js)可查各首领。接战后按模拟时钟计算，暂停不计时，走位和转阶段计时。血条旁全程倒数，剩余 30 秒与 10 秒分别提醒。狂暴时首领伤害倍率乘 2.5，8 秒内仍可抢杀，期满存活则全团覆灭。固定比例和特殊机制伤害沿用原公式。
- [战斗时钟](../../kaihuang-demo/party05/src/raid/duties.js)保存在本次封场的 `khDuty.rage` 中。三祝换目标共用主身时钟，叔戈决斗结束保留倍率，黑龙转阶段不重置。重整重新计时，超时记团灭，保留首领剩余生命比例，不发奖励、不记本周击杀。普通团本、五人本及公会离线出团沿用原规则。
- 英雄幽都狱的[队友装备](../../kaihuang-demo/party05/src/raid/sky.js)也按玩家 14 栏平均装等调整，以 47 为基准，差值限于 −8 到 +6，每级调整队友强度 3.9% 和生命 2.3%。使用未加成基准重算，换人换装不叠加，坦克、治疗提升装等也能带动队伍。

### 永夜王庭八战

普通和英雄共用[首领战流程](../../kaihuang-demo/party05/src/raid/night.js)。玩家用原有摇杆、选敌、技能和爆发键处理首领招式。敌我双方继续行动，预警线、目标和地面范围跟随战场。首领的特殊动作、硬控和转阶段单独处理。

| 战区 | 首领 | 主要打法与补救 |
| --- | --- | --- |
| [雾门长桥](../../kaihuang-demo/party05/src/raid/night-bridge.js) | 双生石像鬼 | 双坦分拉，防止共鸣。被点名的输出绕到石化者身后，锁线后侧闪，让两只相撞。撞偏就转火有甲的一只。 |
| 雾门长桥 | 蚀月狼王 | 血痕目标抬到八成血止血，副坦接幼狼，先杀幼狼减轻群嚎。被追者带狼依次穿过猎索，半血后增至三道。 |
| [蔷薇内庭](../../kaihuang-demo/party05/src/raid/night-manor.js) | 猩红伯爵 | 撕裂两层换坦，沸腾到外圈排池。打断虹吸、击杀回巢前的血蝠降低血能，血月盛宴前开减伤。 |
| 蔷薇内庭 | 镜中女巫 | 化身存活时攻击本体会受反伤。转火化身，或引贯镜光穿过化身再侧闪。打断万镜回响，半血后应对双镜。 |
| [失声大教堂](../../kaihuang-demo/party05/src/raid/night-chapel.js) | 无头骑士 | 侧移躲幽骑，把冲锋引向金柱。撞空可利用回马补救。落马后有 8 秒集火头颅。 |
| 失声大教堂 | 唱诗女妖 | 打断祷词，击杀修女留下静音区。合唱前治疗抬过半血，全队进青圈。半血后应对两名修女。 |
| [王座](../../kaihuang-demo/party05/src/raid/night-throne.js) | 窃星伪王 | 影卫献星时，击杀、打断、击晕、定身或引斩星命中它都能反噬。若漏断，复制坦克、治疗、输出强化会分别产生护盾、回血、重创。 |
| 王座 | 永夜黑龙 | 转火两侧颚鳞，进入掩体避息。七成血断桥，两队各打本侧翼根。35% 起在 45 秒内接四束晨光并压至 10%，最后 15 秒击破龙心。前四束全接能引晨光攻击龙心。 |

英雄难度鼓励主动应对。石像相撞、狼王触网、打断虹吸、击杀血蝠、破坏镜身等动作会造成额外伤害。骑士撞柱、平息女妖合唱也能反伤首领。由首领招式引起的反伤不计入任何队员的仇恨、吸血和个人伤害。正常转火头颅和双生石翼的伤害仍按攻击者记录。英雄黑龙在四束晨光一次接齐后给予龙心 15% 易伤。由玩家担任坦克时，四塔对龙心的照击更强。

[远征手记](../../kaihuang-demo/party05/src/ui/character.js)使用版本 4。[职责提示](../../kaihuang-demo/party05/src/render/night.js)、[团灭复盘](../../kaihuang-demo/party05/src/raid/duties.js)和[公会问答](../../kaihuang-demo/party05/src/guild/advice.js)与各区同步维护。[公会离线出团](../../kaihuang-demo/party05/src/guild/expeditions.js)继续按普通难度估算，沿用原事件键。

## 人物融合稿

2026-12-17 采用已确认的第三稿，沿用勾线和分层明暗。战士保留眉弓，法师眼型偏圆，刺客收窄眼型。六职业、六种族和所有人形 NPC 共用同一套动作及头像，保留身高差、耳形、发髻、面纹、编须和狐尾。后续调整以这一稿为准，避免统一大眼、过度幼态或堆叠亮饰。

- `FIG.draw` 接收原始外观和实时姿势。板甲、皮甲、布甲各覆盖两职，八处装备独立着色，特殊武器从图鉴取原画。移除仅对两套装备生效的旧试样。通过现有职业、种族、装备编号还原形象，存档没有新增字段。
- 主城、野外和任务对话传入原 NPC 编号。四张野外地图按职务和区域分配徽记、服色与表情。故交、路人和队友沿用自身装备，天倾墟人形保留原有阵营配色。
- 只缓存路径和外观，不把画面状态写入角色。战斗中被动人物复用最多 64 张姿态图，主角、出招和受击直接绘制。头像按耳尖和帽檐取景，全身预览留足长杖与披风的空间。

## 装备外观与战斗动作

- 沿用融合稿。八处装备分别按实穿物品绘制，白、绿、蓝、紫和团本装备逐档改变轮廓与细节。传说武器保留专属原画。头、肩、胸、手、腿、脚只统计本职业同阶防具，2 件加纹扣，4 件加肩饰，6 件出现职业徽纹，出招时短暂亮起。混搭显示件数最多的一组，平手取高阶。武器与披风不计入件数。
- 角色页点「套装」或副本页点「职业套装」，再点「外观预览」。按当前种族、阵营展示六职业、三个团本、初装和 2、4、6 件，带同阶武器。每职三招可点按演示。预览只生成临时穿搭，关窗或切换即停。
- 实战按读条、取消、实际释放事件驱动蓄力、出手和收招，普攻不复用上一招的技能编号。动作只影响绘制，不改变战斗时钟、命中、伤害或冷却。低特效减少附加绘制。装备外观与动作均不增加存档字段。

## 幻化、故交与主城

- 角色页头像左上角进入幻化。头、肩、披风、胸、手、腿、脚和武器可独立试穿和还原。按当前角色的职业、等级、部位和收藏记录筛选。实穿或背包里的物品也可用。染色有八个色卡，专属原画武器保留原配色。卸下该部位会暂时隐藏方案，重新装备后恢复。
- 试穿不改装备。点应用才写入可选字段 `vanity`，键是可见部位，值只含物品编号 `id` 和色卡 `dye` 中已选的字段。全部还原后删除该字段。旧角色无需补填。保存失败回滚外观和补录的收藏。属性和套装徽纹仍按实穿防具计算。
- 两阵营的 24 位营地人物按原编号绘制，野外人形按身份配脸。故交沿用世界里的名字选择稳定的五官、发型和标记，主城、头像、队伍、相册共用，升级换装不换脸。
- 故交 → 相册可翻看全部记录，人物页也可进入双人相册。按初识、并肩、交情和师徒筛选。事件、日期取自现有 `khRel.people` 的精选记录，早期只留次数时显示累计。合影按当前装束重绘，不保存图片或补造历史。故交录打开来信时仍按原规则标记已读。
- 两座主城的天色每 20 分钟循环一次。两地降雨错峰，夜间亮灯。主城「观景」可以临时切换时辰和晴雨，返回即恢复自动。只在高清主城绘制，低画质减少雨丝、停用落叶和水纹。与战斗时间、任务、掉落和社交作息相互独立。

## 装备、坐骑与公会

- [角色页](../../kaihuang-demo/party05/src/ui/wardrobe.js)按实际穿戴物品的 `il` 显示各栏装等，和幻化外观、穿戴要求分开。空位不显示数字，窄屏保留金色数字。右侧「平均装等」沿用原有计算。布局见[装备样式](../../kaihuang-demo/party05/src/ui/collection.js)。
- 14 个装备栏。装备包含基础属性与绿字属性。40 级时，本职业同阶的头、肩、胸、手、腿、脚按 2 / 4 / 6 件生效。武器、戒指、饰品独立，保留旧物品 ID。
- 满级保留同阶六件、分别专堆暴击、急速或精通，六职业装备本身均应能超过 20%。按全身同项点数求和，每点原始加成为暴击和急速 0.15%、精通 0.16%、全能和破甲 0.12%、回蓝 0.18%。每项前 10% 收益乘 1.30，10% 至 20% 这一段乘 1.15，超过 20% 的部分乘 1。当原始加成为 5%、15%、27% 时，实际依次为 6.5%、18.75%、31.5%。吸血每点 0.07%、闪避和招架 0.10%、格挡 0.21%，独立线性结算。
- 旧装备 ID 和原始点数保留。单件显示独立换算，背包比较按全身换装前后实际绿字求差。详细属性列出装备绿字与总暴击率。种族、天赋、套装、固定特效和灵光等另计。避免把单件百分比累加或直接给全部属性再加 30%。
- 有效掉落中，传说装备额外判定率为五人本尾王 0.05%、团本普通首领 0.15%、团本尾王 1.5%。这是队伍的掉落概率，个人获得还受分配影响。
- 14 种坐骑，允许骑乘战斗。坐骑不占装备栏，不加战斗属性。永夜黑龙有 2% 概率额外掉落烬翼幼龙，由全团掷点。
- 现有及今后新增的礼码统一走主城「设置 → 兑换码」，由[统一输入框](../../kaihuang-demo/party05/src/ui/mounts.js)和[赠礼校验](../../kaihuang-demo/party05/src/player/mounts.js)识别奖励。碎片兑换保留在坐骑页，云存档和换机码独立。客户端用 Web Crypto 校验摘要，不保存或上传明码。鲲鹏领取后写入当前角色的坐骑、收藏来源和骑乘选择，整份存档用可选标记 `khKunpengGift` 限领一次。独立存档间没有全服核销，不能作为付费凭证。副本掉率不变。
- 集合石招募、伙伴记忆、会长任命、成员成长、离线出团、分装和日报需要连续保存。公会默认给会长保留新首领首杀。避免同一奖励或同一离线进度重复结算。

### 副本队友装备

- 五人和十人副本的 AI 队友只需求能穿、单件评分及该职责实战属性综合评分都提升的新装备。已经穿过、有同款、不能用或无提升就放弃，不再随机贪婪。同箱逐件复核，尊重周锁和好友让装。保护传说和已生效的套装，允许更高阶套装逐件替换。保留玩家手选、全自动和独立坐骑掷点规则。
- [队友装备与需求](../../kaihuang-demo/party05/src/guild/companions.js) 按世界编号识别伙伴，未登记的旅人按当前角色、职业、种族、名字保存在可选的 `khCrewGear`。故交登记及入会时沿用同一份装备。获装后写入 `kit`，保留最近 16 条换装及去重的物品编号 `seen`。非会员升档补齐普通部位，会员沿用公会练级。旧档只从实穿和已有记录识别，无法还原从未存过的历史。
- [发装](../../kaihuang-demo/party05/src/guild/equipment.js) 与点数共同保存，失败回滚后按原点数补发。成功才从属性基准重算队友战力，重进无重复加成。脱战点左侧队友可看 14 栏装备与近期获得来源。回归用 [ai-gear-test.cjs](../../kaihuang-demo/party05/tests/ai-gear-test.cjs)。

### 神话坐骑 · 巨鲲

- 独立的鱼形巨鲲 `jukun` 排在原 13 个 ID 之后，保留鲲鹏 `kunpeng` 的外观、获取与赠礼。NPC 坐骑位图按顺序存放，不能重排。神话色只给新坐骑，不提供战斗数值。沿用野外、副本、竞技场和战场的骑乘规则。
- [鱼身分层绘制](../../kaihuang-demo/party05/src/art/jukun.js) 与[鞍点](../../kaihuang-demo/party05/src/art/mounts.js)分离。深蓝鱼身、青玉鳍尾、金纹，主城扩大轮廓，战斗缩小并跟随施法。主城游动缓存普通 12 帧、省电 8 帧，省电关闭星芒尾流。图鉴缩略图静态。主城延用稀有坐骑围观，心愿来信可约尚有碎片的首领。
- 天倾墟每种难度每周首次有效击杀鲲鹏和共工各给本人 1 枚。隐藏挑战「北冥回响」要求同一场鲲鹏战两次坠海落定时本人存活、在场且躲开，击杀时仍生还，额外给 1 枚。团灭清空本场判定，不看队友是否坠海。碎片随分装保存，已结算的旧击杀不追补。
- 角色可选计数 `khKunScales` 跨周保留，上限 6，满额在主城「坐骑 → 巨鲲 → 碎片兑换」确认。已收藏停止发片。礼码通过主城「设置 → 兑换码」领取，仅保存摘要，`khJukunGift` 整份存档一次，已有坐骑不消耗，赠礼不会扣碎片。无全服账户核销。两条路径均记录首获并自动骑乘，写失败还原。保持主键、云端接口和旧档读取逻辑，多设备先同步再更新两端页面。
- [坠海判定](../../kaihuang-demo/party05/src/raid/sky.js) · [击杀时点](../../kaihuang-demo/party05/src/combat/youdu.js) · [结算](../../kaihuang-demo/party05/src/gear/distribution.js) · [坐骑页](../../kaihuang-demo/party05/src/ui/mounts.js) · [山海志](../../kaihuang-demo/party05/src/ui/collection.js) · [挑战回归](../../kaihuang-demo/party05/tests/kun-hunt-test.cjs)

## 故交录

1. 从主城底栏、聊天或人物资料进入。伙伴沿用世界编号和原头像，每人有一个主性格和两个副性格。亲近、信任、敬重分开记录，呈现陌生人、认识、熟人、好友、固定队友、挚友、生死之交七档。最后一档要求真实组队、首杀和共同失败。初识、入会、赴约、赠装、出师等写入共同经历。旧档无记录时不虚构经历。
2. 私信结合在线时段和既有记录，可以回应、约队、喊人、等半小时或婉拒。实际同队进本才履约，过期不扣信任。主动来信通常每天最多两封，间隔至少 75 分钟。挚友可对心愿散件主动放弃掷点，每天最多一次，排除套装、传说、旧掉落和坐骑。保持掉率、周进度及已有掷点结果。
3. 伙伴之间按共同作息结交。师徒相差至少 5 级，每日各计一次课业和共同胜利，徒弟满级且累计至少两次后出师。会长可以回应分装异议、培养团长、每周与其他公会切磋。新转会流程需再次确认，逾期留队。已有的低忠诚警告及反复踢人规则继续生效。部分熟人会逐渐少上线、暂别、再回来，回归可提及曾经的首杀或赠装。主动暂歇避开本公会、师徒、固定队和有效约定。不上线不会自动失去这些关系。

沿用本机键和加密快照。关系在角色的可选字段 `khRel` 中，公会议事在 `guild.aff`，用世界编号关联。主城低频检查，战斗按事件记账，不在逐帧逻辑扫描关系。来信和见闻各保留 24 条，单人记忆最多 80 条，列表每页 12 人。无额外网络服务。测试使用临时角色，禁止为试玩改用户时钟或线上存档。

## 山海见闻与人物生平

- 同一份存档共用一个模拟世界。用原 `SAVE.soc.P[i]` 识别人物，`src/social/aspirations.js` 提供十类志趣、眼下目标和长期心愿。出团、分装、师徒和真实战果改变目标。失利后会复盘，击败同一首领才记雪耻。个人研习不改玩家属性、战斗随机数、掉落或周进度。
- `src/render/street-life.js` 按阵营、作息、熟人和目标安排入城、歇脚、约伴、切磋和出城。普通画质忙时最多 10 名，省电最多 6 名，稀有坐骑围观有 90 秒冷却。保留原画、人物融合稿和骑乘绘制。主城动作与战斗分离，档案只在查看时绘制。
- `src/social/saga.js` 用可选的 `SAVE.soc.life` 保存目标、关系和事件，保留最近 144 条和最多 96 条旧转折。已读位置 `ch.khSagaSeen`、故交记忆和信件归各角色。老档没有新字段时正常读入，首次只记录当下目标。在线每约 30 秒合并推进，长离线回城逐帧补算，新人生经历只补最近 14 天。沿用旧世界最多 120 天、原故交旅程 7 天的各自限制。切换角色、导入和保存失败不得重复结算。
- `src/ui/chronicle.js` 的世界、故交、公会、寻人页和人物生平、人脉、往事只展示本阵营内容。`src/social/reunions.js` 让重逢、师徒、坐骑和复战来信引用实际经历。主动信仍限每天两封、间隔至少 75 分钟，24 封信箱优先保留待赴约记录。
- `src/social/kin.js` 按重叠的在线时段建立师徒、朋友、对手、争执与和解。最多 144 组关系，影响选人意愿。NPC 可以自建公会、拉新人、合练和切磋。公会职务成员申请带新，带新分团七天后且至少有一次合练，可支持独立、结盟共建或留队带人。独立和结盟各有友谊赛或联训，每角色最多一支分会。原会籍和玩家选择权保留，拒绝或未上线不会自动移走骨干。

## 技能、天赋与骑乘

- 六职业各三系，每系六层。第六层招牌在本系投入 20 点后可学。40 级共有 39 点。第七层仍在讨论，天赋点数与存档字段保持不变。
- 3 级开启[主修爆发](../../kaihuang-demo/party05/src/combat/burst.js)。六职业各三种，未定主修时先用第一系。第八键随主修切换，同职业三系共用 60 秒冷却，持续 12 或 15 秒，不占公共冷却。原有职业团队增益自动续期。旧档仍只存七个可换技能。
- 十人团本和基础自动由玩家决定爆发时机。野外和五人本的全自动在接敌后可主动开启。竞技场和战场不启用。
- [技能栏](../../kaihuang-demo/party05/src/player/character.js)按流派注册表保留已学核心招式与招牌技。旧版默认冰系单栏若由副修挤掉冰刺，读档时恢复原位。手动双栏保留，脱战后在[技能页](../../kaihuang-demo/party05/src/ui/skills.js)点「补主修」只补当前栏。无新增存档字段。
- [玩家 PvE 选招](../../kaihuang-demo/party05/src/combat/party-ai.js)保留手动和基础自动的操作边界。野外和五人本全自动仍只允许炎系连珠的原有强化。焰心能在时限内回够蓝时优先留蓝，过期前来不及回够则继续输出。副本打断、规避、治疗与主修目标优先，组队 NPC 不接管玩家连携。
- 驭兽主修三阶「心灵相通」使强化扑咬命中时恢复 30 专注，保留双方 5 秒攻速收益。延长流血、溅射、普通扑咬及未命中均不会额外恢复。副精准单体与混点试验显示专注充足时再加全职业伤害会抬高上限，故保留猎人伤害系数。

- 人物强化、护盾与连线跟随绘制帧的位置、朝向、骑乘鞍位与身高。飞行物从施法位置飞向受击点，尾迹和弹头共用轨迹。已落地的范围保持固定。连环电按真实命中顺序连线，独立于首领的连啼警报。变体只画实际生效的技能。
- 主修炎系的玩家在野外和副本使用炎弹、炎爆少耗 10% 法力，通常消耗分别为 27、72。焰心瞬发和读条炎爆同价。寒魄改造后的寒弹、冰系和雷系主修、对战与电脑队友沿用原消耗。[扣费](../../kaihuang-demo/party05/src/combat/skills.js)和[技能详情](../../kaihuang-demo/party05/src/ui/skills.js)共用 `khFireCost`，基础自动按实际扣费预留法力。
- 炎环选敌时射程 460，无目标可在脚下放。咒焰沿用圣击射程，读条锁定原目标。圣泉优先选范围内手动指定的队友，否则找附近血量比例最低者。弹道附带的灼烧、毒、减速和触发按实际命中结算，范围效果逐个目标判断。
- 14 种坐骑按体型调整坐姿、披风、靴子和手持装备，鹿角与长杖错开。近景主角使用原画，省电模式和队友复用步态缓存。战斗和主城绘制上限为常规 60 帧、省电 30 帧，输入、战斗逻辑和存档独立执行。
- 两端同步历史不全时，只有能沿父版本确认本地进度为云端祖先才自动接收。不能证明先后时交给玩家选择。后台不在标题页自行换入新存档。

## 暂停、断线与战利品

- 五人、十人副本交战时在统计和模式键下方显示[放弃](../../kaihuang-demo/party05/src/ui/character.js)。主角阵亡也可操作。点按暂停，选继续、撤回本区或回城。大地图、待分装和胜负结算时禁用。主动放弃保留已获奖励，不结算新掉落、团灭惩罚或队友经验。团本已开战的首领在[开荒册](../../kaihuang-demo/party05/src/raid/diary.js)计一次撤退。
- 十人本重整保留已击败的敌人。未击败的敌人恢复，队伍回到[本区复活点](../../kaihuang-demo/party05/src/raid/navigation.js)，等移动、按技能或开战再恢复小怪警戒。回城重进沿用首领周进度。五人本重整保留已通过的区域，若为全自动则转基础自动等待开怪，回城再进从头开始。重整清掉旧的击退、追击和持续伤害，保留技能冷却与消耗记录。
- 五人本和十人本的[实时统计](../../kaihuang-demo/party05/src/ui/statistics.js)支持从名单或明细点「清零」。用当前战斗时间和每人累计值作起点，重新计算伤害、治疗、护盾吸收、失误、来源与每秒数值。「全程」改显示「本段」，过关保留本段并重算「本关」，进新副本恢复全程。起点只在内存中保留，不改战斗、通关战报和队友口碑。替补复用队伍位置时不继承前任读数。
- 普通五人本分装时若为全自动，只接管本趟当前首领新生成的奖励。按原资格优先需求，否则贪婪。获胜物品入包，满包转「待领取」，不自动换装或出售。中途分完继续走，尾王结束停在通关页，不重开。点数、获胜者及去向只在本趟战报展示。手动、基础自动、十人本及读档恢复的旧奖励仍手选。
- 切后台、暂停及离开战斗时清空尚未执行的按键、触控、追击、药水和预按技能。保留当前读条、已选目标和冷却。手动打断施法时清掉同一技能的预按，保留已排队的另一招。
- 后台停止绘制。团战返回前台后等待玩家继续，菜单下只在需要时重绘。多次收到关页与恢复事件时只计算一次离线收益。
- 掷点结果先保存再发装。自动领取与下一件掷点或整箱出队一同保存，写入成功才继续推进副本。失败时保留本页点数，重试不再掷骰。公会发装失败回滚后可附带 khGuildPending 标志，读档后复核获奖成员及装备再补发。旧档无需迁移。
- 写入失败时拦住切换角色和可能覆盖本页修改的同步。重试保存当前进度，紧急导出可直接生成本页的未加密备份。关页前须确认保存或备份成功。

## 存档与恢复

游戏进度自动保存在本机，支持跨设备持续同步和本地备份。网络中断时能继续玩，旧页面或另一设备不能静默覆盖新进度。实际完成度见[进度](PROGRESS.md)。

[上传与取回](../../kaihuang-demo/party05/src/save/cloud.js) 和 [配对与选择](../../kaihuang-demo/party05/src/ui/cloud.js) 共用旧项目已有的 Supabase 快照接口。05 云码由设备随机生成，查询码与加密密钥分开派生。旧版绑定、05 临时码和 05 云码各自独立。本地主档保存成功后约 1.6 秒合并排队，前台约每 20 秒核对一次，恢复网络时补传。选角或首页且本机无新进度时自动取回。战斗中、两端均有进度或出现并行分支时必须先查看选择。以服务器版本和父记录判定分支，禁用设备时间决定覆盖。

首轮升级在空间允许时保留原始本机存档。滚动备份独立于手动替换前的备份。导入本地文件、旧备份或临时快照后另建云码，原云档保留。云档码可读写整份游戏进度，不可写入 Git、提交信息或日志。

本机主档键为 `kh_party05_save_v2`。临时换机码只迁移生成时的快照。持续同步用 KH05 云存档码，在另一端预览、确认绑定一次。换设备前等到「已同步」。页面关闭时尚未传完的内容，重新进入后才能继续尝试上传。

## 代码索引

05 版从 [分模块源码](../../kaihuang-demo/party05/README.md) 构建成单一页面。在 `kaihuang-demo/party05/` 先运行 `node build.cjs --check`，用 `node build.cjs --find 函数名` 定位片段。修改后重建入口并执行 tests 下的回归测试。不要把整份入口和图像数据放入对话。

| 要改的功能 | 从这里查 |
| --- | --- |
| 页面、依赖顺序、操作模式 | [页面](../../kaihuang-demo/party05/src/page.html.in) · [模块顺序](../../kaihuang-demo/party05/src/game.js) · [启动与操作](../../kaihuang-demo/party05/src/core/main.js) `khSetMode` |
| 职业、属性与天赋 | [职业](../../kaihuang-demo/party05/src/data/classes.js) · [天赋](../../kaihuang-demo/party05/src/data/talents.js) · [角色](../../kaihuang-demo/party05/src/player/character.js) `charStats` |
| 主修爆发与操作 | [主修判定](../../kaihuang-demo/party05/src/combat/procs.js) · [效果](../../kaihuang-demo/party05/src/combat/burst.js) · [轮盘](../../kaihuang-demo/party05/src/ui/hud.js) · [输入](../../kaihuang-demo/party05/src/core/main.js) `khPressBurst` · [回归](../../kaihuang-demo/party05/tests/burst-test.cjs) |
| 五人本与团本数据 | [低等级](../../kaihuang-demo/party05/src/data/lowlands.js) · [高等级](../../kaihuang-demo/party05/src/data/highlands.js) · [幽都狱](../../kaihuang-demo/party05/src/data/youdu.js) · [天倾墟与永夜王庭](../../kaihuang-demo/party05/src/data/endgame.js) |
| 五人本连续地图 | [通行和跟随](../../kaihuang-demo/party05/src/combat/five-map.js) · [地图绘制](../../kaihuang-demo/party05/src/render/five-map.js) · [通关回归](../../kaihuang-demo/party05/tests/five-map-test.cjs) |
| 装备绿字与首领平衡 | [分段公式](../../kaihuang-demo/party05/src/gear/stats.js) · [装备比较](../../kaihuang-demo/party05/src/ui/wardrobe.js) · [血量倍率](../../kaihuang-demo/party05/src/combat/tuning.js) · [两版模拟](../../kaihuang-demo/party05/tests/balance-sim.cjs) |
| 入场、配队、周进度 | [dgWhy](../../kaihuang-demo/party05/src/ui/character.js) → [raidNeedWhy](../../kaihuang-demo/party05/src/render/sky.js) · [招募](../../kaihuang-demo/party05/src/raid/recruit.js) · [raidFrom](../../kaihuang-demo/party05/src/raid/weekly.js) |
| 首领与队友 | [团本机制](../../kaihuang-demo/party05/src/raid/) · [战斗循环](../../kaihuang-demo/party05/src/combat/tick.js) · [队友行为](../../kaihuang-demo/party05/src/raid/companion-ai.js) |
| 套装、掉落、分装、坐骑 | [khSetCount](../../kaihuang-demo/party05/src/gear/sets.js) · [khDrawLoot](../../kaihuang-demo/party05/src/gear/drops.js) · [分装](../../kaihuang-demo/party05/src/gear/distribution.js) · [KH_MOUNTS](../../kaihuang-demo/party05/src/player/mounts.js) |
| 公会与伙伴 | [作息与出团](../../kaihuang-demo/party05/src/guild/schedule.js) · [分配](../../kaihuang-demo/party05/src/guild/distribution.js) · [日报](../../kaihuang-demo/party05/src/guild/reports.js) · [社交](../../kaihuang-demo/party05/src/social/) |
| 故交录 | [模块表](../../kaihuang-demo/party05/README.md#从哪里改) · [事件接入](../../kaihuang-demo/party05/src/social/events.js) · [回归](../../kaihuang-demo/party05/tests/bonds-test.cjs) |
| 保存、校验、换机 | [khWriteDisk](../../kaihuang-demo/party05/src/save/local.js) · [校验](../../kaihuang-demo/party05/src/save/validate.js) · [备份](../../kaihuang-demo/party05/src/save/backup.js) · [临时换机](../../kaihuang-demo/party05/src/save/transfer.js) · [云同步](../../kaihuang-demo/party05/src/save/cloud.js) |
| 人物融合稿 | [入口与取景](../../kaihuang-demo/party05/src/art/fusion.js) · [种族](../../kaihuang-demo/party05/src/art/races.js) · [职业、脸部和 NPC](../../kaihuang-demo/party05/src/art/fusion/) · [姿态缓存](../../kaihuang-demo/party05/src/render/actors.js) · [回归](../../kaihuang-demo/party05/tests/fusion-test.cjs) |
| 装备进阶与招式 | [套装预览](../../kaihuang-demo/party05/src/gear/sets.js)、[部件和徽纹](../../kaihuang-demo/party05/src/art/fusion/insignia.js)、[技能姿势](../../kaihuang-demo/party05/src/render/skill-pose.js)、[职业动作](../../kaihuang-demo/party05/src/art/fusion/motion.js)、[外观回归](../../kaihuang-demo/party05/tests/p0-test.cjs) |
| 幻化与染色 | [解锁和方案](../../kaihuang-demo/party05/src/gear/vanity.js)、[试穿](../../kaihuang-demo/party05/src/ui/vanity.js)、[绘制](../../kaihuang-demo/party05/src/art/outfits.js)、[导入校验](../../kaihuang-demo/party05/src/save/validate.js) |
| NPC、相册与天气 | [身份](../../kaihuang-demo/party05/src/art/fusion/identity.js)、[营地](../../kaihuang-demo/party05/src/art/fusion/locals.js)、[相册](../../kaihuang-demo/party05/src/ui/album.js)、[天气与观景](../../kaihuang-demo/party05/src/render/atmosphere.js)、[回归](../../kaihuang-demo/party05/tests/world-test.cjs) |
| 暂停与结算 | [主循环](../../kaihuang-demo/party05/src/core/main.js) · [分装](../../kaihuang-demo/party05/src/gear/distribution.js) · [操作](../../kaihuang-demo/party05/tests/controls-test.cjs) · [周进度](../../kaihuang-demo/party05/tests/weekly-test.cjs) · [掷点](../../kaihuang-demo/party05/tests/rewards-test.cjs) · [自动掷点](../../kaihuang-demo/party05/tests/auto-roll-test.cjs) |
| 技能生效与画面落点 | [施法与选敌](../../kaihuang-demo/party05/src/combat/skills.js) · [天赋变体](../../kaihuang-demo/party05/src/combat/talents.js) · [命中判定](../../kaihuang-demo/party05/src/combat/engine.js) `khProjectileDamage` · [特效](../../kaihuang-demo/party05/src/render/battle.js) `khFxAnchor` · [坐骑](../../kaihuang-demo/party05/src/art/mounts.js) |
| 画面与性能 | [主城](../../kaihuang-demo/party05/src/render/city.js) · [战斗](../../kaihuang-demo/party05/src/render/battle.js) · [预警](../../kaihuang-demo/party05/src/render/telegraphs.js) · [界面](../../kaihuang-demo/party05/src/ui/) |

视觉延续山海题材和现有主城、首领、技能风格。优先保证手机横屏可读、操作区无遮挡，再核对平板和桌面比例。涉及渲染时，比较同一设备改动前后的主城与团战表现。
