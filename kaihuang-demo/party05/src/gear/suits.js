/* 团本套装的件数规则和效果文字。战斗部分在 combat/suits.js。
   三档套装混着穿也算件数。2、4、6 件各看「从高档往低档数，第 2、4、6 件」是哪一档，就按哪一档的强度算。
   2 件是属性，队友也吃；4 件、6 件跟着主修的天赋走，各人独立结算，野外、副本、团本都生效，竞技场和战场不生效。 */
const KH_SU_STAT=[0,.02,.03,.04], KH_SU_K=[0,.5,.75,1];
const khSuPct=v=>Math.round(v*1000)/10+'%', khSuSec=v=>Math.round(v*10)/10+' 秒';
// 数值集中放这里，战斗和文字读同一份。每项都是 T3 的数，T1、T2 乘 KH_SU_K。
const KH_SU_V={
  warrior0:{block:3,taken:.15,ally:.10,dur:8,need:8},
  warrior1:{slash:.2,pillar:2,side:.5,need:3},
  warrior2:{again:.25,add:.13,dur:8,need:12},
  paladin0:{heal:.015,taken:.15,fire:.6,dur:8,need:3},
  paladin1:{echo:.25,cast:.5,splash:.25,dur:8,need:8},
  paladin2:{hit:.2,add:.85,dur:8,need:6},
  hunter0:{second:.22,win:6,sun:1.8,need:3},
  hunter1:{bite:1.22,herd:.96,need:5},
  hunter2:{again:.35,add:.9,dur:6,need:4},
  rogue0:{step:.15,kill:.55,need:8},
  rogue1:{back:.4,snake:2.7,dur:8,need:8},
  rogue2:{mark:.06,max:5,store:.09},
  priest0:{hop:.4,all:.03,dur:8,need:2},
  priest1:{heal:.10,veil:.10,need:6},
  priest2:{soul:.09,max:6,flag:.37,dur:8,need:4},
  mage0:{cast:.5,shots:2,spark:.20,dur:8,need:4},
  mage1:{chain:.02,max:5,dragon:.5,need:20,bot:{chain:.17,max:3,dragon:.55,need:20,gift:1}},
  mage2:{drum:.37,side:.4,beats:3,need:3}
};
// [4 件的名字, 4 件的话, 6 件的名字, 6 件的话]，v 是上面那一行，k 是这一档的强度
// 保留四件循环。两次进阶的文案和战斗效果按六件中最低档位开启。
const KH_SU_RANK={
  warrior0:['副本可存6秒，盾击或铁壁开启','开门获10怒气，铁壁冷却减3秒'],
  warrior1:['落柱获6怒气','1秒后原地余震，重斩的24%，外围减半'],
  warrior2:['变身获10怒气','近战暴击延长0.5秒，最多加1秒'],
  paladin0:['点灯时为伤势最重的队友恢复5%生命','圣佑冷却减4秒'],
  paladin1:['副本可存6秒，圣疗或普照开启','日出恢复3.5%法力'],
  paladin2:['升起时审判冷却减1.5秒','为伤势最重的队友恢复6%生命'],
  hunter0:['落日回复12专注','距离至少240时再追加瞄射的36%'],
  hunter1:['首兽冲锋令扑咬冷却减1.5秒','首兽另回12专注'],
  hunter2:['起瘴回复12专注','翻滚冷却减6秒'],
  rogue0:['杀意处决令影步冷却减2秒','再留1个连击点'],
  rogue1:['召蛇恢复15能量','召蛇时返1个连击点'],
  rogue2:['影债结清时影步冷却减3秒','结清时恢复20能量'],
  priest0:['副本可存6秒，群愈、回春或愈合开启','白泽现身时为最危急者另回7%生命'],
  priest1:['副本可存6秒，庇护、群愈或愈合开启','天幕令庇护冷却减2秒'],
  priest2:['立幡恢复2%法力','另攒2层引魂'],
  mage0:['火星优先分裂至附近敌人，炎爆后两发炎弹暴击各回1.2%法力','火翼中炎弹暴击延长0.5秒，最多加1秒。收翼时追加期间炎弹伤害的7.5%'],
  mage1:['冰龙回1%法力','瞬步冷却减2秒'],
  mage2:['末鼓回2%法力','末鼓令连环电冷却减2秒']
};
function khSuSixText(key,tier){
  const base=KH_SUIT[key][3](KH_SU_V[key],KH_SU_K[tier]);
  return [base,...KH_SU_RANK[key].slice(0,tier-1)].join('。')
}
const KH_SUIT={
  warrior0:['门神',(v,k)=>'盾击打中后 '+khSuSec(v.block*k)+'内，近身攻击一定格挡得住',
    '狱门',(v,k)=>'每格挡 '+v.need+' 次，身后立起一扇狱门 '+khSuSec(v.dur)+'：你少挨 '+khSuPct(v.taken*k)+'，身边队友少挨 '+khSuPct(v.ally*k)],
  warrior1:['裂山',(v,k)=>'引爆破甲以后，重斩立刻又能放，下一记多打 '+khSuPct(v.slash*k),
    '天柱倾',(v,k)=>'每引爆 '+v.need+' 次破甲，一根天柱砸在目标头上，伤害是重斩的 '+khSuPct(v.pillar*k)+'，旁边的敌人挨一半，小怪晕 2 秒'],
  warrior2:['双刀',(v,k)=>'血刃打出暴击，立刻再补一刀，伤害 '+khSuPct(v.again*k),
    '战魔',(v,k)=>'血怒满层时，每暴击 '+v.need+' 次就变身 '+khSuSec(v.dur)+'：身形变大，每一下近战多砍一刀，伤害 '+khSuPct(v.add*k)],
  paladin0:['灯油',(v,k)=>'站在自己的灼地里，每秒回 '+khSuPct(v.heal*k)+' 生命',
    '重泉灯',(v,k)=>'每放 '+v.need+' 次灼地，灯火大亮 '+khSuSec(v.dur)+'：你少挨 '+khSuPct(v.taken*k)+'，灼地多烧 '+khSuPct(v.fire*k)],
  paladin1:['余晖',(v,k)=>'圣疗加完 2 秒后，同一个人再回一口，是这次的 '+khSuPct(v.echo*k),
    '日出',(v,k)=>'每放 '+v.need+' 次圣疗，太阳升起 '+khSuSec(v.dur)+'：圣疗读条快 '+khSuPct(v.cast*k)+'，每一口再分给伤得最重的两个人各 '+khSuPct(v.splash*k)],
  paladin2:['连裁',(v,k)=>'审判引爆三层圣印后，下一记裁决必定暴击，再多打 '+khSuPct(v.hit*k),
    '日轮',(v,k)=>'每引爆 '+v.need+' 次满层圣印，背后升起日轮 '+khSuSec(v.dur)+'：裁决砍中身前所有敌人，每下多打 '+khSuPct(v.add*k)],
  hunter0:['双弦',(v,k)=>'穿云箭打中目标后 '+khSuSec(v.win)+'内，瞄射多带一支箭，伤害 '+khSuPct(v.second*k),
    '落日',(v,k)=>'每射出 '+v.need+' 支穿杨，下一发速射变成「落日」：打穿一条线，伤害是瞄射的 '+khSuPct(v.sun*k)],
  hunter1:['连咬',(v,k)=>'扑咬之后，契兽再连咬两口，每口是平时的 '+khSuPct(v.bite*k),
    '百兽奔',(v,k)=>'每扑咬 '+v.need+' 次，三头异兽从你身后冲过去，每头打出瞄射的 '+khSuPct(v.herd*k)+'，撞到一条线上的敌人'],
  hunter2:['回响',(v,k)=>'爆裂陷阱炸完，1.5 秒后原地再炸一次，伤害 '+khSuPct(v.again*k),
    '瘴起',(v,k)=>'每炸 '+v.need+' 次陷阱，毒瘴漫开 '+khSuSec(v.dur)+'：速射没有冷却，每支箭多打 '+khSuPct(v.add*k)],
  rogue0:['无声',(v,k)=>'影步后 4 秒内的第一记处决多打 '+khSuPct(v.step*k),
    '杀意',(v,k)=>'每在目标背后待 1 秒攒一层杀意；攒满 '+v.need+' 层，下一次处决多打 '+khSuPct(v.kill*k)],
  rogue1:['回毒',(v,k)=>'处决毒叠满的目标，有 '+khSuPct(v.back*k)+' 几率还你 1 个连击点',
    '九首',(v,k)=>'每处决 '+v.need+' 次，地里钻出一条九头毒蛇 '+khSuSec(v.dur)+'：每秒咬一口，伤害是你毒药一跳的 '+khSuPct(v.snake*k)],
  rogue2:['影痕',(v,k)=>'每次影步在目标身上留一道影痕，最多 '+v.max+' 道；处决一次引爆，每道多打 '+khSuPct(v.mark*k),
    '影债',(v,k)=>'疾风期间打出的伤害，影子记下 '+khSuPct(v.store*k)+'；疾风一停，一次还给目标，旁边的敌人挨三成半'],
  priest0:['三和',(v,k)=>'愈合加完，再跳给伤得最重的两个人，各 '+khSuPct(v.hop*k),
    '还魂',(v,k)=>'每放 '+v.need+' 次群愈或回春，白泽现身 '+khSuSec(v.dur)+'：每 2 秒给全队回 '+khSuPct(v.all*k)+' 生命'],
  priest1:['回护',(v,k)=>'你的庇护被打碎时，立刻给那个人回 '+khSuPct(v.heal*k)+' 生命',
    '天幕',(v,k)=>'每套 '+v.need+' 次庇护，全队罩上一层天幕，挡 '+khSuPct(v.veil*k)+' 生命上限的伤害'],
  priest2:['引魂',(v,k)=>'灼魂每跳一次，下一发圣击多打 '+khSuPct(v.soul*k)+'，最多攒 '+v.max+' 次',
    '招魂幡',(v,k)=>'每放 '+v.need+' 次灼魂，立起招魂幡 '+khSuSec(v.dur)+'：每秒扯出一缕魂打目标，伤害是圣击的 '+khSuPct(v.flag*k)+'，并给伤得最重的人回这么多'],
  mage0:['添薪',(v,k)=>'炎爆命中后，接下来 '+v.shots+' 发炎弹读条快 '+khSuPct(v.cast*k),
    '燎原',(v,k)=>'每放 '+v.need+' 发炎爆，背后展开火翼 '+khSuSec(v.dur)+'：每发炎弹追加两颗火星，各 '+khSuPct(v.spark*k)],
  mage1:['连刺',(v,k)=>'冰刺连着放，一根比一根疼：每接上一根多打 '+khSuPct(v.chain*k)+'，最多叠 '+v.max+' 次，断 3 秒清零',
    '冰夷',(v,k)=>'寒弹和冰刺每打中 '+v.need+' 发，两条冰龙从目标身上交叉掠过，每条打出强化冰刺的 '+khSuPct(v.dragon*k)+'，旁边的敌人挨一半'],
  mage2:['余电',(v,k)=>'每次放电以后，下一发炎弹'+(k===1?'不用读条':'读条快 '+khSuPct(k)),
    '夔鼓',(v,k)=>'每放电 '+v.need+' 次，夔鼓自响三通，每通震伤目标身边所有敌人，伤害是炎弹的 '+khSuPct(v.drum*k)]
};
// 从高档往低档数，第 n 件是哪一档；不够 n 件返回 0
function khSuitRank(counts,n){let c=0;for(let t=3;t>0;t--){c+=counts?.[t]||0;if(c>=n)return t}return 0}
function khSuitCounts(ch,cls=ch.cls){
  const out=[0,0,0,0];
  if(cls!==ch.cls||ch.lv<40)return out;
  for(const s of SLOTS){const it=ITEM[ch.eq[s]];if(it?.setTier&&it.setCls===cls&&it.slot===s)out[it.setTier]++}
  return out;
}
const khSuitTotal=c=>c[1]+c[2]+c[3];
function khSuitLines(cls,ti,tier){
  const key=cls+Math.max(0,ti||0),v=KH_SU_V[key],[a,at,b]=KH_SUIT[key],k=KH_SU_K[tier];
  return [{n:2,name:'根基',text:'主属性和耐力提高 '+khSuPct(KH_SU_STAT[tier])},{n:4,name:a,text:at(v,k)},{n:6,name:b,text:khSuSixText(key,tier)}];
}
