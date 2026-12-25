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
function startRaid(dg,boss,seed,{heroic=false,master=null}={}){
  const order=raidBosses(dg);
  const g=newDungeon(charStats(CH),dg,seed,{heroic,from:0,done:order.slice(0,order.indexOf(boss))});
  G=g;if(!meetApply(g))throw Error('集合石阵容没用上');
  const id=raidCrewId(boss);
  if(master!=null)for(const u of g.party)if(u!==g.player){u.khCrewXP||(u.khCrewXP={});u.khCrewXP[id]=master}
  return g;
}
// 跳过路上的小怪，把全队放到首领脚下
function toBoss(g,boss){
  const b=g.bossU.find(u=>u.mob===boss);
  for(const u of g.units)if(u.team===1&&u.kind!=='boss')u.alive=false;
  g.party.forEach((u,i)=>{u.x=u.px=b.x+(i%5-2)*60;u.y=u.py=b.y+120+Math.floor(i/5)*45});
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
// 玩家由脚本代打：play='bot' 用队友那套走位和出手（相当于操作熟练）；'still' 站着不动只按技能；'none' 什么都不按
function drivePlayer(g,b,o){
  const p=g.player;
  if(!p.alive||!b.combat)return;
  if(o.play==='none')return;
  if(['wolf','stone'].includes(g.night?.cast?.kind))dutyHold(p);
  botAI(g,p,TICK);
  if(g.night&&g.tick%30===0)g.input.press.push(0);
  const n=g.night;
  if(g.t-b.combatT>1&&!(p.cds[p.sk[SK_SLOTS]]>0)&&(b.mob!=='nt_dragon'||n?.stage===1&&b.hp>b.hpMax*.86||n?.stage===4))g.input.press.push(SK_SLOTS);
  g.input.mx=p.mx;g.input.my=p.my;
  if(o.play==='still'){g.input.mx=g.input.my=0;p.mx=p.my=0}
}
function pull(g,b){g.player.target=b.id;g.input.pull=1}
/* 打一场。返回胜负、用时、死人、输的原因、机制次数、报错 */
function battle(g,b,o={}){
  const p=g.player,ROLE=u=>u===p?'玩家':({tank:'坦',heal:'奶',dps:'输'})[roleOf(u)];
  const R={win:false,t:0,hp:100,why:'',deaths:0,first:null,pdead:null,ev:{},err:null,nan:'',dead:[],hitBy:{},miss:{},wave:[],quiet:0};
  let n=null,lastHit=0,maxQuiet=0,lastAct=g.t;
  const cap=o.cap||600;
  while(g.t-(b.combatT||g.t)<cap&&g.state==='play'&&b.alive){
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
const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;




// 一场。i 是第几支队伍（名单种子 1000+i*37，战斗种子 45119+i*1911，和历史基线同一套）。ops 可带 crewGear、master（0–12，默认 6）、play（bot、still、none）
function raidRun(o){
  const {dg='night',boss,gear='T3',crewGear,heroic=true,cls='mage',ti,i=0,master=6,play='bot'}=o;
  reseed(1000+i*37);team(dg,{heroic,gear,crewGear:crewGear||gear,cls,ti});CH.crewMem={};delete CH.khReview;
  const seed=45119+i*1911;reseed(seed);const g=startRaid(dg,boss,seed,{heroic,master}),b=toBoss(g,boss);pull(g,b);
  for(let k=0;k<60&&!b.combat;k++){tickG(g);crewEvents(g);g.ev.length=0}
  const base=new Map(g.party.map(u=>[u.id,[u.dmg,u.heal]])),r=battle(g,b,{play}),t=Math.max(1,r.t);
  r.party=g.party.map(u=>({me:u===g.player,n:u.name,spec:u.cls+(u.flags.khBranch?u.flags.khBranch-1:u.tree),role:roleOf(u),dps:Math.round((u.dmg-base.get(u.id)[0])/t),hps:Math.round((u.heal-base.get(u.id)[1])/t),alive:u.alive,il:u.il||u.gear?.il}));
  return {boss,i,gear,win:r.win,t:r.t,hp:r.hp,deaths:r.deaths,why:r.reason,first:r.first,pdead:r.pdead,err:r.err,nan:r.nan,party:r.party,g,b,r}
}
