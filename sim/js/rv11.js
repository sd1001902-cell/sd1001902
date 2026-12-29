// v3 自己写的团本计量。ARG={com:{公共},cells:[{dg,boss,gear,crew,cls,ti,n:[从,到],core,comt,master,play,tag}]}
loadGame();
const A3=JSON.parse(ARG),DISK3=[...disk.entries()];
const clean3=()=>{disk.clear();for(const [k,v] of DISK3)disk.set(k,v);reseed(4111);loadGame();G=null};
let PLAY3='bot';
{ // 只走位：手动按的技能一律不放，基础自动照打
  const c0=castSk;castSk=function(g,u,id,loud,basic){if(PLAY3==='walk'&&g&&u===g.player&&!basic)return 'cd';return c0.apply(this,arguments)};
}
const HK3={};let LOG9=[];{const b0=bpStrike;bpStrike=function(g,why){const n0=g.bp?.strikes||0,r=b0.apply(this,arguments);if((g.bp?.strikes||0)>n0||g.bpWhy)LOG9.push(why+'@'+Math.round(g.t-(g.bossU.find(b=>b.combat)?.combatT||0)));return r}}      // 首领生命再乘多少（试算用）
drivePlayer=function(g,b,o){
  const p=g.player;if(!p.alive||!b.combat)return;
  if(['wolf','stone'].includes(g.night?.cast?.kind))dutyHold(p);
  botAI(g,p,TICK);
  if(g.tick%30===0&&g.khDuty)khRaidActive(g);
  const n=g.night;
  if(PLAY3!=='walk'&&g.t-b.combatT>1&&!(p.cds[p.sk[SK_SLOTS]]>0)&&(b.mob!=='nt_dragon'||roleOf(p)==='tank'||n?.stage===1&&b.hp>b.hpMax*.86||n?.stage===4))g.input.press.push(SK_SLOTS);
  // 站桩：够不着才往首领跟前走，别的一概不躲、不管
  if(PLAY3==='still'){p.mx=p.my=0;const R=CLS[p.cls].auto?.melee?p.r+MELEE_R-6:CLS[p.cls].rng-20;if(dist(p,b)-b.r>R&&!p.cast)moveTo(p,b.x,b.y,b.r+R-4)}
  g.input.mx=p.mx;g.input.my=p.my;
};
function one3(o){
  clean3();PLAY3=o.play||'bot';
  const {dg='night',boss,gear='T3',heroic=true,cls='mage',ti=1,i,master=6,core=1,comt=1}=o;
  reseed(1000+i*37);team(dg,{heroic,gear,crewGear:o.crew===''?'':o.crew||gear,cls,ti});CH.crewMem={};delete CH.khReview;
  const a=khOrangeId(cls,ti),c=khOrangeComId(cls);CH.khOrT={};
  if(core){CH.eq[ITEM[a].slot]=a;CH.khOrT[a]=core}if(comt){CH.eq[ITEM[c].slot]=c;CH.khOrT[c]=comt}
  const seed=45119+i*1911;reseed(seed);const g=startRaid(dg,boss,seed,{heroic,master}),b=toBoss(g,boss);
  const hk=o.hk||1;if(hk!==1){b.hpMax=Math.round(b.hpMax*hk);b.hp=b.hpMax}
  pull(g,b);
  if(PLAY3==='walk')g.khBasic=true;
  for(let k=0;k<60&&!b.combat;k++){tickG(g);crewEvents(g);g.ev.length=0}
  const p=g.player,base=new Map(g.party.map(u=>[u.id,[u.dmg,u.heal]]));
  const melee=!!CLS[cls].auto?.melee;let nN=0,near=0,lowN=0,chill=0,st=[],lastSt=0,lost=0,lostT=0;
  const r=battle(g,b,{onTick:(g,b)=>{const n=g.night;if(n&&n.stage!==lastSt){lastSt=n.stage;st.push(+(g.t-b.combatT).toFixed(0))}
    if(!p.alive)return;nN++;const t=g.byId[p.target];if(t?.alive&&t.team===1&&dist(p,t)-t.r<=(melee?p.r+MELEE_R:CLS[cls].rng))near++;if(p.res<p.resMax*.1)lowN++;if(hasBuff(b,'chill'))chill++;
    if(roleOf(p)==='tank'&&b.target!==p.id&&!isTank(g,g.byId[b.target]||p)){lost++}}});
  const T9=LOG9;LOG9=[];const T=Math.max(1,r.t),al=r.pdead===null?T:Math.max(1,r.pdead);
  return {sk:T9,bw:g.bpWhy,tag:o.tag||'',b:boss,k:cls+ti,g:gear,i,p:PLAY3,w:r.win?1:0,t:r.t,hp:r.hp,d:r.deaths,why:r.reason,pd:r.pdead,dps:Math.round((p.dmg-base.get(p.id)[0])/al),
    hps:Math.round((p.heal-base.get(p.id)[1])/al),tk:+((p.taken||0)/p.hpMax/T*60).toFixed(2),allhps:Math.round(g.party.reduce((s,u)=>s+u.heal-base.get(u.id)[1],0)/T),team:Math.round(g.party.reduce((s,u)=>s+u.dmg-base.get(u.id)[0],0)/T),f:r.miss?.faults||0,near:+(near/Math.max(1,nN)).toFixed(2),low:+(lowN/Math.max(1,nN)).toFixed(2),ch:+(chill/Math.max(1,nN)).toFixed(2),st,lost:+(lost/30).toFixed(1),err:r.err||undefined,nan:r.nan||undefined,
    cil:+avg(g.party.filter(u=>u!==p).map(u=>u.il||u.gear?.il||0)).toFixed(1),pil:+(p.il||p.gear?.il||charStats(CH).il||0).toFixed(1),
    crew:o.crewOut?g.party.filter(u=>u!==p).map(u=>[u.cls+(u.flags.khBranch?u.flags.khBranch-1:u.tree),Math.round((u.dmg-base.get(u.id)[0])/T)]):undefined};
}
// 浑沌凿窍、饕餮胃结：每次打了要求的几成，谁在打
let D9=[];const fo=ydFaceOpen;ydFaceOpen=function(g,b,s,i,win){const q=s.dig;D9.push({k:'窍',t:Math.round(g.t-b.combatT),ex:q.extra?1:0,win:win?1:0,p:q.dmg.map(v=>+(v/q.need).toFixed(2)),side:g.player.x>=b.x?1:0,bots:g.party.filter(u=>u.alive&&roleOf(u)==='dps').map(u=>u.x>=b.x?1:0).join('')});return fo.apply(this,arguments)};
const tl=ydTaoLeave;ydTaoLeave=function(g,b,s,reset){const c=s.belly;if(c&&!reset)D9.push({k:'胃',t:Math.round(g.t-b.combatT),left:+(Math.max(0,c.mob.hp)/c.mob.hpMax).toFixed(2),ppl:c.people.map(u=>(u===g.player?'我':'')+u.cls+(u.alive?'':'倒'))});return tl.apply(this,arguments)};
const o3=one3;one3=function(o){D9=[];const r=o3(o);r.dig=D9;return r};
if(typeof PRE3==='function')PRE3(A3);
for(const c0 of A3.cells){const c={...A3.com,...c0},[f,e]=c.n||[0,1];for(let i=f;i<e;i++){try{out(JSON.stringify(one3({...c,i})))}catch(x){out(JSON.stringify({tag:c.tag,b:c.boss,k:c.cls+c.ti,i,fail:String(x.stack||x).slice(0,400)}))}}}
