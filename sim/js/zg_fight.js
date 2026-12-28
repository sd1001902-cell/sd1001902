// 用真实走出来的角色打同级怪。ARG={lib:1,f:[{fac,cls,ti,seed,side}]}
const toastL=[];{const t0=toast;toast=(s,...a)=>{toastL.push(s);return t0(s,...a)}}
const st=n=>{for(let i=0;i<n;i++){NOW+=TICK;clock.now+=TICK*1000;const g=G;tickG(g);metaEvents();if(G!==g)return;drainEvents(G);G.ev.length=0;if(G.tick%6===0)slowTick()}};
const ZL=l=>{const L=Object.values(Ridge.QPts).filter(p=>l>=30?p.id[0]==='g':p.id[0]==='s').sort((a,b)=>Math.abs(a.lv-l)-Math.abs(b.lv-l));return L[0].id};
async function putChar(snap,z){if(G?.ridge)RQ.leave();G=null;SAVE.chars.length=0;const c=JSON.parse(snap);c.last=clock.now;SAVE.chars.push(c);SAVE.cur=0;CH=c;c.ridgeV1||={main:0,rewards:{},visits:{}};c.ridgeV1.track='';pickChar(0);enterCity();await flush();
 CH.ridgeV1.main=z[0]==='g'?40:20;CH.ridgeV1.journey=undefined;CH.ridgeV1.visits={...CH.ridgeV1.visits,s18:1};const w0=await Journey.warp(z[0]==='g'?'zhuolu':'youshan');await flush();if(!G?.ridge)throw Error('进不去 '+z+' '+CH.lv+' '+w0+' '+Journey.canWarp('youshan')+' '+SCREEN+' '+toastL.slice(-2));uiShow('');PAUSED=false;RQ.setup(z);await flush();khSetMode(1);st(3)}
function duel(list,mode,form,max=90){const P=G.player;P.hp=P.hpMax;P.res=CLS[P.cls].res.n==='怒气'?0:P.resMax;P.buffs.length=0;for(const k in P.cd||{})P.cd[k]=0;
 for(const e of G.units)if(e.team===1&&!list.includes(e)){e.x=e.px=e.hx=-4000;e.y=e.py=e.hy=3900;e.combat=false;e.wildPoint=null;e.aggro=0}
 if(form){if(!RB.form||RB.form!==form){RB.leave();RB.enter(form)}}else if(RB.form)RB.leave();
 khSetMode(mode);const t0=G.t;let low=1;for(const e of list)engage(G,e,P);P.target=P.pick=G.input.target=list[0].id;let n=0;
 while(P.alive&&list.some(e=>e.alive&&e.hp>0)&&n++<max/TICK){if(form){const L=list.filter(e=>e.alive).sort((a,b)=>dd(a,P)-dd(b,P));const e=L[0];if(e){const d=dd(e,P);if(d>95){G.input.mx=(e.x-P.x)/d;G.input.my=(e.y-P.y)/d}else G.input.mx=G.input.my=0;P.target=e.id;RQ.beastAction(1)}}st(1);low=Math.min(low,P.hp/P.hpMax)}
 G.input.mx=G.input.my=0;const r=[+(G.t-t0).toFixed(1),+(1-low).toFixed(2),P.alive?0:1,list.filter(e=>e.alive).length];if(!P.alive)st(130);return r}
function mob(id,type,k){const p=RQ.spawn(id),P=G.player;const q=Ridge.QGeo.snap(P.x+150*Math.cos(k*1.3),P.y+110*Math.sin(k*1.3));const e=RQ.enemy(id,type,432,208);e.x=e.px=e.hx=q.x;e.y=e.py=e.hy=q.y;return e}
const med=a=>{a=a.slice().sort((x,y)=>x-y);return a[a.length>>1]};
async function fights(o){const R=await life({to:40,maxh:o.mh||4,side:1,seed:1,auto:2,ti:0,...o});const O={fac:o.fac,cls:o.cls,ti:o.ti,T:R.T,rows:[]};
 for(const l of [20,25,30,35,39,40]){const sn=R.snaps[l];if(!sn)continue;const z=ZL(l),types=l>=30?['wolf','cihao','silou','chebing','jiajiao']:['xuanhu','ershu','qique','xuanbao','chishu'];
  await putChar(sn,z);const il=charStats(CH).il;const row={lv:CH.lv,il,hp:G.player.hpMax};
  const one=mode=>{const T=[],H=[];let D=0;for(let i=0;i<8;i++){const r=duel([mob(z,types[i%5],i)],mode);T.push(r[0]);H.push(r[1]);D+=r[2]}return [med(T),med(H),Math.max(...H),D]};
  row.auto=one(2);row.basic=one(1);
  for(const n of [3,6]){let D=0,T=[],H=[],W=0;for(let i=0;i<3;i++){const r=duel(Array.from({length:n},(_,k)=>mob(z,types[(i+k)%5],k)),2);T.push(r[0]);H.push(r[1]);D+=r[2];W+=r[3]>0}row['x'+n]=[med(T),Math.max(...H),D]}
  const el=l<30?['baishou','wulie','fengjun']:['huier','leisi'];row.el={};for(const e of el){Ridge.Journey.install();const r=duel([mob(z,e,1)],2,'',180);row.el[e]=r}
  if(l>=30){row.bf={};for(const f of ['rhino','tiger','ape']){CH.ridgeV1.main=40;const a=[],b=[];for(let i=0;i<3;i++)a.push(duel([mob(z,types[i%5],i)],1,f));const m=duel(Array.from({length:4},(_,k)=>mob(z,types[k%5],k)),1,f);row.bf[f]=[med(a.map(x=>x[0])),med(a.map(x=>x[1])),a.reduce((s,x)=>s+x[2],0),m]}const m=duel(Array.from({length:4},(_,k)=>mob(z,types[k%5],k)),2);row.h4=m}
  O.rows.push(row)}
 // 站着开全自动刷 10 分钟
 O.grind=[];for(const l of [20,30,35]){const sn=R.snaps[l];if(!sn)continue;const L=Object.values(Ridge.QPts).filter(p=>(l>=30?'g':'s')===p.id[0]).sort((a,b)=>Math.abs(a.lv-l)-Math.abs(b.lv-l));const z=(L.find(p=>['s04','s05','g03','g04','g07','g10'].includes(p.id))||L[0]).id;await putChar(sn,z);khSetMode(2);let x0=0,mx=0,de=0,dead=false;const lv0=CH.lv,k0=CH.kills;const gx=gainXp;let got=0;gainXp=(c,v)=>{const r=gx(c,v);got+=r.v;return r};
  for(let i=0;i<600/TICK;i++){st(1);if(i%5===0){mx=Math.max(mx,G.units.filter(e=>e.team===1&&e.alive&&e.combat).length);if(!G.player.alive&&!dead){dead=true;de++}else if(G.player.alive)dead=false}}gainXp=gx;O.grind.push([l,z,Ridge.QPts[z].lv,'杀',CH.kills-k0,'经验每时',got*6,'升一级需分钟',+(xpNeed(l)/(got/10)).toFixed(0),'最多同时',mx,'死',de])}
 return O}
(async()=>{for(const o of A.f){try{out('FT '+JSON.stringify(await fights(o)))}catch(e){out('ERR '+String(e.stack).slice(0,900))}}})();
