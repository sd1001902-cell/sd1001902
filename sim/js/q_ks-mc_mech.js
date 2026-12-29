// 单打一个首领，指定哪一招不处理。ARG={fights:[{dg,zone,lv,gear,hide:[..],who,n}]}
let HD=null;const hid=(u,k)=>HD&&HD.on&&HD.k.has(k)&&(HD.who==='all'||HD.who==='me'&&u===G.player);
const swapAll=(L,f)=>{const o=L.map(([a,k])=>a[k]);L.forEach(([a,k,v])=>a[k]=v);try{return f()}finally{L.forEach(([a,k],i)=>a[k]=o[i])}};
function hideL(g,u){const L=[],B=g.boss;const H=k=>hid(u,k);
  if(H('fix')&&B)L.push([B,'fix',null]);if((H('pcharge')||H('los'))&&B?.bc&&(B.bc.id==='pcharge'&&H('pcharge')||B.bc.id==='los'&&H('los')))L.push([B,'bc',null]);
  if(H('pads'))L.push([g,'pads',[]]);if(H('beam'))L.push([g,'beam',null]);if(H('marks'))L.push([g,'marks',[]]);if(H('half'))L.push([g,'half',null]);
  if(g.m4)for(const [k,s] of [['mir','mir'],['beam4','beam'],['chain4','chain'],['dive','dive']])if(H(k))L.push([g.m4,s,null]);
  if(g.m5)for(const [k,s,v] of [['ring','ring',null],['bone','bone',null],['shell','shell',null],['foam','foam',[]],['mark','mark',null]])if(H(k))L.push([g.m5,s,v]);
  if(g.m5&&H('tide')){L.push([g.m5,'tide',null],[g.m5,'base',0])}
  if(g.m6)for(const [k,s,v] of [['still','still',null],['trail','trail',null],['seal','seal',null],['fire','fire',[]]])if(H(k))L.push([g.m6,s,v]);
  if(g.m6&&H('flank'))for(const e of g.m6.us)if(e.m6fl)L.push([e,'m6fl',null]);
  return L}
{const f=mechDuty;mechDuty=(g,u)=>{if(!HD)return f(g,u);const L=hideL(g,u),z=hid(u,'soak')?g.zones.filter(z=>z.kind==='soak').map(z=>[z,'kind','x9']):[];return swapAll(L.concat(z),()=>f(g,u))}}
{const f=mech2Target;mech2Target=(g,u,...a)=>hid(u,'twins')||hid(u,'orbs')?null:f(g,u,...a)}
{const f=mech4Target;mech4Target=(g,u,...a)=>hid(u,'mir')?null:f(g,u,...a)}
{const f=mech5Target;mech5Target=(g,u,...a)=>hid(u,'foam')?null:f(g,u,...a)}
{const f=wantIntr;wantIntr=(g,u)=>hid(u,'intr')?null:f(g,u)}
{const f=botAI;botAI=(g,u,dt)=>{if(!HD||u.team!==0)return f(g,u,dt);if(hid(u,'adds'))g.addsT=g.t;const Z=hid(u,'dodge')?g.zones.filter(z=>z.team===0&&z.kind!=='soak'):[];for(const z of Z)z.team=9;try{return f(g,u,dt)}finally{for(const z of Z)z.team=0}}}
let DM=null;{const f=dealDmg;dealDmg=(g,src,tg,amt,o)=>{if(!DM||tg.team!==0||tg.kind==='pet'||!tg.alive||src&&src.team===0)return f(g,src,tg,amt,o);
  const h=Math.max(0,tg.hp)+(tg.shield||0);let key=o?.khN||(o?.melee?'普攻':'');if(!key){for(let j=g.ev.length-1;j>=0;j--){const k=g.ev[j].k;if(/^(ks(Boom|Scream|GuardHit|High)|m4|m5|m6|pad|los|wail|half|brand|orb|soak|beam|shock)/.test(k)){key=k;break}}}
  const r=f(g,src,tg,amt,o),d=Math.max(0,h-Math.max(0,tg.hp)-(tg.shield||0))/tg.hpMax;const q=DM[key]||(DM[key]=[0,0,0]);q[0]+=d;q[1]++;if(!tg.alive)q[2]++;return r}}
function fight(o,i){
  const {g}=build({...o,mode:'auto',ride:0,wk:i},i),q=g.tw,b=q.bossGroups,j=b[o.zone],a=khAtlas(g);g.ks.aff=(o.aff||[]).slice();g.ks.has={};for(const x of g.ks.aff)g.ks.has[x]=1;
  for(const z of [7,12])if(z!==o.zone&&o.zone===15){q.beaten[b[z]]=true}
  for(let k=g.units.length-1;k>=0;k--){const e=g.units[k];if(e.team===1&&e.twIdx!==j){g.units.splice(k,1);delete g.byId[e.id]}}
  for(let k=0;k<groups.length;k++)if(k!==j){q.loaded.delete(k);q.packs[k]=[];if(groups[k][3])q.beaten[k]=true}
  const B=q.packs[j].find(e=>e.kind==='boss'),pt=[plane(B)[0],plane(B)[1]+150];g.party.forEach((u,k)=>{const [x,y]=twNear(g,pt[0]+[0,-60,60,-110,110][k],pt[1]+[0,24,24,40,40][k]);const w=unproj(x,y);u.x=u.px=w.x;u.y=u.py=w.y;if(u.pet)Object.assign(u.pet,{x:u.x,y:u.y,px:u.x,py:u.y})});
  g.ks.go=true;g.ks.t0=g.t;HD=o.hide?.length?{k:new Set(o.hide),who:o.who||'all',on:1}:null;DM={};const E={},t0=g.t;let st=0,enr=0,dead=0,first=0,low=1;
  for(let t=0;t<30*(o.max||330)&&g.state==='play'&&!q.beaten[j];t++){
    if(!B.combat&&t%15===0&&!q.beaten[j])a.target(B);tickG(g);twContext(g);
    for(const e of g.ev){if(e.k==='die'&&g.party.some(u=>u.id===e.u)){dead++;if(!first)first=g.t-t0}if(e.k==='enrage')enr=Math.round(g.t-t0);if(/^(ks|m4|m5|m6|pad|los|wail|half|brand|twin|swap|orb|veil|soak|fix|beam|pcharge|crash|charge|shock|intr|adds|summon|frenzy|stun)/.test(e.k)&&e.k!=='ksSup')E[e.k]=(E[e.k]||0)+1}
    metaEvents();g.ev.length=0;if(!B.combat&&st===0&&t>600)break;if(B.combat)st=1;if(t%30===0&&st)low=Math.min(low,g.party.reduce((s,u)=>s+(u.alive?u.hp/u.hpMax:0),0)/5)}
  const T=g.t-t0,D={};for(const k in DM){const [x,n,d]=DM[k];if(x>.05)D[k]=[+x.toFixed(2),n,d]}HD=null;DM=null;
  return {dg:o.dg,z:o.zone,mob:B.mob,lv:o.lv,gear:o.gear,hide:(o.hide||[]).join('+'),who:o.who||'all',tag:o.tag||'',i,win:q.beaten[j]?1:0,st:g.state,start:st,t:Math.round(T),dead,first:Math.round(first),low:+low.toFixed(2),enr,hp:B.hpMax,left:+(B.hp/B.hpMax).toFixed(2),D,E};
}
for(const o of A.fights)for(let i=o.from||0;i<(o.from||0)+(o.n||1);i++){try{out(JSON.stringify(fight(o,i)))}catch(e){HD=null;DM=null;out(JSON.stringify({fail:1,dg:o.dg,z:o.zone,hide:o.hide,i,e:String(e.stack||e).slice(0,500)}))}}
