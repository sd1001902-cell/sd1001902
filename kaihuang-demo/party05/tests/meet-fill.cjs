'use strict';
// 测试和模拟专用的快速组队。游戏里只能自己挑人，这段不进入口网页。
// 用法：js.replace('return {open,apply,replace,chatSlots};',()=>meetOpen('roster,fill'))，补上的函数在集合石的闭包里运行。
const picks={tank:['warrior','paladin'],heal:['priest','priest'],dps:['mage','hunter','rogue','mage','hunter','rogue']};
// 职责、职业搭配仍优先。把整套收益、当前目标的熟练度与同行历史都算进来。
// 一次补位期间只计算一次同一个人的同一个主修，避免查每个空位都重排备装。
function readiness(q,m,cache){
  const key=khCrewKey(m.n,m.c,m.r)+'|'+m.sp;
  if(cache.has(key))return cache.get(key);
  const lv=q.D.lv,ks=!!q.ksDraft,k=khGuildOutfit(m,lv,ks);
  const bonus=khCrewBonus(khSuitCounts({cls:m.c,lv,eq:k.eq}));
  const a=khCrewProgress(k,lv);
  let xp=0;
  if(ks&&CH.keystone){
    const stone=CH.keystone, aff=ksAffixes(stone.lv);
    xp=aff.reduce((n,id)=>n+khCrewLevel(career(m).ksm?.[stone.dg+'_'+id]),0)/Math.max(1,aff.length);
  }else if(q.D.raid&&q.D.stages){
    const boss=q.D.stages[raidFrom(CH,q.id,q.heroic)]?.boss;
    if(boss)xp=crewRaidXP(m,boss);
  }
  const score=clamp(k.il-lv,-6,20)*.069+bonus*4.5+(a.core?.38:0)+.12*a.core+.13*a.common+xp*.065;
  cache.set(key,score);return score;
}
function fill(q) {
  const scores=new Map();
  const B=q.B, S=q.S;
  for(let i=0;i<B.length;i++){
    if(B[i])continue;
    const r=S[i].r, target=picks[r][S[i].i], count=c=>B.filter(a=>a&&a.c===c).length;
    let best=null,rank=-1e9;
    const together=B.map(z=>z&&!z.self&&khGuildPerson(z.id,z.n,z.c)).filter(Boolean);
    for(const p of q.pool){
      if(B.some(m=>same(m,p))||!jobs[r].includes(p.c))continue;
      const m={...p};
      if(role(m)!==r)m.sp=TREE[m.c].findIndex(t=>(t.role||'dps')===r);
      // 高装等旅人的筛选与默认主修都依赖姓名，容易连续选中同系治疗。
      // 英雄团补空位时尽量让两位同职业治疗互补。已入队的人和手选主修保持原样。
      if(q.heroic&&q.D.raid&&r==='heal'&&B.some(o=>o&&o.c===m.c&&o.sp===m.sp&&role(o)===r)){
        const other=TREE[m.c].findIndex((t,j)=>t.role===r&&j!==m.sp);
        if(other>=0)m.sp=other;
      }
      const score=(m.c===target?2:0)+(CREW_ROLE[m.c]===r?1:0)+(khInviteMine(p)?.65:0)+Math.min(1,(career(p).n||0)*.15)+(m.x??.58)*.93+readiness(q,m,scores)-count(m.c)*1.35+khLifeWeight(khGuildPerson(m.id,m.n,m.c),together,q.D.raid);
      if(score>rank){best=m;rank=score}
    }
    if(best)B[i]=best;
  }
}
module.exports=names=>'const picks='+JSON.stringify(picks)+';\n'+readiness+'\n'+fill+'\n  return {open,apply,replace,chatSlots,'+names+'};';
