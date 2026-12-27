// 词缀对照。接在 ks3.js 后面（用它的 clean）。ARG={runs:[{tag,dg,lv,gear,cls,ti,mas,real,or,aff:[],ign:''|'me'|'all'}]}
// aff:[] 时用「空词缀」：没有任何词缀效果，但队友熟练度按同样的 mas 算，免得把「少了熟练」算到词缀头上。
let S=null,CUR='',IGN='',MAS=6;
const isIgn=(g,u)=>IGN==='all'||IGN==='me'&&u===g.player;
const pool0=u=>Math.max(0,u.hp)+(u.shield||0);
{const f=ksExperience;ksExperience=(g,u)=>g.ks.aff.length?f(g,u):(u===g.player&&khPartyAuto(g,u)?KH_MASTERY_CAP:MAS)}
for(const [nm,key] of [['ksPools','xiangliu'],['ksFire','bifang'],['ksCastDone','jiuying'],['twGuardHit','guard']]){
  const f=eval(nm),w=(...a)=>{const o=CUR;CUR=key;try{return f(...a)}finally{CUR=o}};eval(nm+'=w')}
{const f=ksAffHit;ksAffHit=(g,src,u,pct)=>{const h=pool0(u),al=u.alive;f(g,src,u,pct);
  if(S&&al){let k=CUR;if(k==='bifang')k=g.ks.fire?.u===u.id?'bifang_self':'bifang_mate';const r=S.a[k]||(S.a[k]=[0,0,0]);r[0]+=Math.max(0,h-pool0(u))/u.hpMax;r[1]++;if(!u.alive)r[2]++}}}
{const f=dealDmg;dealDmg=(g,src,tg,...x)=>{if(!S||!src||tg.team!==0||!g.ks||!(src.ksRage||src.ksKun)||!tg.alive)return f(g,src,tg,...x);
  const h=pool0(tg),o=x[1]||{},r=f(g,src,tg,...x),l=Math.max(0,h-pool0(tg))/tg.hpMax,k=src.ksKun?'kun':(o.melee||o.phys&&!o.av)?'rage':'rage_skill',q=S.a[k]||(S.a[k]=[0,0,0]);q[0]+=l;q[1]++;if(!tg.alive)q[2]++;return r}}
{const f=ksKill;ksKill=(g,u)=>{if(!S||u.team!==1)return f(g,u);
  if(u.ksKun){S.kunLife+=g.t-u.ksBorn;S.kunN++;S.kunHp+=u.hpMax}
  if(!g.ks.has.taotie)return f(g,u);let h=0,h2=0;for(const m of g.units)if(m.team===1&&m.alive&&m!==u)h+=m.hp;f(g,u);for(const m of g.units)if(m.team===1&&m.alive&&m!==u)h2+=m.hp;S.feast+=h2-h}}
{const f=ksPullFeedback;ksPullFeedback=(g,o)=>{if(S&&o.count){S.pull.push(o.count)}return f(g,o)}}
{const f=ksRate;ksRate=(g,u,a)=>isIgn(g,u)?1:f(g,u,a)}
{const f=ksMove;ksMove=(g,u,dt,foes)=>{if(!isIgn(g,u)||!g.ks)return f(g,u,dt,foes);const F=g.ks.fire,P=g.ks.pools;g.ks.fire=null;g.ks.pools=[];try{return f(g,u,dt,foes)}finally{g.ks.fire=F;g.ks.pools=P}}}
{const f=ksTarget;ksTarget=(g,u,tg,foes)=>{if(!isIgn(g,u)||!g.ks)return f(g,u,tg,foes);if(tg?.ksKun)return foes.find(q=>q.kind==='boss'&&!q.sumBy)||null;return null}}
{const f=ksBurstPlan;ksBurstPlan=(g,u,t)=>isIgn(g,u)?0:f(g,u,t)}
let WET=[0,0];{const f=ksFoeK;ksFoeK=(g,src,tg,o)=>{const k=f(g,src,tg,o);WET[0]++;if(k<1)WET[1]++;return k}}
{const f=wantIntr;wantIntr=(g,u)=>{const e=g.ks&&g.intr&&g.byId[g.intr.eid];if(e?.bc?.ks&&!e.bc.twGuard&&isIgn(g,u))return null;return f(g,u)}}
{const f=dealDmg;dealDmg=(g,src,tg,...x)=>{const h=tg.hp,low=tg.kind==='boss'&&!tg.sumBy&&tg.hp<=tg.hpMax*.3&&tg.team===1,r=f(g,src,tg,...x);if(low&&S&&src?.team===0){const q=S.low,d=Math.max(0,h-tg.hp);if(src===g.player)q.me+=d;q.all+=d;q.t[Math.floor(g.t*2)]=1}return r}}
function trip(o,i){
  clean();const {dg,lv,gear='T2',cls='mage',ti=0}=o,wk=0,a=[5,3,4][i%3],b=(i+(i>>3))%2?9:10;MAS=o.mas??6;IGN=o.ign||'';
  reseed(2000+i*41);const T0=gear==='T0';
  const ch=makeChar(cls,{tree:ti,gear});SAVE.chars.length=0;addChar(ch);CH=ch;socWorld();CH.crewMem={};CH.khCrewGear={};CH.crew=[];CH.meetStone={};
  if(!T0&&o.or!==0){const x=khOrangeId(cls,ti),y=khOrangeComId(cls);CH.khOrT={};ch.eq[ITEM[x].slot]=x;ch.khOrT[x]=o.or||1;if(gear!=='T1'&&gear!=='T2'){ch.eq[ITEM[y].slot]=y;ch.khOrT[y]=o.or||1}}
  const role=roleOfChar(CH),Q=['tank','heal','dps','dps','dps'],mine=Q.indexOf(role);
  const want=[role==='tank'?null:['warrior',0],role==='heal'?null:['priest',0],...(role==='dps'?['hunter','rogue']:['mage','hunter','rogue']).map(c=>[c,c==='mage'?0:1])].filter(Boolean),used=new Set([CH.name]),plan=[];
  Q.forEach((r,j)=>{if(j===mine){plan.push(null);return}const [c,sp]=want.shift();let m;for(let k=0;k<40;k++){m=crewPerson(crewName(Math.random,used),c);if(m.x>=.45)break}m.sp=sp;plan.push(m);
    if(o.real)return;const k={eq:outfit(gear,c,sp).eq,lv:LV_CAP,log:[],seen:[]},pr=khBotProfile(CH,m.id,m.n,m.c,m.r,LV_CAP);if(pr.key)CH.khCrewGear[pr.key]=k;else pr.p.kit=k});
  const seed=51001+i*1777,aff=o.aff||[],g=G=newDungeon(charStats(CH),dg,seed,{auto:true,ks:{lv,aff,trail:[a,b]}});
  if(!meetApply(g,plan))throw Error('没组上');
  for(const u of g.party)if(u.kind==='bot'){const m=crewMem(u.name).ksm={};for(const d of KS_DG)for(const x of Object.keys(KS_AFF))m[d+'_'+x]=MAS;u.ksName=null}
  WET=[0,0];S={low:{me:0,all:0,t:{}},a:{},kunLife:0,kunN:0,kunHp:0,feast:0,pull:[]};
  const E={},lim=ksLimit(dg,lv);let wipe=0,ft=0,bt=0,low=0,minAll=0,n=0,still=0,maxStill=0,px=0,py=0;
  reseed(seed);
  for(let k=0;k<30*lim*3&&!g.result&&ksTime(g)<lim*2.2;k++){tickG(g);
    for(const e of g.ev)if(e.k.startsWith('ks')&&e.k!=='ksSup'&&e.k!=='ksHeal'){const k=e.k==='ksBoom'&&!e.n?'boomSafe':e.k==='ksBroken'?(g.byId[e.u]?.twGuard?'gBroken':'jBroken'):e.k;E[k]=(E[k]||0)+1}
    g.ev.length=0;
    if(g.state==='wipe'){wipe++;if(wipe>=8)break;retryStage(g);if(!g.auto)setAuto?.(true);g.auto=true;g.manual=false}
    const f=g.units.some(e=>e.team===1&&e.alive&&e.combat);if(f){if(g.boss?.alive&&g.boss.combat)bt+=1/30;else ft+=1/30}
    if(k%10===0&&f){let m=1;for(const u of g.party)m=Math.min(m,u.alive?u.hp/u.hpMax:0);n++;minAll+=m;if(m<.35)low++}
    if(k%30===0){const p=g.party.find(u=>u.alive)||g.player,mv=Math.abs(p.x-px)+Math.abs(p.y-py);if(mv<3&&!f&&g.state==='play'&&!g.cleared)still++;else still=0;maxStill=Math.max(maxStill,still);px=p.x;py=p.y}
    if(maxStill>60)break}
  const r3=x=>+x.toFixed(3),R=g.ks.review||{},ab=g.ks.affBy,M={};for(const k in g.ks.miss)M[k]=[g.ks.miss[k].n,g.ks.miss[k].bad];
  const dm=g.party.reduce((s,u)=>s+u.dmg,0),tk=g.party.reduce((s,u)=>s+(u.taken||0)/u.hpMax,0),A={};for(const k in S.a)A[k]=[r3(S.a[k][0]),S.a[k][1],S.a[k][2]];
  const out={lowd:[Math.round(S.low.me/Math.max(.5,Object.keys(S.low.t).length/2)),Math.round(S.low.all/Math.max(.5,Object.keys(S.low.t).length/2))],wet:+(WET[1]/Math.max(1,WET[0])).toFixed(3),dg,lv,gear,cls,ti,i,real:o.real||0,ign:IGN,aff:aff.join('+'),done:g.result==='win'?1:0,t:+ksTime(g).toFixed(1),in:g.ks.res?.inTime?1:0,up:g.ks.res?.up??null,dead:g.ks.deaths,wipe,
    ft:Math.round(ft),bt:Math.round(bt),low:r3(low/Math.max(1,n)),avgMin:r3(minAll/Math.max(1,n)),E,A,M,dm:Math.round(dm/1000),tk:r3(tk),feast:Math.round(S.feast/1000),kun:S.kunN?[S.kunN,r3(S.kunLife/S.kunN),Math.round(S.kunHp/1000)]:0,
    ab:Object.fromEntries(Object.entries(ab).map(([k,v])=>[k,Math.round(v/1000)])),pull:[S.pull.length,S.pull.reduce((x,y)=>x+y,0)],rc:g.ks.reviewCasts,still:maxStill,cil:+(g.party.filter(u=>u!==g.player).reduce((q,u)=>q+(u.il||0),0)/4).toFixed(1)};
  S=null;return out;
}
if(A.sel)for(const o of A.runs)for(let i=o.from||0;i<(o.from||0)+(o.n||1);i++){try{out(JSON.stringify({tag:o.tag||'',...trip(o,i)}))}catch(e){out(JSON.stringify({tag:o.tag||'',fail:1,...o,i,e:String(e.stack||e).slice(0,400)}))}}
