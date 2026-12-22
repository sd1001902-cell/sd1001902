/* ================= 活人感（一）：模拟玩家、世界频道、公会——数据和模拟（帮手「癸」，2026-12-15） =================
   单机游戏：所有「别的玩家」都是这里按种子和真实日期算出来的（玩家知道），目的是让世界像有人在玩。
   这一层不碰战斗内核、不碰页面（页面在 66_social.js），node 里能直接跑（test/social.js）：
   - 名单 SAVE.soc.P：两三百人，名字、阵营、种族、职业、性格、作息、等级。按真实日期一天天往前推（socDays），刷新不会变脸。
   - 在线 socOnline：按这个人的作息（下班党、夜猫子……）和今天上不上线算；有的人会连着几天不上。
   - 频道：世界 SAVE.soc.log[阵营]（只听得见自己阵营的），公会 CH.guild.log。socTick 每秒跑一下：按在线人数和钟点冒消息，深夜少；
     内容跟游戏里真的东西挂钩（DG_LIST / DUNGEON / DROP / QUEST / ZONES / MOB），以后加了副本、地图、装备自动会被聊到。
   - 公会 CH.guild：玩家建；每天按日期推荐三五个人申请；成员自己退会、隔几天有人拉朋友进来；公会等级只给面子（会徽边框、主城挂旗）。
   - 副本补位 socialParty(G)：电脑队友换成在线、等级合适的公会成员（再其次是世界频道里答应了的人），用他们的名字和行头。
   时间都走 socNow()（= Date.now() + SOC.shift），调试时把 SOC.shift 往后拨几天就能看到成员涨级、新的申请。 */
const SOC = { spoke: {}, recentT: [], shift: 0, q: [], lfg: null, run: null, gOn: null, recent: [], rnd: Math.random, nextW: 0, nextG: 0, tickT: 0, seen: { w: 0, g: 0 }, brag: '', pollT: 0 };
const SOC_MAX = 320, SOC_N0 = 230, SOC_LOG = 90, SOC_CATCH = 120;
const GUILD_LV = [0, 40, 160, 450, 1000, 1900];      // 公会等级同时决定人数上限
/* —— 时间：本地日期的「第几天」、钟点 —— */
const socNow = () => Date.now() + SOC.shift;
function socDayN(t) { return Math.floor((t - new Date(t).getTimezoneOffset() * 6e4) / 864e5) }
function socHour(t) { const d = new Date(t); return d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600 }
function socT(dn, h) { const g = dn * 864e5 + h * 3600e3; return g + new Date(g).getTimezoneOffset() * 6e4 }      // 第 dn 天的 h 点（本地时间）
const socWeekend = dn => { const w = new Date(socT(dn, 12)).getDay(); return w === 0 || w === 6 };
/* 按几个数算一个固定的随机数发生器：同一个人同一天永远一样 */
function socR(...a) { let h = 0x811c9dc5; for (const v of a) { h = Math.imul(h ^ (v | 0), 0x01000193); h ^= h >>> 13 } return mkRng(h >>> 0) }
const socPick = (a, R) => a[Math.floor((R || SOC.rnd)() * a.length)];
/* 挑一句说法：最近说过的那几句先不挑（不然一会儿就有两个人说一模一样的话） */
function socPickT(a, R, c) { if (c) { const b = a.filter(x => socFits(x, c)); if (b.length) a = b } let x = socPick(a, R); for (let k = 0; k < 9 && SOC.recentT.indexOf(x) >= 0; k++) x = socPick(a, R); SOC.recentT.push(x); if (SOC.recentT.length > 60) SOC.recentT.shift(); return x }
/* 这句话由他说合不合适：c = { lv 等级, g 有没有公会, h 钟点, dn 第几天 }。没列的都能说 */
const SOC_FIT = [
  [/升了一级|刷到升级|一起练级|绿装 比身上的还好|怪等级有点低|我[的得]?\{mycls\}终于|任务做完了/, c => c.lv < LV_CAP],
  [/^我刚升\{lv\}了/, c => c.lv < LV_CAP],
  [/求个公会/, c => !c.g],
  [/一身蓝了|两件蓝|一件蓝都没出/, c => c.lv < LV_CAP],
  [/周末冲/, c => { const w = new Date(socT(c.dn, 12)).getDay(); return w === 5 || w === 6 || w === 0 }],
  [/一晚上|今晚|晚上打|今天早点下/, c => c.h >= 16 || c.h < 2],
  [/刚吃完饭/, c => c.h >= 12 && c.h < 14 || c.h >= 18 && c.h < 21],
  [/晚上好/, c => c.h>=18],
  [/早起练级|去哪练级好/, c => c.lv<LV_CAP],
  [/下班了/, c => c.h >= 17 && c.h < 22],
];
const socFits = (x, c) => { const s = Array.isArray(x) ? x[0] : x; return SOC_FIT.every(([re, ok]) => !re.test(s) || ok(c)) };
/* 时辰：早 5–11、午 11–14、下午 14–18、晚 18–24、深夜 0–5 */
const socPart = h => h < 5 ? 'late' : h < 11 ? 'am' : h < 14 ? 'noon' : h < 18 ? 'aft' : 'eve';
const socBye=h=>h>=21||h<5?'晚安':h<11?'早上好':h<14?'中午好':h<18?'下午好':'晚上好';
const SOC_HI = {
  am: ['早', '早上好', '早啊各位', '上班摸会鱼', '早起练级', '早 有人吗'], noon: ['中午好', '午休摸鱼', '吃完饭了 上来刷两把', '有人吗'],
  aft: ['下午好', '有人吗', '摸鱼上线', '大家好', '下午人不多啊', '上来看看', '来了来了'], eve: ['晚上好啊', '有人吗', '来了来了', '下班了 上线', '大家好', '今天人好多啊', '上线打卡', '我又来了', '晚上好各位', '刚吃完饭 上线'],
  late: ['还有人吗', '夜班上线', '这么晚还有人啊', '睡前再刷一把', '夜猫子报到'] };
const SOC_HIR = { am: ['早', '早啊', '早上好', '在的', '来了', '嗨'], noon: ['中午好', '在的', '嗨', '吃了吗'], aft: ['下午好', '在的', '嗨', '哈喽', '有人'], eve: ['晚上好', '有人', '来了', '嗨', '哈喽', '晚上好呀', '在的'], late: ['还没睡啊', '在的', '夜猫子+1', '嗨'] };
const socShort = n => String(n).split(' · ').pop();

/* ================= 名字：像真人起的游戏名，各种风格。全部原创，不用名人、不用别的作品里的角色名 ================= */
const SOC_NAMES = ['醉卧听风', '浅笑安然', '墨染青衫', '一剑霜寒', '半盏清茶', '长街听雨', '南风知意', '烟雨江南', '落花无声', '孤城暮雪', '星河长明', '青衫白马', '山河远阔', '人间烟火', '剑指天涯', '竹影清风', '暮色苍茫', '一壶浊酒', '桃花渡', '北城以北', '南巷旧人', '枕边月光', '晚风拂柳', '雪落无痕', '江上清风', '青灯古卷', '听雨眠', '归燕', '白鹭洲', '风吹麦浪',
  '奶妈不奶', '专业划水', '一刀一个', '法爷在此', '坦克不扛', '摸鱼大师', '打本必倒', '躺平小王', '别打我脸', '走位风骚', '回城吃饭', '挂机到天亮', 'roll点必输', '输出全靠吼', '治疗别跑', '红圈常客', '断读条专家', '只会平砍', '欧皇附体', '非酋本酋', '刷本到天亮', '自动战斗', '一直在读条', '仇恨稳如狗', '奶量感人', '药水大户',
  '早睡早起', '奶茶三分糖', '今天不加班', '周末去钓鱼', '月薪三千', '退休老干部', '养猫的人', '不吃香菜', '减肥失败', '明天再学习', '打工人小李', '夜班保安', '下班就上线', '加班狗', '考研上岸了', '宝妈一枚', '外卖还没到', '楼下小卖部', '爱喝豆浆', '早餐吃啥', '起床困难户', '周一综合征', '想去看海', '晚安好梦',
  '灬夜雨灬', '丶清欢', '丶浅浅', '灬星落灬', '丶南城', '丶微凉', '灬风铃灬', '丶旧梦', '丶七月', '灬无言灬', '丶小满', '灬墨痕灬',
  'Kiko', 'Leo丶', 'Momo', 'Yuki', 'Lucky', 'Sunny灬', 'Coco', 'Bobo', 'Ace丶', 'Kevin', 'Tony7', 'Lily', 'Mia', 'Jack233', 'Ray丶', 'Zoe', 'Max', 'Sam_', 'Eric', 'Ivy丶', 'Nana', 'Tiger', 'Panda', 'Lemon'];
const SOC_ADJ = ['迷路的', '发呆的', '会飞的', '不睡觉的', '爱吃鱼的', '认真的', '路过的', '摸鱼的', '快乐的', '倔强的', '安静的', '打盹的', '迟到的', '社恐的', '流浪的', '胖胖的', '暴躁的'];
const SOC_NOUN = ['土豆', '小熊', '兔子', '咸鱼', '汤圆', '馒头', '企鹅', '狐狸', '菜鸟', '橘猫', '仓鼠', '饺子', '布丁', '蘑菇', '团子', '海豹', '柴犬', '刺猬'];
const SOC_XIAO = ['鹿', '七', '满', '舟', '狼', '木', '雨', '白', '黑', '胖', '米', '葵', '豆', '安', '北', '南', '鱼', '桃'];
const SOC_A = ['杰', '坤', '亮', '香', '宝', '强', '珍', '福', '明', '彪', '豪', '柚', '飞', '瑶', '晴'];
const SOC_LAO = ['王', '李', '张', '陈', '刘', '周', '赵', '吴', '林', '何', '黄', '孙'];
const SOC_DIE = ['糖糖', '果果', '豆豆', '乐乐', '朵朵', '毛毛', '球球', '闹闹', '嘟嘟', '苗苗', '圆圆', '点点'];
function socName(R, used) {
  for (let k = 0; k < 40; k++) {
    const r = R(); let n;
    if (r < .26) n = socPick(SOC_NAMES, R);
    else if (r < .42) n = socPick(SOC_ADJ, R) + socPick(SOC_NOUN, R);
    else if (r < .52) n = '小' + socPick(SOC_XIAO, R) + (R() < .3 ? socPick(['呀', '子', '儿', '丶', '酱'], R) : '');
    else if (r < .6) n = '阿' + socPick(SOC_A, R) + (R() < .35 ? socPick(['哥', '姐', '丶', '同学', '666'], R) : '');
    else if (r < .69) n = '老' + socPick(SOC_LAO, R) + socPick(['', '头', '哥', '叔', '666', '520', '88', '1998', '233', '大叔'], R);
    else if (r < .78) n = socPick(SOC_DIE, R) + socPick(['', '酱', '呀', '丶', '喵', '_'], R);
    else if (r < .88) n = socPick(SOC_NOUN, R) + socPick(['大王', '本尊', '同学', '不睡', '在线', '求带', '队长', '666', '丶'], R);
    else n = socPick(['', '丶', '灬'], R) + socPick(['夜', '星', '风', '雪', '月', '云', '雨', '霜', '烟', '霞'], R) + socPick(['落', '归', '眠', '语', '尘', '影', '痕', '歌', '辞', '行'], R) + socPick(['', '丶', '灬'], R);
    if (n.charAt(0) === '灬' && n.slice(-1) !== '灬' && R() < .6) n += '灬';
    if (Array.from(n).length <= 6 && !used.has(n)) { used.add(n); return n }
  }
  const n = '路人' + used.size; used.add(n); return n;
}
/* 性格：话多、热心、爱晒、新人、老玩家、潜水、做买卖、爱吐槽、佛系。w 是说话的多少 */
const SOC_PERS = [
  { k: 'chat', n: '话多', w: 3.2, sig: ['有事说事 没事也说', '随时找我聊天', '今天也是话很多的一天', '聊天比打本快乐'] },
  { k: 'help', n: '热心', w: 1.6, sig: ['新人有问题随便问', '带新人 不收钱', '打不过的本喊我', '有问必答'] },
  { k: 'show', n: '爱晒', w: 1.6, sig: ['欧皇本皇', '装备是刷出来的', '今天又出货了', '晒图使我快乐'] },
  { k: 'new', n: '新人', w: 1.4, sig: ['刚来 求带', '什么都不懂', '慢慢学', '萌新一枚'] },
  { k: 'vet', n: '老玩家', w: 1.1, sig: ['打本找我', '副本熟练工', '开荒第一天就在', '老司机'] },
  { k: 'lurk', n: '潜水', w: .15, sig: ['……', '不常说话', '路过', '潜水中'] },
  { k: 'trade', n: '做买卖', w: 1, sig: ['收蓝装 出绿装', '买卖公道', '药水批发', '啥都收'] },
  { k: 'moan', n: '爱吐槽', w: 1.4, sig: ['roll点从来没赢过', '这本太难了', '又被红圈炸了', '今天也很倒霉'] },
  { k: 'chill', n: '佛系', w: .6, sig: ['随缘', '慢慢玩', '挂机就好', '开心就行'] },
];
const SOC_PW = [12, 12, 10, 10, 12, 18, 6, 10, 10];
/* 作息：几点在线（可以超过 24 点，就是过了半夜）。weekend：周末的样子 */
const SOC_SCHED = [
  { k: 'eve', w: 34, win: [[19, 23.5]], we: [[14, 24.5]] },          // 下班党
  { k: 'night', w: 16, win: [[21, 26.5]], we: [[20, 27.5]] },        // 夜猫子
  { k: 'day', w: 13, win: [[9.5, 17]], we: [[10, 18]] },             // 白天有空的
  { k: 'all', w: 9, win: [[10, 25]], we: [[9, 26]] },                // 肝帝
  { k: 'lunch', w: 10, win: [[12, 13.6], [20.5, 23]], we: [[13, 23]] },      // 午休摸鱼 + 晚上
  { k: 'morn', w: 8, win: [[6.5, 8.8], [21, 23]], we: [[8, 12], [21, 23.5]] },      // 早起的
  { k: 'wknd', w: 6, win: [[21.5, 23]], we: [[10, 25]] },            // 周末党
  { k: 'owl', w: 4, win: [[23, 29.5]], we: [[22, 30]] },             // 通宵的
];
const SOC_CLS_W = { warrior: 17, paladin: 14, hunter: 18, rogue: 17, priest: 15, mage: 19 };
/* 别的公会（玩家建的公会以外）：名字、两个阵营各一套 */
const SOC_GUILDS = {
  seal: ['钟声骑士团', '晨星旅团', '铁砧工坊', '银叶林', '灰鸦', '北境守望', '微光', '风车小镇', '午夜茶会', '不打本只聊天'],
  star: ['扶桑会', '青丘狐社', '夸父跑团', '山海行', '九日盟', '竹林茶馆', '逐日者', '白泽书院', '晚饭吃啥', '佛系挂机'],
};
function socWPick(ws, R) { let s = 0; for (const w of ws) s += w; let r = R() * s; for (let i = 0; i < ws.length; i++) { r -= ws[i]; if (r < 0) return i } return ws.length - 1 }
/* ================= 水平（skill，0–1，1 最稳）和口碑 =================
   大多数人偶尔犯错，少数经常犯错，极少数很稳；跟性格搭但不绝对：老玩家多半稳，新人、话多的、爱晒的多半手残。
   内核按 skill 让他犯错（帮手「子」做）；这里只管名声：被踢过的口碑往下掉，频道里有人吐槽；很稳的有人抢着组。 */
const SOC_SK_MEAN = { chat: .5, help: .68, show: .48, new: .36, vet: .76, lurk: .62, trade: .58, moan: .55, chill: .6 };
function socSkill0(seed, i, pers) { const R = socR(seed, i, 515), k = SOC_PERS[pers].k, n = (R() + R() + R() - 1.5) * .28; return +clamp(SOC_SK_MEAN[k] + n, .05, .98).toFixed(2) }
const socSkill = p => p.skill !== undefined ? p.skill : (p.skill = socSkill0(SAVE.soc.seed, p.i, p.p));
/* 口碑：水平减去被踢的次数（玩家踢的算重一些） */
const socRepV = p => socSkill(p) - .045 * Math.min(4, p.wk || 0) - .09 * Math.min(4, p.kick || 0);
function socRep(p) { const v = socRepV(p); return v >= .86 ? '很稳' : v >= .6 ? '靠谱' : v >= .4 ? '偶尔失误' : '经常犯错' }
const SOC_REP_COL = { '很稳': '#7fe08a', '靠谱': '#b8d890', '偶尔失误': '#c8bfa8', '经常犯错': '#e0806a' };
/* 一个新的模拟玩家。lv0：一开始几级 */
function socNew(W, i, d, lv0, used, previous) {
  const R = previous?socR(W.seed,i,977,d):socR(W.seed,i,977), f = previous?previous.f:i % 2 ? 'star' : 'seal', cl = Object.keys(SOC_CLS_W), c = cl[socWPick(cl.map(k => SOC_CLS_W[k]), R)], races = FAC[f].races;
  let p = socWPick(SOC_PW, R); if (lv0 < 8 && R() < .25) p = 3; if (lv0 >= LV_CAP - 1 && p === 3) p = 4;
  return { i, n: socName(R, used), f, r: races[Math.floor(R() * races.length)], c, p, s: socWPick(SOC_SCHED.map(s => s.w), R), k: +(.5 + R() * 1.1).toFixed(2), act: +(.42 + R() * .52).toFixed(2), j: d, L: lv0, g: 0, a: 0, ya: 0, w: 0, lo: d - 1, u: R() < .35 ? Math.floor(R() * 10) : -1, fk: 0, sg: Math.floor(R() * 4), skill: socSkill0(W.seed, i, p), kick: 0, wk: 0 };
}
/* 每天涨多少级（按 1 倍速的人算；k 是这个人肝不肝） */
const socRate = L => L < 10 ? 2.6 : L < 20 ? 1.05 : L < 30 ? .7 : .45;
/* 首杀：五人本到等级就会打；三个团本要一个接一个，平均满级后八天、再十二天、再二十天。SOC_FK 是有空的那天打过的机会 */
const SOC_FK = { youdu: .12, tianqing: .08, night: .05 }, SOC_FK0 = { youdu: .75, tianqing: .55, night: .4 };
const socRaidBefore = id => { const n = DUNGEON[id].need; return n ? DG_LIST.indexOf(n.dg) : -1 };
function socOldKills(W, i, lv) {      // 一开服就在的人已经打过哪些
  const R = socR(W.seed, i, 7303); let fk = 0;
  DG_LIST.forEach((id, k) => { const D = DUNGEON[id], b = D.raid ? socRaidBefore(id) : -1; if (lv >= D.lv && (!D.raid || (b < 0 || fk >> b & 1) && R() < (SOC_FK0[id] || .5))) fk |= 1 << k });
  return fk;
}
/* ================= 世界：建、按日期往前推 ================= */
function socWorld() {
  if (typeof SAVE === 'undefined') return null;
  if (CH) khTalkSession(CH);
  if (SAVE.soc && SAVE.soc.v === 1) {
    const W=SAVE.soc,now=socNow(),today=socDayN(now);
    if(W.d>today){
      // 时钟回拨只校正推进游标。历史战报、已得装备和已经结算过的当日次数不重复结算。
      W.d=today;
      if(W.d0>today)W.d0=today;
      if(W.life){
        if(W.life.day>today)W.life.day=today;
        if(W.life.kin?.day>today)W.life.kin.day=today;
        for(const a of Object.values(W.life.actors||{}))if(a.d>today)a.d=today;
        if(W.life.start>now)W.life.start=now;
        if(W.life.until>now)W.life.until=now;
      }
      for(const p of W.P)if(p.j>today)p.j=today;
      for(const c of SAVE.chars){
        const g=c.guild;if(!g)continue;
        if(g.gd>today)g.gd=today;
        if(g.d0>today)g.d0=today;
        const a=g.auto;
        if(a?.day>today)a.day=today;
        if(a?.from>now)a.from=now;
        if(a?.check>now)a.check=now;
      }
    }
    return W;
  }
  const now = socNow(), d = socDayN(now), seed = (now ^ 0x5bd1e995) >>> 0, W = { v: 1, seed, d0: d, d: d - 1, P: [], log: { seal: [], star: [] }, ev: [] }, used = new Set(), R = socR(seed, 1);
  for (let i = 0; i < SOC_N0; i++) { const r = R(), lv = r < .26 ? 1 + Math.floor(R() * 9) : r < .66 ? 10 + Math.floor(R() * Math.max(1, LV_CAP - 10)) : LV_CAP; const p = socNew(W, i, d - 30 - Math.floor(R() * 30), lv, used); p.L = lv + (lv < LV_CAP ? R() * .9 : 0); p.lo = d - 1 - Math.floor(R() * R() * 6); p.a = R() < p.act ? 1 : 0; p.fk = socOldKills(W, p.i, lv); W.P.push(p) }      /* 一开服就在的人：打过的副本算首杀过了，免得头两天公告刷屏 */
  SAVE.soc = W; socDays(W, d); return W;
}
const socCap = () => LV_CAP;
// 只轮换没有牵挂的满级路人。玩家关系、固定队、会员、待办、仍可查的往事都按编号保护。
function socNewFaces(W,d,used){
  const life=W.life,K=life?.kin,keep=new Set(),names=new Set();
  const add=ids=>{for(const i of ids||[])if(Number.isInteger(i))keep.add(i)};
  const rows=a=>{for(const r of a||[])if(r)add([r.i,r.j,r.s,r.by,r.guildId,r.soc])};
  const channels=[W.log.seal,W.log.star];
  rows(W.ev);rows(life?.events);rows(life?.keeps);
  for(const e of K?.edges||[])add([e.a,e.b]);
  for(const a of [K?.groups,K?.schools,K?.plans])for(const r of a||[]){keep.add(r.i);add(r.ids);add(r.pupils)}
  for(const ch of SAVE.chars){
    const rel=ch.khRel,g=ch.guild;
    names.add(ch.name);
    for(const k of Object.keys(ch.crewMem||{}))names.add(k);
    for(const a of [ch.crew,...Object.values(ch.meetStone||{})])if(Array.isArray(a))for(const v of a)if(v){
      if(typeof v==='number')keep.add(v);
      else{add([v.id,v.soc]);names.add(v.n)}
    }
    for(const o of [rel?.people,ch.khShared,ch.ksSoc?.fav,ch.ksSoc?.kick,g?.rej,g?.depart])add(Object.keys(o||{}).map(Number));
    add(ch.khPals);rows(ch.khPalAsk);rows(rel?.news);rows(rel?.mail);rows(rel?.journey?.school);
    for(const a of rel?.journey?.net||[])add(a.slice(0,2));
    for(const b of ch.khLoot||[])for(const a of b.rolls||[])rows(a?.rolls);
    if(!g)continue;
    channels.push(g.log);
    rows(g.mem);rows(g.app?.list);rows(g.ev);rows(g.aff?.cases);rows([g.aff?.offer]);
    for(const r of g.chronicle||[])add(r.ids);
    for(const r of g.auto?.reports||[]){keep.add(r.lead);rows(r.team);rows(r.chat)}
    for(const a of g.auto?.pending||[])add(a.ids);
    for(const ids of Object.values(g.auto?.busy||{}))add(ids);
  }
  for(const log of channels)rows(log);
  if(W===SAVE.soc){
    rows(SOC.q);rows(SOCU.folk?.list);rows(Object.values(SOC.invited||{}));add(SOC.run?.ids);add(SOC.lfg?.ids);rows(G?.party);
    add(KS_SOC.pick);rows(KS_SOC.apps);for(const a of KS_SOC.groups)rows(a.mem);
  }
  const R=socR(W.seed,d,24538),pool=W.P.filter(p=>p.L>=LV_CAP&&!p.kit&&!p.train&&!p.khHost&&
    !keep.has(p.i)&&!names.has(p.n)&&!p.autoLoot);
  const need=pool.length<18||R()<.65?1:2;
  let n=0;
  while(n<need&&pool.length){
    const p=pool.splice(Math.floor(R()*pool.length),1)[0],r=socRole5(p);
    if(SOC_CORE[r]&&W.P.filter(q=>q.f===p.f&&q.L>=LV_CAP&&socRole5(q)===r).length<=SOC_CORE[r])continue;
    if(channels.some(log=>log?.some(m=>m.x?.includes(p.n))))continue;
    if(life){delete life.actors[p.i];KH_SAGA_PLAN.delete(life)}
    const fresh=socNew(W,p.i,d,1,used,p);
    fresh.u=-1;fresh.a=1;W.P[p.i]=fresh;n++;
  }
  if(n){
    SOC_DUTY_C.delete(W);
    if(KS_SOC.world===W){KS_SOC.peepK='';KS_SOC.gk='';KS_SOC.ak=''}
  }
  return n;
}
/* 把世界推到第 today 天：每个人收掉昨天涨的级，定今天上不上线、涨多少；有人到满级、首杀首领就排一条系统公告 */
function socDays(W, today, until=today) {
  if (W.d >= today) return; if (today - W.d > SOC_CATCH) W.d = today - SOC_CATCH;
  const used = new Set(W.P.map(p => p.n));
  const inGuild = new Set(SAVE.chars.flatMap(ch=>ch.guild?.mem.map(m=>m.i)||[]));
  until=Math.min(today,Math.max(W.d+1,until));
  for (let d = W.d + 1; d <= until; d++) {
    const live = d === today; SOC_AT = d - 1;
    if(d>today-14)khLifeDay(W,d-1);
    // 上一日的作息尚未被覆盖。离线见闻仅补最近七天，保留更早的师门、等级和交情。
    if(d>today-7)khJourneyDay(W,d-1);
    // 必须在覆盖昨日作息前结算，首次升级没有档案时不追溯。
    if(W.life&&d>today-KH_SAGA_DAYS)khSagaAdvance(W,d-1,socT(d,0)-1,true);
    SOC_AT = -2;
    for (const p of W.P) {
      if (p.j > d) continue;
      if (p.a) { p.L = Math.min(socCap(), p.L + p.g); p.lo = d - 1 } p.ya = p.a; p.g = 0;
      const R = socR(W.seed, p.i, d);
      if (p.w > 0) { p.w--; p.a = 0 } else if (R() < .035) { p.w = 1 + Math.floor(R() * 6); p.a = 0 } else p.a = R() < p.act + (socWeekend(d) ? .1 : 0) ? 1 : 0;
      if (p.a && !inGuild.has(p.i) && khJourneyRest(W,p,d)) p.a = 0;
      if (p.a && p.L < socCap()) p.g = socRate(p.L) * p.k * (.55 + R() * .9) * khTrainRate(W,p,d,inGuild.has(p.i));
      if (inGuild.has(p.i)) p.u=-1; else if (p.u < 0 && p.a && R() < .02) p.u = Math.floor(R() * 10); else if (p.u >= 0 && R() < .004) p.u = -1;      // 别的公会：有人加、有人退
      if (p.a && p.L >= 8 && socSkill(p) < .5 && R() < (.5 - socSkill(p)) * .8) { p.wk = (p.wk || 0) + 1; if (d >= today - 1) { const win0 = socWin(W, p, d), w0 = win0[win0.length - 1]; socEv(W, d, today, { t: socT(d, w0[0] + (w0[1] - w0[0]) * (.2 + R() * .7)), k: 'kick', i: p.i, f: p.f }) } }      /* 手残的偶尔被别人踢 */
      if (!p.a || !live && d < today - 1) continue;
      /* 今天会到满级、会首杀哪个首领：算出几点，排进公告 */
      const win = socWin(W, p, d), [s, e] = win[win.length - 1], cap = socCap();
      if (p.L < cap && p.L + p.g >= cap) socEv(W, d, today, { t: socT(d, s + (e - s) * clamp((cap - p.L) / p.g, .05, 1)), k: 'cap', i: p.i, f: p.f, lv: cap });
      const fk0 = p.fk;      // 只看今天以前打过的：一天不会连着首杀两个团本
      DG_LIST.forEach((id, k) => { const D = DUNGEON[id]; const b = D.raid ? socRaidBefore(id) : -1; if (!(p.fk >> k & 1) && (D.raid ? p.L >= LV_CAP && (b < 0 || fk0 >> b & 1) : p.L + p.g >= D.lv) && R() < (D.raid ? SOC_FK[id] || .08 : .5)) { if(inGuild.has(p.i))return; p.fk |= 1 << k; const st = D.stages.filter(x => x.boss), b = st[st.length - 1].boss; socEv(W, d, today, { t: socT(d, s + (e - s) * (.3 + R() * .65)), k: 'fk', i: p.i, f: p.f, b }) } });
    }
    if(d>W.d0&&W.P.length>=SOC_MAX)socNewFaces(W,d,used);
    if (d > W.d0 && W.P.length < SOC_MAX) { const R = socR(W.seed, d, 31), n = 2 + Math.floor(R() * 3); for (let k = 0; k < n && W.P.length < SOC_MAX; k++) W.P.push(socNew(W, W.P.length, d, 1, used)) }      // 每天有几个新人进来
    if (d > W.d0) socTopUp(W, d, used); SOC_AT = d;
  }
  W.d = until; SOC_AT = -1;
}
/* 公告：今天的排进 W.ev 等时间到了再出；之前的直接写进频道（带当时的时间） */
function socEv(W, d, today, e) { if (d === today) W.ev.push(e); else if (d === today - 1 && e.k !== 'kick') socSys(W, e) }
function socSys(W, e) { khSagaMilestone(W,e); if(e.k==='fk'&&socInMyGuilds(e.i))return; const p = W.P[e.i], g = p.u >= 0 ? '【' + SOC_GUILDS[p.f][p.u] + '】' : ''; socPush(W.log[p.f], { t: e.t, s: -2, x: e.k === 'cap' ? '恭喜 ' + g + p.n + ' 升到了 ' + e.lv + ' 级' : '恭喜 ' + g + p.n + ' 首次击败了 ' + socShort(MOB[e.b].n) }); if (e.t > socNow() - 90e3 && SOC.rnd() < .55) socFollow(W, p.f, 'w', e.k === 'cap' ? SOC_T.capR : SOC_T.fkR, { name: p.n, boss: socShort(MOB[e.b] ? MOB[e.b].n : '') }, 1 + Math.floor(SOC.rnd() * 2), p.i) }
function socKickTalk(W, e) {
  const R = SOC.rnd, p = W.P[e.i], now = socNow(), on = socOnlineList(W, p.f, now).filter(q => q.i !== p.i && SOC_PERS[q.p].k !== 'lurk'); if (!on.length) return;
  const by = socPick(on, R), o = { name: p.n, cls: clsN(p.c, p.f), dg: socDgFor(Math.floor(p.L), R) || DG_LIST[0] }; socSay(W, p.f, by.i, socStyle(socFill(socPick(SOC_T.kickBy, R), by, W, o), by));
  if (R() < .5) SOC.q.push({ t: now + (15 + R() * 40) * 1000, chn: 'w', f: p.f, s: p.i, x: () => socStyle(socPick(SOC_T.kickMe, R), p, 1) });
  if (R() < .4) socFollow(W, p.f, 'w', SOC_T.kickR, o, 1, by.i, 8);
}
function socPush(log, m) { log.push(m); if (log.length > SOC_LOG) log.splice(0, log.length - SOC_LOG); log.sort((a, b) => a.t - b.t); return m }
/* 这个人第 d 天几点到几点在线 */
function socWin(W, p, d) { const S = SOC_SCHED[p.s], R = socR(W.seed, p.i, d, 7), base = socWeekend(d) ? S.we : S.win; return base.map(([s, e]) => { const a = s + (R() - .5) * 2, b = Math.max(a + .6, e + (R() - .5) * 2 - (R() < .25 ? (e - s) * .4 : 0)); return [a, b] }) }
function socOnline(W, p, t) {
  const d = socDayN(t), h = socHour(t); if (p.j > d) return false;
  if (p.a && socWin(W, p, d).some(([s, e]) => h >= s && h < e)) return true;
  if (p.ya && socWin(W, p, d - 1).some(([s, e]) => h + 24 >= s && h + 24 < e)) return true;
  const duty = p.L >= LV_CAP && socDuty(W, d);
  return !!duty && (duty.get(p.i) || []).some(([s, e]) => h >= s && h < e);
}
/* 值班：满级的人在冷清的时段也会上来打一两把。每两小时、每个阵营至少有这么多坦克、治疗、输出在线（[几点, 到几点, 坦, 奶, 输]），
   免得集合石的「秘境」一类整段时间没车、没奶。只从今天会上线的人里按种子轮着排，当天算一次放内存，不进存档。
   SOC_AT：推日期时 p.a 正对应哪一天（-1 就是 W.d），离线补算和在线推进要算出同一张表。 */
const SOC_DUTY = [[0, 2, 1, 2, 4], [2, 8, 1, 1, 3], [8, 10, 1, 2, 3], [10, 19, 2, 2, 5], [19, 24, 2, 3, 6]], SOC_DUTY_C = new WeakMap();
let SOC_AT = -1;
const socRole5 = p => CREW_ROLE[p.c] || 'dps';
function socDuty(W, d) {
  if ((SOC_AT === -1 ? W.d : SOC_AT) !== d) return null;
  const c = SOC_DUTY_C.get(W); if (c && c.d === d && c.n === W.P.length) return c.m;
  const m = new Map(), load = new Map();
  for (const f of ['seal', 'star']) {
    const cap = W.P.filter(p => p.f === f && p.a && p.j <= d && p.L >= LV_CAP);
    for (let b = 0; b < 24; b += 2) {
      const row = SOC_DUTY.find(r => b >= r[0] && b < r[1]);
      ['tank', 'heal', 'dps'].forEach((r, k) => {
        const list = cap.filter(p => socRole5(p) === r).map(p => { const R = socR(W.seed, p.i, d, b, 7301); return { p, R, v: R() + .45 * (load.get(p.i) || 0) } }).sort((x, y) => x.v - y.v);
        for (const { p, R } of list.slice(0, row[2 + k])) { load.set(p.i, (load.get(p.i) || 0) + 1); if (!m.has(p.i)) m.set(p.i, []); m.get(p.i).push([Math.max(0, b - R() * .4), Math.min(24, b + 2 + R() * .4)]) }
      });
    }
  }
  SOC_DUTY_C.set(W, { d, n: W.P.length, m }); return m;
}
/* 满级的坦克、治疗太少时，每天有一两个「回来的老玩家」补进来（满级、散人），到够为止。旧存档第二天起慢慢补齐。 */
const SOC_CORE = { tank: 9, heal: 9 };
function socTopUp(W, d, used) {
  for (const f of ['seal', 'star']) for (const r of ['heal', 'tank']) {
    let n = W.P.filter(p => p.f === f && p.L >= LV_CAP && socRole5(p) === r).length;
    for (let k = 0; k < 2 && n < SOC_CORE[r] && W.P.length < SOC_MAX; k++, n++) {
      const i = W.P.length, R = socR(W.seed, i, d, 7302), p = socNew(W, i, d, LV_CAP, used), cl = Object.keys(CREW_ROLE).filter(c => CREW_ROLE[c] === r), rs = FAC[f].races;
      Object.assign(p, { f, r: rs[Math.floor(R() * rs.length)], c: cl[Math.floor(R() * cl.length)], u: -1, a: 1 }); DG_LIST.forEach((id, j) => { p.fk |= 1 << j }); W.P.push(p);
    }
  }
}
/* 现在几级：今天涨的级按他今天玩了多久一点点涨上去 */
function socLv(W, p, t) {
  if (!p.a || !p.g) return Math.floor(p.L); const d = socDayN(t), h = socHour(t), win = socWin(W, p, d); let tot = 0, done = 0;
  for (const [s, e] of win) { tot += e - s; done += clamp(h - s, 0, e - s) } return Math.floor(Math.min(socCap(), p.L + p.g * (tot ? done / tot : 0)));
}
/* 上次上线：0 = 现在在线；否则是毫秒时间 */
function socLast(W, p, t) {
  if (socOnline(W, p, t)) return 0; const d = socDayN(t), h = socHour(t);
  if (p.a) { const ends = socWin(W, p, d).concat((p.L >= LV_CAP && socDuty(W, d)?.get(p.i)) || []).filter(([s]) => s < h).map(([s, e]) => e); if (ends.length) return socT(d, Math.min(h, Math.max(...ends))) }
  if (p.ya) { const w = socWin(W, p, d - 1); return socT(d - 1, w[w.length - 1][1]) }
  return socT(Math.max(p.j, p.lo), 21 + (p.i % 3));
}
const socOnlineList = (W, f, t) => W.P.filter(p => p.f === f && socOnline(W, p, t));
/* 一身装备、装等（按等级配，跟副本里补位时一个样） */
function socEq(p,lv) {
  return {...khWorldEq(p,lv,khCrewGrowth(p,p.kit,lv))};
}
function socIl(p,lv) { return khGuildIl(socEq(p,lv)) }
function socGuildOf(p) {      // 他在哪个公会：玩家的公会 > 别的公会 > 没有
  for (const ch of SAVE.chars) if (ch.guild && ch.fac === p.f && ch.guild.mem.some(m => m.i === p.i)) return { me: ch === CH, n: ch.guild.n, ch };
  return p.u >= 0 ? { me: false, n: SOC_GUILDS[p.f][p.u] } : khKinBanner(SAVE.soc,p);
}
const socInMyGuilds = i => SAVE.chars.some(ch => ch.guild && ch.guild.mem.some(m => m.i === i));

/* ================= 说的话：跟游戏里真的东西挂钩 =================
   {dg} 副本名 {boss} 首领 {item} 装备 {quest} 任务 {area} 地方 {zone} 地图 {elite} 精英 {cls} 职业 {lv} 等级 {name} 别人 {city} 主城 {gname} 别的公会 {npc} 营地的人 */
const SOC_T = {
  hi: ['晚上好啊', '有人吗', '来了来了', '下班了 上线', '大家好', '今天人好多啊', '上线打卡', '我又来了', '晚上好各位', '刚吃完饭 上线'],
  hiAm: ['早', '早上好', '早啊各位', '上班摸会鱼', '早起练级'],
  hiNoon: ['中午好', '午休摸鱼', '吃完饭了 上来刷两把'],
  hiR: ['晚上好', '有人', '来了', '嗨', '哈喽', '晚上好呀', '在的'],
  late: ['困了 挂机睡觉', '明天还上班 再刷一把就睡', '吃宵夜去了', '这个点还有人啊', '睡不着 上来逛逛', '熬夜冠军报道', '再打一把就睡 真的'],
  chat: ['这游戏挺上头的', '离线挂机一晚上升了一级 舒服', '挂机党来报道', '周末冲冲冲', '{city}今天好热闹', '{zone}风景还挺好看', '我的{mycls}终于{lv}级了', '有没有一起练级的', '求个公会 每天在线', '谁一起刷到升级啊', '今天手好顺', '自动战斗真香', '有人玩{cls}吗 怎么样', '{area}那边好多人', '刚掉了一件绿装 比身上的还好', '今天运气不错', '{name} 你也在啊', '有没有{cls}来聊聊天赋', '一个人刷{zone}好无聊', '今晚就刷{dg}了', '有人玩{cls}吗 怎么样？', '{zone}哪里怪最多？'],
  chatLow: ['刚开的号 有人带吗', '萌新求带', '这游戏怎么玩啊 刚来', '刚建的号 {lv}级了', '新人报到'],
  chatQ: ['还行', '挺好玩的', '我玩的就是', '有', '+1', '看你喜欢', '{area}'],
  chatR: ['哈哈', '+1', '是的', '哈哈哈', '我也是', '真的', '可以可以', '6', '确实', '同感', '笑死'],
  lfg: ['{dg} 缺{need} 来的打1', '{dg}来人 缺{need}', '组{dg} 刷【{item}】 缺{need}', '{dg}四缺一 缺{one} 速来', '有{dg}的队吗 {mycls}{lv}级 会断读条', '{dg} 还差{k}个 来{need}', '{dg}开车了 来{need}', '{dg} 来{need}就走', '{dg} 三缺二 来{need}'],
  lfgRaid: ['{dg} 缺{need} 来的打1', '{dg}十人 还差{k}个 来{need}', '组{dg} 刷【{item}】 缺{need}', '{dg}开荒 缺{one} 听指挥就行', '有{dg}的团吗 {mycls} 会断读条', '{dg} 来{need}就开', '{dg} 八等二 来{need}', '{dg}老一团 缺{one}'],
  lfgR: ['1', '我来 {mycls}', '1 {mycls}{lv}级', '带我一个', '几个人了', '等我交个任务', '满了吗', '我{mycls} 要不',
    '我补{job}位','{job}来一个','能打{job}，拉我','{mycls}报到','我切{job}行吗','我能补位',
    '这会儿有空，拉一下','有坑算我一个','我来打{job}','{lv}级{mycls}，能一起吗','可以，等你组',
    '在哪集合？','拉我吧，刚好有空','带上我呗','我来补缺','要{job}吗','{job}位还空着吗',
    '上车上车','等我换个专精','我这就到','{mycls}，我可以打{job}','算上我正好吧？'],
  lfgGood: ['{name} 来{dg}不 就差你了', '{name}在吗 {dg}缺{one}', '@{name} {dg}走起 带你', '{name}来不来 你在就稳'],
  lfgBad: ['{name}你先练练 下次带你', '{name}算了吧 上次团灭三次', '{name}……要不你换个本'],
  kickBy: ['刚把{name}踢了 一直站红圈', '{name} 你能不能别站火里了', '{dg}又被坑了 踢了换人', '队里有个{cls}老踩红圈 踢了', '{name}打断一个都没断 踢了'],
  kickMe: ['又被踢了 😭', '我就踩了一下红圈…', '踢我干嘛 我在学', '行吧 我再练练', '被踢了 心态崩了'],
  kickR: ['哈哈哈', '+1 上次也这样', '别这样 新人多带带', '红圈要躲啊', '惨'],
  gKickR: ['他今天手感不好', '确实老踩红圈', '下次注意点吧', '老大别生气', '哈哈 可怜'],
  gKickMe: ['我的锅 😭', '对不起老大 我回去练练', '行吧…', '下次一定不踩红圈'],
  hype: ['{dg}要{min}级才能进 等不及了', '听说{dg}的{boss}{h}', '满级了没事干 就等{dg}了', '{dg}出的【{item}】看着好帅', '谁知道{dg}好打吗', '{dg}的{boss}听说很难'],
  hypeR: ['真的假的', '期待', '+1', '我也在等', '先把装备刷好', '等等党'],
  lfgDone: ['满了 谢谢', '人齐了 出发', '还差个奶！！', '还差一个 再来个输出', '满了满了'],
  show: ['{boss}终于掉【{item}】了 刷了{n}趟', '【{item}】到手 哈哈哈哈', 'roll了{r}点 拿下【{item}】', '【{item}】 毕业了兄弟们', '出了【{item}】 但是我用不了😭', '今天手气爆棚 一晚上两件蓝', '{dg}一把出了【{item}】', '终于凑齐一身蓝了'],
  showR: ['恭喜', '欧皇', '羡慕', '我刷了二十趟都没见过', '恭喜恭喜', '6', '大佬带带', '眼红了', '恭喜 下次轮到我', '这运气'],
  trade: ['出【{item}】 {price}金 要的喊', '收【{item}】 价格好说', '便宜出几件绿装', '收药水 {p}金一瓶 有的来', '有人出【{item}】吗', '出一堆绿装 便宜卖'],
  tradeR: ['多少', '{price}出不', '还在吗', '我要了', '贵了'],
  ask: [['{quest}这个任务在哪做啊', 'quest'], ['{elite}在哪刷', 'elite'], ['{dg}几级能进', 'dgLv'], ['{dg}门在哪', 'dgGate'], ['{cls}点哪系天赋好', 'tal'], ['药水在哪买', 'pot'], ['10级以后去哪练', 'zone2'], ['自动战斗怎么开', 'auto'], ['打怪经验有每日上限吗', 'xp'], ['怎么换装备啊', 'equip'], ['技能怎么换', 'skill'], ['竞技场几级能打', 'arena'], ['【{item}】哪个本出的', 'item'], ['{boss}怎么打 有啥技巧', 'mech']],
  askHelp: ['帮顶', '不知道 帮顶', '我也想知道'],
  thanks: ['谢谢大佬', '懂了 谢谢', '感谢🙏', '好的 谢谢', '哦哦 谢了', '原来如此'],
  moan: [['{zone}的{mob}好多 走两步就被围', ['是的', '拉一只打一只', '+1', '{mob}确实多']], ['这片怪等级有点低啊', ['换个地方吧', '往前走走', '找同级的刷']], ['roll点又输了 今天什么运气', ['哈哈哈', '我也是', '习惯就好', '惨']], ['{elite}打了三次没打过', ['叫人一起打', '升两级再去', '我也是']], ['竞技场遇到个{cls} 打不过', ['{cls}是猛', '哈哈哈', '多打几把就会了']], ['药水又喝光了', ['主城商人买', '哈哈']], ['又倒了 红圈根本看不见', ['红圈要提前走', '+1', '惨']], ['刷了一晚上 一件蓝都没出', ['多刷几次就出了', '我也是', '惨', '非酋+1']]],
  moanR: ['+1', '我也是', '哈哈哈', '习惯就好', '惨', '同感'],
  recruit: ['【{gname}】收人 {lv}级以上 每晚开{dg} 来的打1', '{gname}收人 新手也要 带升级', '【{gname}】招治疗和坦克 有意的回1', '{gname}缺人 在线就行 不强制'],
  recruitR: ['1', '我能来吗', '1 {mycls}{lv}级'],
  capR: ['恭喜满级', '恭喜', '大佬', '可以去打{dg}了', '恭喜恭喜', '这么快'],
  fkR: ['恭喜', '大佬带带', '{boss}好打吗', '牛', '666', '恭喜首杀'],
  arenaR: ['6', '竞技场大佬', '这么猛', '别打我', '厉害'],
  // 公会频道
  gHi: ['晚上好', '来了', '大家好', '上线打卡', '老大在吗', '我来了', '晚上好啊 有人打本吗'],
  gHiR: ['晚上好 {name}', '来啦', '嗨', '晚上好', '{name}来了'],
  gChat: ['{name2} 晚上打{dg}不', '@{name2} 来{dg} 缺你一个', '老大今晚开本吗', '我刚升{lv}了', '{zone}的任务做完了 有人一起吗', '今天挂机升了一级', '谁有空 带我打{dg}', '咱们会人越来越多了', '我那件【{item}】还没出 心累', '今晚谁上 一起刷{dg}', '{name2}你天赋怎么点的', '有人会打{boss}吗 我总倒', '明天加班 今天早点下', '会里有没有{cls} 一起研究下'],
  gChatR: ['来', '等我十分钟', '+1', '我也去', '好', '在做任务 一会', '我点的{tree}系', '我可以', '哈哈 带你'],
  gWelcome: ['欢迎', '欢迎欢迎', '欢迎新人', '欢迎 有事说话', '👏欢迎'],
  gBye: ['啊 走了', '拜拜', '有空回来玩', '怎么走了'],
  gLvUp: ['恭喜老大升{lv}级', '老大升级了', '老大{lv}了 带带我'],
  gLoot: ['恭喜老大出【{item}】', '老大欧皇', '【{item}】 羡慕'],
  gFk: ['老大牛啊 {boss}也过了', '老大带我打{boss}', '{boss}过了？厉害'],
  gCap: ['老大满级了！', '恭喜老大满级', '老大满级了 带飞'],
  gRunWin: ['谢老大带', '{dg}通了 舒服', '下次还叫我', '好车', '这趟顺', '老大稳'],
  gRunLose: ['又没roll到 😭', '这把啥也没出', '我又是陪跑的', '下次一定'],
  gRunGot: ['拿到【{item}】了 谢谢大家', '【{item}】 终于有了', '哈哈 【{item}】是我的了'],
  gRunMech: ['{boss}那下我的锅', '刚才红圈没躲开 抱歉', '{boss}的机制还是不熟'],
};
/* 首领的机制：问、答、吐槽（用游戏里真的机制名字）。新首领没写的，走后面的通用说法 */
const SOC_MECH = {      /* qa：[问, 答, 关键词]（玩家问的话里有这个词就用这一条答） */
  badger: { qa: [['朱厌打不动怎么回事', '先把狌狌杀了 猩猩活着它只挨四成伤害', '打不动|猩猩|狌狌'], ['朱厌追人的时候咋办', '被盯的绕着跑 它这时候多挨三成 输出猛打', '追|盯']], c: ['朱厌追猎追着我跑了半天😂', '朱厌那几只猩猩先杀啊 不然打不动', '被朱厌盯上直接跑 别回头'] },
  tusk: { qa: [['诸怀冲撞怎么躲', '躲柱子后面 让它撞柱子 能晕5秒', '冲撞|撞|柱'], ['诸怀那个金圈是干嘛的', '金圈要站进去分摊 人越多越疼得少', '金圈|震地|圈']], c: ['诸怀冲撞又把我撞飞了', '震地那个金圈没人站 全队掉半血', '柱子都撞碎了还没打死'] },
  golem: { qa: [['巨像那个水晶要怎么弄', '亮的水晶每块站2秒就灭了', '水晶|充能'], ['巨像光束往哪边跑', '跟着光跑 赶在光前面', '光束|光'], ['巨像血太厚了', '裂片打完核心会露出来 那时候全力输出', '裂片|核心|血']], c: ['巨像的水晶又没人踩 炸了', '光束转的时候跑反了 直接没了', '巨像终于倒了 手都酸了'] },
  bifang: { qa: [['焚天怎么躲啊', '读条的时候躲石柱后面 柱子挡着就没事', '焚天|柱'], ['火引是啥意思', '被点了火引就带着火往没人的地方跑', '火引|点名']], c: ['焚天又没躲柱子 九成血没了', '被点火引还往人堆里跑 全炸了😅', '毕方叫得我头疼'] },
  qinpi: { qa: [['钦䲹和鼓怎么打', '两只要差不多一起死 先倒的那只10秒内另一只也得倒', '怎么打|一起|同命'], ['为啥打死了又站起来', '同命 一只倒了10秒内另一只也要倒 不然都站起来', '站起来|复活'], ['钦䲹那个护羽打不动', '打没披护羽的那只 每13秒换一次', '护羽|打不动|换羽']], c: ['钦䲹倒了鼓没倒 又站起来了 心态崩了', '披着护羽的那只打不动 别打它', '双禽崖打了四十分钟'] },
  jiuying: { qa: [['九婴的火婴怎么处理', '把火婴引到九婴旁边再打爆 能炸掉它的水幕', '火婴|水幕'], ['九首连啼要断几次', '三声都要断 漏一声全队掉血', '连啼|断'], ['水火分界站哪边', '看地上 亮的那边要烧 站另一边', '分界|站哪|烧']], c: ['九婴连啼谁没断 全队掉血', '水火分界站错边了 烧死', '火婴撞脸了 三成血没了', '九婴终于倒了 打了一晚上'] },
};
SOC_MECH.gu = SOC_MECH.qinpi;
/* 黑水玄宫（辛，26 级，24 级能进；机制在 23_mech4.js）。h：没到等级的人「听说」它怎么样 */
SOC_MECH.gudiao = { h: '叫起来跟小孩哭一样 还会把人叼走', qa: [['蛊雕叼人怎么办', '全队一起打它 打够血它就松口', '叼|掠食|抓'], ['蛊雕满地的羽刺咋躲', '看地上插的羽毛 别踩 绕着走', '羽|刺|角羽']], c: ['被蛊雕叼走了 队友半天打不下来😭', '角羽插了一地 根本没地方站', '蛊雕叫起来跟小孩哭似的'] };
SOC_MECH.jiuweihu = { h: '会分出四只 只有脚下带九点狐火的是真的', qa: [['九尾狐分身哪个是真的', '脚下有九点狐火的是真身 别打幻象', '分身|幻|真'], ['九尾狐媚眼怎么办', '它读条就断 没断掉就去把被迷的人拉住', '媚|迷|魅']], c: ['九尾狐分出四只 打了半天打的是幻象', '媚眼没断 治疗被迷了 全倒', '狐火看不清啊'] };
SOC_MECH.yayu = { h: '有巫像给它灌不死药 要站药光里挡着', qa: [['猰貐一直回血怎么回事', '巫像在给它灌不死药 站到药光里挡住', '回血|不死药|药'], ['桎梏锁住了咋办', '两个人赶紧往反方向拉开', '桎梏|锁|链'], ['猰貐钻水里了', '会从某个人脚下冒出来 看到水花就躲', '潜|钻|水']], c: ['猰貐的不死药没人挡 又满血了', '被桎梏锁一起 队友往我这边跑😅', '潜渊从我脚下冒出来 直接没了'] };
/* 天倾墟（寅，第二个团本，40 级，要幽都狱的紫装；机制在 23_mech7.js） */
SOC_MECH.tq_xiqu = { h: '冲最远的人 不是坦克直接没了', qa: [['犀渠冲人那下怎么扛', '它冲离它最远的人 副坦跑到场子最远那头去接 别人别比副坦远', '冲|抵角|远|接'], ['犀渠倒树怎么躲', '看地上那几条倒影 往两边让开就行 砸到会晕', '树|倒|撼林|躲']], c: ['抵角又冲到奶妈头上了 谁站那么远😭', '站在犀渠和副坦中间的又被顶飞', '犀渠狂暴了 输出不够啊 装等还得再堆堆', '天倾墟第一个就卡住了 蓝装真打不动'] };
SOC_MECH.tq_kunpeng = { h: '打着打着场地塌进海里 越打越挤', qa: [['鲲鹏坠海怎么办', '七成四成血各塌一块 地上红的那块赶紧出来 塌了就站不上去了', '塌|坠海|海|掉'], ['金线青线啥区别', '金线比翼要两个人靠一起 青线分飞要离开三百多码 场地塌了以后青线最难', '金线|青线|线|比翼|分飞']], c: ['青线还往一起跑 两个人一起晕😂', '坠海那块没出来 半血没了还晕着', '塌了两块以后分飞根本跑不开', '鲲鹏的翅膀一扇 屏幕都是羽毛'] };
SOC_MECH.tq_xiangliu = { h: '头砍了还会长 越长越多', qa: [['相柳怎么打得动', '先砍头 头越多它越硬 断颈要有人站上去封住', '打不动|头|砍'], ['断颈不封会怎样', '十秒不封长出两个头 齐啸按头数掉血 越拖越疼', '断颈|封|长']], c: ['断颈没人封 一下长了俩头', '九首齐啸六个头 全团半血', '相柳头砍完了才开始掉血', '封颈那点血不疼 快去站'] };
SOC_MECH.tq_chen = { h: '三个祝一起打 挨着就互相加血', qa: [['三祝怎么打', '先打潮祝 再打腥祝 最后沉祝 两个坦克把两个祝拉开别挨着 逆潮副坦去接', '怎么打|顺序|先打'], ['为啥祝打不动还回血', '两个祝挨着就同源 减伤还回血 坦克拉开', '打不动|回血|同源'], ['祝死了另一个更凶', '承咒 死的那个的咒传给剩下的 最后一个三样咒都会', '更凶|承咒']], c: ['两个祝挨一起打半天不掉血', '最后沉祝三样咒全会 太乱了', '三祝打到狂暴 输出再加把劲', '沉锁锁住了赶紧靠一起'] };
SOC_MECH.tq_zhurong = { h: '地上冒熔核 只有它自己的火能烧掉', qa: [['祝融熔核怎么处理', '坦克把祝融的脸转向熔核 它喷火就烧掉了 别让熔核炸', '熔核|核|炸'], ['焚心怎么灭', '治疗把身上起火的人奶回八成就灭了 拖久了会炸', '焚心|起火|火']], c: ['熔核又炸了 祝融越打越凶', '坦克不转脸 熔核全炸了😭', '焚心三个人一起起火 奶妈手都搓冒烟了', '祝融喷火那一下好帅'] };
SOC_MECH.tq_ge = { h: '披上铁甲打不动 要去场边射弩车', qa: [['叛将铁甲打不动咋办', '场边有两架弩车 站上去两秒半射一箭 铁甲就碎了还会晕', '铁甲|打不动|弩'], ['斩将单挑怎么办', '被拉进圈的人撑十秒 治疗在圈外奶他 坦克去接亲卫', '斩将|单挑|圈']], c: ['铁甲没人去射弩车 叔戈又凶了', '被拉去单挑 十秒跟十分钟一样长', '亲卫冲出来坦克没接 奶妈被砍死了'] };
SOC_MECH.tq_chiyou = { h: '大雾里只有指南车边上不掉血', qa: [['蚩尤五兵怎么站', '拿矛别站坦克身后 拿斧别站它前面 拿钺血最少的挨斩 奶满', '五兵|矛|斧|钺'], ['大雾怎么办', '跟着指南车走 车边那圈亮的不掉血 坦克把蚩尤也带进来', '雾|指南车|车']], c: ['大雾里跟丢了指南车 掉了半管血', '蚩尤换斧子了还站它脸上😂', '钺砍血最少的 奶妈先奶满啊'] };
SOC_MECH.tq_gonggong = { h: '撞一根柱子天就斜一截 人一直往洪水里滑', qa: [['共工触柱怎么挡', '副坦站到柱子前面那个金圈里接住 柱子就不断', '触柱|柱|挡'], ['天倾一直滑怎么办', '往东南走 别滑进西北的洪水 柱子断得越多滑得越快', '滑|天倾|洪水|斜'], ['共工三阶段好难', '最后洪荒越来越疼 前面打快点 别拖', '阶段|洪荒|最后']], c: ['柱子全断了 整个人往洪水里溜', '三阶段又塌一块 地方都不够站了', '天倾墟终于通了！！共工好帅', '共工那一撞 屏幕都在抖'] };
const SOC_MECH0 = { qa: [['{boss}有啥技巧吗', '看屏幕中间的大字 让你干嘛就干嘛', ''], ['{boss}怎么打', '别站红圈里 打断别漏', '']], c: ['{boss}好难', '{boss}那几下根本躲不开', '{boss}打了一晚上'] };
const socNamedMove = (M,x) => M?.moves?.find(q=>new RegExp(q[2]).test(x));
const socMechA = (M, x, strict) => { const hit = x && (socNamedMove(M,x)||M.qa.find(q => q[2] && new RegExp(q[2]).test(x))); return hit ? [hit[1]] : strict ? null : [socPick(M.qa)[1]] };      /* strict：吐槽里没提到哪个机制就不硬给建议 */
const SOC_EMO = ['😂', '🤣', '😭', '😅', '👍', '🙏', '😎', '🤔', '💪', '😴'], SOC_KAO = ['hhh', '233', 'orz', 'QAQ', '=。=', 'QwQ', '哈哈哈哈'];

/* —— 挑游戏里真的东西 —— */
function socDgs(lv) { return DG_LIST.filter(id => DUNGEON[id] && lv >= (DUNGEON[id].min || DUNGEON[id].lv)) }
function socDgFor(lv, R) { const a = socDgs(lv); if (!a.length) return ''; return R() < .7 ? a[a.length - 1] : socPick(a, R) }
/* 等级上限还不够进的副本（满级的人在频道里盼着；上限开高以后自然就去打了） */
function socUpcoming() { return DG_LIST.filter(id => DUNGEON[id] && (DUNGEON[id].min || DUNGEON[id].lv) > socCap() && (DUNGEON[id].min || DUNGEON[id].lv) <= socCap() + 12) }
function socBosses(id) { return DUNGEON[id] ? DUNGEON[id].stages.filter(s => s.boss).map(s => s.boss) : [] }
function socItemOf(boss, R) { const t = DROP[boss]; return t && t.length ? socPick(t, R).n : '' }
function socBossName(b) { if (!MOB[b]) return ''; for (const id of DG_LIST) for (const s of DUNGEON[id].stages) if (s.boss === b && s.bn) return s.bn.replace(/与.*$/, ''); return socShort(MOB[b].n) }
function socDgOfBoss(b) { return DG_LIST.find(id => socBosses(id).indexOf(b) >= 0) || '' }
function socZoneFor(lv) { const zs = Object.keys(ZONES).filter(z => ZONES[z].lv[0] <= lv); return zs.length ? zs[zs.length - 1] : Object.keys(ZONES)[0] }
const SOC_DIR = ['东', '东南', '南', '西南', '西', '西北', '北', '东北'];
function socDir(dx, dy) { const a = Math.atan2(dy, dx); return SOC_DIR[(Math.round(a / (Math.PI / 4)) + 8) % 8] }
/* 任务在哪：任务的 at 对上地图的区域、精英、地标、副本门 */
function socQuestPlace(Q, f) {
  const Z = ZONES[qZone(Q)], at = Q.obj.at, cp = Z.camp[f]; if (!at) return null; let x, y, n;
  if (at === 'gate' && Z.gate) { [x, y] = Z.gate; n = Z.gateN || '遗迹的门' } else if (Z.spots && Z.spots[at]) { [x, y] = Z.spots[at]; n = (Z.spotN || {})[at] || '' }
  else { const e = Z.elites.find(e => e.mob === at); if (e) { x = e.x; y = e.y; const A = Z.areas.slice().sort((a, b) => len2(a.x - x, a.y - y) - len2(b.x - x, b.y - y))[0]; n = A ? A.n : '' } else { const A = Z.areas.find(A => A.id === at || A.id.indexOf(at) === 0); if (A) { x = A.x; y = A.y; n = A.n } } }
  if (x === undefined) return null; return { n:(n||'').replace(/（五人副本）/g,''), dir: socDir(x - cp[0], y - cp[1]), zone: Z.n };
}
function socQuestFor(lv, R) { const a = QUEST.filter(Q => Q.obj.k !== 'talk' && Q.lv <= lv + 1 && Q.lv >= lv - 3); return a.length ? socPick(a, R) : null }
function socEliteFor(lv, R) { const z = ZONES[socZoneFor(lv)]; return z.elites.length ? socPick(z.elites, R).mob : '' }
function socMobFor(lv, R) { const z = ZONES[socZoneFor(lv)], A = z.areas.filter(a => a.lv[0] <= lv + 1); const a = A.length ? socPick(A, R) : z.areas[0]; return { mob: socShort(MOB[socPick(a.mobs, R)].n), area: a.n, zone: z.n } }
/* 填空：按说话的人（等级、阵营）挑真的副本、首领、装备、任务…… */
function socFill(x, p, W, o) {
  let dg = o && o.dg; if (dg && !DUNGEON[dg]) dg = DG_LIST.find(id => DUNGEON[id].n === dg) || '';      /* o.dg 是副本的键 */
  const R = SOC.rnd, lv = p ? socLv(W, p, socNow()) : (CH ? CH.lv : 10), f = p ? p.f : CH.fac;
  dg = dg || socDgFor(lv, R) || DG_LIST[0]; const bs = socBosses(dg), boss = (o && o.bossId) || socPick(bs, R), m = socMobFor(lv, R);
  const c = { dg: DUNGEON[dg].n, boss: (o && o.boss) || socBossName(boss), item: (o && o.item) || socItemOf(boss, R) || socItemOf(bs[bs.length - 1], R), lv, mycls: clsN(p ? p.c : CH.cls, f), cls: clsN(socPick(CLS_LIST, R), f), n: 2 + Math.floor(R() * 14), k: 1 + Math.floor(R() * 3), r: 60 + Math.floor(R() * 40), price: 5 * (4 + Math.floor(R() * 30)), p: 6 + Math.floor(R() * 5),
    zone: m.zone, area: m.area, mob: m.mob, city: FAC[f].city, gname: socPick(SOC_GUILDS[f], R), need: socPick(['个T', '个奶', 'T和奶', '两个输出', '个' + clsN(socPick(CLS_LIST, R), f), '个能断读条的'], R), one: socPick(['个T', '个奶', '个输出', '个' + clsN(socPick(CLS_LIST, R), f)], R), name: '', name2: '', tree: '' };
  const qq = socQuestFor(lv, R); c.quest = qq ? qq.n : '报到'; c.elite = socShort(MOB[socEliteFor(lv, R)] ? MOB[socEliteFor(lv, R)].n : '灰鬃');
  if (o) for (const k in o) if (o[k] !== undefined && typeof o[k] !== 'object' && k !== 'dg') c[k] = o[k];
  return x.replace(/\{(\w+)\}/g, (s, k) => c[k] !== undefined && c[k] !== '' ? c[k] : s).replace(/（五人副本）/g,'');
}
/* 口气：按性格加点尾巴，偶尔打错字、换成口语 */
function socStyle(x, p, rep) {      /* rep：接话，少加尾巴 */
  const R = SOC.rnd, k = p && !rep ? SOC_PERS[p.p].k : '';
  const plain = x.length > 3 && !/[@【]/.test(x) && !(SAVE.soc && SAVE.soc.P.some(q => x.includes(q.n)));      // 带人名、装备名的不打错字
  if (plain && R() < .05) x = x.replace('在', '再'); else if (plain && R() < .04) x = x.replace('的', '得');
  if (plain && R() < .25) x = x.replace('什么', '啥').replace('怎么', '咋');
  if (plain && R() < .05) x = x.replace('没有', '木有');
  if (k === 'chat' && R() < .35) x += socPick(['哈哈哈', '～', '！', '哈哈', '嘿嘿'], R);
  else if (k === 'new' && /[吗啊呢]$|怎|哪|几/.test(x) && R() < .5) x += socPick(['？', '？？', ' 求解', '…'], R);
  else if (k === 'moan' && R() < .3) x += socPick(['…', ' 无语', ' 😅', ' 唉'], R);
  else if (k === 'show' && R() < .3) x += socPick([' 😎', '！！', ' 哈哈'], R);
  else if (/[\u{1F300}-\u{1FAFF}]/u.test(x)) { } else if (R() < .08) x += ' ' + socPick(/[吗啊呢么？?]$|怎|哪|几|啥/.test(x) ? ['🤔', '🙏', '😅'] : SOC_EMO, R); else if (R() < .05) x += ' ' + socPick(SOC_KAO, R);
  return x;
}

/* ================= 说一句：写进频道 ================= */
/* 世界频道：f 阵营；s 说话的人（模拟玩家的序号，-1 是玩家，-2 是系统） */
function socSay(W, f, s, x, t) { if(s===-1)x=khPlain(x); const m = socPush(W.log[f], { t: t || socNow(), s, x }); if(s>=0){SOC.spoke[s]=m.t;if(f===CH?.fac)khChatInvite(W,'w',m)} SOC.recent.push(x); if (SOC.recent.length > 40) SOC.recent.shift(); return m }
function socGSay(g,s,x,t){
  if(s===-1)x=khPlain(x);
  if(!g.log)g.log=[];
  const m=socPush(g.log,{t:t||socNow(),s,x});
  if(s>=0&&g===CH?.guild){
    (SOC.gSaid||={})[s]=m.t;
    khChatInvite(SAVE.soc,'g',m);
  }
  return m;
}
/* 过几秒有人接话：k 是一张说法表，n 个人，排进 SOC.q */
function socFollow(W, f, chn, list, o, n, not, d0, pool) {
  const R = SOC.rnd, now = socNow(), got = []; let cand = pool || (chn === 'g' ? socGuildOnline(W) : socOnlineList(W, f, now)); cand = cand.filter(p => p.i !== not && (pool || SOC_PERS[p.p].k !== 'lurk'));
  for (let k = 0; k < n && cand.length; k++) {
    const p = cand.splice(Math.floor(R() * cand.length), 1)[0], at = now + ((d0 || 3) + R() * 22 + k * (4 + R() * 12)) * 1000;
    SOC.q.push({ t: at, chn, f, s: p.i, x: () => socStyle(socFill(socPick(list, R), p, W, o), p, 1) }); got.push({ p, t: at });
  }
  return got;
}
/* 世界频道冒一句：挑一个在线的人，按他的性格挑话题 */
// 发起人先确定空位，报名和追问都只使用同一份职责表。
function socLfgNeed(t,R){
  if(!/\{one\}|\{need\}/.test(t))return [];
  const two=/三缺二|八等二/.test(t),one=t.includes('{one}');
  const pairs=[['tank','heal'],['heal','dps'],['tank','dps'],['dps','dps']];
  return two||!one&&R()<.35?socPick(pairs,R):[socPick(['tank','heal','dps'],R)];
}
function socLfgNames(jobs){
  if(jobs.length===2&&jobs[0]===jobs[1])return '两个'+ROLE_N[jobs[0]];
  return jobs.length===1?'个'+ROLE_N[jobs[0]]:jobs.map(r=>ROLE_N[r]).join('和');
}
function socLfgAnswer(W,p,o,jobs,pool,now){
  const R=SOC.rnd,remain=[],choices=pool.filter(q=>q!==p&&!(SOC.spoke[q.i]>now-8*60e3));
  let t=now;
  for(const job of jobs){
    const q=socPick(choices.filter(q=>khChatSpec(q,job)>=0),R);
    if(!q){remain.push(job);continue}
    choices.splice(choices.indexOf(q),1);
    const line=socFill(socPick(SOC_T.lfgR,R),q,W,{dg:o.dg,job:ROLE_N[job]});
    t+=5000+R()*11000;
    SOC.q.push({t,chn:'w',f:p.f,s:q.i,x:socStyle(line,q,1)});
  }
  if(R()<.65){
    const x=remain.length?'还差'+socLfgNames(remain)+'，有人来吗？':socPick(['人齐了，集合！','满啦，谢谢大家','齐了，准备出发'],R);
    SOC.q.push({t:t+9000,chn:'w',f:p.f,s:p.i,x});
  }
  return remain;
}
function socStarter(W, f) {
  const R = SOC.rnd, now = socNow(), on0 = socOnlineList(W, f, now), on = on0.filter(p => !(SOC.spoke[p.i] > now - 8*60e3)); if (!on.length) return;      /* 刚说过话的人先歇一会，免得一个人刷屏 */
  const p = on[socWPick(on.map(p => SOC_PERS[p.p].w), R)], k = SOC_PERS[p.p].k, h = socHour(now), lv = socLv(W, p, now);
  const w = { hi: 1.2, chat: 2.2, lfg: lv >= 8 ? 2.4 : 0, show: lv >= 9 ? .9 : 0, trade: .5, ask: 1.4, moan: 1.1, mech: lv >= 9 ? 1 : 0, recruit: p.u >= 0 ? .5 : 0, late: h >= 23 || h < 4 ? 1.5 : 0, hype: lv >= socCap() - 1 && socUpcoming().length ? .7 : 0, ks: typeof ksChatW === 'function' ? ksChatW(W, p, lv, h) : 0 };      /* ks：山海秘境的话（social/keystone.js） */
  if (k === 'chat') { w.chat *= 2; w.hi *= 1.5 } else if (k === 'help') w.mech *= 1.6; else if (k === 'show') w.show *= 4; else if (k === 'new') { w.ask *= 3.5; w.lfg *= .5 } else if (k === 'vet') { w.lfg *= 1.6; w.mech *= 2 } else if (k === 'trade') w.trade *= 8; else if (k === 'moan') w.moan *= 3;
  const keys = Object.keys(w), topic = keys[socWPick(keys.map(x => w[x]), R)];
  let x = '', o = {}; const fit = { lv, g: !!socGuildOf(p), h, dn: socDayN(now) };
  const say = (s, follow) => { for (let tries = 0; tries < 4 && SOC.recent.indexOf(s) >= 0; tries++) s = socStyle(socFill(follow, p, W, o), p); socSay(W, f, p.i, s) };
  if (topic === 'hi') { const L = SOC_HI[socPart(h)], t = socPickT(L, R, fit); say(socStyle(t, p), t); if (R() < .5) socFollow(W, f, 'w', SOC_HIR[socPart(h)], {}, 1 + Math.floor(R() * 2), p.i) }
  else if (topic === 'late') { const t = socPickT(SOC_T.late, R); say(socStyle(t, p), t); if (R() < .35) socFollow(W, f, 'w', ['早点睡', '晚安', '我也困了', '哈哈 熬着'], {}, 1, p.i) }
  else if (topic === 'chat') { o.name = (socPick(on0.filter(q => q !== p), R) || { n: '大家' }).n; const t = socPickT(lv < 7 && R() < .5 ? SOC_T.chatLow : SOC_T.chat, R, fit), q = /[吗？]$/.test(t); say(socStyle(socFill(t, p, W, o), p), t); if (R() < (q ? .7 : .4)) socFollow(W, f, 'w', q ? SOC_T.chatQ : SOC_T.chatR, {}, 1, p.i) }
  else if (topic === 'lfg') {
    o.dg = socDgFor(lv, R); if (!o.dg) return;
    const raid = DUNGEON[o.dg].raid, min = DUNGEON[o.dg].min || 1, near = q => { const l = socLv(W, q, now); return q.i !== p.i && l >= min && (raid || l <= lv + 6) };      // 别让十几级的喊满级的来打低级本
    const good = on0.filter(q => near(q) && socRep(q) === '很稳');
    if (good.length && R() < .2) { const q = socPick(good, R); o.name = q.n; const t = socPickT(SOC_T.lfgGood.filter(x => lv >= socLv(W, q, now) || !x.includes('带你')), R); say(socStyle(socFill(t, p, W, o), p), t); SOC.q.push({ t: now + (8 + R() * 20) * 1000, chn: 'w', f, s: q.i, x: () => socStyle(socPick(['来', '等我五分钟', '好嘞', '马上', '来了来了'], R), q, 1) }); if (R() < .5) socFollow(W, f, 'w', ['{name}在就稳了', '带我一个 跟大腿', '我也想跟{name}的车'], o, 1, p.i); return }
    const t=socPickT(raid?SOC_T.lfgRaid:SOC_T.lfg,R);
    const jobs=socLfgNeed(t,R);
    Object.assign(o,{k:jobs.length,need:socLfgNames(jobs),one:socLfgNames(jobs)});
    say(socStyle(socFill(t,p,W,o),p),t);
    if(jobs.length&&R()<.8)socLfgAnswer(W,p,o,jobs,on0.filter(near),now);
  }
  else if (topic === 'show') { const dg = socDgFor(lv, R), bs = socBosses(dg), b = socPick(bs, R); o = { dg, bossId: b, boss: socBossName(b), item: socItemOf(b, R) }; const own = (DROP[b] || []).filter(it => canUse(p.c, ITEM[it.id] || it)); if (own.length) o.item = socPick(own, R).n; if (!o.item) return; const t = socPickT(own.length ? SOC_T.show.filter(x => !x.includes('用不了')) : SOC_T.show.filter(x => x.includes('用不了')), R, fit); say(socStyle(socFill(t, p, W, o), p), t); if (R() < .75) socFollow(W, f, 'w', SOC_T.showR, o, 1 + Math.floor(R() * 3), p.i) }
  else if (topic === 'trade') { const t = socPickT(SOC_T.trade, R); say(socStyle(socFill(t, p, W, o), p), t); if (R() < .25) socFollow(W, f, 'w', SOC_T.tradeR, o, 1, p.i) }
  else if (topic === 'moan') { const [t, rs] = socPickT(SOC_T.moan, R, fit); o.cls = clsN(socPick(CLS_LIST, R), f); o.mob = socMobFor(lv, R).mob; say(socStyle(socFill(t, p, W, o), p), t); if (R() < .45) socFollow(W, f, 'w', rs, o, 1, p.i) }
  else if (topic === 'mech') { const dg = socDgFor(lv, R), b = socPick(socBosses(dg), R), M = SOC_MECH[b] || SOC_MECH0; o = { dg, bossId: b, boss: socBossName(b) }; const t = socPickT(M.c, R); say(socStyle(socFill(t, p, W, o), p), t); if (R() < .5) { const a = R() < .55 && socMechA(M, t, 1), min = DUNGEON[dg].min || 1; socFollow(W, f, 'w', a ? [a[0].split('。')[0]] : SOC_T.moanR, o, 1, p.i, 3, a ? on0.filter(q => socLv(W, q, now) >= min) : undefined) } }
  else if (topic === 'recruit') { o.gname = SOC_GUILDS[f][p.u]; const t = socPickT(SOC_T.recruit, R); say(socStyle(socFill(t, p, W, o), p), t); if (R() < .35) socFollow(W, f, 'w', SOC_T.recruitR, o, 1, p.i) }
  else if (topic === 'ask') socAsk(W, f, p, on);
  else if (topic === 'ks') ksChat(W, f, p, on0);
  else if (topic === 'hype') { const dg = socPick(socUpcoming(), R), b = socPick(socBosses(dg), R), M = SOC_MECH[b] || {}; o = { dg, min: DUNGEON[dg].min || DUNGEON[dg].lv, bossId: b, boss: socBossName(b), item: socItemOf(b, R), h: M.h || '很难打' }; const t = socPickT(SOC_T.hype, R); say(socStyle(socFill(t, p, W, o), p), t); if (R() < .5) socFollow(W, f, 'w', SOC_T.hypeR, o, 1, p.i) }
}
/* 新人提问、老手回答（答案按游戏里真的数据算，问不到点子上就没人理） */
function socAsk(W, f, p, on) {
  const R = SOC.rnd, lv = socLv(W, p, socNow()), cap = { quest: 39, elite: 36, dgLv: 30, dgGate: 20, pot: 15, zone2: 12, auto: 15, xp: 25, equip: 10, skill: 15, arena: 12 }, list = SOC_T.ask.filter(a => !(lv > cap[a[1]])); const [t, kind] = socPickT(list, R); let o = {}, ans = null;
  if (kind === 'quest') { const Q = socQuestFor(lv, R), pl = Q && socQuestPlace(Q, f); if (!pl) return; o.quest = Q.n; const n = NPC[f].find(x => x.id === Q.npc); ans = [pl.n ? pl.n + '那边' : '营地往' + pl.dir + '走', '出营地往' + pl.dir + '走 ' + (pl.n || ''), (n ? '找' + n.n.split(' ').pop() + '接 ' : '') + '然后去' + (pl.n || pl.dir + '边'), '在' + pl.zone + ' 往' + pl.dir] }
  else if (kind === 'elite') { const e = socEliteFor(lv, R), z = ZONES[socZoneFor(lv)], E = z.elites.find(x => x.mob === e); if (!E) return; o.elite = socShort(MOB[e].n); const A = z.areas.slice().sort((a, b) => len2(a.x - E.x, a.y - E.y) - len2(b.x - E.x, b.y - E.y))[0]; ans = [A.n + '那块 两分半刷一次', '在' + A.n + ' 小地图点开能看到精英', A.n + ' 打不过叫人', '小地图点一下 红色那个就是'] }
  else if (kind === 'dgLv' || kind === 'dgGate') { const dg = socPick(DG_LIST, R), D = DUNGEON[dg]; o.dg = dg; ans = kind === 'dgLv' ? [(D.min || D.lv) + '级能进 建议' + D.lv + '级', D.lv + '级去 ' + (D.min || D.lv) + '级也能进 就是难打', (D.min || D.lv) + '级'] : ['主城点副本就能选', '回城 点副本 选' + D.n, '主城里那个副本的牌子']; }
  else if (kind === 'tal') { const c = socPick(CLS_LIST, R); o.cls = clsN(c, f); const T = TREE[c]; ans = [T[0].n + '系 打本好用', '看你干啥 刷怪点' + T[1].n + ' 打本点' + T[0].n, '我点的' + socPick(T, R).n + ' 还行', T[2].n + '系也不错 看手法']; }
  else if (kind === 'pot') { const n = NPC[f].find(x => x.id === 'shop'); ans = ['营地' + (n ? n.n.split(' ')[0] : '') + '那买', '主城商人', '营地里卖药的', '主城商人那 ' + POT_PRICE + '金一瓶'] }
  else if (kind === 'zone2') { const zs = Object.keys(ZONES); if (zs.length < 2) return; const z = ZONES[zs[1]]; ans = ['回城 出城选' + z.n, z.n + ' ' + z.lv[0] + '到' + z.lv[1] + '级', '出城的时候选' + z.n] }
  else if (kind === 'auto') ans = ['点队伍下面的模式键就能切换', '队伍头像下面那个键 点一下换一种', '团本只能选手动或基础自动'];
  else if (kind === 'xp') ans = ['随便刷，打怪经验不设每日上限', '找同级的怪刷，太低的经验少'];
  else if (kind === 'equip') ans = ['背包里点那件 再点装备', '背包里有个 换上更好的', '带箭头的就是比身上好的'];
  else if (kind === 'skill') ans = ['技能页点没带上的 换上去', '技能页里换', '天赋学到的技能在技能页换上'];
  else if (kind === 'arena') { if (typeof ARENA === 'undefined') return; ans = [ARENA.minLv + '级', ARENA.minLv + '级就能打 主城点竞技场', '主城竞技场 ' + ARENA.minLv + '级'] }
  else if (kind === 'item') { const dg = socDgFor(Math.max(lv, 10), R) || DG_LIST[0], b = socPick(socBosses(dg), R), it = socItemOf(b, R); if (!it) return; o.item = it; ans = [socBossName(b) + '掉的', DUNGEON[dg].n + ' ' + socBossName(b), socBossName(b) + ' ' + DUNGEON[dg].n + '的']; }
  else if (kind === 'mech') { const dg = socDgFor(Math.max(lv, 10), R) || DG_LIST[0], b = socPick(socBosses(dg), R), M = SOC_MECH[b] || SOC_MECH0; o.boss = socBossName(b); o.bossId = b; o.dg = dg; const qa = socPick(M.qa, R); socSay(W, f, p.i, socStyle(socFill(qa[0], p, W, o), p)); socAnswer(W, f, p, on, [qa[1]], o); return }
  if (!ans) return; socSay(W, f, p.i, socStyle(socFill(t, p, W, o), p)); socAnswer(W, f, p, on, ans, o);
}
function socAnswer(W, f, p, on, ans, o) {
  const R = SOC.rnd, now = socNow(), need = o.bossId && DUNGEON[o.dg] ? DUNGEON[o.dg].min || 1 : 1, helpers = on.filter(q => q.i !== p.i && socLv(W, q, now) >= need && ['help', 'vet', 'chat'].indexOf(SOC_PERS[q.p].k) >= 0); if (o.bossId) ans = ans.map(x => x.split('。').slice(0, x.length > 40 ? 1 : 2).join('。'));      // 答打法的要自己进得去，只说要点
  if (R() < .22 || !helpers.length) { if (R() < .3) socFollow(W, f, 'w', SOC_T.askHelp, o, 1, p.i); return }      // 有时候没人理
  const h = socPick(helpers, R), at = now + (6 + R() * 25) * 1000; SOC.q.push({ t: at, chn: 'w', f, s: h.i, x: () => socStyle(socFill(socPick(ans, R), h, W, o), h) });
  if (R() < .6) SOC.q.push({ t: at + (5 + R() * 15) * 1000, chn: 'w', f, s: p.i, x: () => socStyle(socPick(SOC_T.thanks, R), p) });
}
/* ================= 公会 ================= */
function guildLv(g) { let l = 1; for (let i = 1; i < GUILD_LV.length; i++) if (g.pts >= GUILD_LV[i]) l = i + 1; return l }
const guildLimit=g=>[20,26,32,38,44,50][guildLv(g)-1];
const guildFull=g=>g.mem.length+1>=guildLimit(g); // 会长也占一个位置，旧会超员不自动移除。
const guildCooling=(g,i,t)=>g.depart?.[i]>t-14*864e5;
function guildMem(W, g) { return g.mem.map(m => W.P[m.i]).filter(Boolean) }
function socGuildOnline(W) { const g = CH && CH.guild; if (!g) return []; const now = socNow(); return guildMem(W, g).filter(p => socOnline(W, p, now)) }
function guildNew(ch, n, e, c) { n=khPlain(n); const W = socWorld(), d = socDayN(socNow()); ch.guild = { n, e, c, d0: d, pts: 0, lvS: 1, mem: [], app: null, rej: {}, log: [], gd: d - 1, inv: d + 2, ev: [], pd: { d, n: 0 } }; khAutoState(ch.guild);socGSay(ch.guild, -2, '公会「' + n + '」建好了。每天会有人来申请'); guildDays(W, ch, d); return ch.guild }
/* 能来申请、能被拉进来的人：同阵营、没在玩家的公会里、最近没被拒 */
function guildPool(W, g, f, d) { return guildFull(g)?[]:W.P.filter(p => !guildCooling(g,p.i,socT(d,0)) && p.f === f && p.j <= d && p.L >= 3 && !socInMyGuilds(p.i) && !(g.rej[p.i] > d - 7) && !(g.app && g.app.list.some(a => a.i === p.i))) }
const GUILD_APP = ['求收留 每天晚上都在', '{lv}级{mycls} 能打本 求个家', '会断读条 {dg}熟练 求收', '新人 想找个公会学学', '之前的公会散了 求收', '看到你们的旗子了 想加', '上班族 晚上在线', '能带我打{dg}吗 嘿嘿', '老玩家了 {dg}打通过{n}次', '随便收收 我很安静的', '我{mycls} 缺人的话叫我', '求组织 一个人刷好无聊'];
function guildApps(W, g, f, d, n, R) {
  if(guildFull(g)){g.app={d,list:[]};return}
  const pool = guildPool(W, g, f, d).filter(p => p.u < 0 || R() < .15); if (!g.app || g.app.d !== d) g.app = { d, list: [] };
  for (let k = 0; k < n && pool.length; k++) { const p = pool.splice(Math.floor(R() * pool.length), 1)[0], lv = Math.floor(p.L); let m = socPick(GUILD_APP, R); if (p.c === 'priest' && R() < .4) m = '治疗来了 求收'; else if ((p.c === 'warrior' || p.c === 'paladin') && R() < .3) m = '坦克缺吗 我{mycls}'; g.app.list.push({ i: p.i, m: socFill(m, p, W, { lv }) }) }
}
/* 公会按日期往前推：今天的申请、退会、拉人、活跃度 */
function guildDays(W, ch, today) {
  const g = ch.guild; if(!g)return;
  if(guildFull(g)&&g.app?.list?.length)g.app.list=[];
  if(g.gd>=today)return; if (today - g.gd > 30) g.gd = today - 30;
  for (let d = g.gd + 1; d <= today; d++) {
    const R = socR(W.seed, d, 4421, g.d0), live = d === today, mem = guildMem(W, g);
    g.pts += mem.filter(p => p.a || p.ya).length;
    if (live) guildApps(W, g, ch.fac, d, 3 + Math.floor(R() * 3), R);
    // 不再按自然日随机退会，成员对待队伍的态度来自实际共同经历。
    if(live&&g.mem.length&&(d>=g.inv||g.mem.some(m=>m.office==='recruit'))){
      const by=socPick(mem.filter(p=>p.a),R);
      if(khAutoSuggest(W,g,ch.fac,d,R,by?.i))g.inv=d+2+Math.floor(R()*3);
    }
  }
  g.gd = today;
}
/* 公会里的一件事：今天的排到今天晚些时候（g.ev，存档里）；之前的直接算，写一行带当时时间的系统消息 */
function guildAt(g, d, today, R, e) { if (d === today) { e.t = Math.max(socNow() + 60e3 * (2 + R() * 30), socT(d, 10 + R() * 13)); g.ev.push(e) } else { e.t = socT(d, 12 + R() * 11); guildDo(g, e, true) } }
function guildDo(g, e, past) {
  const W = SAVE.soc, p = W.P[e.i]; if (!p) return;
  if (e.k === 'left') { const j = g.mem.findIndex(m => m.i === e.i); if (j < 0) return; g.mem.splice(j, 1); khBondClean(g); socGSay(g, -2, p.n + ' 退出了公会', e.t); if (!past && g === (CH && CH.guild)) socFollow(W, p.f, 'g', SOC_T.gBye, { name: p.n }, 1, p.i) }
  else if(e.k==='inv'){const d=socDayN(socNow());khAutoSuggest(W,g,p.f,d,socR(W.seed,d,e.i,24005),e.by)}
  else if (e.k === 'join') { if (guildFull(g)||guildCooling(g,e.i,e.t)||g.mem.some(m => m.i === e.i) || socInMyGuilds(e.i)) return; g.mem.push({ i: e.i, j: socDayN(e.t),t:e.t,trust:60 }); KH_LIFE_POLL.delete(W); khInviteCleanup(e.i); if(guildFull(g)&&g.app)g.app.list=[]; p.u = -1; khGuildKit(p,socLv(W,p,socNow())); const by = W.P[e.by]; socGSay(g, -2, by ? by.n + ' 邀请 ' + p.n + ' 加入了公会' : p.n + ' 加入了公会', e.t); if (!past && g === (CH && CH.guild)) { const now = socNow(), at = Math.max(now, SOC.introT || 0) + 4e3 + SOC.rnd() * 9e3; SOC.introT = at; SOC.fresh = SOC.fresh || {}; SOC.fresh[p.i] = at + 120e3; SOC.q.push({ t: at, chn: 'g', f: p.f, s: p.i, x: () => socStyle(by ? '大家好 ' + by.n + '拉我来的' : socPick(['大家好 新人报到', '大家好', '新人报到 多多关照', '来了来了 大家好'], SOC.rnd), p) }); socFollow(W, p.f, 'g', SOC_T.gWelcome, {}, 1 + Math.floor(SOC.rnd() * 3), p.i, (at - now) / 1000 + 2, socGuildOnline(W).filter(q => q.i !== p.i && !(SOC.fresh[q.i] > now))) } }
}
function guildAccept(ch, i) { return khInviteAccept(ch,i) }
function guildReject(ch, i) { const g = ch.guild; g.app.list = g.app.list.filter(a => a.i !== i); g.rej[i] = socDayN(socNow()) }
function guildAddPts(g, n, cap) { const d = socDayN(socNow()); if (!g.pd || g.pd.d !== d) g.pd = { d, n: 0 }; const v = cap ? Math.min(n, Math.max(0, cap - g.pd.n)) : n; g.pd.n += v; g.pts += v }
/* 公会频道的话头：[说的话, 接话（没有就没人接）]。接话只回答这一句，不混用 */
const SOC_GT = [
  ['{name2} 晚上打{dg}不', ['打', '等我十分钟', '行 你组', '今晚有事 明天吧', '缺啥位置']], ['@{name2} 来{dg} 缺你一个', ['来了', '马上', '等我换个装备', '刚开了一把 半小时后行不']],
  ['老大今晚开本吗', ['跟一个', '开的话喊我', '我也在等', '+1']], ['我现在{lv}级，有人同级吗', ['我{lv}级', '我差不多{lv}级']], ['{zone}的任务做完了 有人一起吗', ['我还差两个 一起', '等我', '我早做完了 带你']],
  ['还有人挂机练级吗', ['有呀', '我有时也挂一会儿']], ['谁有空 带我打{dg}', ['我带你', '几个人了', '等会 我在打一把', '你啥位置']], ['我那件【{item}】还没出 心累', ['这周再刷刷', '我也缺', '下次出了让你']],
  ['今晚谁上 一起刷{dg}', ['我', '算我一个', '九点后可以', '我来 {mycls}']], ['{name2}你天赋怎么点的', ['我点的{tree}系', '我比较喜欢{tree}系', '还是{tree} 顺手']], ['有人会打{boss}吗 我总倒', ['开打前先说好分工', '看地上 别贪刀', '上次我也倒了 多练几把']],
  ['明天加班 今天早点下', ['早点休息', '拜拜', '辛苦']], ['会里有没有{cls} 一起研究下', ['有 你说', '我小号是', '去世界问问']],
  ['{dg}想打顺一点咋配队', ['先看职责', '凑齐了再聊分工']], ['仓库里还有药水吗', ['商人那买几瓶', '我有 给你两瓶']], ['这周团本打到哪了', ['看公会日报', '问问团长', '我去翻战报']],
  ['有人一起跑秘境吗 随便几层', ['来 低层就行', '我也想去', '等我打完这把']], ['秘境快超时了咋办', ['先稳住', '打完也能拿奖励']], ['{boss}那下到底怎么躲啊', ['提前走', '跟着大部队', '看大字提示']],
  ['有没有人也想换披风', ['想换啥属性', '下回留意下掉落']], ['我先忙会儿', ['去吧', '回来喊你', '好']],
  ['{dg}老一谁来标记', ['我来标', '让坦克标吧']],
  ['有谁想练练走位', ['我来陪练', '开一把练练']],
  ['开打先等一等，行吗', ['等你准备好', '齐了再开']],
  ['第一轮打断怎么排', ['先排两个人轮着来', '先看谁能断']],
  ['{name2} 要不要一起跑图', ['走呀', '先等我交个任务']],
  ['有人去{zone}吗', ['等我一起', '怎么过去啊']],
  ['有人想刷【{item}】吗', ['哪个本掉', '我要看下属性']],
  ['你们打本会带几瓶药', ['多留两瓶安心', '进本前我会先补满']],
  ['你们先看装备还是先看专精', ['先看位置合不合适', '我都看']],
  ['集合石的甲乙队你们怎么用', ['我留一队常用', '可以存两套阵容']],
  ['武器还是饰品先换好', ['看哪个提升大', '先看看武器吧']],
  ['{dg}打完想回城歇会儿', ['好呀，回来再组', '那我也休息会儿']],
  ['有人陪我看看新天赋吗', ['你发出来看看', '一起研究研究']],
  ['想练个新职业，选啥', ['选你喜欢的', '试试{mycls}']],
  ['你们在哪练级快', ['跟着任务走吧', '找跟自己差不多等级的怪']],
  ['这周哪天有空开团', ['周末看看', '到时候频道里喊一声']],
  ['打{boss}有啥要注意的', ['看技能提示', '开打前分好位置']],
  ['红圈一来我就慌', ['先走位，别贪伤害', '别急，慢慢练']],
  ['{name2} 你平时打什么位置', ['我习惯打{job}', '{job}位比较顺手']],
  ['还缺人就喊我', ['好，记住了', '留个位置给你']],
  ['想开一趟{dg}熟悉路线', ['带我一个', '一起走慢点']],
  ['有人愿意带新人吗', ['有空我就来', '让新人先说下想打哪个本']],
  ['会员申请在哪看呀', ['在公会页', '会长可以点申请看']],
  ['今天想看看公会战报', ['点开公会日报', '我也去看看']],
  ['咱们招人优先什么位置', ['看看坦克够不够', '先看看缺啥']],
  ['想找个固定队', ['看大家上线时间', '问问常一起打本的']],
  ['有人一起研究装备搭配吗', ['贴件装备看看', '你主要玩啥专精']],
  ['先练机制还是冲伤害', ['活着才能打输出', '先把走位练熟']],
  ['开怪前等治疗准备好啊', ['没问题', '给个信号再开']],
  ['打完这趟还继续吗', ['看时间吧', '有位置就来']],
  ['组不到人怎么办', ['试试去世界频道喊', '集合石看看']],
  ['想试试别的专精', ['新专精先练两把', '你想换哪个']],
  ['有人记得上周打到哪吗', ['我去翻翻日报', '看战报就知道']],
  ['{name2} 你最喜欢哪个本', ['我挺喜欢{dg}', '都行，看谁一起']],
  ['有人看过{dg}的掉落吗', ['进去前先看看图鉴', '你想刷啥']],
  ['今晚要不要早点集合', ['可以，喊我', '来得及我就到']],
  ['要是灭了别急着散啊', ['当然，再试两把', '先看怎么倒的']],
  ['你们怎么挑队友', ['先配齐职责', '我喜欢找熟人']],
  ['{city}哪里集合方便', ['集合石旁边', '城门口见']],
  ['秘境想先试低层', ['低层先认路', '看看这周词缀']],
  ['秘境要赶时间，有点紧张', ['先把路线走熟', '稳一点更快']],
  ['这周准备冲层吗', ['看词缀吧', '先约好队伍']],
  ['你们周宝箱选哪个位置', ['看自己最缺哪件', '我先看看能换什么']],
  ['要不要带个打断', ['最好带上', '提前安排下顺序']],
  ['这波先集火谁', ['先做个标记', '听队长的']],
  ['{name2} 你玩{mycls}吗', ['我现在玩{mycls}', '我这号是{mycls}']],
];
/* 公会频道冒一句 */
const socSpecOf = q => TREE[q.c][botTree(q.c, q.n)].n;
function guildStarter(W) {
  const g = CH.guild, R = SOC.rnd, now0 = socNow(); SOC.gSaid = SOC.gSaid || {}; const all = socGuildOnline(W), on = all.filter(p => !(SOC.gSaid[p.i] > now0 - 8 * 60e3)); if (!on.length || all.length < 3 && R() < .7) return;
  const p = on[socWPick(on.map(p => SOC_PERS[p.p].w + .4), R)], others = on.filter(q => q !== p), lv = socLv(W, p, now0); SOC.gSaid[p.i] = now0;
  const dg0 = socDgFor(lv, R) || DG_LIST[0], mates = others.filter(q => socLv(W, q, now0) >= (DUNGEON[dg0].min || 1)), o = { name2: mates.length ? socPick(mates, R).n : CH.name, tree: '', klv: CH.keystone ? CH.keystone.lv : 2 }; o.dg = dg0;
  if(R()<.28&&khLifeChatter(W,g,p,others))return;
  if (typeof ksGuildChat === 'function' && ksGuildChat(W, g, p, others)) return;      /* 山海秘境：成员找会长带车 */
  const pool = SOC_GT.filter(e => socFits(e[0], { lv, g: 1, h: socHour(now0), dn: socDayN(now0) }) && (lv >= LV_CAP&&KS_ON || !/秘境|冲层|周宝箱/.test(e[0])) && (lv>=(DUNGEON[dg0].min||DUNGEON[dg0].lv)||!/{dg}|{boss}|{item}/.test(e[0]))), [t, back] = socPickT(pool, R);
  socGSay(g, p.i, socStyle(socFill(t, p, W, o), p));
  if (R() < .75) { const who = t.includes('{name2}') ? others.filter(q => q.n === o.name2) : /带我|一起|今晚谁/.test(t) ? mates : others; if (who.length) { const q = socPick(who, R); o.tree = socSpecOf(q); o.job=ROLE_N[ksRoleP(q)]; SOC.gSaid[q.i]=now0; SOC.q.push({ t: now0 + (5 + R() * 25) * 1000, chn: 'g', f: p.f, s: q.i, x: () => socStyle(socFill(socPick(back, R), q, W, o), q, 1) }) } }
}
/* ================= 玩家自己说话：按关键词简单回应（有时候没人理） ================= */
function socHear(chn, x) {
  const W = socWorld(); if (!W || !CH) return; const f = CH.fac, R = SOC.rnd, now = socNow(), g = CH.guild, gk = chn === 'g';
  const pool = gk ? socGuildOnline(W) : socOnlineList(W, f, now);
  const o = { name: CH.name, name2: CH.name, lv: CH.lv }, reply = (list, n, cand, d0) => socFollow(W, f, chn, list, o, n, -1, d0, cand);
  if (gk) guildAddPts(g, 1, 10);
  const ping=khTalkTarget(W,x,chn);
  if(ping.stop)return;
  const target=ping.p; x=ping.body;
  const asked=khAskBoss(x),dg=DG_LIST.find(id=>x.includes(DUNGEON[id].n))||socDgOfBoss(asked)||'';
  if(target)khRelMention(CH,target,now);
  const ctx={W,chn,x,dg,pool,now,target,asked};
  if(khChatAccept(ctx)||khChatKeyAnswer(ctx)||khAutoReply(ctx)||khLifeReply(ctx)||khTalkGuide(ctx)||khChatParty(ctx)||khTalkDirect(ctx))return;
  if (/^(大家好|你好|嗨|哈喽|晚上好|早|早上好|中午好|hi|hello)/i.test(x) || /好啊|晚上好/.test(x)) { if (gk || R() < .7) reply(SOC_HIR[socPart(socHour(now))].concat(gk?['老大好','老大来了']:[]), 1 + Math.floor(R() * (gk ? 3 : 2))); return }
  if (/谢/.test(x)) { if (R() < .6) reply(['客气', '不客气', '客气啥', '没事', '👍'], 1); return }
  if(/(?:收|买|求购|想要|有没有|哪里出).*【.+】/.test(x)){
    const item=x.match(/【(.+?)】/)?.[1],id=Object.values(ITEM).find(it=>it.n===item)?.id;
    const boss=id&&Object.keys(DROP).find(b=>MOB[b]&&DROP[b].some(r=>r.id===id));
    reply(boss?[socBossName(boss)+'会掉，组队去吗？']:['我也帮你留意下','你想换哪件？'],1);return;
  }
  if (/晒|【/.test(x) && /【.+】/.test(x)) { const it = x.match(/【(.+?)】/)[1]; o.item = it; reply(gk ? SOC_T.gLoot : SOC_T.showR, 1 + Math.floor(R() * 3)); return }
  if (/招人|收人|公会|入会/.test(x) && g && !gk) { const d = socDayN(now), Rr = socR(W.seed, d, now & 0xffff); const before = g.app ? g.app.list.length : 0; guildApps(W, g, f, d, 1 + Math.floor(Rr() * 2), Rr); const got = g.app.list.slice(before); got.forEach((a, k) => { const p = W.P[a.i]; SOC.q.push({ t: now + (6 + k * 9 + R() * 10) * 1000, chn: 'w', f, s: p.i, x: () => socStyle(socPick(['我能来吗', '1', '收我收我', '{mycls}要不', '申请了'], R), p).replace('{mycls}', clsN(p.c, f)) }) }); return }
  /* 问问题：认出里面的任务、精英、副本、首领，按真数据答 */
  if (/[?？吗呢]|怎么|咋|哪|几级|在哪|啥/.test(x)) {
    let ans = null; const Q = QUEST.find(Q => x.indexOf(Q.n.replace(/（五人副本）/g,'')) >= 0 && Q.obj.k !== 'talk'), el = Object.keys(ZONES).map(z => ZONES[z].elites.map(e => e.mob)).flat().find(m => x.indexOf(socShort(MOB[m].n)) >= 0), boss = asked;
    if (Q) { const pl = socQuestPlace(Q, f); if (pl) ans = [(pl.n || pl.dir + '边') + '那边', '出营地往' + pl.dir + '走 ' + pl.n, '在' + pl.zone + ' 往' + pl.dir] }
    else if (el) { const Z = ZONES[Object.keys(ZONES).find(z => ZONES[z].elites.some(e => e.mob === el))], E = Z.elites.find(e => e.mob === el), A = Z.areas.slice().sort((a, b) => len2(a.x - E.x, a.y - E.y) - len2(b.x - E.x, b.y - E.y))[0]; ans = [Z.n + ' ' + A.n + '那块', A.n + ' 两分半刷一次', '小地图点开 红色的就是'] }
    else if (boss) { const M = SOC_MECH[boss] || SOC_MECH0; o.boss = socBossName(boss); ans = socMechA(M, x) }
    else if (dg) { const D = DUNGEON[dg]; ans = [(D.min || D.lv) + '级能进 建议' + D.lv + '级', '主城点副本就能选'] }
    else if (/药/.test(x)) ans = ['营地军需那买', '主城商人'];
    else if (/天赋/.test(x)) ans = ['看你打啥 打本点' + TREE[CH.cls][0].n, '我点的' + TREE[CH.cls][1].n + ' 还行'];
    else if (/自动/.test(x)) ans = ['点队伍下方的战斗模式键，团本里只有手动和基础自动'];
    else if (/竞技场/.test(x) && typeof ARENA !== 'undefined') ans = [ARENA.minLv + '级就能打 主城点竞技场'];
    else if (/经验/.test(x)) ans = ['每天想刷多少都行，打低等级怪经验少'];
    const helpers = pool.filter(p => ['help', 'vet', 'chat'].indexOf(SOC_PERS[p.p].k) >= 0 || gk);
    if (ans && helpers.length && R() < (gk ? .9 : .75)) reply(ans, 1, helpers, 5); else if (R() < (gk ? .6 : .3)) reply(gk ? ['不知道诶', '我也不清楚', '问问别人'] : SOC_T.askHelp, 1);
    return;
  }
  if (gk) { if (R() < .7) reply(['收到', '哈哈', '好的老大', '👍', '嗯嗯', '哈哈哈', '老大说的对', '+1'], 1 + Math.floor(R() * 2)) }
  else if (R() < .35) reply(['?', '哈哈', '+1', '是的', '有道理', '哈哈哈', '……'], 1);
}
/* ================= 玩家的事有人回应：升级、满级、首杀、掉蓝装、竞技场连胜 =================
   不在别人的流程里挂钩：每两秒看一眼角色存档有没有变（CH.soc 记着上一次看到的样子） */
function socPoll(W) {
  const ch = CH; if (!ch) return; const s = ch.soc, R = SOC.rnd, g = ch.guild, f = ch.fac, now = socNow(), ar = ch.arena || { w: 0, s: 0 };
  const blues = []; for (const id of ch.bag.concat(Object.values(ch.eq))) if (ITEM[id] && ITEM[id].q >= 2 && blues.indexOf(id) < 0) blues.push(id);
  const snap = { lv: ch.lv, dg: Object.assign({}, ch.dg), bl: blues, aw: ar.w, as: ar.s };
  if (!s) { ch.soc = snap; return }
  const gon = g ? socGuildOnline(W) : [], gsay = (list, o, n) => { if (g && gon.length) socFollow(W, f, 'g', list, o, n || 1, -1, 3, gon.slice()) };
  if (ch.lv > s.lv) { if (ch.lv >= LV_CAP) { socSay(W, f, -2, '恭喜 ' + (g ? '【' + g.n + '】' : '') + ch.name + ' 升到了 ' + ch.lv + ' 级'); socFollow(W, f, 'w', SOC_T.capR, { name: ch.name }, 2 + Math.floor(R() * 2), -1); gsay(SOC_T.gCap, {}, 2) } else if (R() < .6) gsay(SOC_T.gLvUp, { lv: ch.lv }) }
  for (const b in ch.dg) if (ch.dg[b] > 0 && !(s.dg[b] > 0) && MOB[b]) { const bn = socBossName(b); socSay(W, f, -2, '恭喜 ' + (g ? '【' + g.n + '】' : '') + ch.name + ' 首次击败了 ' + bn); if (R() < .8) socFollow(W, f, 'w', SOC_T.fkR, { boss: bn }, 1 + Math.floor(R() * 2), -1); gsay(SOC_T.gFk, { boss: bn }) }
  for (const id of blues) if (s.bl.indexOf(id) < 0) { SOC.brag = id; gsay(SOC_T.gLoot, { item: ITEM[id].n }, R() < .4 ? 2 : 1) }
  if (ar.s > s.as && [3, 5, 8, 10, 15, 20].indexOf(ar.s) >= 0) { socSay(W, f, -2, ch.name + ' 在竞技场 ' + ar.s + ' 连胜'); socFollow(W, f, 'w', SOC_T.arenaR, {}, 1 + Math.floor(R() * 2), -1); gsay(['老大竞技场' + ar.s + '连胜了', '老大猛', '竞技场带带我'], {}) }
  ch.soc = snap;
  /* 副本打完：公会成员在公会频道说两句；世界频道答应来的人说一句 */
  if (typeof G !== 'undefined' && G && G.kind === 'dungeon' && G.result === 'win' && !G.socDone && SOC.run) { G.socDone = 1; socRunDone(W, G) }
}
function socRunDone(W, G) {
  const R = SOC.rnd, run = SOC.run, g = CH.guild, now = socNow(); if (g && run.ids.some(i => g.mem.some(m => m.i === i))) guildAddPts(g, 4);
  run.ids.forEach((i, k) => {
    const p = W.P[i], inG = g && g.mem.some(m => m.i === i), loot = run.loot[i], o = { dg: G.dgId, item: loot && loot.got, boss: loot && loot.boss }, d = now + (6 + k * 7 + R() * 12) * 1000;
    let list = loot && loot.got ? SOC_T.gRunGot : loot && loot.lost && R() < .7 ? SOC_T.gRunLose : SOC_T.gRunWin; if (!inG && R() < .5) return;
    if (!inG) list = ['谢谢' + CH.name + '的车', '{dg}通了 好队', '这车稳', '下次还跟'];
    const line = socPickT(list, R); SOC.q.push({ t: d, chn: inG ? 'g' : 'w', f: p.f, s: i, x: () => socStyle(socFill(line, p, W, o), p) });
  });
  SOC.run = null;
}
/* 掉落：记下谁拿了什么（60_ui.js 的 showRoll 一行挂进来） */
function socialLoot(rolls, boss) {
  const run = SOC.run; if (!run || typeof G === 'undefined' || !G) return; const W = socWorld(), R = SOC.rnd;
  for (const r of rolls) { const it = ITEM[r.id]; r.rolls.forEach((x, k) => { const u = G.party.find(u => u.name === x.n && u.soc !== undefined); if (!u) return; const L = run.loot[u.soc] || (run.loot[u.soc] = {}); L.boss = socBossName(boss); if (k === r.win) L.got = it.n; else if (x.v > 0) L.lost = 1 }) }
}
/* ================= 副本补位：电脑队友换成在线、等级合适的公会成员（70_main.js 的 enterDungeon 一行挂进来；五人本、团本都走这里） =================
   职业照队伍需要（电脑队友是什么职业就找什么职业的人）；名字、种族、一身行头、水平（u.skill，内核按它犯错）换成他的；u.soc 记着他是谁。
   先看本趟已应约的人，再补公会成员；没公会或没人合适就照旧用原来的电脑队友。 */
const SOC_ROLE = { tank: ['warrior', 'paladin'], heal: ['priest'], dps: ['mage', 'hunter', 'rogue'] };
function socialApply(u, r) { u.name = r.name; u.race = r.race; u.soc = r.id; u.skill = r.skill; u.rep = r.rep; u.gear = { look: 0, eq: r.eq } }
function socRecruitOne(W, p, now, mine) { const lv = socLv(W, p, now), eq=socEq(p,lv); return { id: p.i, name: p.n, fac: p.f, race: p.r, cls: p.c, lv, eq, il: khGuildIl(eq), skill: socSkill(p), rep: socRep(p), kicks: p.kick || 0, mine: !!mine, guild: mine ? CH.guild.n : p.u >= 0 ? SOC_GUILDS[p.f][p.u] : '' } }
/* 给别的帮手（子：踢人招人）用：要 n 个能来的人。role：tank / heal / dps（也可以直接给职业名）；lv：要几级；ex：不要哪些人（序号）。
   在线的、同阵营的；公会成员优先，其次世界频道里答应过的，再其次等级最接近的。今天被你踢过的不来。 */
function socialRecruit(role, lv, n, ex) {
  const W = socWorld(); if (!W || !CH) return []; const now = socNow(), d = socDayN(now), cls = SOC_ROLE[role] || (CLS[role] ? [role] : SOC_ROLE.dps), skip = new Set(ex || []), cap = socCap(), want = Math.min(lv || CH.lv, cap);
  if (typeof G !== 'undefined' && G && G.party) for (const u of G.party) if (u.soc !== undefined) skip.add(u.soc);
  const mine = new Set(CH.guild ? CH.guild.mem.map(m => m.i) : []), lfg = new Set(khChatLfg()?.ids||[]);
  const c = W.P.filter(p => p.f === CH.fac && cls.indexOf(p.c) >= 0 && !skip.has(p.i) && !(p.kd === d && p.kick > 0) && socOnline(W, p, now)).map(p => ({ p, lv: socLv(W, p, now), r: SOC.rnd() })).filter(x => x.lv >= want - 3 && x.lv <= Math.max(want, lv || 0) + 8);
  const together=typeof G!=='undefined'&&G?.party?G.party.map(u=>W.P[u.soc]).filter(Boolean):[];
  for(const x of c)x.r-=khLifeWeight(x.p,together,lv>=LV_CAP);
  c.sort((a, b) => (mine.has(b.p.i) - mine.has(a.p.i)) || (lfg.has(b.p.i) - lfg.has(a.p.i)) || (Math.abs(a.lv - want) - Math.abs(b.lv - want)) || a.r - b.r);
  return c.slice(0, n || 1).map(x => socRecruitOne(W, x.p, now, mine.has(x.p.i)));
}
/* 给子用：这个人被踢了。口碑往下掉；是公会成员的话公会频道里有反应，被踢多了可能自己退会；不是的话有时在世界频道里嘟囔一句 */
function socialKicked(id) {
  const W = socWorld(), p = W && W.P[id]; if (!p || !CH) return null; const now = socNow(), R = SOC.rnd, g = CH.guild, inG = g && g.mem.some(m => m.i === id), f = p.f;
  if(p.f===CH.fac)khRelChange(CH,p,[-3,khRelTraits(p).includes('暴躁')?-9:-5,-1],'kick','你请我离开了队伍。',now);
  p.kick = (p.kick || 0) + 1; p.kd = socDayN(now); if (SOC.run) SOC.run.ids = SOC.run.ids.filter(i => i !== id);
  if (inG) {
    socGSay(g, -2, p.n + ' 被请出了队伍'); const on = socGuildOnline(W).filter(q => q.i !== id);
    if (on.length) socFollow(W, f, 'g', SOC_T.gKickR, { name: p.n }, 1 + Math.floor(R() * 2), id, 4, on);
    SOC.q.push({ t: now + (10 + R() * 25) * 1000, chn: 'g', f, s: id, x: () => socStyle(socPick(SOC_T.gKickMe, R), p, 1), force: 1 });
    khLifeKick(g,p,now);
  } else if (R() < .45) SOC.q.push({ t: now + (20 + R() * 40) * 1000, chn: 'w', f, s: id, x: () => socStyle(socPick(SOC_T.kickMe, R), p, 1), force: 1 });
  return { rep: socRep(p), kicks: p.kick };
}
function socialParty(G) {
  try {
    const W = socWorld(); SOC.run = null; if (!W || !CH || !G || !G.party) return 0; const now = socNow(), D = G.dg || {}, min = Math.min(D.min || D.lv || 1, socCap()), d = socDayN(now), used = new Set();
    const ok = p => p.f === CH.fac && socOnline(W, p, now) && socLv(W, p, now) >= min && !(p.kd === d && p.kick > 0);
    const mine = CH.guild ? guildMem(W, CH.guild).filter(ok) : [];
    const ready=khChatLfg(),lfg = ready && ready.dg === G.dgId ? ready.ids.map(i => W.P[i]).filter(p => p && ok(p)) : [];
    const run = { dg: G.dgId, ids: [], loot: {} }, want = Math.min(D.lv || 10, socCap());
    for (const u of G.party) {
      if (u.kind !== 'bot') continue; const together=run.ids.map(i=>W.P[i]);
      const rank=p=>Math.abs(socLv(W,p,now)-want)-khLifeWeight(p,together,D.raid);
      const pick = list => list.filter(p => p.c === u.cls && !used.has(p.i)).sort((a,b)=>rank(a)-rank(b))[0];
      const p = pick(lfg) || pick(mine); if (!p) continue; used.add(p.i);
      socialApply(u, socRecruitOne(W, p, now, mine.indexOf(p) >= 0)); run.ids.push(p.i); if (typeof botTalUnit === 'function') botTalUnit(G, u); khGuildBind(u);      /* 乙：换成公会成员以后照他的名字点天赋 */
    }
    if (run.ids.length) { SOC.run = run; if (lfg.length) SOC.lfg = null } return run.ids.length;
  } catch (e) { return 0 }
}
/* ================= 每秒一下：冒消息、到点的公告、排着的回话、看玩家的事 ================= */
function socTick(now) {
  const W = socWorld(); if (!W || !CH) return; now = now || socNow(); const d = socDayN(now), R = SOC.rnd, f = CH.fac;
  khAutoOccupied(CH.guild,now);
  if (W.d < d) socDays(W, d);
  if (CH.guild) { if (CH.guild.gd < d) guildDays(W, CH, d); const g = CH.guild; for (let i = g.ev.length - 1; i >= 0; i--) if (g.ev[i].t <= now) { const e = g.ev.splice(i, 1)[0]; if(e.k!=='left'||e.deliberate)guildDo(g, e, false) } const lv = guildLv(g); if (lv > (g.lvS || 1)) { g.lvS = lv; socGSay(g, -2, '公会升到了 ' + lv + ' 级' + (lv === 3 ? '，主城里挂起了公会旗' : lv === 2 || lv === 4 || lv === 6 ? '，会徽换了新边框' : '')); socFollow(W, f, 'g', ['公会升级了！', '哇 升级了', '冲冲冲', '旗子挂起来了', '👏'], {}, 2, -1) } }
  khLifeTick(W,now);
  for (let i = W.ev.length - 1; i >= 0; i--) if (W.ev[i].t <= now) { const e = W.ev.splice(i, 1)[0]; if (e.k === 'kick') { if (now - e.t < 600e3) socKickTalk(W, e) } else if (now - e.t < 6 * 3600e3) socSys(W, e); else khSagaMilestone(W,e) }
  if(SOC.q.length){
    const due=SOC.q.filter(m=>m.t<=now).sort((a,b)=>a.t-b.t);
    if(due.length)SOC.q=SOC.q.filter(m=>m.t>now);
    for(const m of due){
      const p=W.P[m.s];
      if(now-m.t>300e3||!p||p.f!==f||m.f!==f||(m.chn==='g'&&!khGuildOwn(CH,p))||(m.check&&!m.check()))continue;
      if(!m.force&&!socOnline(W,p,now)&&(m.dialog||SOC.rnd()<.7))continue;
      const x=typeof m.x==='function'?m.x():m.x;
      if(x){if(m.chn==='g')socGSay(CH.guild,m.s,x,now);else socSay(W,f,m.s,x,now)}
    }
  }
  /* 世界频道：在线越多说得越多，深夜少 */
  const on = socOnlineList(W, f, now).length, rate = clamp(on * .045, .12, 3.2);      // 每分钟冒几句（不算接话）
  if (!SOC.nextW) SOC.nextW = now + 2000 + R() * 6000; if (now >= SOC.nextW) { socStarter(W, f); SOC.nextW = now + 60e3 / rate * (.35 + R() * 1.3) }
  if (CH.guild) { const gon = socGuildOnline(W).length; if (gon) { const gr = clamp(gon * .09, .15, 1.6); if (!SOC.nextG) SOC.nextG = now + 8000 + R() * 20000; if (now >= SOC.nextG) { guildStarter(W); SOC.nextG = now + 60e3 / gr * (.35 + R() * 1.3) } }
    /* 有成员上线：有时候打个招呼 */
    const ids = socGuildOnline(W).map(p => p.i); if (SOC.gOn) for (const i of ids) if (SOC.gOn.indexOf(i) < 0 && R() < .35) { const p = W.P[i]; SOC.q.push({ t: now + 3000 + R() * 9000, chn: 'g', f, s: i, x: () => socStyle(socPick(SOC_HI[socPart(socHour(now))].filter(x => socFits(x, { lv: 40, g: 1, h: socHour(now), dn: d })), R), p) }); if (R() < .5) socFollow(W, f, 'g', SOC_HIR[socPart(socHour(now))], { name: p.n }, 1, i, 12) } SOC.gOn = ids }
  if (now - SOC.pollT > 1800) { SOC.pollT = now; socPoll(W) }
}
/* 刚打开游戏时频道是空的：补十来条「刚才」的话（时间写成过去几分钟），像是一进来就有人在聊 */
function socWarm(W, f, n) {
  const now = socNow(), log = W.log[f]; if (log.length && now - log[log.length - 1].t < 8 * 60e3) return; const keep = SOC.q.length;
  const save = SOC.shift, t0 = now - n * 40e3; for (let k = 0; k < n; k++) { SOC.shift = save - (n - k) * 40e3 - SOC.rnd() * 20e3; socStarter(W, f) } SOC.shift = save;
  const early = SOC.q.splice(keep).filter(m => m.chn === 'w'); for (const m of early) if (m.t < now) socSay(W, m.f, m.s, typeof m.x === 'function' ? m.x() : m.x, Math.max(t0, m.t)); else SOC.q.push(m);
}

