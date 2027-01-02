// 秘境里吃不吃补给差多少。ARG={cls,ti,food,dgs,lvs,from,n,conds}
loadGame();const A=JSON.parse(ARG),DSK=[...disk.entries()];
const clean=()=>{disk.clear();for(const [k,v] of DSK)disk.set(k,v);reseed(4111);loadGame();G=null};
const WK0=Date.UTC(2027,0,4,12);let CREW=0;
{const k0=khCraftBonus;khCraftBonus=function(g,u,k){let v=k0(g,u,k);if(CREW&&g===G&&u&&u.team===0&&u!==g.player){if(k==='crit')v+=.02;if(k==='execute')v+=.07}return v}}
const E={none:null,'大宴刃油':{b:['banquet4','sun4']},'自己餐刃油':{b:[A.food,'sun4']},'再加鼓破晓':{b:['banquet4','sun4'],act:1},'队友也吃':{b:['banquet4','sun4'],act:1,crew:1}};
function one(o,i,e){
  clean();const {dg,lv,gear='T3',cls,ti}=o;reseed(2000+i*41);
  const ch=makeChar(cls,{tree:ti,gear});SAVE.chars.length=0;addChar(ch);CH=ch;socWorld();CH.crewMem={};CH.khCrewGear={};CH.crew=[];CH.meetStone={};
  const a=khOrangeId(cls,ti),b=khOrangeComId(cls);CH.khOrT={};ch.eq[ITEM[a].slot]=a;ch.khOrT[a]=1;ch.eq[ITEM[b].slot]=b;ch.khOrT[b]=1;
  const role=roleOfChar(CH),S=['tank','heal','dps','dps','dps'],mine=S.indexOf(role);
  const want=[['warrior',0],['priest',0],['hunter',1],['rogue',1]],used=new Set([CH.name]),plan=[];
  S.forEach((r,j)=>{if(j===mine){plan.push(null);return}const [c,sp]=want.shift();let m;for(let k=0;k<40;k++){m=crewPerson(crewName(Math.random,used),c);if(m.x>=.45)break}m.sp=sp;plan.push(m);
    const k={eq:outfit(gear,c,sp).eq,lv:LV_CAP,log:[],seen:[]},pr=khBotProfile(CH,m.id,m.n,m.c,m.r,LV_CAP);if(pr.key)CH.khCrewGear[pr.key]=k;else pr.p.kit=k});
  const T0=clock.now,C=khEco.get('craft');CREW=e?.crew||0;
  if(e){const w={xp:{},stock:{dawn4:60,membrane4:60},buffs:{},orders:{},bag:0,seq:0,at:T0,kit:{drum4:1,faces:2}};for(const id of e.b)w.buffs[C.recipes[id].slot]={id,start:T0};CH.khEco={v:1,mats:{},market:{},gather:{work:w}}}
  const seed=51001+i*1777,g=G=newDungeon(charStats(CH),dg,seed,{auto:true,ks:{lv,aff:ksAffixes(lv,WK0+(i%8)*6048e5)}});
  if(!meetApply(g,plan))throw Error('没组上');
  for(const u of g.party)if(u.kind==='bot'){const m=crewMem(u.name).ksm={};for(const d of KS_DG)for(const x of Object.keys(KS_AFF))m[d+'_'+x]=6;u.ksName=null}
  reseed(seed);let dead=0,wipe=0,nd=0,nb=0;const lim=ksLimit(dg,lv);
  for(let k=0;k<30*lim*3&&!g.result&&ksTime(g)<lim*2.2;k++){clock.now=T0+Math.round(g.t*1000);
    if(e?.act&&k%15===0){const w=CH.khEco.gather.work;if(C.inspect(CH,'dawn4').canUse&&C.act(CH,{kind:'use',id:'dawn4',seq:w.seq}))nd++;const w2=CH.khEco.gather.work;if(w2.kit.faces&&(w2.kit.beat||0)<=clock.now&&C.configure(CH,w2.seq,'beat'))nb++;if(w2.kit.faces<2)w2.kit.faces=2}
    tickG(g);for(const v of g.ev)if(v.k==='die'&&g.byId[v.u]?.team===0)dead++;g.ev.length=0;if(g.state==='wipe'){wipe++;if(wipe>=8)break;retryStage(g)}}
  clock.now=T0;return {dg,lv,i,k:cls+ti,done:g.result?1:0,t:Math.round(ksTime(g)),in:g.ks.res?.inTime?1:0,dead,wipe,nd,nb};
}
for(const dg of A.dgs||KS_DG)for(const lv of A.lvs)for(let i=A.from||0;i<(A.from||0)+A.n;i++)for(const c of A.conds||Object.keys(E)){try{out(JSON.stringify({c,...one({dg,lv,cls:A.cls,ti:A.ti},i,E[c])}))}catch(x){out('报错',dg,lv,i,c,String(x.stack||x).slice(0,300))}}
