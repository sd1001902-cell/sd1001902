/* 圣骑士的三件核心橙装和一件通用橙装。方法表的说明在 combat/orange.js 开头。
   圣誓护腕：几次裁决让制裁立刻就绪。制裁弹到旁边的敌人，每打中一个，圣盾早几秒好。
   金乌之卵：裁决打中后开一段奶量窗口，裁决能在远处打。
   金甲神将令：审判和神圣风暴互相加力，先放一个，几秒内放另一个更疼。
   曙光行者：挨到会死的一击不倒，套一层盾。
   数字集中写在 KH_OR_PAL，和 gear/orange.js 的文字一一对应，按阶位取的写成 [一阶, 二阶, 三阶]。 */
const KH_OR_PAL={
  oath:{hop:220,more:[2,4,4],need:4,cut:3,dmg:[1,1.5,1.5],ground:[1,1,.95]},      // 弹多远、多弹几个、几次裁决让制裁就绪、圣盾早几秒、制裁伤害、站在灼地里挨打
  egg:{reach:360,keep:[6,6,8],heal:[1.25,1.25,1.35],sip:[0,.3,.3],low:.4}, // 裁决射程、窗口几秒、奶量、回一口是圣疗的几成、有人低于这条血线先救人
  pair:{keep:4,dmg:[1.5,1.5,1.65],seal:[0,3,3]},                           // 互加窗口、伤害、终末宣判里几秒补一层圣印
  dawn:{cd:[180,180,120],self:[.3,.3,.4],ally:[0,.1,.1],near:300,keep:6}   // 冷却、自己的盾、队友的盾、多近算附近、盾几秒
};
const khPalN=(s,v)=>v[s.tier-1];
const khPalSec=t=>Math.ceil(t-1e-6)+'秒';
const khPalReady=(u,id)=>u.sk.includes(id)&&!(u.cds[id]>0);
const khPalFoe=(u,e)=>khOrFoe(e)&&e.combat&&khBladeTarget(u,e);
// 自动出招用：瞄准这一个放，放完把原来的目标换回来
function khPalCast(g,u,id,e){
  const was=u.target;u.target=e.id;
  try{return castSk(g,u,id)==='ok'}finally{u.target=was}
}

/* —— 守誓 · 圣誓护腕。弹跳只有伤害，和主目标挨的那一下一样多，打断和眩晕只落在主目标上。 —— */
// 制裁也是打断。眼下有能断的读条，或者这段冷却里会轮到自己去断，就留着
function khPalKeep(g,u,foes){
  if(foes.some(e=>e.bc?.intr||e.chain))return true;
  const cd=skv(u,'pl_hammer','cd');
  let soon=!!g.ks?.has?.jiuying&&foes.some(e=>e.kind!=='boss'&&!e.sumBy),first=false;
  for(const e of foes)for(const {a,t} of e.abil||[])if(t<=cd){
    if(a.k==='chain')first=true;
    else if(a.intr||a.k==='m4charm'||a.k==='cast'&&a.eff==='heal')soon=true
  }
  // 玩家按单双次轮流，连着读几声的头一声总归玩家。队友看别人手里还有没有好着的打断（skills.js 的 setIntrDuty、raid/companion-ai.js 的 skillIntr）
  if(u===g.player)return first||soon&&(g.party.length===1||g.castN%2===0);
  return (first||soon)&&!g.party.some(p=>p!==u&&p.alive&&p.kind==='bot'&&khPalReady(p,INTR_SK[p.cls]))
}
khOrDefine('paladin0',{
  before(g,u,s,id,t){
    if(id!=='pl_hammer')return;
    s.cast={tid:t.id,v:0};return khPalN(s,KH_OR_PAL.oath.dmg)
  },
  hit(g,u,s,t,v,crit,o){
    if(s.cast&&!s.cast.v&&t.id===s.cast.tid&&!o.khPeriodic)s.cast.v=v
  },
  after(g,u,s,id,t){
    const q=s.cast,K=KH_OR_PAL.oath;s.cast=null;
    // 攒够了就让制裁就绪。制裁本来就好着时先记着，放掉之后的下一次裁决再补，不白攒
    if(id==='pl_strike'){
      s.n=Math.min(K.need,(s.n||0)+1);
      if(s.n>=K.need){if(u.cds.pl_hammer>0){u.cds.pl_hammer=0;s.n=0}s.lit=1}
    }
    if(id==='pl_hammer')s.lit=0;
    if(id!=='pl_hammer'||!q?.v)return;
    const hit=[t];
    for(let from=t,n=khPalN(s,K.more);n>0;n--){
      const e=khOrFoes(g,from.x,from.y,K.hop).filter(e=>!hit.includes(e)&&khPalFoe(u,e)).sort((a,b)=>dist(from,a)-dist(from,b))[0];
      if(!e)break;
      khOrQueue(g,u,e,q.v,{thr:2,s});khOrPulse(g,u,e,'bounce',hit.length,{fx:from.x,fy:from.y});
      hit.push(e);from=e
    }
    if(u.cds.pl_shield>0)u.cds.pl_shield=Math.max(0,u.cds.pl_shield-K.cut*hit.length)
  },
  taken(g,u,s,x){
    const k=khPalN(s,KH_OR_PAL.oath.ground);
    if(k<1&&g.fz.some(z=>z.k==='holy'&&z.by===u.id&&z.t>0&&len2(u.x-z.x,u.y-z.y)<=z.r))return x*k
  },
  // 圣盾好得快了，挨着打掉到六成就开，不等到三成
  want(g,u,s,t,foes){
    if(u.hp<u.hpMax*.6&&khPalReady(u,'pl_shield')&&!hasBuff(u,'immune')&&foes.some(e=>e.target===u.id))castSk(g,u,'pl_shield');
    return khPalReady(u,'pl_hammer')&&khPalFoe(u,t)&&(s.lit||!khPalKeep(g,u,foes))&&khPalCast(g,u,'pl_hammer',t)
  },
  hud(g,u,s){
    const K=KH_OR_PAL.oath,hue='#f0cf7c',cd=Math.max(0,u.cds.pl_shield||0),b=hasBuff(u,'immune'),n=khPalN(s,K.more)+1;
    if(!u.sk.includes('pl_shield'))return {label:'圣盾',value:'没带',hue,tip:'技能栏上没有圣盾，制裁省下的冷却用不上。'};
    const t=g.byId[u.target],hot=s.lit&&khPalReady(u,'pl_hammer')&&khPalFoe(u,t)&&dist(u,t)-t.r<=SK.pl_hammer.range?['pl_hammer']:[];
    return {label:'圣盾',value:b?'生效':cd?khPalSec(cd):'就绪',fraction:1-Math.min(1,cd/(khOrCd(g,u,'pl_shield')||1)),hue,hot,
      tip:cd?'圣盾还要 '+Math.ceil(cd)+' 秒。制裁最多打 '+n+' 个敌人，每个再快 '+K.cut+' 秒。':'圣盾好了。'}
  }
});

/* —— 圣疗 · 金乌之卵。直接治疗和持续治疗算进窗口。双生圣光、药水这类照已经加好的数再给一份，不重复加。 —— */
// 一次不暴击的普通圣疗能加多少
function khPalLight(g,u){
  return 520*(1+skb(u,'pl_light','dmg'))*u.pow*(u.healP||1)*(u===g.player?khSpecScale(g,u,'heal'):1)
}
khOrDefine('paladin1',{
  range(g,u,s,x,id){if(id==='pl_strike')return Math.max(x,KH_OR_PAL.egg.reach)},
  hit(g,u,s,t,v,crit,o){
    if(o.khFrom!=='pl_strike'||o.khPeriodic)return;
    const K=KH_OR_PAL.egg,fresh=!(s.until>g.t),sip=khPalN(s,K.sip);
    s.until=g.t+khPalN(s,K.keep);
    if(fresh)khOrPulse(g,u,u,'grace',Math.round((khPalN(s,K.heal)-1)*100));
    const low=sip&&khHolyLow(g,u);
    if(low&&low.hp<low.hpMax)khOrHealTo(g,u,low,sip*khPalLight(g,u),s)
  },
  healMul(g,u,s,x,t,raw,periodic){
    if(s.until>g.t&&(!raw||periodic))return x*khPalN(s,KH_OR_PAL.egg.heal)
  },
  // 剩下的窗口不够再读完一次圣疗，就先补裁决。圣疗瞬发的时候等窗口关了再补。有人命悬一线时先救人
  want(g,u,s,t,foes){
    const K=KH_OR_PAL.egg,read=hasBuff(u,'t_corona')||khBurstKey(g,u)==='pl_beacon'?0:skv(u,'pl_light','cast')*(u.sec?.speed||1);
    if(s.until-g.t>read||!khPalReady(u,'pl_strike'))return;
    const low=khHolyLow(g,u);
    if(low&&low.hp<low.hpMax*K.low)return;
    const ok=e=>khPalFoe(u,e)&&dist(u,e)-e.r<=K.reach,e=ok(t)?t:foes.filter(ok).sort((a,b)=>dist(u,a)-dist(u,b))[0];
    return !!e&&khPalCast(g,u,'pl_strike',e)
  },
  // 基础自动在近战够不着的地方只管续窗口，免得一直空耗法力
  basic(g,u,s,id,t){
    if(id==='pl_strike'&&s.until-g.t>1&&t&&dist(u,t)-t.r>u.r+MELEE_R)return false
  },
  hud(g,u,s){
    const K=KH_OR_PAL.egg,hue='#ffcf4a',left=Math.max(0,(s.until||0)-g.t),up=Math.round((khPalN(s,K.heal)-1)*100);
    const hot=left<=1.5&&g.units.some(e=>khPalFoe(u,e))?['pl_strike']:[];
    return {label:'金乌',value:left?left.toFixed(1)+'秒':'补裁决',fraction:left/khPalN(s,K.keep),t:left,hue,hot,
      tip:left?'治疗量提高 '+up+'%，还剩 '+left.toFixed(1)+' 秒。':'裁决打中一次，接下来 '+khPalN(s,K.keep)+' 秒治疗量提高 '+up+'%。'}
  }
});

/* —— 惩戒 · 金甲神将令。放出的那一刻看上一招是不是另一个、还在不在窗口里，再把窗口让给对方。 —— */
khOrDefine('paladin2',{
  before(g,u,s,id,t){
    if(id!=='pl_judge'&&id!=='pl_storm')return;
    const K=KH_OR_PAL.pair,on=s.last&&s.last!==id&&s.until>=g.t-1e-7,k=khPalN(s,K.dmg);
    s.last=id;s.until=g.t+K.keep;
    if(!on)return;
    khOrPulse(g,u,id==='pl_judge'?t:g.byId[u.target],'duet',Math.round((k-1)*100));
    return k
  },
  tick(g,u,s){
    // 队友的技能栏没有神圣风暴，占掉他们组队时用不上的圣疗那一格
    if(u.kind==='bot'&&!u.sk.includes('pl_storm')){const i=u.sk.indexOf('pl_light');if(i>=0)u.sk[i]='pl_storm'}
    const gap=khPalN(s,KH_OR_PAL.pair.seal);
    if(!gap)return;
    if(khBurstKey(g,u)!=='pl_verdict'){s.next=0;return}
    if(!s.next){s.next=g.t+gap;return}
    const t=g.byId[u.target];
    if(g.t<s.next-1e-7||!khPalFoe(u,t))return;
    s.next+=gap;
    const b=hasBuff(t,'seal',u.id),was=b?.t>0?b.n:0,n=Math.min(3,was+1);
    addBuff(t,'seal',15,{by:u.id,n});
    if(was<3&&n===3)khHolyJudge(g,u)
  },
  // 审判刚放完就接神圣风暴。风暴放完、窗口快关了，先审判再放别的。审判能放时绝不拿风暴顶它
  want(g,u,s,t){
    const left=s.until-g.t;
    if(!(left>0)||!khPalFoe(u,t))return;
    const judge=khPalReady(u,'pl_judge')&&(!u.flags.seal||hasBuff(t,'seal',u.id)?.n>=3||u===g.player&&!!khReady(g,'pl_judge'));
    if(s.last==='pl_judge')return !judge&&khPalReady(u,'pl_storm')&&khStormTargets(g,u).length>0&&castSk(g,u,'pl_storm')==='ok';
    return judge&&left<2*GCD&&khPalCast(g,u,'pl_judge',t)
  },
  hud(g,u,s){
    const K=KH_OR_PAL.pair,hue='#ffb34a',left=Math.max(0,(s.until||0)-g.t),up=Math.round((khPalN(s,K.dmg)-1)*100);
    const lack=['pl_judge','pl_storm'].find(id=>!u.sk.includes(id));
    if(lack)return {label:'神将',value:'没带',fraction:0,hue,tip:'技能栏上没有'+SK[lack].n+'，两招互加用不出来。'};
    if(!left)return {label:'神将',value:'待发',fraction:0,hue,tip:'放出审判或神圣风暴，接下来 '+K.keep+' 秒内另一招伤害提高 '+up+'%。'};
    const next=s.last==='pl_judge'?'pl_storm':'pl_judge';
    return {label:next==='pl_storm'?'风暴':'审判',value:left.toFixed(1)+'秒',fraction:left/K.keep,t:left,hue,
      hot:khPalReady(u,next)?[next]:[],tip:SK[next].n+'伤害提高 '+up+'%，还剩 '+left.toFixed(1)+' 秒。'}
  }
});

/* —— 通用 · 曙光行者。冷却记在角色自己的冷却表里，倒下、换装、换区域都不重算，换场景和真团灭才清。 —— */
// 机制一下就超过满血的本来就活不成，带着永夜烙印踩中该躲的招也一样，都不救。直接判倒的团灭不经过这里
const khPalDoom=(g,u,d,o)=>!!(o.raw||o.av)&&(d>=u.hpMax||g.night?.brand>0&&!!(o.av||o.khTerror));
khOrDefine('paladinC',{
  lethal(g,u,s,src,d,o){
    const K=KH_OR_PAL.dawn,ally=khPalN(s,K.ally);
    if(u.cds[s.id]>0||khPalDoom(g,u,d,o))return;
    u.cds[s.id]=khPalN(s,K.cd);u.hp=1;
    for(const q of u.khSu?.debts||[])q.n=0;      // 套装缓着没扣的伤绕开所有盾，留着会马上再要一次命，一起免掉
    khOrShield(g,u,u,u.hpMax*khPalN(s,K.self),K.keep,'dawn',s);
    if(ally)for(const v of g.party)if(v!==u&&v.alive&&dist(u,v)<=K.near)khOrShield(g,u,v,v.hpMax*ally,K.keep,'dawn',s);
    khOrPulse(g,u,u,'dawn',u.khOrSh);
    return true
  },
  hud(g,u,s){
    const K=KH_OR_PAL.dawn,cd=Math.max(0,u.cds[s.id]||0),left=u.khOrShK==='dawn'&&u.khOrSh>0?Math.max(0,u.khOrShT-g.t):0;
    return {label:'曙光',value:left?left.toFixed(1)+'秒':cd?khPalSec(cd):'就绪',fraction:left?left/K.keep:1-Math.min(1,cd/khPalN(s,K.cd)),t:left||cd,
      hue:cd&&!left?'#a89a78':'#ffd070',
      tip:left?'刚躲过一劫，护盾还剩 '+left.toFixed(1)+' 秒。':cd?'还要 '+Math.ceil(cd)+' 秒才能再救一次。':'能救你一次。团灭招式和带着永夜烙印踩中的招救不了。'}
  }
});
