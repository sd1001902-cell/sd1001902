// 蚩尤专用计量。play：bot 代打，human 像人的手（反应慢、八方向、会漏看），still 站着只按技能，auto 只有基础自动、人不动
loadGame();
const A3=JSON.parse(ARG),DISK3=[...disk.entries()];
const clean3=()=>{disk.clear();for(const [k,v] of DISK3)disk.set(k,v);reseed(4111);loadGame();G=null};
let PLAY3='bot',HUM3=null;
{const c0=castSk;castSk=function(g,u,id,loud,basic){if(PLAY3==='auto'&&g&&u===g.player&&!basic)return 'cd';return c0.apply(this,arguments)}}
// 像人的玩家：反应慢 0.6 秒，摇杆只有八个方向，每件事有一成五的概率整次没看见。
// 只接管夺兵、溜、捅和当坦克时的绕背、嘲讽，平时照旧由自动走位。全程只读 delay 秒以前的场面。
globalThis.__human=function(g,p,seed){
  const o=globalThis.__hum||{delay:.6,miss:.15};
  let z=seed>>>0;const rnd=()=>((z=Math.imul(z,1664525)+1013904223>>>0)/4294967296);
  const hist=[],seen=new Map();let hold=0,dir=null,learn=0;
  const aware=(key,at)=>{let v=seen.get(key);if(!v){v={t:g.t,miss:rnd()<o.miss};v.lag=(rnd()-.5)*.3;seen.set(key,v)}
    return !v.miss||g.t-v.t>2.2+o.delay};
  const go=h=>{const a=Math.round(h/(Math.PI/4))*Math.PI/4;dir=a;p.mx=Math.cos(a);p.my=Math.sin(a)};
  const stop=()=>{dir=null;p.mx=p.my=0};
  return ()=>{
    const s=g.bp,b=s?.boss;if(!s||s.id!=='tq_chiyou'||!p.alive)return;
    const q=s.q;
    hist.push({t:g.t,bx:b.x,by:b.y,q,stage:q?.stage,who:q?.by?.id,turn:q?.turn||null,chop:!!q?.chop,leap:q?.leap?{x:q.leap.x,y:q.leap.y}:null,sx:q?.spot?.x,sy:q?.spot?.y,cue:s.tauntCue,bear:q?.by?[q.by.x,q.by.y]:null});
    while(hist.length>1&&hist[1].t<=g.t-o.delay)hist.shift();
    const v=hist[0];if(!v||v.t>g.t-o.delay+.05||!v.q||v.q!==q)return;
    if(isTank(g,p)){
      if(v.stage!=='run'||q.turn)return;
      // 当坦克：往他背后绕，看见亮了就按嘲讽
      hold-=TICK;const bx=v.bx,by=v.by,a=Math.atan2(by-v.bear[1],bx-v.bear[0]),tx=bx+Math.cos(a)*105,ty=by+Math.sin(a)*105;
      if(hold<=0){hold=.2;const d=Math.hypot(tx-p.x,ty-p.y);if(d<26)stop();else{
        let h=Math.atan2(ty-p.y,tx-p.x);const c=Math.atan2(p.y-by,p.x-bx),e=Math.atan2(Math.sin(a-c),Math.cos(a-c));
        if(Math.abs(e)>1&&Math.hypot(p.x-bx,p.y-by)<130)h=c+Math.sign(e)*1.75;go(h)}}
      else if(dir===null)p.mx=p.my=0;else{p.mx=Math.cos(dir);p.my=Math.sin(dir)}
      if(v.cue&&aware(q.wins+'cue'+s.turns,0)){const k=TANK_TAUNT[p.cls],i=p.sk.indexOf(k);if(i>=0&&!(p.cds[k]>0)){p.target=b.id;g.input.press.push(i)}}
      return;
    }
    if(v.who!==p.id)return;
    hold-=TICK;
    const keep=()=>{if(dir===null)p.mx=p.my=0;else{p.mx=Math.cos(dir);p.my=Math.sin(dir)}};
    if(v.stage!=='run'){
      if(!aware('lit'+s.turns+v.stage,0))return;
      if(hold>0)return keep();
      hold=.2;const d=Math.hypot(v.sx-p.x,v.sy-p.y);
      return d<34?stop():go(Math.atan2(v.sy-p.y,v.sx-p.x))
    }
    if(hold>0&&!(q.turn&&!q.saw))return keep();
    hold=.22;
    const d=Math.hypot(v.bx-p.x,v.by-p.y),away=Math.atan2(p.y-v.by,p.x-v.bx);
    const T=q.turn,key='turn'+s.turns+'_'+q.wins;
    if(T){let w=seen.get(key);if(!w){w={miss:rnd()<o.miss,lag:o.delay-.15+rnd()*.35};seen.set(key,w)}v.turn=!w.miss&&T.t>=w.lag||T.t>2.6?T:null;v.bx=b.x;v.by=b.y}else v.turn=null;
    if(v.turn){q.saw=1;
      const z=v.turn.to+Math.PI,c=Math.atan2(p.y-v.by,p.x-v.bx),e=Math.atan2(Math.sin(z-c),Math.cos(z-c));
      // 不在背后那一边就先绕着他转过去
      if(Math.abs(e)>.9&&d<150)return go(c+Math.sign(e)*1.5);
      return go(Math.atan2(v.by+Math.sin(z)*78-p.y,v.bx+Math.cos(z)*78-p.x))}
    q.saw=0;
    const open=h=>inBox(fightBox(g),p.x+Math.cos(h)*120,p.y+Math.sin(h)*120,16);
    const want=o.far||(s.turns<2?230:185);
    let h=v.leap&&Math.hypot(p.x-v.leap.x,p.y-v.leap.y)>8?Math.atan2(p.y-v.leap.y,p.x-v.leap.x):away;
    if(d>want+45&&!v.chop&&!v.leap){
      // 第一把会站住等，挨过一次以后改成绕着他跑。太远了就往回靠一点
      if(s.turns<2)return stop();
      h=away+(d>want+110?2.4:1.75)*(s.turns%4<2?1:-1)
    }
    if(!open(h)){const l=h+1.3,r=h-1.3;h=open(l)?l:open(r)?r:h+Math.PI}
    go(h)
  }
};

drivePlayer=function(g,b,o){
  const p=g.player;if(!p.alive||!b.combat)return;
  botAI(g,p,TICK);
  if(PLAY3==='human')HUM3?.();
  if(g.tick%30===0&&g.khDuty)khRaidActive(g);
  if(PLAY3!=='auto'&&g.t-b.combatT>1&&!(p.cds[p.sk[SK_SLOTS]]>0)&&(!(b.guardK>0&&b.guardK<1)||b.hp<b.hpMax*.12))g.input.press.push(SK_SLOTS);
  if(PLAY3==='still'||PLAY3==='auto'){
    // 人在场中央站死。近战贴不到就白站
    p.mx=p.my=0
  }
  g.input.mx=p.mx;g.input.my=p.my
};
function one3(o){
  clean3();PLAY3=o.play||'bot';globalThis.__hum=o.hum;
  const {dg='tianqing',boss='tq_chiyou',gear='T2',heroic=true,cls='mage',ti=1,i,master=6,core=0,comt=0}=o;
  reseed(1000+i*37);team(dg,{heroic,gear,crewGear:o.crew||gear,cls,ti});CH.crewMem={};delete CH.khReview;
  const a=khOrangeId(cls,ti),c=khOrangeComId(cls);CH.khOrT={};
  if(core){CH.eq[ITEM[a].slot]=a;CH.khOrT[a]=core}if(comt){CH.eq[ITEM[c].slot]=c;CH.khOrT[c]=comt}
  const seed=45119+i*1911;reseed(seed);const g=startRaid(dg,boss,seed,{heroic,master}),b=toBoss(g,boss);
  if(o.hk&&o.hk!==1){b.hpMax=Math.round(b.hpMax*o.hk);b.hp=b.hpMax}
  pull(g,b);if(PLAY3==='auto')g.khBasic=true;
  for(let k=0;k<60&&!b.combat;k++){tickG(g);crewEvents(g);g.ev.length=0}
  // o.mk 机制伤害再乘多少，o.ak 平砍再乘多少，试算用
  const p=g.player,base=p.dmg;HUM3=__human(g,p,seed);let P=null,why='';
  const dead=[];
  const r=battle(g,b,{onTick:(g,b)=>{if(g.bp){if(!P&&b.khRaidTune){b.khRaidTune=b.khRaidTune.slice();b.khRaidTune[1]*=o.ak||1;b.khRaidTune[2]*=o.mk||1;if(o.ak)b.pow*=1}P=g.bp}if(g.bpWhy)why=g.bpWhy},
    onEv:(e,g)=>{if(e.k==='die'){const u=g.byId[e.u];if(u?.team===0){let n='平砍';for(const q of g.ev)if(q.k==='dmg'&&q.t===u.id)n=q.n||n;dead.push((u===p?'你':isTank(g,u)?'坦':roleOf(u)==='heal'?'奶':'输')+n+'@'+Math.round(g.t-b.combatT))}}}});
  const L=P?.log||[],C=f=>{const a=L.filter(f);return [a.filter(q=>q.ok).length,a.length]};
  return {tag:o.tag||'',k:cls+ti,i,p:PLAY3,w:r.win?1:0,t:r.t,hp:r.hp,d:r.deaths,why:r.win?'':r.timed?'狂暴超时':why||r.reason,pd:r.pdead,
    dps:Math.round((p.dmg-base)/Math.max(1,r.t)),f:P?.strikes||0,me:C(q=>q.me),bot:C(q=>!q.me),fog:C(q=>q.fog),one:L.filter(q=>q.ok&&q.turns===1).length,
    chop:L.reduce((a,q)=>a+q.chops,0),chopMe:L.filter(q=>q.me).reduce((a,q)=>a+q.chops,0),rounds:L.length,forged:P?.forged?1:0,dead:dead.slice(0,8),err:r.err||undefined,nan:r.nan||undefined};
}
for(const c0 of A3.cells){const c={...A3.com,...c0},[f,e]=c.n||[0,1];for(let i=f;i<e;i++){try{out(JSON.stringify(one3({...c,i})))}catch(x){out(JSON.stringify({tag:c.tag,k:c.cls+c.ti,i,fail:String(x.stack||x).slice(0,400)}))}}}
