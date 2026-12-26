// 团本：玩家由同一套自动程序代打（团本没有全自动按钮），队里放两个同主修、同装备、同橙装的队友，熟练 12 和 6。接在 raid.js 后面
loadGame();const A9=JSON.parse(ARG),DISK9=[...disk.entries()];
const clean9=()=>{disk.clear();for(const [k,v] of DISK9)disk.set(k,v);reseed(4111);loadGame();G=null};
drivePlayer=function(g,b,o){
  const p=g.player;if(!p.alive||!b.combat)return;
  if(['wolf','stone'].includes(g.night?.cast?.kind))dutyHold(p);
  botAI(g,p,TICK);
  if(g.tick%30===0&&g.khDuty)khRaidActive(g);
  if(g.t-b.combatT>1&&!(p.cds[p.sk[SK_SLOTS]]>0))g.input.press.push(SK_SLOTS);
  g.input.mx=p.mx;g.input.my=p.my;
};
function ten(o){
  clean9();const {dg,boss,gear,heroic=true,cls,ti,i,or=[1,1],tw=[12,6]}=o;
  reseed(1000+i*37);team(dg,{heroic,gear,crewGear:gear,cls,ti});CH.crewMem={};delete CH.khReview;
  const a=khOrangeId(cls,ti),c=khOrangeComId(cls),same={...CH.eq};CH.khOrT={};
  if(or[0]){const s=khEquipSlot(CH,ITEM[a]);CH.eq[s]=a;CH.khOrT[a]=or[0]}if(or[1]){const s=khEquipSlot(CH,ITEM[c]);CH.eq[s]=c;CH.khOrT[c]=or[1]}
  // 换掉两个输出队友
  const B=CH.meetStone['10_0'],used=new Set([CH.name,...B.map(m=>m.n)]),tn=[];
  const ix=B.map((m,j)=>j).filter(j=>!B[j].self&&(TREE[B[j].c][B[j].sp].role||'dps')==='dps');
  ix.sort((x,y)=>(B[y].c===cls)-(B[x].c===cls));
  tw.forEach((mas,k)=>{const j=ix[(k+i)%2];let m;for(let q=0;q<60;q++){m=crewPerson(crewName(Math.random,used),cls);if(m.x>=.45)break}
    m.sp=ti;m.r=CH.race;m.x=.62;delete m.id;B[j]=m;tn.push([m.n,mas]);
    (CH.khCrewGear||={})[khCrewKey(m.n,m.c,m.r)]={eq:{...same},lv:40,path:{core:or[0],common:or[1]},log:[],seen:[]}});
  const seed=45119+i*1911;reseed(seed);const g=startRaid(dg,boss,seed,{heroic,master:6}),b=toBoss(g,boss),id=raidCrewId(boss);
  for(const u of g.party){const t=tn.find(x=>x[0]===u.name);if(t){(u.khCrewXP||={})[id]=t[1]}}
  pull(g,b);for(let k=0;k<60&&!b.combat;k++){tickG(g);crewEvents(g);g.ev.length=0}
  const base=new Map(g.party.map(u=>[u.id,[u.dmg,u.heal]])),al=new Map(g.party.map(u=>[u.id,0])),cs=new Map();
  const r=battle(g,b,{cap:o.cap||600,onTick:g=>{for(const u of g.party)if(u.alive)al.set(u.id,al.get(u.id)+1/30)},onEv:e=>{if(e.k==='sk')cs.set(e.u,(cs.get(e.u)||0)+1)}});
  const row=u=>{const t=Math.max(1,al.get(u.id)),d=u.dmg-base.get(u.id)[0];return {k:u.cls+(u===g.player?ti:u.tree),d:Math.round(d),dps:Math.round(d/t),al:Math.round(t),c:cs.get(u.id)||0,il:+(u.il||u.gear?.il||0).toFixed(1),or:(u.flags?.khOrT||0)+'/'+(u.flags?.khOrComT||0)+'/'+(u.flags?.khSu4||0)+(u.flags?.khSu6||0),pow:+(u.pow*(u.khRaidPower&&0||1)).toFixed(2),crit:+u.crit.toFixed(3),hp:u.hpMax,sl:u.ai?.slot}};
  return {dg,boss,g:gear,k:cls+ti,i,w:r.win?1:0,t:r.t,hp:r.hp,why:r.reason,err:r.err||undefined,nan:r.nan||undefined,me:row(g.player),tw:tn.map(([n,m])=>({m,...row(g.party.find(u=>u.name===n))})),
    rest:g.party.filter(u=>u!==g.player&&!tn.some(x=>x[0]===u.name)).map(row).map(x=>[x.k,x.dps,x.il])};
}
for(const c0 of A9.cells){const c={...A9.com,...c0},[f,e]=c.n||[0,1];for(let i=f;i<e;i++){try{out(JSON.stringify(ten({...c,i})))}catch(x){out(JSON.stringify({b:c.boss,k:c.cls+c.ti,i,fail:String(x.stack||x).slice(0,500)}))}}}
