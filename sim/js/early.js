// 玩家抢着跑进下一厅开怪，坦克和队友多久赶到。每厅、每群都试
loadGame();SND_ON=false;const ch=makeChar('mage',{tree:1,gear:'T3'});socWorld();CH.crewMem={};
const RES=[];
for(const dg of ['ruins','xiong','xuangong','liubo','tiangui'])for(let st=0;st<5;st++)for(let s=0;s<9;s++){
  reseed(77);let g;try{g=G=newDungeon(charStats(CH),dg,4242,{auto:false,ks:{lv:8,aff:['taotie']}});for(let i=0;i<st;i++)nextStage(g)}catch(e){continue}
  if(g.stageI!==st)continue;g.khBasic=true;for(let k=0;k<10;k++)tickG(g);
  const p=g.player,L=g.units.filter(u=>u.team===1&&u.alive&&u.kind==='mob');if(!L.length)continue;
  // 离玩家最近的一群
  const pk=[];for(const q of L.sort((a,b)=>dist(a,p)-dist(b,p)))if(!pk.some(z=>dist(z,q)<130))pk.push(q);const e=pk[s];if(!e)continue;const x0=g.tank.x,y0=g.tank.y;
  p.x=p.px=e.x;p.y=p.py=e.y+190;p.target=e.id;p.hp=p.hpMax*=40;for(const u of g.party)if(u!==p){u.hpMax*=20;u.hp=u.hpMax}
  let reach=-1,stuck=0,last=[g.tank.x,g.tank.y];
  for(let k=0;k<30*25;k++){if(k%30===0)castSk(g,p,'m_ice',true);p.hp=p.hpMax;tickG(g);g.ev.length=0;
    const foes=g.units.filter(u=>u.team===1&&u.alive&&u.combat);if(foes.length&&foes.some(f=>dist(g.tank,f)-f.r<g.tank.r+80)){reach=k/30;break}
    if(k%30===29){if(Math.hypot(g.tank.x-last[0],g.tank.y-last[1])<12)stuck++;last=[g.tank.x,g.tank.y]}}
  RES.push({dg,st,s,reach,stuck,from:[Math.round(x0),Math.round(y0)],at:[Math.round(g.tank.x),Math.round(g.tank.y)],mob:[Math.round(e.x),Math.round(e.y)],alive:g.units.filter(u=>u.team===1&&u.alive).length});
}
const by={};for(const r of RES){const k=r.dg+' 第'+(r.st+1)+'关';(by[k]||=[]).push(r)}
for(const k in by){const v=by[k];out(k,'到场秒',v.map(r=>r.reach<0?'没到':r.reach.toFixed(1)).join(' '),'原地秒',v.map(r=>r.stuck).join(' '),v.some(r=>r.reach<0)?JSON.stringify(v.find(r=>r.reach<0)):'')}
