// 自然打一场：交接统计、重叠、死亡、耗时
const AN=JSON.parse(ARG);
for(const c of AN.cells){for(let i=c.n[0];i<c.n[1];i++){try{
  const id=c.id,{g,b,dg}=mkScene(id,{i,gear:c.gear,heroic:c.heroic!==false,master:c.master??8,cls:c.cls,ti:c.ti});
  const isN=dg==='night';let jobs=[],cur=null,wall=0,ov={},loose=0,gap=[];const st0={};let last=null,maxN=0;
  const main=()=>{const n=g.night,s=g.bp,m=g.m7;const a=[];
    if(n){if(n.cast)a.push('读'+(n.cast.kind||n.cast.k||''));if(n.chase)a.push('追');if(n.head)a.push('头');if(n.court?.event)a.push('事'+n.court.event.k);if(n.court?.support)a.push('补'+n.court.support.kind);if(n.tr?.list?.length)a.push('压'+(n.tr.list[0].key||''))}
    if(s){for(const k of ['ram','fall','jump','wave','roar','dive','shake','chain','song','duel','fog','cart','back','go','belly','drum','wind','dig','cast','scorch','purge','resonance','chase','pounce','arid','post'])if(s[k])a.push(k);if(s.landPlan?.event)a.push('场')}
    if(g.r3?.spread)a.push('凶顽');if(g.yd?.twin)a.push('齐啄');if(g.yd?.gaze)a.push('四目');if(g.yd?.sludge)a.push('喷泥');if(g.yd?.scream)a.push('自号');if(g.khDuty?.wave)a.push('震');return a};
  const r=battle(g,b,{play:'bot',cap:c.cap||700,onTick:()=>{
    const j=jobOf(g);const t=+(g.t-b.combatT).toFixed(1);
    if(j&&!cur){cur={k:j.k,t,hp:Math.round(100*(g.bp?.all?g.bp.all.reduce((v,e)=>v+(e.alive?e.hp:0),0)/g.bp.all.reduce((v,e)=>v+e.hpMax,0):b.hp/b.hpMax)),ov:{},s0:{...statOf(g)},ph:j.q.phase??j.q.stage};jobs.push(cur)}
    if(cur){for(const a of main())cur.ov[a]=(cur.ov[a]||0)+1;
      if(!j){cur.d=+(t-cur.t).toFixed(1);const s=statOf(g);cur.r={};for(const k of ['covered','breach','saved','unresolved','backups','taken','salvaged','missedFang','cover'])if((s[k]||0)!==(cur.s0[k]||0))cur.r[k]=(s[k]||0)-(cur.s0[k]||0);delete cur.s0;cur=null}}
  }});
  for(const q of jobs){delete q.s0;q.ov=Object.fromEntries(Object.entries(q.ov).filter(([,v])=>v>9).map(([k,v])=>[k,+(v/30).toFixed(1)]))}
  out(JSON.stringify({nat:1,id,h:c.heroic!==false?1:0,gear:c.gear||'同',cls:(c.cls||'mage')+(c.ti??2),i,win:r.win,t:r.t,hp:r.hp,d:r.deaths,why:g.bpWhy||g.night?.reason||(r.reason==='团灭'?'':r.reason),reason:r.reason,first:r.first,dead:r.dead.slice(0,10),jobs,strk:g.bp?.strikes||0,f:r.miss?.faults||0,err:r.err||undefined,nan:r.nan||undefined,lim:g.khDuty?.rage?.limit||0,enr:r.enr}));
}catch(x){out(JSON.stringify({nat:1,id:c.id,i,fail:String(x.stack||x).slice(0,500)}))}}}
