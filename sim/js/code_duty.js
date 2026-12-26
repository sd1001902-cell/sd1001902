// 分工：打断、驱散、仇恨、治疗，整趟跑完记数。ARG={cells:[{dg,lv,cls,ti,mates,mode,mas,x,n:[从,到]}]}
let NOKICK=false;{const c0=castSk;castSk=function(g,u,id,loud,basic){if(NOKICK&&g&&u===g.player&&id===INTR_SK[u.cls])return 'cd';return c0.apply(this,arguments)}}
function duty9(o,i){
  const g=crew9({...o,s:i}),R={cast:0,cut:{},done:0,doneBy:{player:0,bots:0},dead:0,two:0,waste:0,kick:0,dot:0,dotT:0,dotCured:0,dotLost:0,pur:0,purBad:0,loose:0,mobT:0,die:0,wipe:0,over:0,heal:0,mis:0,longLoose:0};
  const manual=o.mode==='nokick';NOKICK=manual;
  const casts=new Map(),dots=new Map(),lo=new Map();let err='';
  const lim=o.lv?ksLimit(o.dg,o.lv):600;
  try{for(let k=0;k<30*lim*2.5&&!g.result;k++){

    const hadDot=new Set(g.party.filter(p=>p.alive&&hasBuff(p,'dot')).map(p=>p.id)),bc=new Map(g.units.filter(e=>e.team===1&&e.bc?.intr).map(e=>[e.id,e.bc]));
    const need=g.intr&&!g.intr.done;
    tickG(g);
    let kicks=0;
    for(const e of g.ev){
      if(e.k==='intr'){const u=g.byId[e.by];const key=u===g.player?'玩家':'队友';R.cut[key]=(R.cut[key]||0)+1;const c=casts.get(e.t);if(c)c.cut=1}
      if(e.k==='sk'){const u=g.byId[e.u];if(u?.team===0&&INTR_SK[u.cls]===e.id){R.kick++;kicks++;if(!bc.has(e.t)&&!g.ev.some(x=>x.k==='intr'&&x.by===e.u))R.waste++}
        if(u?.team===0&&e.id==='p_purify'){R.pur++;if(!hadDot.has(e.t))R.purBad++}}
      if(e.k==='die'&&g.byId[e.u]?.team===0)R.die++;
    }
    if(kicks>1)R.two++;
    g.ev.length=0;
    for(const [id,c] of casts){const e=g.byId[id];if(!e||!e.alive||e.bc!==c.bc){if(!c.cut){if(!e||!e.alive||e.stun>0)R.dead++;else if(c.fr>.9){R.done++;R.doneBy[c.who]++}else R.dead++}casts.delete(id)}else c.fr=e.bc.t/e.bc.dur}
    for(const e of g.units)if(e.team===1&&e.alive){if(e.bc?.intr&&!casts.has(e.id)){R.cast++;casts.set(e.id,{bc:e.bc,fr:0,who:g.intr?.eid===e.id?g.intr.who:'bots'})}
      if(e.combat&&e.kind==='mob'&&!e.reset&&g.tank?.alive){R.mobT++;const t=g.byId[e.target];if(t&&t!==g.tank&&t.team===0){R.loose++;lo.set(e.id,(lo.get(e.id)||0)+1);if(lo.get(e.id)===150)R.longLoose++}else lo.delete(e.id)}}
    for(const p of g.party){const b=p.alive&&hasBuff(p,'dot');if(b){R.dotT++;if(!dots.has(p.id)){dots.set(p.id,b);R.dot++}}else if(dots.has(p.id)){const b0=dots.get(p.id);if(p.alive&&b0.t>.1)R.dotCured++;else R.dotLost++;dots.delete(p.id)}}
    if(g.state==='wipe'){if(++R.wipe>=6)break;retryStage(g)}
  }}catch(e){err=String(e.stack||e).split('\n').slice(0,5).join(' | ')}
  for(const u of g.party)if(u!==g.player)R.mis+=(u.mis?.hit||0)+(u.mis?.gap||0)+(u.mis?.intr||0)+(u.mis?.pull||0);
  const M={};for(const u of g.party)if(u!==g.player&&u.mis)for(const k in u.mis)M[k]=(M[k]||0)+u.mis[k];
  const T=g.t;
  return {...R,misk:M,t:+T.toFixed(0),lim,res:g.result||g.state,inT:g.ks?.res?.inTime?1:0,err,hp:g.party.map(u=>[nm9(g,u),Math.round(u.dmg/T),Math.round(u.heal/T),Math.round((u.taken||0)/T)])};
}
if(!A9.fz)for(const c of A9.cells||[])for(let i=c.n[0];i<c.n[1];i++){let r;try{r=duty9(c,i)}catch(e){r={err:String(e.stack||e).split('\n').slice(0,5).join(' | ')}}out(JSON.stringify({c:{...c,n:undefined},i,...r}))}
