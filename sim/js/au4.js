/* 真副本里：全自动 和 战斗中换成手动循环，各放几下、打多少。接在 lib.js h.js ks3.js(空跑) 后面。ARG={runs:[],specs,dg,lv,gear,n} */
const B=JSON.parse(ARG);
function real(key,mode,i){
  clean();const cls=key.slice(0,-1),ti=+key.slice(-1),gear=B.gear||'T1',dg=B.dg,lv=B.lv;reseed(2000+i*41);
  const ch=dress(cls,ti,{gear,core:1,com:1});SAVE.chars.length=0;addChar(ch);CH=ch;socWorld();CH.crewMem={};CH.khCrewGear={};CH.crew=[];CH.meetStone={};
  const role=roleOfChar(CH),S=['tank','heal','dps','dps','dps'],mine=S.indexOf(role),TM=B.team;
  const want=[['priest',0],...TM.map(k=>[k.slice(0,-1),+k.slice(-1)])],used=new Set([CH.name]),plan=[];
  S.forEach((r,j)=>{if(j===mine){plan.push(null);return}const [c,sp]=want.shift();let m;for(let k=0;k<40;k++){m=crewPerson(crewName(Math.random,used),c);if(m.x>=.45)break}m.sp=sp;plan.push(m);
    const k={eq:outfit(gear,c,sp).eq,lv:LV_CAP,log:[],seen:[]},pr=khBotProfile(CH,m.id,m.n,m.c,m.r,LV_CAP);if(pr.key)CH.khCrewGear[pr.key]=k;else pr.p.kit=k});
  const seed=51001+i*1777,g=G=newDungeon(charStats(CH),dg,seed,{auto:true,ks:{lv,aff:ksAffixes(lv,WK0)}});meetApply(g,plan);
  for(const u of g.party)if(u.kind==='bot'){const m=crewMem(u.name).ksm={};for(const d of KS_DG)for(const x of Object.keys(KS_AFF))m[d+'_'+x]=6;u.ksName=null}
  reseed(seed);const c={},D={},last={};let T=0,idle=0,wipe=0,emp=0,bp=0;const lim=ksLimit(dg,lv);
  for(let k=0;k<30*lim*2&&!g.result;k++){
    const p=g.player,fight=p.alive&&g.state==='play'&&g.units.some(e=>e.team===1&&e.alive&&e.combat);
    if(mode==='man'){ if(fight&&g.auto){g.auto=false;g.khBasic=false} if(!fight&&!g.auto){g.auto=true;g.input.mx=g.input.my=0}
      if(fight){BOTAI0(g,p,TICK);g.input.mx=p.mx;g.input.my=p.my;if(!(p.cds[p.sk[SK_SLOTS]]>0))g.input.press.push(SK_SLOTS)} }
    tickG(g);
    if(fight){T+=TICK;if(!p.cast&&!(p.gcd>0))idle+=TICK}
    for(const e of g.ev){if(e.k==='sk'){const q=g.byId[e.u];if(q&&q.team===0&&q!==p){const z=q.cls+'|'+q.name;(c[z]=c[z]||{})[e.id]=(c[z][e.id]||0)+1}}if(e.k==='khProc'&&e.u!==p.id)bp++;if(e.k==='khProc'&&e.u===p.id)emp++}
    for(const u of g.party){const v=u.dmg||0,l=last[u.id]||0;if(v>l)D[u.cls+'|'+u.name]=(D[u.cls+'|'+u.name]||0)+v-l;last[u.id]=v}
    g.ev.length=0;if(g.state==='wipe'){if(++wipe>=6)break;retryStage(g)}
  }
  return {nm:g.party.map(u=>[u.cls+'|'+u.name,u.kind,u.flags?.khBranch,u.flags?.khSu6]),bp,c,T,idle,D,wipe,emp,done:!!g.result,sk:g.player.sk}
}

{const n=B.n||2,A={};let bp=0,T=0;for(let i=0;i<n;i++){const r=real('warrior0',B.mode||'auto',i);bp+=r.bp;T+=r.T;const seen={};
  for(const [k,kind,br,su] of r.nm){if(kind!=='bot')continue;const cls=k.split('|')[0],id=cls+((br||1)-1);const q=A[id]=A[id]||{d:0,c:0,su};q.d+=(r.D[k]||0);q.c+=Object.values(r.c[k]||{}).reduce((a,b)=>a+b,0)}}
 out(JSON.stringify({bp,T:Math.round(T),A:Object.fromEntries(Object.entries(A).map(([k,q])=>[k,[Math.round(q.d/T),+(q.c/T*60).toFixed(1),q.su]]))}))}
