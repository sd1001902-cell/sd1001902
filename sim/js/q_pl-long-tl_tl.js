// 每个首领真打一场，记下每个招式第一次出现、间隔、读条、落地打掉几成血，和首领介绍里的数字比。接在 raid.js 后面
loadGame();SND_ON=false;const A=JSON.parse(ARG);
for(const o of A.cells){const {dg,boss,h,i=0}=o;try{
  reseed(1000+i*37);team(dg,{heroic:h,gear:h?'H3':'T3',crewGear:h?'H3':'T3',cls:'mage',ti:1});CH.crewMem={};const seed=45119+i*1911;reseed(seed);const g=startRaid(dg,boss,seed,{heroic:h,master:12}),b=toBoss(g,boss);pull(g,b);
  for(let k=0;k<60&&!b.combat;k++){tickG(g);crewEvents(g);g.ev.length=0}
  const T={},hit={},z0=new Set(),say={};const t=()=>+(g.t-b.combatT).toFixed(1);const add=(k,x)=>{(T[k]??=[]);if(T[k].length<9)T[k].push(x)};let lastbc={};
  // 首领血量放大，让每招都有时间出来；队友不死
  const hp0=b.hpMax;const spd=A.slow||1;
  const r=battle(g,b,{cap:A.cap||420,onTick:()=>{
    for(const e of g.units)if(e.team===1&&e.alive&&e.bc){const k=(e.bc.n||e.bc.id);if(lastbc[e.id]!==e.bc){lastbc[e.id]=e.bc;add('读条·'+k+'('+(+e.bc.dur).toFixed(1)+'秒)',t())}}else delete lastbc[e.id];
    for(const z of g.zones)if(!z0.has(z.id)){z0.add(z.id);if(z.team===0||z.team===undefined)add('地面·'+(z.n||z.kh||z.kind)+'('+(+z.dur).toFixed(1)+'秒,r'+Math.round(z.r||0)+')',t())}
    for(const u of g.party)if(!u.alive&&A.keep){u.alive=true;u.hp=u.hpMax}},
   onEv:e=>{if(e.k==='khDuty'&&e.text)add('提示·'+e.text,t());if(e.k==='dmg'){const u=g.byId[e.t];if(u?.team===0&&e.n&&e.n!=='普攻'){const q=hit[e.n]??=[0,0,0,0];const f=(e.v+(e.abs||0))/u.hpMax,tk=u===g.tank||roleOf(u)==='tank';q[tk?2:0]++;q[tk?3:1]=Math.max(q[tk?3:1],f)}}}});
  for(const k in hit)hit[k]=[hit[k][0],+hit[k][1].toFixed(2),hit[k][2],+hit[k][3].toFixed(2)];
  out(JSON.stringify({dg,boss,h:h?1:0,win:r.win,t:r.t,T,hit}));
}catch(e){out(JSON.stringify({dg,boss,h,err:String(e.stack||e).slice(0,300)}))}}
