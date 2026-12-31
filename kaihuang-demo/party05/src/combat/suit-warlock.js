/* 术士两系的套装。文案在 gear/suits.js，力度走 KH_SUIT_K。
   折磨数剥魂，召唤数号令，都是玩家看得见、能预期的次数，没有随机。追加伤害不回魄，不推进噬魂计数，也不触发生魂反馈。
   peel(目标) 剥下一道生魂；devour(目标) 吞魂；beat(目标) 抽魂一拍；order(目标,三兽齐) 下令；burst() 开爆发。由 combat/warlock.js 调。 */
const KH_V2_WARLOCK=(()=>{
  const up=khSuUp, foe=(g,t)=>khOrFoe(t)&&t.combat?t:null;
  const count=(s,k,n)=>{s[k]=((s[k]||0)+1)%n;return !s[k]};
  // 不暴击的一下值多少：已含进攻属性、主修、易伤和秘境修正，排队打出时不再乘
  function base(g,u,t,dmg,from,extra){
    let v=dmg*u.pow*(u.dmgK||1)*heroMul(g,u,t,{khV2Base:true,khFrom:from,...extra})*(1+(g.pb.w_shout>0?.05:0)+(g.pb.h_horn>0?.02:0));
    if(t.kind==='boss')v*=(t.guardK>0?t.guardK:1)*(t.vulnT>0?t.vulnK:1);
    if(t.m7k>0)v*=t.m7k;
    if(t.m6fl)v*=m6FlankK(t,u);
    if(g.ks)v*=ksFoeK(g,u,t,{});
    return hasBuff(t,'wall')?v*.5:v;
  }
  const curse=(g,u,t,id)=>{
    const D=WL_CURSE[id],b=hasBuff(t,id,u.id);
    return base(g,u,t,D.dmg*(1+.03*khWlN(u,'wl_curse'))*(id==='wl_pain'?(1+D.grow*(b?.g||0))*(1+skb(u,id,'dmg')):1),id,{khPeriodic:id});
  };
  function splash(g,u,t,d,n=6){
    khSuQueue(g,u,t,d,n);
    for(const v of khOrFoes(g,t.x,t.y,125,t))khSuQueue(g,u,v,d*.5,n);
  }
  function eclipse(g,u,s,t){
    const all=khWlSpreadOf(u,t).reduce((n,b)=>n+curse(g,u,t,b.id),0);
    if(!all)return;
    splash(g,u,t,all*4);khV2Proc(g,u,t,{dur:1.6});
  }
  function mul(g,u,s,t,o,id){
    const [,a,b,c]=s.c;let v=1;
    if(s.key==='warlock0'){
      const cu=WL_CURSE[id],drain=id==='wl_drain';
      if(drain&&a>=2)v*=up(s,1,.12);
      if((id==='wl_pain'||id==='wl_soul')&&b>=2)v*=up(s,2,.15);
      if((cu||drain)&&c>=2)v*=up(s,3,.16);
      if(cu&&c>=4&&s.sore>g.t)v*=up(s,3,.12);
      return v;
    }
    const order=id==='wl_order',bolt=id==='wl_bolt',beast=!!o.khBeast;
    if(a>=2)v*=bolt?up(s,1,.15):id==='wl_beast'?up(s,1,.08):1;
    if(b>=2&&order)v*=up(s,2,.15);
    if(b>=4&&order&&o.khBeast==='qi')v*=up(s,2,.25*(u.wl.beasts.length-1));
    if(c>=2&&(beast||bolt))v*=up(s,3,.16);
    if(c>=4&&beast&&s.flameEnd>g.t)v*=up(s,3,.04*(s.flame||0));
    return v;
  }
  function hit(g,u,s,t,d,crit,o,id){
    const [,a,b,c]=s.c;
    if(s.key==='warlock0'){
      if(a>=4&&WL_CURSE[id]&&o.khPeriodic&&s.lit>0&&t.id===u.target){s.lit--;khSuQueue(g,u,t,d*.6,4)}
      return;
    }
    if(id==='wl_beast'){
      if(a>=4&&s.rage>g.t)khSuQueue(g,u,t,d*.3,4);
      if(c>=6&&s.night>g.t)khSuQueue(g,u,t,d*.6,6);
    }
    if(b>=6&&id==='wl_order'&&o.khBeast==='qi'&&o.khWlAll&&!o.khWlQuake){splash(g,u,t,d*.8);khV2Proc(g,u,t)}
  }
  function peel(g,u,s,t){
    const [,a,b,c]=s.c;
    if(a>=4)s.lit=3;
    if(a>=6&&count(s,'ghosts',3)){splash(g,u,t,base(g,u,t,KH_WL.drain.dmg*(1+skb(u,'wl_drain','dmg')),'wl_drain')*3);khV2Proc(g,u,t)}
    if(b>=6&&count(s,'wells',2)){
      const w=s.well;
      s.well={tid:t.id,end:g.t+6,next:w&&w.end>g.t?w.next:g.t+1};khV2Proc(g,u,t,{dur:6});
    }
    if(c>=6&&count(s,'moons',4))eclipse(g,u,s,t);
  }
  // 吞魂之后 8 秒，蚀月的加成
  function devour(g,u,s){if(s.c[3]>=4)s.sore=g.t+8}
  function beat(g,u,s,t){
    if(s.c[2]>=4&&khWlSpreadOf(u,t).length===3)khSuQueue(g,u,t,curse(g,u,t,'wl_soul')*.7,4);
  }
  function order(g,u,s,t){
    const [,a,,c]=s.c;
    if(a>=4)s.rage=g.t+5;
    if(a>=6&&count(s,'cats',3)){splash(g,u,t,base(g,u,t,KH_WL.order.qi,'wl_order',{khBeast:'qi'})*.9);khV2Proc(g,u,t)}
    if(c>=4){s.flame=Math.min(4,(s.flameEnd>g.t?s.flame||0:0)+1);s.flameEnd=g.t+12}
    if(c>=6&&count(s,'calls',4))night(g,u,s);
  }
  function night(g,u,s){s.night=g.t+8;khV2Proc(g,u,g.byId[u.target],{dur:8})}
  function burst(g,u,s){
    if(s.c[3]<6)return;
    if(s.key==='warlock1')return night(g,u,s);
    const t=foe(g,g.byId[u.target]);if(t)eclipse(g,u,s,t);
  }
  function tick(g,u,s){
    const [,a,b,c]=s.c,w=s.well;
    if(w){
      const t=foe(g,g.byId[w.tid]);
      while(t&&w.next<=g.t+1e-7&&w.next<=w.end+1e-7){w.next++;splash(g,u,t,curse(g,u,t,'wl_soul')*1.2)}
      if(w.end<=g.t||!t)s.well=null;
    }
    if(s.flameEnd<=g.t)s.flame=0;
    const n=u.flags.khSu6;if(!n)return;
    const r=s.key==='warlock0'?n===1?[s.ghosts,3,'灯鬼']:n===2?[s.wells,2,'沉渊']:[s.moons,4,'月蚀']
      :n===1?[s.cats,3,'鬼豹']:n===2?[u.wl.beasts.length-1,2,'唤潮']:[s.calls,4,'夜兽'];
    khV2Gauge(u,r[0]||0,r[1],r[2]);
  }
  return {mul,hit,peel,devour,beat,order,burst,tick};
})();
