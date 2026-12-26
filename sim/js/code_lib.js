// 公用：按指定主修组一支五人队。mates=[[职业,主修,阶]…]，可和玩家同主修
loadGame();const A9=ARG?JSON.parse(ARG):{},DSK9=[...disk.entries()];
const clean9=()=>{disk.clear();for(const [k,v] of DSK9)disk.set(k,v);reseed(4111);loadGame();G=null};
function crew9(o){
  clean9();reseed(2000+(o.s||0)*41);
  const ch=makeChar(o.cls,{tree:o.ti,gear:o.gear||'T3'});SAVE.chars.length=0;addChar(ch);CH=ch;socWorld();CH.crewMem={};CH.khCrewGear={};CH.crew=[];CH.meetStone={};
  const tier=o.tier??1;CH.khOrT={};if(tier)for(const id of [khOrangeId(o.cls,o.ti),khOrangeComId(o.cls)]){ch.eq[khEquipSlot(ch,ITEM[id])]=id;ch.khOrT[id]=tier}
  const S=['tank','heal','dps','dps','dps'],plan=[null,null,null,null,null],me=roleOfChar(CH),used=new Set([CH.name]);
  const slot=r=>{for(let i=0;i<5;i++)if(S[i]===r&&!plan[i]&&!taken.has(i))return i;return -1},taken=new Set([S.indexOf(me)]);
  for(const [c,sp,t] of o.mates){
    const r=TREE[c][sp].role||'dps',i=slot(r);if(i<0)throw Error('没位置 '+c+sp);taken.add(i);
    const m=crewPerson(crewName(Math.random,used),c);used.add(m.n);m.sp=sp;m.x=o.x??1;plan[i]=m;
    if(!o.bare){const k={eq:outfit(o.gear||'T3',c,sp).eq,lv:LV_CAP,path:{core:t??1,common:t??1},log:[],seen:[]};
      const pr=khBotProfile(CH,m.id,m.n,m.c,m.r,LV_CAP);if(pr.key)CH.khCrewGear[pr.key]=k;else pr.p.kit=k}
  }
  const seed=51001+(o.s||0)*1777,opts={auto:true};if(o.lv)opts.ks={lv:o.lv,aff:o.aff||ksAffixes(o.lv,Date.UTC(2027,0,4,12))};
  const g=G=newDungeon(charStats(CH),o.dg,seed,opts);g.bar=CH.bar;
  if(!meetApply(g,plan))throw Error('没组上');
  if(o.lv)for(const u of g.party)if(u.kind==='bot'){const m=crewMem(u.name).ksm={};for(const d of KS_DG)for(const x of Object.keys(KS_AFF))m[d+'_'+x]=o.mas??12;u.ksName=null}
  reseed(seed);return g;
}
const nm9=(g,u)=>(u===g.player?'玩家':'队友')+u.cls+(u.flags.khBranch?u.flags.khBranch-1:'?');
