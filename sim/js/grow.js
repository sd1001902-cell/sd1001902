// 练级与对战对照。ARG={runs:[{k:'dg'|'ks'|'arena'|'bg'|'field'|'quest'|'idle',...}]}，同种子新旧各跑一遍
loadGame();const A=JSON.parse(ARG),DSK=[...disk.entries()];
const clean=()=>{disk.clear();for(const [k,v] of DSK)disk.set(k,v);reseed(4111);loadGame();G=null};
const WK0=Date.UTC(2027,0,4,12);
function hero(cls,ti,lv,name='检查员'){
  const ch=newChar('seal','human',cls,name);ch.lv=lv;
  for(const j of botTrees(cls,ti))for(const t of TREE[cls][j].t)for(let n=0;n<t.max;n++)if(!talAdd(ch,t.id))break;
  khMainSet(ch,ti);lvLearn(ch);
  while(ch.bar.length<SK_SLOTS)ch.bar.push('');
  khMainBarRefresh(ch);
  ch.eq={...khBotStarter({c:cls,n:name,r:'human'},lv).eq};
  return ch;
}
const F=Number.isFinite;
function scan(g,bad){for(const u of g.units){for(const k of ['x','y','hp','hpMax','shield','dmg','heal','taken','pow'])if(u[k]!==undefined&&!F(u[k]))bad[k+'非数']=(bad[k+'非数']||0)+1;
  if(u.hp<0||u.shield<0||u.res<-1e-6||u.hpMax<=0)bad['负数']=(bad['负数']||0)+1;
  if(u.res!==undefined&&u.res!==null&&!F(u.res))bad['res非数']=(bad['res非数']||0)+1}}
function evs(g,bad,fn){for(const e of g.ev){if((e.k==='dmg'||e.k==='heal')&&(!F(e.v)||e.v<0))bad['跳字异常']=(bad['跳字异常']||0)+1;fn?.(e)}g.ev.length=0}
function party(g,o,i,seed,capT){
  const bad={};let wipe=0,still=0,mx=0,px=0,py=0,noDmg=0,maxNo=0,last=0,fight=0;const D={},W=[],DU={};
  for(let k=0;k<30*capT&&!g.result;k++){tickG(g);
    evs(g,bad,e=>{if(e.k==='die'){const u=g.byId[e.u];if(u?.team===0&&u.kind!=='pet'&&g.party.includes(u)){D[g.stageI]=(D[g.stageI]||0)+1;const r=u===g.player?'me':roleOf(u);DU[r]=(DU[r]||0)+1}}});
    if(g.state==='wipe'){W.push(g.tw?rooms[g.tw.where].zone:g.stageI);wipe++;if(wipe>=8)break;retryStage(g);g.auto=true;g.manual=false}
    const f=g.units.some(e=>e.team===1&&e.alive&&e.combat);if(f)fight+=1/30;
    if(k%30===0){scan(g,bad);const p=g.player.alive?g.player:g.party.find(u=>u.alive)||g.player,mv=Math.abs(p.x-px)+Math.abs(p.y-py);
      if(mv<3&&!f&&g.state==='play')still++;else still=0;mx=Math.max(mx,still);px=p.x;py=p.y;
      const d=g.party.reduce((s,u)=>s+u.dmg,0);if(f&&d-last<1)noDmg++;else noDmg=0;maxNo=Math.max(maxNo,noDmg);last=d}
    if(mx>60||maxNo>60)break}
  const dm=g.party.reduce((s,u)=>s+u.dmg,0),me=g.player;
  return {win:g.result==='win'?1:0,t:Math.round(g.t),fight:Math.round(fight),wipe,W,dead:Object.values(D).reduce((a,b)=>a+b,0),D,DU,share:+(me.dmg/dm).toFixed(3),
    dps:Math.round(me.dmg/fight),bots:g.party.filter(u=>u!==me).map(u=>[u.cls+u.tree,roleOf(u),Math.round(u.dmg/fight),Math.round((u.heal||0)/fight),u.il,+(u.skill??-1).toFixed(2),u.hpMax]),mh:Math.round((me.heal||0)/fight),mhp:me.hpMax,il:me.gear?.il,still:mx,noDmg:maxNo,st:g.state,stage:g.stageI,bad};
}
const K={
 dg(o,i){
  clean();const {dg,cls,ti,lv}=o;reseed(2000+i*41);clock.now=new Date('2026-12-22T20:30').getTime();
  const ch=hero(cls,ti,lv,'检查员'+i);SAVE.chars.length=0;addChar(ch);CH=ch;socWorld();CH.crewMem={};CH.khCrewGear={};CH.crew=[];CH.meetStone={};
  const q={drafts:{},preferred:{},faces:new Map(),heroic:false};MEET.roster(q,dg,0);if(o.plain)q.pool=q.pool.filter(m=>m.id===undefined);MEET.fill(q);
  if(q.B.some(m=>!m))throw Error('没组满');
  const seed=51001+i*1777,ks=o.ks?{lv:o.ks,aff:ksAffixes(o.ks,WK0+(i%8)*6048e5),trail:[[5,3,4][i%3],i%2?9:10]}:null;
  if(ks)CH.keystone={dg:o.at,lv:o.ks,wk:weekKey(Date.now())};
  const g=G=newDungeon(charStats(CH),ks?o.at:dg,seed,ks?{auto:true,ks}:{auto:true});g.bar=CH.bar;
  if(!meetApply(g,q.B))throw Error('没组上');
  reseed(seed);const r=party(g,o,i,seed,ks?ksLimit(o.at,o.ks)*2.2:2400);
  if(ks){r.lim=g.ks.limit;r.t=Math.round(ksTime(g));r.in=g.ks.res?.inTime?1:0;r.kd=g.ks.deaths;r.aff=ks.aff.join('+')}
  return r;
 },
 // 一个主修对其余 17 个主修，各 rep 场
 arena(o,i){
  clean();reseed(900+i);const pool=CLS_LIST.flatMap(cls=>[0,1,2].map(tree=>({cls,tree,tier:2}))),me=pool.findIndex(p=>p.cls===o.cls&&p.tree===o.ti);
  const ch=o.lv===40?outfit('T3','mage',0):hero('mage',0,o.lv);ch.lv=o.lv;const rand=mkRng(4242+me*977+i*31),R={},bad={};let w=0,n=0,T=0,Tm=0,dr=0,sig=0,to=0;
  for(let j=0;j<18;j++)if(j!==me)for(let k=0;k<o.rep;k++){
    const a=arenaFoe(ch,rand,pool[me]),b=arenaFoe(ch,rand,pool[j]),g=newArena(a.ps,b.ps,Math.floor(rand()*1e9),{lvl:2,lvlP:2});g.auto=true;G=g;let x=0;
    for(;x<6000&&g.state!=='over';x++){tickG(g);evs(g,bad);if(x%30===0)scan(g,bad)}
    if(g.state!=='over')to++;const v=g.result==='draw'?.5:g.result==='win'?1:0;if(v===.5)dr++;w+=v;n++;T+=g.arena.t;Tm=Math.max(Tm,g.arena.t);(R[pool[j].cls]||=[0,0])[0]+=v;R[pool[j].cls][1]++;
    sig=(Math.imul(sig,31)+x+Math.round(g.player.dmg)|0);G=null}
  return {w,n,avg:+(T/n).toFixed(1),max:+Tm.toFixed(1),dr,to,R,sig,bad};
 },
 bg(o,i){
  clean();reseed(700+i*13);const ch=hero(o.cls,o.ti,o.lv,'检查员'+i);SAVE.chars.length=0;addChar(ch);CH=ch;const rnd=mkRng(3300+i*71+o.lv),T=bgTeams(CH,rnd),g=G=newBg(T.a,T.b,8800+i*131,{});g.auto=true;g.bar=CH.bar;
  const bad={};let x=0,st={},mx=0;for(;x<30*620&&g.state!=='over';x++){tickG(g);evs(g,bad);
    if(x%30===0){scan(g,bad);for(const u of g.units){const s=st[u.id]||=[0,0,0];if(u.alive&&g.bg.cd<=0&&Math.abs(u.x-s[0])+Math.abs(u.y-s[1])<3)s[2]++;else s[2]=0;s[0]=u.x;s[1]=u.y;mx=Math.max(mx,s[2])}}}
  const S=g.bg,side=s=>S.sides[s].map(u=>[u.cls,Math.round(u.dmg),u.kb,u.dd]);
  return {over:g.state==='over'?1:0,res:g.result,t:Math.round(S.t),sc:S.sc.map(Math.round),kills:S.kills,A:side(0),B:side(1),still:mx,bad};
 },
 field(o,i){
  clean();const {cls,ti,lv}=o,secs=o.secs||120,ch=hero(cls,ti,lv,'检查员'+i);SAVE.chars.length=0;addChar(ch);CH=ch;
  const zone=zoneFor(ch),a=ZONES[zone].areas.slice().sort((a,b)=>Math.abs(a.lv[0]+a.lv[1]-2*lv)-Math.abs(b.lv[0]+b.lv[1]-2*lv))[0];
  const g=G=newField(charStats(ch),ch.fac,4111+lv+i*97,{auto:true,zone,at:[a.x,a.y]});g.bar=ch.bar;g.autoOpt={ax:a.x,ay:a.y,r:AUTO_R,mobs:null,hold:false};g.auto=true;
  let kills=0,xp=0,deaths=0,still=0,mx=0,px=0,py=0,ld=0;const bad={};
  for(let k=0;k<secs/TICK;k++){tickG(g);evs(g,bad,e=>{if(e.k==='kill'){xp+=fieldKillXp(e,lv);kills++}if(e.k==='die'&&e.u===g.player.id)deaths++});
    if(k%30===0){scan(g,bad);const p=g.player;if(Math.abs(p.x-px)+Math.abs(p.y-py)<3&&p.dmg-ld<1&&p.alive)still++;else still=0;mx=Math.max(mx,still);px=p.x;py=p.y;ld=p.dmg}}
  return {zone,kills,xp:Math.round(xp),deaths,dmg:Math.round(g.player.dmg),still:mx,bad};
 },
 quest(o,i){
  clean();const ch=newChar(o.fac||'seal',FAC[o.fac||'seal'].races[0],o.cls,'任务员');SAVE.chars.length=0;addChar(ch);CH=ch;let done=0,fail=[],xp=0,gold=0;
  for(let r=0;r<QUEST.length*3&&done<QUEST.length;r++)for(const Q of QUEST){if(ch.qd[Q.id])continue;while(ch.lv<Q.lv&&ch.lv<LV_CAP){const b=ch.lv;gainXp(ch,xpNeed(ch.lv));if(ch.lv===b)break}
    if(!qAccept(ch,Q.id))continue;for(let k=0;k<400&&qState(ch,Q)==='on';k++){const O=Q.obj;if(O.mobs||O.mob)qOnKill(ch,O.mobs?O.mobs[k%O.mobs.length]:O.mob);else qBump(ch,Q.id,1)}
    const v=qTurnIn(ch,Q.id);if(!v||!F(v.xp)||!F(v.gold)||v.xp<0||v.gold<0||(v.item&&!ITEM[v.item])){fail.push(Q.id);ch.qd[Q.id]=1}else{xp+=v.xp;gold+=v.gold}done++}
  return {all:QUEST.length,done,fail,xp,gold,lv:ch.lv,ch_gold:ch.gold,bag:ch.bag.length,neg:ch.gold<0||!F(ch.gold)||!F(ch.xp)};
 },
 idle(o,i){
  clean();const rows=[],bad=[];
  for(const lv of [1,5,10,18,26,34,39,40])for(const h of [-5,0,.1,.2,3,12,24,500]){reseed(lv*100+7);const ch=hero(o.cls,1,lv);ch.gold=0;SAVE.chars.length=0;addChar(ch);CH=ch;ch.last=1e12;const r=idleCalc(ch,1e12+h*3600e3);
    if(r&&(!F(r.xp)||!F(r.gold)||r.xp<0||r.gold<0||r.items.some(x=>!ITEM[x])))bad.push([lv,h]);rows.push([lv,h,r?r.xp:0,r?r.up:0,r?r.gold:0,r?r.items.length:0,ch.lv])}
  return {rows,bad};
 }};
for(const o of A.runs)for(let i=o.from||0;i<(o.from||0)+(o.n||1);i++){const t0=realNow();try{out(JSON.stringify({...o,i,...K[o.k](o,i),ms:realNow()-t0}))}catch(e){out(JSON.stringify({...o,i,err:String(e.stack||e).slice(0,600)}))}}
