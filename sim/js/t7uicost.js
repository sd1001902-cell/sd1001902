// t7ui：同一批战斗，新旧两版各跑前 90 秒，量每一拍的纯计算耗时（不画图）
loadGame();
const A9=JSON.parse(ARG),DISK9=[...disk.entries()];
const clean9=()=>{disk.clear();for(const [k,v] of DISK9)disk.set(k,v);reseed(4111);loadGame();G=null};
function drive9(g,b){const p=g.player;if(!p.alive||!b.combat)return;if(['wolf','stone'].includes(g.night?.cast?.kind))dutyHold(p);botAI(g,p,TICK);if(g.tick%30===0&&g.khDuty)khRaidActive(g);
  if(g.t-b.combatT>1&&!(p.cds[p.sk[SK_SLOTS]]>0))g.input.press.push(SK_SLOTS);g.input.mx=p.mx;g.input.my=p.my}
function cost9(o,sec){
  clean9();const {dg,boss,gear='T3',heroic=true,cls='mage',ti=1,i=0,master=6}=o;
  reseed(1000+i*37);team(dg,{heroic,gear,crewGear:gear,cls,ti});CH.crewMem={};delete CH.khReview;
  const a=khOrangeId(cls,ti),c=khOrangeComId(cls);CH.khOrT={};CH.eq[ITEM[a].slot]=a;CH.khOrT[a]=1;CH.eq[ITEM[c].slot]=c;CH.khOrT[c]=1;
  const seed=45119+i*1911;reseed(seed);const g=startRaid(dg,boss,seed,{heroic,master}),b=toBoss(g,boss);pull(g,b);
  for(let k=0;k<60&&!b.combat;k++){tickG(g);crewEvents(g);g.ev.length=0}
  const L=[],t0=g.t;let evn=0,ai=0,dead=0;const c0=process.cpuUsage(),w0=process.hrtime.bigint();
  while(g.t-t0<sec&&g.state==='play'&&b.alive){const h=process.hrtime.bigint();drive9(g,b);const h1=process.hrtime.bigint();tickG(g);L.push(Number(process.hrtime.bigint()-h1)/1000);ai+=Number(h1-h)/1000;
    if(g.ev.length&&g.state==='play'&&b.alive)crewEvents(g);evn+=g.ev.length;dead+=g.party.filter(u=>!u.alive).length;g.ev.length=0}
  const c1=process.cpuUsage(c0),w=Number(process.hrtime.bigint()-w0)/1000,n=L.length;L.sort((x,y)=>x-y);
  return {b:boss,i,n,cpu:Math.round((c1.user+c1.system)/n),tick:Math.round(L.reduce((x,y)=>x+y,0)/n),p50:Math.round(L[n>>1]),p95:Math.round(L[Math.floor(n*.95)]),p99:Math.round(L[Math.floor(n*.99)]),max:Math.round(L[n-1]),me:Math.round(ai/n),ev:+(evn/n).toFixed(2),dead:+(dead/n).toFixed(2),win:!b.alive,st:g.state}
}
cost9({...A9.cells[0],i:99},60);   // 预热
for(const c0 of A9.cells){const [f,e]=c0.n||[0,1];for(let i=f;i<e;i++)try{out(JSON.stringify({v:A9.v,...cost9({...c0,i},90)}))}catch(x){out(JSON.stringify({b:c0.boss,i,fail:String(x.stack||x).slice(0,300)}))}}
