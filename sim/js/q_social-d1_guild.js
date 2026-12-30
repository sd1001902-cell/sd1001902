// 公会：建会、每天批准申请，跑几周。看人数、等级、装等、秘境层、团本进度、橙装、忠诚、离线团胜率、日报文字
const ch=mk(A.cls||'mage',{gear:A.gear||'T1',lv:A.lv||40,fac:A.fac||'seal',fresh:A.fresh});
G=null;const W=socWorld();guildNew(ch,'同舟',2,1);const g=ch.guild;
if(A.first)khAutoState(g).first=true;if(A.rule)khAutoState(g).rule=A.rule;
if(A.known)for(const dg of KH_AUTO_RAIDS)for(const b of socBosses(dg))ch.dg[b]=1;
const start=new Date(clock.now);start.setHours(0,0,0,0);
const med=a=>{a=a.slice().sort((x,y)=>x-y);return a.length?a[Math.floor(a.length/2)]:null};
const DAYS=A.days||56;let applied=0,acc=0,rep=[];const seen=new Set();const why={};const boss={};let fightText=new Set();
const cap0=W.P.filter(p=>p.f===ch.fac&&p.L>=40).length;
const rows=[];const t0=realNow();
for(let d=1;d<=DAYS;d++){
  for(const h of A.hours||[20,22.1]){clock.now=start.getTime()+d*DAY+h*HR;socTick();khRelTick(W,socNow());
    const l=(g.app&&g.app.d===socDayN(socNow())?g.app.list:[]).slice();applied+=l.length;
    if(A.accept!==0)for(const a of l){if(guildFull(g))break;if(A.capOnly&&W.P[a.i].L<40){guildReject(ch,a.i);continue}if(khInviteApprove(a.i))acc++}
    KH_LIFE_POLL.delete(W);clock.now+=61e3;socTick();
  }
  for(const r of g.auto?.reports||[]){const k=r.t;if(seen.has(k))continue;seen.add(k);const w=r.fights.filter(f=>f.win).length;rep.push({d,dg:r.dg,hero:!!r.heroic,win:w,n:r.fights.length,why:r.why,team:r.team.length,guest:r.team.filter(u=>u.guest).length});
    for(const f of r.fights){const b=(r.heroic?'英雄 ':'')+f.boss;(boss[b]=boss[b]||[0,0,0]);boss[b][0]++;if(f.win)boss[b][1]++;boss[b][2]+=f.tries.length}
    if(!r.fights.length)why[r.why.replace(/\d+/g,'N')]=(why[r.why.replace(/\d+/g,'N')]||0)+1}
  if(d%7===0||d===1){const mem=g.mem.map(m=>[m,W.P[m.i]]),full=mem.filter(([m,p])=>p.L>=40);
    const pr=full.map(([m,p])=>khCrewProgress(p.kit||{},40));
    const world=W.P.filter(p=>p.f===ch.fac&&p.L>=40&&!socInMyGuilds(p.i));
    rows.push({d,mem:g.mem.length,lv:guildLv(g),pts:g.pts,cap:full.length,il:med(full.map(([m,p])=>khGuildIl(p.kit?.eq||{}))),ilMax:full.length?Math.max(...full.map(([m,p])=>khGuildIl(p.kit?.eq||{}))):0,
      ks:med(full.map(([m,p])=>p.train?.ks||0)),ksBest:med(pr.map(x=>x.best)),ksMax:pr.length?Math.max(...pr.map(x=>x.best)):0,core:pr.filter(x=>x.core).length,core3:pr.filter(x=>x.core>=3).length,common:pr.filter(x=>x.common).length,
      trust:med(g.mem.map(m=>khLifeTrust(m))),low:g.mem.filter(m=>khLifeTrust(m)<36).length,cleared:(g.auto?.cleared||[]).length,hero:(g.auto?.heroCleared||[]).length,
      wIl:med(world.map(p=>socIl(p,40))),wBest:med(world.map(p=>ksPeep(W,p,socNow())?.best||0)),wCap:world.length,wCore:world.filter(p=>khCrewProgress(p.kit||{},40).core).length,P:W.P.length,saveKB:Math.round(JSON.stringify(SAVE).length/1024),socKB:Math.round(JSON.stringify(SAVE.soc).length/1024),gKB:Math.round(JSON.stringify(g).length/1024)})}
}
jl({arg:A,ms:realNow()-t0,cap0,applied,acc,rows,raids:rep.length,byDg:rep.reduce((o,r)=>{const k=(r.hero?'英雄 ':'')+(r.dg||'没成团');const x=o[k]||(o[k]={n:0,win:0,full:0,guest:0});x.n++;x.win+=r.win;x.guest+=r.guest;if(r.n&&r.win===r.n)x.full++;return o},{}),why,boss});
if(A.dump){for(const r of rep.slice(-A.dump))out('R',r.d,r.dg,r.hero?'英雄':'','胜',r.win+'/'+r.n,r.why);for(const c of (g.chronicle||[]).slice(0,A.dump))out('C',fmt(c.t),c.x);for(const m of (g.log||[]).slice(-A.dump))out('G',fmt(m.t),m.s>=0?W.P[m.s].n:'系统',m.x)}
