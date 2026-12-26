// 和 raidRun 一样，多了 onEv / onTick 钩子和出场后的 setup
function run2(o){
  const {dg='tianqing',boss,gear='T2',crewGear,heroic=true,cls='mage',ti=1,i=0,master=6,play='bot'}=o;
  reseed(1000+i*37);team(dg,{heroic,gear,crewGear:crewGear||gear,cls,ti});CH.crewMem={};delete CH.khReview;
  const seed=45119+i*1911;reseed(seed);const g=startRaid(dg,boss,seed,{heroic,master}),b=toBoss(g,boss);if(o.setup)o.setup(g,b);pull(g,b);
  for(let k=0;k<60&&!b.combat;k++){tickG(g);crewEvents(g);g.ev.length=0}
  const r=battle(g,b,{play,onEv:o.onEv,onTick:o.onTick,cap:o.cap});return {r,g,b};
}
