/* 真副本里：全自动 和 战斗中换成手动循环，各放几下、打多少。接在 lib.js h.js ks3.js(空跑) 后面。ARG={runs:[],specs,dg,lv,gear,n} */
const B=JSON.parse(ARG);
function real(key,mode,i){
  clean();const cls=key.slice(0,-1),ti=+key.slice(-1),gear=B.gear||'T1',dg=B.dg,lv=B.lv;reseed(2000+i*41);
  const ch=dress(cls,ti,{gear,core:1,com:1});SAVE.chars.length=0;addChar(ch);CH=ch;socWorld();CH.crewMem={};CH.khCrewGear={};CH.crew=[];CH.meetStone={};
  const role=roleOfChar(CH),S=['tank','heal','dps','dps','dps'],mine=S.indexOf(role);
  const want=[role==='tank'?null:['warrior',0],role==='heal'?null:['priest',0],...(role==='dps'?['hunter','rogue']:['mage','hunter','rogue']).map(c=>[c,c==='mage'?0:1])].filter(Boolean),used=new Set([CH.name]),plan=[];
  S.forEach((r,j)=>{if(j===mine){plan.push(null);return}const [c,sp]=want.shift();let m;for(let k=0;k<40;k++){m=crewPerson(crewName(Math.random,used),c);if(m.x>=.45)break}m.sp=sp;plan.push(m);
    const k={eq:outfit(gear,c,sp).eq,lv:LV_CAP,log:[],seen:[]},pr=khBotProfile(CH,m.id,m.n,m.c,m.r,LV_CAP);if(pr.key)CH.khCrewGear[pr.key]=k;else pr.p.kit=k});
  const seed=51001+i*1777,g=G=newDungeon(charStats(CH),dg,seed,{auto:true,ks:{lv,aff:ksAffixes(lv,WK0)}});meetApply(g,plan);
  for(const u of g.party)if(u.kind==='bot'){const m=crewMem(u.name).ksm={};for(const d of KS_DG)for(const x of Object.keys(KS_AFF))m[d+'_'+x]=6;u.ksName=null}
  reseed(seed);const c={},D={},last={};let T=0,idle=0,wipe=0,emp=0;const lim=ksLimit(dg,lv);
  for(let k=0;k<30*lim*2&&!g.result;k++){
    const p=g.player,fight=p.alive&&g.state==='play'&&g.units.some(e=>e.team===1&&e.alive&&e.combat);
    if(mode==='man'){ if(fight&&g.auto){g.auto=false;g.khBasic=false} if(!fight&&!g.auto){g.auto=true;g.input.mx=g.input.my=0}
      if(fight){BOTAI0(g,p,TICK);g.input.mx=p.mx;g.input.my=p.my;if(!(p.cds[p.sk[SK_SLOTS]]>0))g.input.press.push(SK_SLOTS)} }
    tickG(g);
    if(fight){T+=TICK;if(!p.cast&&!(p.gcd>0))idle+=TICK}
    for(const e of g.ev){if(e.k==='sk'&&e.u===p.id)c[e.id]=(c[e.id]||0)+1;if(e.k==='khProc'&&e.u===p.id)emp++}
    for(const u of g.party){const v=u.dmg||0,l=last[u.id]||0;if(v>l)D[u.cls+(u===p?'*':'')]=(D[u.cls+(u===p?'*':'')]||0)+v-l;last[u.id]=v}
    g.ev.length=0;if(g.state==='wipe'){if(++wipe>=6)break;retryStage(g)}
  }
  return {c,T,idle,D,wipe,emp,done:!!g.result,sk:g.player.sk}
}
for(const key of B.specs){const row={};for(const mode of ['man','auto']){const c={},D={};let T=0,idle=0,wipe=0,done=0,emp=0,sk;for(let i=0;i<(B.n||1);i++){const r=real(key,mode,i);T+=r.T;idle+=r.idle;wipe+=r.wipe;done+=r.done;emp+=r.emp;sk=r.sk;for(const k in r.c)c[k]=(c[k]||0)+r.c[k];for(const k in r.D)D[k]=(D[k]||0)+r.D[k]}
    row[mode]={T:Math.round(T),idle:Math.round(idle/T*100),wipe,done,emp:+(emp/T*60).toFixed(1),D:Object.fromEntries(Object.entries(D).map(([k,v])=>[k,Math.round(v/T)])),c:Object.fromEntries(Object.entries(c).map(([k,v])=>[SK[k]?.n||k,+(v/T*60).toFixed(1)]))};row.sk=sk.map(k=>SK[k]?.n)}
  out(JSON.stringify({key,...row}))}
