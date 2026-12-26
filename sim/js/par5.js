// 五人本和秘境整趟：玩家全自动，队里放同主修、同装备、同橙装的队友。ARG={runs:[{dg,lv(0=普通五人本),gear,cls,ti,tw:[[熟练,…]],mode,var}]}
loadGame();const A=JSON.parse(ARG),DSK=[...disk.entries()];
const clean=()=>{disk.clear();for(const [k,v] of DSK)disk.set(k,v);reseed(4111);loadGame();G=null};
const WK0=Date.UTC(2027,0,4,12),RS=['tank','heal','dps','dps','dps'],RL=(c,t)=>TREE[c][t].role||'dps';
const OT={T0:[0,0],T1:[1,0],T2:[1,1],T3:[3,3]};
function kitOf(gear,c,sp,or,mix){const o=outfit(gear,c,sp);const eq={...o.eq};if(mix){const b=outfit(mix.g,c,sp).eq;for(const s of mix.s)eq[s]=b[s]}return {eq,lv:LV_CAP,path:{core:or[0],common:or[1]},log:[],seen:[]}}
function five(o,i){
  clean();const {dg,lv,gear='T2',cls,ti}=o,ks=lv>0,wk=(i*3+(o.wk||0))%8,or=o.or||OT[gear];
  reseed(2000+i*41+wk*7);
  const ch=makeChar(cls,{tree:ti,gear});SAVE.chars.length=0;addChar(ch);CH=ch;socWorld();CH.crewMem={};CH.khCrewGear={};CH.crew=[];CH.meetStone={};
  // 玩家穿的和队友一模一样：先按队友的借装规则补，再按双戒双饰品规则戴上橙装
  const mk=kitOf(gear,cls,ti,or);
  ch.eq={...khWorldEq({n:'x',c:cls,r:ch.race,sp:ti,x:1},LV_CAP,mk,null,ks)};ch.khOrT={};
  [[khOrangeId(cls,ti),or[0]],[khOrangeComId(cls),or[1]]].forEach(([id,t])=>{if(t){ch.eq[khEquipSlot(ch,ITEM[id])]=id;ch.khOrT[id]=t}});
  const role=roleOfChar(CH),mine=RS.indexOf(role),used=new Set([CH.name]),plan=[],info=[];
  // crew：五个位置里除自己以外依次放谁 [职业,主修,熟练,{装备变化}]
  if(o.real)return real(o,i,{ch,ks,wk,role,mine});
  const crew=o.crew.map(x=>x.slice());
  RS.forEach((r,j)=>{if(j===mine){plan.push(null);info.push(null);return}
    const k=crew.findIndex(x=>RL(x[0],x[1])===r);if(k<0)throw Error('没有 '+r);const [c,sp,mas,v]=crew.splice(k,1)[0];
    let m;for(let q=0;q<60;q++){m=crewPerson(crewName(Math.random,used),c);if(m.x>=.45)break}
    m.sp=sp;m.r=ch.race;m.x=ks?.62:mas/12;delete m.id;plan.push(m);info.push({c,sp,mas,v});
    CH.khCrewGear[khCrewKey(m.n,m.c,m.r)]=kitOf(v?.gear||gear,c,sp,v?.or||(v?.gear?OT[v.gear]:or),v?.mix)});
  const seed=51001+i*1777+wk*97,opt={auto:true};
  if(ks)opt.ks={lv,aff:ksAffixes(lv,WK0+wk*6048e5),trail:[[5,3,4][(i+wk)%3],(i+wk)%2?9:10]};
  const g=G=newDungeon(charStats(CH),dg,seed,opt);if(CH.bar)g.bar=CH.bar;
  if(!meetApply(g,plan))throw Error('没组上');
  g.party.forEach((u,j)=>{if(u.kind!=='bot')return;if(ks){const m=crewMem(u.name).ksm={};for(const d of KS_DG)for(const x of Object.keys(KS_AFF))m[d+'_'+x]=info[j].mas;u.ksName=null}});
  // 面板核对：同主修同装备的队友和玩家
  const p=g.player,sheetDiff=[];
  g.party.forEach((u,j)=>{if(u===p||info[j].v||info[j].c!==cls||info[j].sp!==ti)return;for(const k of ['hpMax','pow','crit','armor','dmgP','healP','resMax','spd'])if(Math.abs((u[k]||0)-(p[k]||0))>1e-6)sheetDiff.push(k+':'+(+u[k]).toFixed(3)+'/'+(+p[k]).toFixed(3))});
  reseed(seed);const lim=ks?ksLimit(dg,lv):900,cap=ks?lim*2.2:1500,T=()=>ks?ksTime(g):g.t;let wipe=0,F=0,still=0,px=0,py=0;
  const N=g.party.length,near=Array(N).fill(0),down=Array(N).fill(0),dead=Array(N).fill(0),lastA=Array(N).fill(1),burst=Array(N).fill(0),casts=Array(N).fill(0);
  for(let k=0;k<30*cap*1.4&&!g.result&&T()<cap;k++){tickG(g);
    const f=g.units.some(e=>e.team===1&&e.alive&&e.combat);if(f){F+=1/30;g.party.forEach((u,j)=>{if(!u.alive)down[j]+=1/30})}
    g.party.forEach((u,j)=>{if(lastA[j]&&!u.alive)dead[j]++;lastA[j]=u.alive?1:0});
    for(const e of g.ev)if(e.k==='khBurst'||e.k==='sk'){const j=g.party.findIndex(u=>u.id===e.u);if(j>=0)(e.k==='sk'?casts:burst)[j]++}
    g.ev.length=0;
    if(g.state==='wipe'){if(++wipe>=8)break;retryStage(g);g.auto=true;g.manual=false}
    if(k%30===0){const q=g.party.find(u=>u.alive)||p,mv=Math.abs(q.x-px)+Math.abs(q.y-py);if(mv<3&&!f&&g.state==='play'&&!g.cleared)still++;else still=0;px=q.x;py=q.y;if(still>60)break}}
  return {dg,lv,g:gear,k:cls+ti,i,tag:o.tag||'',done:g.result==='win'?1:0,t:Math.round(T()),F:Math.round(F),in:ks&&g.ks.res?.inTime?1:0,wipe,sd:sheetDiff.length?sheetDiff:undefined,
    pt:g.party.map((u,j)=>({k:u.cls+(info[j]?info[j].sp:ti),me:u===p?1:0,m:info[j]?.mas,v:info[j]?.v?.n,il:+(u.il||u.gear?.il||0).toFixed(1),d:Math.round(u.dmg),h:Math.round(u.heal),tk:Math.round(u.taken||0),dn:Math.round(down[j]),x:dead[j],b:burst[j],c:casts[j],or:(u.flags?.khOrT||0)+'/'+(u.flags?.khOrComT||0)+'/'+(u.flags?.khSu4||0)+(u.flags?.khSu6||0)}))};
}
function real(o,i,{ch,wk,mine}){
  const {dg,lv,gear}=o;clock.now=NOW0+i*864e5;ch.keystone={dg,lv,wk:weekKey(Date.now())};socWorld();
  const apps=ksApplicants(),W=socWorld(),plan=[],usedI=new Set();
  RS.forEach((r,j)=>{if(j===mine){plan.push(null);return}
    const a=apps.find(a=>!usedI.has(a.i)&&TREE[W.P[a.i].c].some(t=>(t.role||'dps')===r)&&(r!=='dps'||a.r==='dps')&&(r==='dps'||a.r===r))||apps.find(a=>!usedI.has(a.i)&&TREE[W.P[a.i].c].some(t=>(t.role||'dps')===r));
    if(!a)throw Error('申请里没有 '+r);usedI.add(a.i);const p=W.P[a.i];
    let sp=ksRoleP(p)===r?khChatSpec(p,r):-1;if(!(sp>=0)||RL(p.c,sp)!==r)sp=TREE[p.c].findIndex(t=>(t.role||'dps')===r);
    plan.push({n:p.n,c:p.c,r:p.r,x:socSkill(p),id:p.i,sp})});
  const seed=51001+i*1777+wk*97,g=G=newDungeon(charStats(CH),dg,seed,{auto:true,ks:{lv,aff:ksAffixes(lv,WK0+wk*6048e5),trail:[[5,3,4][(i+wk)%3],(i+wk)%2?9:10]}});if(CH.bar)g.bar=CH.bar;
  if(!meetApply(g,plan))throw Error('没组上');
  reseed(seed);const lim=ksLimit(dg,lv);let wipe=0;
  for(let k=0;k<30*lim*3&&!g.result&&ksTime(g)<lim*2.2;k++){tickG(g);g.ev.length=0;if(g.state==='wipe'){if(++wipe>=8)break;retryStage(g);g.auto=true;g.manual=false}}
  return {dg,lv,g:gear,k:o.cls+o.ti,i,tag:o.tag,done:g.result==='win'?1:0,t:Math.round(ksTime(g)),in:g.ks.res?.inTime?1:0,wipe,pt:g.party.map((u,j)=>({k:u.cls+u.tree,me:u===g.player?1:0,il:+(u.il||u.gear?.il||0).toFixed(1),d:Math.round(u.dmg),h:Math.round(u.heal),tk:Math.round(u.taken||0),m:u.kind==='bot'?ksExperience(g,u):12,or:(u.flags?.khOrT||0)+'/'+(u.flags?.khOrComT||0)+'/'+(u.flags?.khSu4||0)+(u.flags?.khSu6||0)}))};
}
const NOW0=clock.now;
for(const o of A.runs)for(let i=o.from||0;i<(o.from||0)+(o.n||1);i++){try{out(JSON.stringify(five(o,i)))}catch(e){out(JSON.stringify({fail:1,...o,i,e:String(e.stack||e).slice(0,400)}))}}
