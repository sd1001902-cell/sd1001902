// 每周末的真队伍再打一遍：同一份装备、同一批种子，只换队友橙装阶位（new=新节奏记下的，old=改前规则按同一份履历算，none=都不带）
const RP=JSON.parse(ARG),DSKR=[...disk.entries()];
drivePlayer=function(g,b,o){const p=g.player;if(!p.alive||!b.combat)return;if(['wolf','stone'].includes(g.night?.cast?.kind))dutyHold(p);botAI(g,p,TICK);if(g.tick%30===0&&g.khDuty)khRaidActive(g);const n=g.night;
  if(g.t-b.combatT>1&&!(p.cds[p.sk[SK_SLOTS]]>0)&&(b.mob!=='nt_dragon'||roleOf(p)==='tank'||n?.stage===1&&b.hp>b.hpMax*.86||n?.stage===4))g.input.press.push(SK_SLOTS);g.input.mx=p.mx;g.input.my=p.my};
const cnt=m=>{let n=0;for(;m;m&=m-1)n++;return n};
function oldRank(h){const hero=cnt(h.heroic),all=h.normal|h.heroic,c=[0,1,2].map(i=>cnt(all>>8*i&255)),best=h.best||0;let core=(h.runs||0)>=5?1:0,common=0;if(core&&c[1]===8)core=2;if(core>=2&&hero>=4)core=3;if(core&&c[2]===8)common=1;if(common&&(best>=12||hero>=8))common=2;if(common>=2&&best>=15&&hero>=8)common=3;return {core,common}}
const o=RP.snap;
// 各次养号用的是同一批世界居民，十几个人的手气代表不了所有玩家。new 按周把履历重走一遍，手气每个号、每次各掷一套。
const LUCK=khCrewLuck;
function paced(key,salt){const [c,r,n]=key.split('|'),p={n,c,r};khCrewLuck=()=>LUCK({n:n+'#'+salt,c,r});let st={core:0,common:0},t=clock.now;
  RP.hist.forEach((H,w)=>{const h=H[key];if(!h||!h.n)return;const q={...h,core:st.core,common:st.common};delete q.up;if(st.up)q.up=st.up;const x=khCrewPromote(p,{path:q},t+w*6048e5).path;st={core:x.core||0,common:x.common||0,up:x.up}});khCrewLuck=LUCK;return st}
for(const [dg,h] of RP.raids)for(let r=0;r<(RP.rep||1);r++)for(const boss of raidBosses(dg))for(const arm of RP.arms){try{
  disk.clear();for(const [k,v] of DSKR)disk.set(k,v);reseed(4111);loadGame();G=null;SAVE.chars.length=0;
  const ch=outfit('T0',o.cls,o.ti);ch.name='检查员';ch.lv=LV_CAP;ch.qd.q11=1;ch.eq={...o.eq};addChar(ch);CH=ch;socWorld();
  CH.khOrT=o.orT||{};CH.khCrewGear={};let rank=[0,0,0,0],dbl=0;
  for(const [k,v] of Object.entries(o.gear)){const path={...v.path},a=arm==='old'?oldRank(path):arm==='none'?{core:0,common:0}:arm==='new'?paced(k,o.w+'-'+(r+(RP.r0||0))):{core:path.core||0,common:path.common||0};Object.assign(path,a);if(path.n===undefined)path.n=0;rank[a.core]++;if(a.core===3&&a.common===3)dbl++;
    CH.khCrewGear[k]={log:[],seen:[],eq:v.base,lv:v.lv,path,...(v.reserve?{reserve:v.reserve}:{})}}
  CH.crewMem={};for(const [n,m] of Object.entries(o.mem))crewMem(n).master={...m};CH.meetStone={'10_0':o.team,pick10:0};
  const seed=61001+o.w*1777+o.wk*313+(r+(RP.r0||0))*977;reseed(seed);const g=startRaid(dg,boss,seed,{heroic:!!h}),b=toBoss(g,boss);pull(g,b);
  for(let k=0;k<60&&!b.combat;k++){tickG(g);crewEvents(g);g.ev.length=0}
  const bots=g.party.filter(u=>u!==g.player),d0=g.party.reduce((s,u)=>s+u.dmg,0),R=battle(g,b,{});
  out(JSON.stringify({arm,r,w:o.w,wk:o.wk+1,k:o.cls+o.ti,dg:dg+(h?'H':''),b:boss,win:R.win?1:0,t:R.t,hp:R.hp,dead:R.deaths,why:R.reason,rank,dbl,worn:bots.filter(u=>u.flags.khOrange).length,t3:bots.filter(u=>u.flags.khOrT===3).length,cil:+avg(bots.map(u=>u.il||u.gear?.il||0)).toFixed(1),team:Math.round((g.party.reduce((s,u)=>s+u.dmg,0)-d0)/Math.max(1,R.t)),err:R.err||undefined}));
}catch(e){out(JSON.stringify({arm,fail:String(e.stack||e).slice(0,300)}))}}
