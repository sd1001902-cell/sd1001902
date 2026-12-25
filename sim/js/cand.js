// 刚满级的人打开集合石，看得到哪些人、装备多好。ARG={worlds:12}
loadGame();SND_ON=false;const A=JSON.parse(ARG||'{}'),D0=[...disk.entries()];
const st=L=>{L=L.slice().sort((a,b)=>a-b);const q=p=>L[Math.min(L.length-1,Math.floor(L.length*p))];return {n:L.length,min:q(0),p25:q(.25),mid:q(.5),p75:q(.75),max:L.at(-1)}};
for(let w=0;w<(A.worlds||8);w++){
  disk.clear();for(const [k,v] of D0)disk.set(k,v);reseed(9001+w*7919);clock.now=new Date('2027-01-04T19:30').getTime();loadGame();G=null;SAVE.chars.length=0;
  const ch=outfit('T0',['mage','warrior','paladin','priest'][w%4],w%4===0?1:w%4===1?2:0);ch.name='检查员';ch.lv=LV_CAP;ch.qd.q11=1;addChar(ch);CH=ch;socWorld();ksEnsure(CH);
  for(const wk of A.weeks||[0,4,10]){
    clock.now=new Date('2027-01-04T19:30').getTime()+wk*7*864e5;socWorld();
    // 世界里同阵营满级的人
    const P=SAVE.soc.P.filter(p=>p.f===CH.fac&&socLv(SAVE.soc,p,socNow())>=LV_CAP),il=P.map(p=>khGuildIl(khWorldEq(p,LV_CAP,p.kit)));
    out(JSON.stringify({w,wk,k:'world',me:charStats(CH).il,...st(il)}));
    for(const dg of ['youdu','tianqing','night']){const q={drafts:{},preferred:{},faces:new Map(),heroic:false};MEET.roster(q,dg,0);
      const by={};for(const m of q.pool)(by[m.src||'?']||=[]).push(+m.il.toFixed(1));
      out(JSON.stringify({w,wk,k:dg,...st(q.pool.map(m=>+m.il.toFixed(1))),hi52:q.pool.filter(m=>m.il>=52).length,by:Object.fromEntries(Object.entries(by).map(([k,v])=>[k,[v.length,Math.min(...v),Math.max(...v)]]))}))}
  }
}
