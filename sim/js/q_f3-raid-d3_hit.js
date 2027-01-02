// 真居民坦克、真实进本，直接传到首领脚下开打，量主坦前几下普攻占满血多少（不算盾的总量）
main=async function(){
  for(const seed of A.seeds)for(const h of A.h){A.seed=seed;
  disk.clear();reseed(4000+seed*7919);clock.now=new Date('2027-01-04T19:30').getTime();loadGame();G=null;SAVE.chars.length=0;
  const ch=kit(h?'T3':'T2','mage',1);ch.name='检查员';ch.lv=40;ch.gold=20000;addChar(ch);CH=ch;SAVE.cur=0;socWorld();CH.dg={};for(const d of ['youdu','tianqing','night'])for(const b of raidBosses(d))CH.dg[b]=1;
  await khEco.get('market').prepare();khEco.read(CH);pickTeam('night',!!h);
  for(const m of A.bs||raidBosses('night')){
   CH.raid=null;const L=raidBosses('night');raidWeek(CH,!!h).done=L.slice(0,L.indexOf(m));
   G=null;enterDungeon('night',!!h);const g=G;PAUSED=false;
   const b=g.bossU.find(u=>u.mob===m);for(const e of g.units)if(e.team===1&&e.kind!=='boss')e.alive=false;
   g.party.forEach((u,i)=>{u.x=u.px=b.x+(i%5-2)*60;u.y=u.py=b.y+120+Math.floor(i/5)*45});g.region=g.map.regions.find(r=>r.id===b.arena.reg)||g.region;
   for(let k=0;k<30;k++){clock.now+=33;tickG(g);g.ev.length=0}
   g.input.pull=1;g.input.ntPullId=b.id;const hit=[];
   for(let k=0;k<30*25&&hit.length<6;k++){clock.now+=33;botAI(g,g.player,TICK);for(const u of g.party){if(u.alive&&k>5)u.hp=Math.max(u.hp,u.hpMax*.99)}tickG(g);for(const e of g.ev)if(e.k==='dmg'&&(e.n==='普攻'||!e.n)&&e.s===b.id&&isTank(g,g.byId[e.t])){const u=g.byId[e.t];hit.push([u.cls[0],Math.round((e.v+(e.abs||0))/u.hpMax*100),+(g.t-b.combatT).toFixed(1)])}g.ev.length=0;if(g.state!=='play')break}
   out(JSON.stringify({b:m,h:h?1:0,seed,np:KH_NIGHT_POW.normal,il:g.tank.il,cls:g.tank.cls,hpM:g.tank.hpMax,hit}));}
  }}
