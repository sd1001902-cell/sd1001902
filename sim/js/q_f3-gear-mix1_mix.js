// 治疗、坦克换半套：同一支队伍、同一批种子，只换玩家六个套装部位。ARG={com,cells:[{dg,boss,heroic,crew,cls,ti,base,mix:[六格 T 几],n:[a,b]}]}
loadGame();
const A3=JSON.parse(ARG),DISK3=[...disk.entries()],PT=['hands','feet','shoulder','legs','head','chest'];
const clean3=()=>{disk.clear();for(const [k,v] of DISK3)disk.set(k,v);reseed(4111);loadGame();G=null};
drivePlayer=function(g,b,o){
  const p=g.player;if(!p.alive||!b.combat)return;
  if(['wolf','stone'].includes(g.night?.cast?.kind))dutyHold(p);
  botAI(g,p,TICK);if(g.tick%30===0&&g.khDuty)khRaidActive(g);
  const n=g.night;
  if(g.t-b.combatT>1&&!(p.cds[p.sk[SK_SLOTS]]>0)&&(b.mob!=='nt_dragon'||roleOf(p)==='tank'||n?.stage===1&&b.hp>b.hpMax*.86||n?.stage===4))g.input.press.push(SK_SLOTS);
  g.input.mx=p.mx;g.input.my=p.my;
};
function one(o){
  clean3();const {dg,boss,heroic,cls,ti,i,base,mix,crew}=o;
  reseed(1000+i*37);team(dg,{heroic,gear:base,crewGear:crew,cls,ti});CH.crewMem={};delete CH.khReview;
  PT.forEach((s,j)=>{CH.eq[s]='set'+mix[j]+'_'+cls+'_'+s});delete CH.khGear;
  const a=khOrangeId(cls,ti);CH.khOrT={};if(o.core!==0){CH.eq[ITEM[a].slot]=a;CH.khOrT[a]=1}
  const seed=45119+i*1911;reseed(seed);const g=startRaid(dg,boss,seed,{heroic,master:6}),b=toBoss(g,boss);pull(g,b);
  for(let k=0;k<60&&!b.combat;k++){tickG(g);crewEvents(g);g.ev.length=0}
  const p=g.player,h0=p.heal,r=battle(g,b,{});
  return {k:cls+ti,b:boss,h:heroic?1:0,m:mix.join(''),i,w:r.win?1:0,t:r.t,hp:r.hp,d:r.deaths,pd:r.pdead,hps:Math.round((p.heal-h0)/Math.max(1,r.pdead||r.t)),c:khSuitCounts(CH).slice(1).join('/'),err:r.err||undefined}
}
for(const c0 of A3.cells){const c={...A3.com,...c0},[f,e]=c.n;for(let i=f;i<e;i++){try{out(JSON.stringify(one({...c,i})))}catch(x){out(JSON.stringify({b:c.boss,k:c.cls+c.ti,i,fail:String(x.stack||x).slice(0,400)}))}}}
