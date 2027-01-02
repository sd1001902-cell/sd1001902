// v3 自己写的团本计量。ARG={com:{公共},cells:[{dg,boss,gear,crew,cls,ti,n:[从,到],core,comt,master,play,tag}]}
loadGame();
const A3=JSON.parse(ARG),DISK3=[...disk.entries()];
const clean3=()=>{disk.clear();for(const [k,v] of DISK3)disk.set(k,v);reseed(4111);loadGame();G=null};
let PLAY3='bot';
{ // 只走位：手动按的技能一律不放，基础自动照打
  const c0=castSk;castSk=function(g,u,id,loud,basic){if(PLAY3==='walk'&&g&&u===g.player&&!basic)return 'cd';return c0.apply(this,arguments)};
}
// 像人的玩家：看见变化 0.5～0.8 秒才动，走路八方向，新任务有一成五整件漏掉两秒半。
function mkHuman(seed){
  const R=mkRng(seed^0x5a5a);let sx=0,sy=0,wx=0,wy=0,since=0,wait=0,blind=0,still=0;
  return (g,p)=>{
    const want=len2(p.mx,p.my)>.05;let dx=0,dy=0;
    if(want){const a=Math.round(datan2(p.my,p.mx)/(PI/4))*PI/4;dx=Math.round(dcos(a)*1000)/1000;dy=Math.round(dsin(a)*1000)/1000}
    if(g.t<blind){g.input.mx=sx=0;g.input.my=sy=0;return}
    if(dx!==wx||dy!==wy){
      const moving=sx||sy;
      if(!(since&&g.t-since<wait)||!want!==!(wx||wy)){since=g.t;wait=moving?(want?.18+.17*R():.22+.2*R()):.5+.3*R()}
      if(want&&!moving&&!(wx||wy)&&g.t-still>1.2&&R()<.15){blind=g.t+2.5;wx=wy=0;return}
      wx=dx;wy=dy;
    }
    if((sx!==wx||sy!==wy)&&g.t-since>=wait){sx=wx;sy=wy;if(!sx&&!sy)still=g.t}
    g.input.mx=sx;g.input.my=sy;
  }
}

// 故意不做某一招，看会怎样。每场开头还原。
const RAW3={target:rhTarget,block:rhBlockDuty,tank:rhTankDuty,duty:rhDuty,hold:rhHoldDuty,h:{...RH_CFG.heroic},n:{...RH_CFG.normal}};let HUM3=null;
function spoil3(k){
  rhTarget=RAW3.target;rhBlockDuty=RAW3.block;rhTankDuty=RAW3.tank;rhDuty=RAW3.duty;rhHoldDuty=RAW3.hold;
  if(k==='nohead'){rhTarget=()=>null;rhDuty=(g,b,n,u)=>isTank(g,u)?RAW3.duty(g,b,n,u):0}
  if(k==='noblock')rhBlockDuty=()=>0;
  if(k==='nodrag')rhTankDuty=(g,b,n,u,h)=>b.target===u.id?0:RAW3.tank(g,b,n,u,h);
  if(k==='nohold')rhHoldDuty=(g,b,n,u)=>{u.target=b.id;return ntWalkTo(g,u,b,b.r+u.r+22)};
  if(k==='notank')rhTankDuty=()=>0;
}
function watch3(g,b){
  const q=g.rideQuest;if(!q||q.phase!=='grave')return;
  const H=g.__H??={n:0,brk:0,join:0,held:0,leak:0,lk:0,dur:0,max:0,low:0,bump:0,sw:0,at:+(g.t-b.combatT).toFixed(0),hp0:+(b.hp/b.hpMax*100).toFixed(1),solo:0};
  const h=q.head;
  if(h&&H.h!==h){H.h=h;H.n++;H.t0=g.t;if(rhSolo(g))H.solo++}
  if(h){H.lw=h.low;if(h.pulls>(h.__p||0)){h.__p=h.pulls;H.pull=(H.pull||0)+1}H.pt=(H.pt||0)+(h.grip?1/30:0)}
  if(H.h&&!h){const d=g.t-H.t0;if((q.joins||0)>H.join){H.join++;if(rhSolo(g))H.sj=(H.sj||0)+1}else{H.brk++;H.dur+=d;H.max=Math.max(H.max,+d.toFixed(1));H.low+=H.lw}H.h=null}
  for(const s of q.soul||[]){H.held+=s[0];H.leak+=s[1];H.lk++}if(q.soul)q.soul=[];
  H.bump=q.bumps||0;H.tkd=g.tanks.filter(u=>!u.alive).length;
}
const HK3={};      // 首领生命再乘多少（试算用）
drivePlayer=function(g,b,o){
  const p=g.player;if(!p.alive||!b.combat)return;
  if(['wolf','stone'].includes(g.night?.cast?.kind))dutyHold(p);
  botAI(g,p,TICK);
  if(g.tick%30===0&&g.khDuty)khRaidActive(g);
  const n=g.night;
  if(PLAY3!=='walk'&&g.t-b.combatT>1&&!(p.cds[p.sk[SK_SLOTS]]>0)&&(b.mob!=='nt_dragon'||roleOf(p)==='tank'||n?.stage===1&&b.hp>b.hpMax*.86||n?.stage===4))g.input.press.push(SK_SLOTS);
  // 站桩：够不着才往首领跟前走，别的一概不躲、不管
  if(PLAY3==='still'){p.mx=p.my=0;const R=CLS[p.cls].auto?.melee?p.r+MELEE_R-6:CLS[p.cls].rng-20;if(dist(p,b)-b.r>R&&!p.cast)moveTo(p,b.x,b.y,b.r+R-4)}
  if(HUM3)HUM3(g,p);else{g.input.mx=p.mx;g.input.my=p.my}
};
function one3(o){
  clean3();PLAY3=o.play||'bot';spoil3(o.spoil);Object.assign(RH_CFG.heroic,RAW3.h,o.rh||{});Object.assign(RH_CFG.normal,RAW3.n,o.rh||{});HUM3=o.play==='human'?mkHuman(900+o.i*71):null;
  const {dg='night',boss,gear='T3',heroic=true,cls='mage',ti=1,i,master=6,core=1,comt=1}=o;
  reseed(1000+i*37);team(dg,{heroic,gear,crewGear:o.crew===''?'':o.crew||gear,cls,ti});CH.crewMem={};delete CH.khReview;
  const a=khOrangeId(cls,ti),c=khOrangeComId(cls);CH.khOrT={};
  if(core){CH.eq[ITEM[a].slot]=a;CH.khOrT[a]=core}if(comt){CH.eq[ITEM[c].slot]=c;CH.khOrT[c]=comt}
  const seed=45119+i*1911;reseed(seed);const g=startRaid(dg,boss,seed,{heroic,master}),b=toBoss(g,boss);
  const hk=o.hk||1;if(hk!==1){b.hpMax=Math.round(b.hpMax*hk);b.hp=b.hpMax}
  if(o.dk){b.khRaidTune=b.khRaidTune.slice();b.khRaidTune[1]*=o.dk}
  pull(g,b);
  if(PLAY3==='walk')g.khBasic=true;
  for(let k=0;k<60&&!b.combat;k++){tickG(g);crewEvents(g);g.ev.length=0}
  const p=g.player,base=new Map(g.party.map(u=>[u.id,[u.dmg,u.heal]]));
  const melee=!!CLS[cls].auto?.melee;let nN=0,near=0,lowN=0,chill=0,st=[],lastSt=0,lost=0,lostT=0;
  const r=battle(g,b,{onTick:(g,b)=>{watch3(g,b);const n=g.night;if(n&&n.stage!==lastSt){lastSt=n.stage;st.push(+(g.t-b.combatT).toFixed(0))}
    if(!p.alive)return;nN++;const t=g.byId[p.target];if(t?.alive&&t.team===1&&dist(p,t)-t.r<=(melee?p.r+MELEE_R:CLS[cls].rng))near++;if(p.res<p.resMax*.1)lowN++;if(hasBuff(b,'chill'))chill++;
    if(roleOf(p)==='tank'&&b.target!==p.id&&!isTank(g,g.byId[b.target]||p)){lost++}}});
  const T=Math.max(1,r.t),al=r.pdead===null?T:Math.max(1,r.pdead);
  const H=g.__H||{};delete H.h;return {H,tag:o.tag||'',b:boss,k:cls+ti,g:gear,i,p:PLAY3,w:r.win?1:0,t:r.t,hp:r.hp,d:r.deaths,why:r.reason,pd:r.pdead,dps:Math.round((p.dmg-base.get(p.id)[0])/al),
    team:Math.round(g.party.reduce((s,u)=>s+u.dmg-base.get(u.id)[0],0)/T),f:r.miss?.faults||0,near:+(near/Math.max(1,nN)).toFixed(2),low:+(lowN/Math.max(1,nN)).toFixed(2),ch:+(chill/Math.max(1,nN)).toFixed(2),st,lost:+(lost/30).toFixed(1),err:r.err||undefined,nan:r.nan||undefined,
    cil:+avg(g.party.filter(u=>u!==p).map(u=>u.il||u.gear?.il||0)).toFixed(1),pil:+(p.il||p.gear?.il||charStats(CH).il||0).toFixed(1),
    crew:o.crewOut?g.party.filter(u=>u!==p).map(u=>[u.cls+(u.flags.khBranch?u.flags.khBranch-1:u.tree),Math.round((u.dmg-base.get(u.id)[0])/T)]):undefined};
}
if(typeof PRE3==='function')PRE3(A3);
for(const c0 of A3.cells){const c={...A3.com,...c0},[f,e]=c.n||[0,1];for(let i=f;i<e;i++){try{out(JSON.stringify(one3({...c,i})))}catch(x){out(JSON.stringify({tag:c.tag,b:c.boss,k:c.cls+c.ti,i,fail:String(x.stack||x).slice(0,400)}))}}}
