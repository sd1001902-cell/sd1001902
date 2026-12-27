// 团本公用：造一支集合石队伍、把一个首领单独打一遍。要用 shard.cjs 备好的网页（露出了集合石的选人函数）
// 例子：out(JSON.stringify(raidRun({dg:'night',boss:'nt_rider',gear:'T3',heroic:true,cls:'mage',ti:1,i:0})))
// 公共部分：组十人队、单独打一个首领、把过程里的数记下来
const ARGS=ARG?JSON.parse(ARG):{};
function kit(key,c,sp){
  if(key!=='T3h'&&key!=='T1h'&&key!=='T2h')return outfit(key,c,sp);
  const lo={T1h:'T0',T2h:'T1',T3h:'T2'}[key],hi={T1h:'T1',T2h:'T2',T3h:'T3'}[key];
  const a=outfit(lo,c,sp),b=outfit(hi,c,sp);
  for(const s of ['head','chest','legs'])a.eq[s]=b.eq[s];
  return a;
}
const DEFTREE={warrior:0,paladin:0,priest:0,mage:0,hunter:1,rogue:1};
// crewGear 不写就用集合石招来的人原来的装备；skill 不写就用他们原来的水平
function team(dg,{heroic=false,gear='T1',crewGear='',cls='mage',ti,skill=null}={}){
  if(ti===undefined)ti=DEFTREE[cls];
  const ch=kit(gear,cls,ti);ch.name='检查员';
  SAVE.chars.length=0;addChar(ch);CH=ch;socWorld();
  const q={drafts:{},preferred:{},faces:new Map(),heroic};
  MEET.roster(q,dg,0);MEET.fill(q);
  const bad=q.B.findIndex(m=>!m);if(bad>=0)throw Error('没组满 '+bad);
  for(const m of q.B)if(!m.self){
    if(skill!=null)m.x=skill;
    if(crewGear){
      const profile=khBotProfile(CH,m.id,m.n,m.c,m.r,40);
      const k={eq:kit(crewGear,m.c,m.sp).eq,lv:40,log:[],seen:[]};
      if(profile.key)(CH.khCrewGear||={})[profile.key]=k;else profile.p.kit=k;
    }
  }
  CH.meetStone={'10_0':q.B,pick10:0};
  CH.crewMem={};delete CH.khReview;
  return {ch,B:q.B};
}
function startRaid(dg,boss,seed,{heroic=false,master=null,crown}={}){
  const order=raidBosses(dg);
  const g=newDungeon(charStats(CH),dg,seed,{heroic,crown,landRun:false,from:0,done:order.slice(0,order.indexOf(boss))});
  G=g;if(!meetApply(g))throw Error('集合石阵容没用上');
  const id=raidCrewId(boss);
  if(master!=null)for(const u of g.party)if(u!==g.player){u.khCrewXP||(u.khCrewXP={});u.khCrewXP[id]=master}
  return g;
}
// 跳过路上的小怪，把全队放到首领脚下
function toBoss(g,boss){
  const b=g.bossU.find(u=>u.mob===boss);
  for(const u of g.units)if(u.team===1&&u.kind!=='boss')u.alive=false;
  g.party.forEach((u,i)=>{u.x=u.px=b.x+(i%5-2)*60;u.y=u.py=(g.crown&&boss==='nt_king'?b.arena.y:b.y)+120+Math.floor(i/5)*45});
  g.region=g.map.regions.find(r=>r.id===b.arena.reg)||g.region;
  return b;
}
const finite=v=>Number.isFinite(v);
function sane(g){
  for(const u of g.units){
    if(!finite(u.x)||!finite(u.y)||!finite(u.hp)||!finite(u.hpMax)||!finite(u.pow)||!finite(u.dmgK)||!finite(u.res))return (u.name||u.mob)+' '+[u.x,u.y,u.hp,u.hpMax,u.pow,u.dmgK,u.res].join('/');
  }
  for(const z of g.zones)if(!finite(z.x)||!finite(z.y)||!finite(z.t)||!finite(z.dmg))return '地面范围 '+z.n+' '+[z.x,z.y,z.t,z.dmg].join('/');
  return '';
}
let PLAY3;
function drivePlayer(g,b,o){
  if(PLAY3==="none"){
    // 只按基础技能，完全不处理指令，仍有主动操作，避免误入挂机撤退。
    if(g.player.alive&&g.tick%15===0)g.input.press.push(0);
    return;
  }
  const p=g.player;if(!p.alive||!b.combat)return;
  if(['wolf','stone'].includes(g.night?.cast?.kind))dutyHold(p);
  botAI(g,p,TICK);
  if(g.tick%30===0&&g.khDuty)khRaidActive(g);
  const n=g.night;
  if(PLAY3!=='walk'&&g.t-b.combatT>1&&!(p.cds[p.sk[SK_SLOTS]]>0)&&(b.mob!=='nt_dragon'||roleOf(p)==='tank'||n?.stage===1&&b.hp>b.hpMax*.86||n?.stage===4))g.input.press.push(SK_SLOTS);
  // 和小样一致，保留技能操作，去掉所有主动移动。
  if(PLAY3==="still")p.mx=p.my=0;
  if(PLAY3==='follow'){p.mx=p.my=0;const R=CLS[p.cls].auto?.melee?p.r+MELEE_R-6:CLS[p.cls].rng-20;if(dist(p,b)-b.r>R&&!p.cast)moveTo(p,b.x,b.y,b.r+R-4)}
  g.input.mx=p.mx;g.input.my=p.my;
};
function pull(g,b){g.player.target=b.id;g.input.pull=1}
/* 打一场。返回胜负、用时、死人、输的原因、机制次数、报错 */
function battle(g,b,o={}){
  const p=g.player,ROLE=u=>u===p?'玩家':({tank:'坦',heal:'奶',dps:'输'})[roleOf(u)];
  const R={win:false,t:0,hp:100,why:'',deaths:0,first:null,pdead:null,ev:{},err:null,nan:'',dead:[],hitBy:{},miss:{},wave:[],quiet:0};
  let n=null,lastHit=0,maxQuiet=0,lastAct=g.t;
  const cap=o.cap||600;
  while(g.t<cap+(b.combatT||0)&&g.state==='play'&&b.alive){
    try{
      drivePlayer(g,b,o);
      tickG(g);
      if(g.ev.length&&g.state==='play'&&b.alive)crewEvents(g);
    }catch(e){R.err=String(e&&e.stack||e).split('\n').slice(0,6).join(' | ');break}
    if(g.night)n=g.night;
    for(const e of g.ev){
      R.ev[e.k]=(R.ev[e.k]||0)+1;
      if(o.onEv)o.onEv(e,g,b);
      switch(e.k){
        case 'die':{const u=g.byId[e.u];if(u&&u.team===0){R.deaths++;const at=+(g.t-b.combatT).toFixed(1);if(R.first===null)R.first=[ROLE(u),at];if(u===p&&R.pdead===null)R.pdead=at;R.dead.push(ROLE(u)+'@'+Math.round(at))}break}
        case 'khShockWarning':R.wave.push(e.reason+'@'+Math.round(g.t-b.combatT));break;
        case 'dmg':{const u=g.byId[e.t];if(e.s===b.id||u===b)lastAct=g.t;break}
      }
    }
    maxQuiet=Math.max(maxQuiet,g.t-lastAct);
    if(g.tick%30===0&&!R.nan)R.nan=sane(g);
    if(o.onTick)o.onTick(g,b);
    g.ev.length=0;
  }
  R.win=!b.alive&&!R.err;R.t=+(g.t-(b.combatT||g.t)).toFixed(1);R.hp=+(Math.max(0,b.hp)*100/b.hpMax).toFixed(1);
  R.enr=!!b.enr;R.timed=!!g.khDuty?.rage?.expired;R.quiet=+maxQuiet.toFixed(1);
  R.alive=g.party.filter(u=>u.alive).length;R.state=g.state;
  R.reason=R.win?'':R.err?'报错':g.state==='play'?'没打完':g.khRetreat?'挂机撤退':R.timed?'狂暴超时':(n?.reason||(b.enr?'狂暴后团灭':'团灭'));
  R.miss=n?{miss:n.miss,won:n.won,faults:n.faults||0,brand:n.brand||0}:null;
  R.botMis=g.party.filter(u=>u!==p).reduce((a,m)=>a+(m.mis?.hit||0),0);
  R.botIntr=g.party.filter(u=>u!==p).reduce((a,m)=>a+(m.mis?.intr||0),0);
  R.pMis=p.mis?.hit||0;
  R.dps=Math.round(p.dmg/Math.max(1,R.t));R.hps=Math.round(p.heal/Math.max(1,R.t));
  return R;
}
loadGame();
const original=[...disk.entries()],pool=ARGS.data?JSON.parse(fs.readFileSync(ARGS.data,'utf8')):[];
function one(o){
 const {boss:id,i=0,heroic=true,play='bot',cls='mage',ti=1,master=6}=o;
 const dg=id.startsWith('nt_')?'night':id.startsWith('tq_')?'tianqing':'youdu',gear=o.gear||({night:'T3',tianqing:'T2',youdu:'T1'})[dg];
 disk.clear();for(const [k,v] of original)disk.set(k,v);G=null;reseed(4111);loadGame();SAVE.chars.length=0;
 let seed=45119+i*1911;
 if(o.snap){
   const snaps=pool.map((a,j)=>[a,j]).filter(([a])=>a.b===id&&!!a.h===heroic);
   assert(snaps.length,'缺少对照阵容 '+id+(heroic?' 英雄':' 普通'));
   const [a,j]=snaps[i%snaps.length];
   const ch=outfit('T0',a.cls,a.ti);ch.name='检查员';ch.lv=LV_CAP;ch.qd.q11=1;ch.eq={...a.eq};addChar(ch);CH=ch;socWorld();
   CH.khOrT={...a.orT};CH.khCrewGear={};for(const [k,v] of Object.entries(a.gear))CH.khCrewGear[k]={log:[],seen:[],...v};
   CH.crewMem={};for(const [n,m] of Object.entries(a.mem))crewMem(n).master={...m};CH.meetStone={'10_0':a.team.map(x=>x&&({...x})),pick10:0};
   seed=61001+j*1777+Math.floor(i/snaps.length)*977;
 }else{
   reseed(1000+i*37);team(dg,{heroic,gear,crewGear:gear,cls,ti});
   const a=khOrangeId(cls,ti),c=khOrangeComId(cls);
   CH.khOrT={[a]:1,[c]:1};for(const k of [a,c])CH.eq[ITEM[k].slot]=k
 }
 reseed(seed);PLAY3=play;
 const g=startRaid(dg,id,seed,{heroic,master:o.snap?null:master,crown:o.legacy?false:undefined}),b=toBoss(g,id);
 if(o.sub&&g.tanks.includes(g.player)){
   g.tanks=[g.tanks.find(u=>u!==g.player),g.player];g.tank=g.tanks[0];
 }
 // 验证同种子两次确实抽到了同一批人、同一批初装。签名不含实战换装后才生效的临时橙装。
 const audit=o.audit?{dg,gear:o.snap?'progress':gear,seed,name:b.name,order:raidBosses(dg).indexOf(id)+1,
   roster:skHash(JSON.stringify(CH.meetStone['10_0'].map(m=>!m||m.self?[CH.cls,khSpec(CH)?.ti,CH.eq]:[m.n,m.c,m.r,m.sp,m.x,khBotProfile(CH,m.id,m.n,m.c,m.r,40).kit.eq]))),
   hpMax:b.hpMax,core:g.party.filter(u=>u.flags.khOrange).length,common:g.party.filter(u=>u.flags.khOrCom).length}:null;
 const role=g.tank===g.player?'main':isTank(g,g.player)?'sub':roleOf(g.player);
 if(o.trim)g.units=g.units.filter(u=>u.alive||u.kind==='boss'||!u.pk);
 // 王座下阶 3.6 秒，攀城 5.8 秒，动作期间不计入战斗时限。
 const wait=g.crown&&(id==='nt_king'||id==='nt_dragon')?Math.ceil(6/TICK):60;
 pull(g,b);for(let k=0;k<wait&&!b.combat;k++){tickG(g);crewEvents(g);g.ev.length=0}
 assert(b.combat,'开怪失败 '+id);
 const s=g.bp;
 if(!o.base)assert(s?.id===id,'未启用 '+id);
 if(o.policy)s.strategy=o.policy;
 if(o.unit){
   for(let k=0;k<30;k++){tickG(g);g.ev.length=0}
   cases[id](g,b,s,assert);
   g.state='wipe';retryStage(g);assert(!g.bp&&b.alive&&!b.combat);
   // 保留演武场旧版的拦马单测，正式入口同时验证过桥，不共享两次的战斗状态。
   if(id==='nt_rider'&&!o.legacy)one({...o,legacy:true});
   return {id,unit:true,heroic}
 }
 if(o.dead)kill(g,g.player,b);
 if(o.behind){const p=g.player;p.x=p.px=b.arena.x-b.arena.r+40;p.y=p.py=b.arena.y;}
 const R=battle(g,b,{});if(R.err||R.nan)throw Error(R.err||R.nan);
 if(audit){
   audit.dps=Math.round(g.party.reduce((sum,u)=>sum+u.dmg,0)/Math.max(1,R.t));
   audit.hps=Math.round(g.party.reduce((sum,u)=>sum+u.heal,0)/Math.max(1,R.t));
   audit.standing=R.alive;
 }
 return {id,i,heroic,play,role,...audit,scenario:o.dead?"dead":o.behind?"behind":o.sub?"sub":play,master:o.snap?'replay':master,policy:o.policy,win:+R.win,t:R.t,hp:R.hp,deaths:R.deaths,reason:R.reason,rounds:s?.rounds,first:s?.first,hard:s?.hard,cls:g.player.cls,dead:R.pdead}
}
// node tests/boss-run.cjs --arg='{"matrix":6,"master":12}'。可传 --html=旧版网页，或 lower:true 穿前一档。
// 传入 data 指向逐周模拟产出的阵容 JSON 数组，以当时装备、队友和熟练度回放。from 从零起算。
function matrix(){
 const jobs=[],start=ARGS.from??0;
 assert(Number.isInteger(start)&&start>=0);
 for(let i=start;i<start+ARGS.matrix;i++)for(const heroic of [false,true]){
   for(const [tier,dg] of ['youdu','tianqing','night'].entries())for(const boss of raidBosses(dg)){
     jobs.push({boss,i,heroic,snap:!!ARGS.data,master:ARGS.master??12,gear:'T'+(tier+(ARGS.lower?0:1)),base:boss==='nt_dragon',audit:true});
   }
 }
 return jobs.filter((_,i)=>i%(ARGS.parts||1)===(ARGS.part||0));
}
for(const o of ARGS.jobs||(ARGS.matrix?matrix():null)||Object.keys(KH_PLANS).map(boss=>({boss,unit:true}))){
 try{out(JSON.stringify(one(o)))}catch(e){out(JSON.stringify({id:o.boss,err:e.stack?.slice(0,550)}));throw e}
}
