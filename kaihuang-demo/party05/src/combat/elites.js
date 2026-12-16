/* ================= 妖物的攻击动作（数据）＋ 三只野外精英的新招（数据和内核） =================
   这个文件 node 里也要装（test/load.js），所以不碰画面。画法在 41_anim.js。

   一、每一招用哪个动作
   - 招式上写 an: '动作名'；普通攻击在怪物上写 atkAn: '动作名'。不想改 12_mobs.js 那几行长的，就用下面的 anSet(怪, { atk: 动作, 招式名: 动作 })。
   - 没写的会自动挑（41_anim.js 的 anPick）：扇形→横扫，身边一圈→砸地 / 甩尾，点人脚下→扑咬 / 投掷 / 喷吐，直线→冲撞，读条→蓄力，召唤→咆哮 / 嗥叫……
     挑的时候看体型：AN_BODY 按画法分了四脚的（quad）、立着的（ape）、飞的（bird）、蛇形的（snake）、鱼（fish）、龟（turtle）；
     新妖物不在表里就当四脚的，也可以在怪物上直接写 body: 'bird'。
   - 能写的动作名（AN_NAMES）：
     扑咬   后腿一蹲，整个身子扑出去咬一口再落回来（近身；普通攻击也能用）
     跃扑   隔着老远跳过去落在圈里（要配 leap 这种会真的挪位置的招）
     横扫   身子拧过去，爪 / 臂 / 尾划出一道弧（扇形）
     抡臂   左右两臂轮着抡（立着的妖物的普通攻击）
     砸地   人立起来砸下去，一圈震波、裂地、碎石（身边一圈、分摊圈）
     冲撞   低头刨地，冲出去带速度线和尘土；撞上柱子有撞击的一下（直线、冲锋）
     咆哮   仰头张嘴，一圈圈声浪（召唤、发狂、狂暴）
     嗥叫   鼻子朝天长嗥（狼、狗一类的召唤）
     喷吐   张嘴往前喷一片（持续伤害、远处的圈）
     顶角   低头，猛地往上一挑（长角的妖物的普通攻击）
     甩尾   身子转一整圈，尾巴扫一圈（蛇、鱼、龟的身边一圈）
     蓄力   压低身子发抖，墨点往嘴里聚，读完往后一坐放出去（读条）
     捶胸   立直了左右捶胸，接着红着眼追人（追猎）
     抡钩 / 甩钩 / 投掷   人形的：抡兵器、甩出钩链把人拉回来、扔个冒火星的土雷
     晶刺   身子往下一沉，地里冒出晶刺（裂片一类）
     —— 甲加的（画法在 41b_anim2.js）——
     獠牙   低头把獠牙别到一边，猛一甩头，两道象牙白的弧扫过去（梼杌）
     吞吸   后仰张嘴，再压低身子贴着地一直吸，完了一口吞下（饕餮的吞噬；配长读条的吸人招）
     坍缩   身子鼓起来，猛地一缩，暗紫的圈往里收（浑沌；配「全团挤过去」的招）
     旋舞   一拍一跳、一拍一转身，舞带绕身，最后转一整圈（浑沌的乱舞）
     唤群   悬起来发颤，小蜂从身上涌出来飞散（会飞的虫召唤）
     嗡鸣   越振越快越抖越凶，读完全身一震（虫的读条）
     翘尾   尾针朝天一翘一抖，毒针射上天再扎进圈里（点人脚下的圈；圈到点是 needle）
     盾冲   大盾顶在前面低头冲（立着的、带盾的直线冲锋）
     投戈   往后一仰把短戈扔出去，戈扎进圈里（立着的、点人脚下）
     戈刺   往后一收，长戈直直捅出去（立着的、带长兵器的普通攻击）
     扇翅   人立张翅，猛往下一扇，风弧往前荡（有翅膀的四脚兽）
     腾跃   伏低一扇翅膀跳起来，划高弧落到别处（飞上墙、跳走这类）
     潜入   一头扎进水里缩没了，到点从圈里破水而出咬一口（潜水再冒出来的招）
     幻身   化烟落地，打着转显出来，狐火绕身炸开（瞬移、分身）
     尾扫   拧身一转，尾弧只扫面前的扇形（用尾巴扫的扇形招）
     飞扑   伏低扭两下，腾空沿线扑过去，落地一爪（猫科的直线扑）
     啃食   低头一下一下啃地上的尸骨，冒绿点（吃东西回血的读条）
     叼起 / 抖羽   鸟的：叼住人悬到半空；张翅一抖把羽毛射上天

   二、三只精英各加一招（内核在本文件末尾，挂进 20_sim.js 的只有三行）
     灰鬃「跃扑」 leap ：隔着老远盯住你脚下，蹲一下整个跳过来。落点有圈，走开就扑空。
     铁钩「飞钩」 pull ：先在头顶抡两圈，顺着一条线甩出去；被钩中的拉到他跟前晕一下，他紧接着就是一记横钩。侧移能躲。
     晶母「裂地」 row  ：晶刺从它脚下朝你一路冒过去，一个接一个。往旁边跨一步就躲开了。 */
const AN_NAMES = ['扑咬', '爪击', '啄', '跃扑', '横扫', '抡臂', '砸地', '冲撞', '咆哮', '嗥叫', '喷吐', '顶角', '甩尾', '蓄力', '振翅', '甩羽', '捶胸', '抡钩', '甩钩', '投掷', '晶刺',
  '獠牙', '吞吸', '坍缩', '旋舞', '唤群', '嗡鸣', '翘尾', '盾冲', '投戈', '戈刺', '扇翅', '腾跃', '潜入', '幻身', '尾扫', '飞扑', '啃食', '叼起', '抖羽'];
/* 体型：照 28_dy.js 里每只妖物用的画法函数分的（mQuad / mApe / mBird / mSnake / mFish / mTurtle…；凶兽看它长什么样） */
const AN_BODY = {};
{ const T = {
    quad: 'lushu lei xianyang haozhi tulou jiao menghuai ershu zhujian nafu zhuru heyu qiuyu mafu fuzhu juru tiangou huan aoye huashe yu yiji bibi shangao xuanhu xuanbao heju shuima bingfeng jiaochong ' +
      'zhuhuai jiuweihu taowu qiongqiB fei kui taotieB hundunB yayu tuo xiqu longchi bo',
    ape: 'xingxing youyan jufu yonghe zaochi zhuyan chiyou xingtian zhurong',
    bird: 'guanguan min shengyu jiegou chishu qique qitu tiaoyu gudiao bifang qinpi gu jiufeng kunpengB',
    snake: 'feiyi changshe mingshe suanyu xuanshe gonggong dashe', hydra: 'jiuying xiangliu',
    fish: 'chiru heluo heluo_s zhubie luoyu geyu ranyi xixi lingyu kun',
    turtle: 'xuangui longgui daxie',
  }; for (const k in T) for (const id of T[k].split(' ')) AN_BODY[id] = k }
function anBodyOf(D) { const a = D.art || []; return D.body || (a[0] === 'human' ? 'man' : a[0] === 'shard' ? 'shard' : a[0] === 'golem' ? 'golem' : AN_BODY[a[1]] || 'quad') }
/* 给一只怪配动作：anSet('badger', { atk: '抡臂', 横臂: '横扫' })——atk 是普通攻击，其余按招式的名字（n）对 */
function anSet(mob, map) { const D = MOB[mob]; if (!D) return; if (map.atk) D.atkAn = map.atk; for (const a of D.abil || []) { const v = a.n && map[a.n]; if (v) { if (typeof v === 'string') a.an = v; else { a.an = v[0]; a.ao = v[1] } } } }

/* —— 三只精英的新招。数值是 10 级时的数（跟别的招一样按等级缩放）；野外的怪伤害还要 ×0.85 —— */
MOB.greymane.abil.unshift({ k: 'leap', n: '跃扑', min: 95, max: 430, r: 56, wind: 1.05, dmg: 320, cd: 9, first: 0 });
MOB.hook.abil.unshift({ k: 'pull', n: '飞钩', min: 85, len: 330, w: 42, wind: 1.15, dmg: 240, stun: .5, follow: .5, cd: 11, first: 0 });
MOB.shardmom.abil.push({ k: 'row', n: '裂地', cnt: 5, r: 34, gap: 56, delay: 1.05, step: .14, dmg: 320, max: 300, cd: 9, first: 5.5 });

/* —— 现有的首领和精英：各有各的动作 —— */
anSet('badger', { atk: '抡臂', 横臂: '横扫', 追猎: '捶胸', 啸聚: '咆哮' });                 // 朱厌：两臂轮着抡；横臂是一整条胳膊扫过去
anSet('tusk', { atk: '顶角', 冲撞: '冲撞', 震地: '砸地', 瘴气: '喷吐' });                   // 诸怀：低头顶角；发狂（frenzy）自动是咆哮
anSet('greymane', { atk: '扑咬', 跃扑: '跃扑', 扑杀: '扑咬', 嗥叫: '嗥叫' });               // 灰鬃
anSet('hook', { atk: '抡钩', 飞钩: '甩钩', 横钩: '抡钩', 土雷: '投掷' });                   // 铁钩（人形：FIG 现有的动作 + 外面叠的钩链、土雷）
anSet('shardmom', { atk: '扑咬', 晶刺: '晶刺', 裂地: '晶刺', 分裂: '咆哮' });               // 晶母（只在外面做位移和叠特效，不改 drawShard）
/* 第二个副本「凶水泽」的四只、第二张地图「青岚泽」的三只精英（数据在 14_dg2.js / 14_zone2.js）。招式名后面可以带一包选项：[动作, { claw 几道爪痕, edge 弧光里那道线的颜色, zfx 圈到点冒什么 }] */
anSet('bifang', { atk: '啄', 喙啄: '啄', 火引: '嗥叫', 焚天: '振翅' });                      // 毕方：探颈啄；火引是仰头长鸣、抖翅甩火星；焚天是单足立定、双翅张到最大再猛扇
anSet('qinpi', { atk: '爪击', 裂爪: '横扫' });                                              // 钦䲹：扑上去一爪；裂爪是腾起半身、双爪后收再横撕（披护羽、垂死的样子在 41_anim.js 的 anIdle）
anSet('gu', { atk: '甩羽', 坠羽: ['嗥叫', { zfx: 'feather' }] });                           // 鼓：甩头射羽刃；坠羽是仰头张翅抖羽，金羽从天上扎进圈里
anSet('jiuying', { atk: '扑咬', 九首横扫: '横扫', 九首连啼: '蓄力', 水火分界: '喷吐', 水幕: '喷吐' });      // 九婴：探头咬；九首后仰齐扫；连啼每声张嘴蓄力（断掉头一缩，没断一圈声浪）
anSet('panmu', { atk: '扑咬', 震壳: '砸地', 裂木啸: '蓄力' });                              // 判木（旋龟）：缩进壳里往地上砸；伸长脖子一声劈出去
anSet('baisuo', { atk: '顶角', 顶撞: '冲撞', 横角: ['横扫', { claw: 2, edge: '#e0b040' }] });   // 白蓑（獓狠）：角顶；低头刨地直线冲；甩头四角横扫
anSet('zhenyuan', { atk: '扑咬', 涌泉: ['咆哮', { zfx: 'geyser' }], 唤潮: '咆哮' });        // 镇渊（龙龟）：昂头一吼，泉眼冒泡、蹿水柱
/* 第三个副本「黑水玄宫」三只、第三张地图「幽都山」三只精英、团本「幽都狱」五只（甲配的；涿鹿之野的三只精英在 14_zone4.js 末尾，那个文件排在这后面）。
   黑水玄宫的招在 m4 里、不在 abil 里：先在 abil 里补一条同名的影子（没有 cd，内核不会去放它、建怪时也不抽随机数），41_anim.js 才认得出事件里的招式名。
   招式选项里写 W 的：那一招内核里当场就生效、给的圈却要过一会儿才到点——动作照内核出手的那一拍算，不等圈 */
MOB.gudiao.abil.push({ k: 'm4snatch', n: '掠食', ao: { W: .15 } }, { k: 'm4quill', n: '角羽', ao: { W: .3 } });
MOB.jiuweihu.abil.push({ k: 'm4mirror', n: '九尾幻身' }, { k: 'm4charm', n: '媚眼', col: ['#d0508a', '#f8c8e0'] });
MOB.yayu.abil.push({ k: 'm4elixir', n: '不死药' }, { k: 'm4shackle', n: '桎梏' }, { k: 'm4dive', n: '潜渊', sink: MOB.yayu.m4.find(a => a.k === 'dive').sink });      /* xg_sunk（潜在水里的猰貐）跟它共用这一份 abil */
anSet('gudiao', { atk: '爪击', 角啄: '啄', 掠食: '叼起', 角羽: '抖羽' });                   // 蛊雕：扑上去一爪；角啄是收颈猛啄、扫一道弧；掠食叼人悬到半空；角羽张翅一抖把带角的羽毛射上天
anSet('jiuweihu', { atk: '扑咬', 狐尾扫: '尾扫', 九尾幻身: '幻身', 媚眼: '蓄力' });          // 九尾狐：扑咬；拧身一转尾弧扫前面；化烟落地狐火绕身；媚眼是粉色的蓄力（能打断）
anSet('yayu', { atk: '爪击', 龙首噬: '扑咬', 不死药: '嗥叫', 桎梏: '咆哮', 潜渊: '潜入' });   // 猰貐：爪；龙首探出去一口；朝天长嗥唤药；一吼锁人；扎进弱水再破水而出
anSet('xg_sunk', { atk: '爪击' });                                                          // 潜在水里的猰貐（看不见、不出手）：普攻也写上，免得冒出来那一下没配
anSet('baishou', { atk: '爪击', 虎爪: '横扫' });                                            // 白首（大鬿雀）：一爪；虎爪是腾起半身双爪横撕（鸟的横扫）；发狂自动是咆哮
anSet('wulie', { atk: '扑咬', 猛扑: '飞扑', 虎啸: '咆哮' });                                 // 乌鬣（玄虎）：扑咬；伏低扭两下腾空扑过去；昂头一啸
anSet('fengjun', { atk: '啄', 螫雨: '翘尾', 唤蜂: '唤群', 嗡鸣: '嗡鸣' });                   // 蜂君（骄虫）：往前一蹿螫一下；尾针朝天射毒针；小蜂涌出来；越振越快全身一震
anSet('t_fei', { atk: '顶角', 疫角: ['横扫', { claw: 0, edge: '#9ab040' }], 疫潮: ['喷吐', { W: .35 }] }); // 蜚：独角一挑；疫角是一整道带青绿边的弧；朝头一个被点的人喷一口疫气（疫气当场就上身，不等驱散后的疫云）
anSet('t_taowu', { atk: '爪击', 獠牙横扫: '獠牙', 碎骨: '扑咬', 凶顽: '咆哮', 震狱: '砸地' }); // 梼杌：爪；甩头獠牙横扫；对着坦克重重一口；一吼（人人脚下一个圈）；读完人立砸地
anSet('t_qiongqi', { atk: '爪击', 扑爪: '横扫', 噬义: '咆哮', 风旋: '扇翅', 腾空: '腾跃' });  // 穷奇：爪；扑爪三道爪弧；一吼点两个人；人立张翅一扇起旋风；一扇跳上狱墙
anSet('t_hundun', { atk: '爪击', 噬心: '喷吐', 坍缩: ['坍缩', { W: .7 }], 乱舞: '旋舞' });     // 浑沌：爪；朝主坦喷一口暗红；鼓起来猛一缩；一拍一转身地舞
anSet('t_taotie', { atk: '爪击', 横咬: ['横扫', { claw: 2, edge: '#b8392b' }], 吞噬: '吞吸', 吞坦: '扑咬', 饥饿: '咆哮',      // 饕餮：爪；横咬两道牙弧；张嘴吸六秒；扑上去吞坦克；饥饿（41b_anim2.js 按事件认）一吼
  碎骨: '獠牙', 疫潮: ['喷吐', { W: .35 }], 喷泥: '喷泥', 振翅: '扇翅', 凶顽: '咆哮', 四目: '四目' });      // 第二、三阶段「百凶反刍」：用的是哪只凶兽的本事，就用那只的动作（碎骨借梼杌甩獠牙）
/* 幽都狱第二步（乙 0.9.7）：鼍、鸓、颙；鸓和颙是鸟身 */
Object.assign(AN_BODY, { lei2: 'bird', yong: 'bird' });
anSet('t_tuo', { atk: '扑咬', 鼍吻: ['横扫', { claw: 2, edge: '#c8a060' }], 沉泥: '翻泥', 喷泥: '喷泥', 鼍鼓: ['擂鼓', { W: .5, more: 1 }] });      // 鼍：咬；鼍吻两道牙弧；打滚翻泥；肚子越鼓越大再喷泥；人立敲肚皮（每一下 41b_anim2.js 按事件认）；吃小鼍扑一口
anSet('t_lei', { atk: '爪击', 赤喙: '啄', 双首齐啄: '双啄', 焚风: '振翅', 振翅: '扇翅' });      // 鸓：爪；赤喙收颈猛啄扫一道弧；两个头一起缩一起啄；焚风是双翅慢慢张开、火越烧越旺再一扇；振翅人立一扇把人扇开
anSet('t_yong', { atk: '啄', 枭爪: '横扫', 大旱: '咆哮', 四目: '四目', 自号: '嗥叫' });      // 颙：啄；枭爪腾起双爪横撕；泉眼冒出来那一下尖叫一声；四只金眼睁开再一闪；仰头叫自己的名字
MOB.t_taotie.abil.find(a => a.k === 'phase').an = '咆哮';      // 饕餮换阶段：招式名是一组（百凶反刍、饿疯了），anSet 对不上，直接写；读条 3 秒伏低吸气，到点仰头吼
for (const m of ['t_tuo', 't_taotie']) { const a = MOB[m].abil.find(a => a.k === 'sludge'); if (a) a.ao = { W: a.t } }      // 喷泥：点了人那一刻起蓄势，到泥浆冲出去（a.t 秒）才出手
MOB.t_taotie.abil.find(a => a.k === 'plague').col = ['#6f8a3c', '#c9d98a'];
MOB.t_hundun.abil.find(a => a.k === 'eat').col = ['#6a1830', '#d0607a'];                   // 噬心喷出去的是暗红
MOB.t_fei.abil.find(a => a.k === 'plague').col = ['#6f8a3c', '#c9d98a'];                   // 疫潮喷出去的是青绿（名字里带「潮」，不写就当成水了）
/* 任务里提一句新招，免得第一次见不知道怎么躲 */
for (const Q of QUEST) {
  const add = Q.id === 'q5' ? '它还会隔着老远一跃扑过来，看见地上的圈就闪开。' : Q.id === 'q8' ? '离远了他会甩飞钩把人拉回去，看见地上的红线就往旁边跨一步。' : '';
  if (add) { Q.s += add; Q.t += add }
}

/* ---------- 精英的招式（内核）：跃扑、飞钩、裂地 ----------
   挂进 20_sim.js 的地方只有三行：mobAbil 开头（出招）、mobCastDone 开头（蓄完出手）、escapeZone 开头（电脑怎么躲「裂地」）。
   跟别的招一样：预警是地上的范围（addZone），伤害由范围到点结算；这里只管多出来的那部分——挪位置、把人拉过来。
   全是确定性的：没有用随机数，三角函数用 dsin / dcos / datan2。 */
const ELITE_K = { leap: 1, pull: 1, row: 1 };
function eliteAbil(G, e, ab, tg) {
  const a = ab.a, K = e.pow * e.dmgK, d = dist(e, tg) - tg.r, ang = datan2(tg.y - e.y, tg.x - e.x);
  if (a.k === 'leap') {            // 跃扑：落点就是那人这一刻站的地方
    if (d < a.min || d > a.max) return false; e.face = ang;
    const D = dist(e, tg), L = Math.max(0, D - e.r - 12);      /* 落在那人跟前（不压在他身上）：从自己到落点的方向上，离圈心差一个身位 */
    e.bc = { id: 'leap', n: a.n, t: 0, dur: a.wind, intr: 0, hard: 1, ab: a, el: 1, x: tg.x, y: tg.y, lx: e.x + dcos(ang) * L, ly: e.y + dsin(ang) * L, end: G.t + a.wind };
    addZone(G, { kind: 'circle', x: tg.x, y: tg.y, r: a.r, t: a.wind, dmg: a.dmg * K, phys: 1, s: e.id, n: a.n });
  } else if (a.k === 'pull') {     // 飞钩：一条线，钩中的人拉到跟前
    if (d < a.min || d > a.len - 40) return false; e.face = ang;
    e.bc = { id: 'pull', n: a.n, t: 0, dur: a.wind, intr: 0, hard: 1, ab: a, el: 1, ang, end: G.t + a.wind };
    addZone(G, { kind: 'line', x: e.x, y: e.y, a: ang, len: a.len, w: a.w, t: a.wind, dmg: a.dmg * K, phys: 1, s: e.id, n: a.n });
  } else {                         // 裂地：一排圈，从脚下朝那人一个接一个冒出来。side / ox / oy 是给电脑看的：往线的侧面躲
    if (d > a.max) return false; e.face = ang;
    for (let i = 0; i < a.cnt; i++) { const L = e.r + a.r * .6 + i * a.gap; addZone(G, { kind: 'circle', x: e.x + dcos(ang) * L, y: e.y + dsin(ang) * L, r: a.r, t: a.delay + i * a.step, dmg: a.dmg * K, s: e.id, n: a.n, side: ang, ox: e.x, oy: e.y }) }
    e.act = 'raise'; e.actT = 0; ev(G, { k: 'mcast', id: 'row', u: e.id, n: a.n, eff: '', intr: 0 }); return true;
  }
  e.swing = null; e.act = a.k; e.actT = 0; ev(G, { k: 'mcast', id: a.k, u: e.id, n: a.n, eff: '', intr: 0 }); return true;
}
function eliteCastDone(G, e, c) {
  const a = c.ab; if (G.t - c.end > .25) return;      // 蓄的时候被打晕过：这一招作废（地上的范围已经结算过了）
  if (c.id === 'leap') { const ox = e.x, oy = e.y; e.x = c.lx; e.y = c.ly; clampB(G, e); ev(G, { k: 'leap', u: e.id, ox, oy }) }
  else if (c.id === 'pull') {
    const z = { kind: 'line', x: e.x, y: e.y, a: c.ang, len: a.len, w: a.w }, cs = dcos(c.ang), sn = dsin(c.ang); let got = 0;
    for (const u of G.party) if (u.alive && inZone(z, u.x, u.y, 0)) {
      const ox = u.x, oy = u.y, k = e.r + u.r + 20 + got * 14; u.x = e.x + cs * k; u.y = e.y + sn * k; pullFree(G, u); clampB(G, u);
      u.stun = Math.max(u.stun, a.stun); if (u.cast) cancelCast(G, u); u.chase = null; u.dash = null; got++; ev(G, { k: 'pulled', u: e.id, t: u.id, ox, oy });
    }
    if (got) for (const b of e.abil) if (b.a.k === 'cone') b.t = Math.min(b.t, a.follow);      // 拉到跟前，紧接一记横钩
  }
}
/* 拉过来的人别落进柱子里：落点在哪根（没碎的）柱子里，就顺着柱心往外推到柱子边上。野外没有挡路的东西，界外由 clampB 管 */
function pullFree(G, u) { for (const p of G.pillars) { if (p.t > 0) continue; const dx = u.x - p.x, dy = u.y - p.y, d = len2(dx, dy), m = p.r + u.r + 2; if (d < m) { const k = d > .5 ? m / d : 0; u.x = d > .5 ? p.x + dx * k : p.x + m; u.y = d > .5 ? p.y + dy * k : p.y } } }
/* 电脑躲「裂地」：一排圈连着，朝圆心外面跑会顺着线跑进下一个圈，所以往线的侧面跨 */
function escapeSide(G, u, z) { const sd = angDiff(z.side, datan2(u.y - z.oy, u.x - z.ox)) >= 0 ? 1 : -1; u.mx = -dsin(z.side) * sd; u.my = dcos(z.side) * sd }

