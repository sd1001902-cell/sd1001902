// v3 自己写的团本计量。ARG={com:{公共},cells:[{dg,boss,gear,crew,cls,ti,n:[从,到],core,comt,master,play,tag}]}
loadGame();
const A3=JSON.parse(ARG),DISK3=[...disk.entries()];
const clean3=()=>{disk.clear();for(const [k,v] of DISK3)disk.set(k,v);reseed(4111);loadGame();G=null};
let PLAY3='bot';
{ // 只走位：手动按的技能一律不放，基础自动照打
  const c0=castSk;castSk=function(g,u,id,loud,basic){if(PLAY3==='walk'&&g&&u===g.player&&!basic)return 'cd';return c0.apply(this,arguments)};
}
// 像人的玩家：看到变化 0.5 到 0.8 秒后才动，摇杆只有八个方向、每 0.18 秒才改一次主意，一成五的概率这一下没注意到。照着地上的影子和缺口走，不看队友分工表。
  let H={};let hs=77;const hr=()=>((hs=Math.imul(hs,1664525)+1013904223>>>0)/4294967296);
  function steer(g,p,x,y,stop){
    const d=len2(x-p.x,y-p.y);
    if(d<=stop){H.dir=null;p.mx=p.my=0;return}
    if(!H.dir||g.t>=H.turn){const a=Math.round(Math.atan2(y-p.y,x-p.x)/(PI/4))*PI/4;H.dir=[Math.cos(a),Math.sin(a)];H.turn=g.t+.18}
    p.mx=H.dir[0];p.my=H.dir[1]
  }
  function pilot(g,p,b){
    const n=g.night,j=n?.cast;
    // 真人不会在躲招时乱闪，位移技能先收着
    if(j)for(const k in MOVE_SK)if(!(p.cds[k]>.3))p.cds[k]=.3;
    if(j?.kind==='dirge'){
      if(H.j!==j){H.j=j;H.go=g.t+.5+.3*hr();H.miss=hr()<.15;H.post=null;H.say=0;(globalThis.__HU??={}).d=(globalThis.__HU.d||0)+1;if(H.miss)globalThis.__HU.dm=(globalThis.__HU.dm||0)+1}
      if(H.miss||g.t<H.go){p.mx=p.my=0;return}
      // 照着地上的影子走，不看队友分工表。
      const sh=n.posts.filter(q=>!q.gone&&g.t>=q.ready).map(q=>{const l=dist(q,b);return {q,l,ux:(q.x-b.x)/l,uy:(q.y-b.y)/l}}).filter(s=>s.l>=125);
      const inn=(s,u)=>{const dx=u.x-b.x,dy=u.y-b.y,al=dx*s.ux+dy*s.uy;return al>s.l+12&&al<s.l+150&&Math.abs(dy*s.ux-dx*s.uy)<=38*al/s.l};
      const num=s=>g.party.filter(u=>u!==p&&u.alive&&inn(s,u)).length;
      const at=s=>({x:b.x+s.ux*(s.l+66),y:b.y+s.uy*(s.l+66)});
      if(!H.post||g.t>H.say){H.say=g.t+.6;const ok=sh.filter(s=>num(s)<4);const pool=ok.length?ok:sh;H.post=pool.sort((a,c)=>dist(p,at(a))-dist(p,at(c)))[0]}
      const s=H.post;if(!s){p.mx=p.my=0;return}
      const q=at(s);steer(g,p,q.x,q.y,inn(s,p)?20:10);return
    }
    if(j?.kind==='songRing'){
      if(H.j!==j){H.j=j;H.w=null}
      const w=j.list.find(w=>!w.done[p.id]);
      if(!w){p.mx=p.my=0;return}
      if(H.w!==w){H.w=w;H.go=g.t+.5+.3*hr();H.miss=hr()<.15;const U=globalThis.__HU??={};U.r=(U.r||0)+1;if(H.miss)U.rm=(U.rm||0)+1;
        for(const v of j.list)if(!v.hk){v.hk=1}H.ring=w.i}
      if(H.miss||g.t<H.go){p.mx=p.my=0;return}
      const d=dist(p,j),a=datan2(p.y-j.y,p.x-j.x);
      if(Math.abs(angDiff(w.a,a))<j.half-Math.max(.14,16/Math.max(60,d))){H.dir=null;p.mx=p.my=0;return}
      const R=clamp(d,80,160);steer(g,p,j.x+R*Math.cos(w.a),j.y+R*Math.sin(w.a),8);return
    }
    H.j=null;
    if(p.mx||p.my){const a=Math.round(Math.atan2(p.my,p.mx)/(PI/4))*PI/4;p.mx=Math.cos(a);p.my=Math.sin(a)}
  }

const HREF=i=>{H={};hs=Math.imul(i+1,2654435761)>>>0;for(let k=0;k<9;k++)hr()};
// 试参数：{rule:{字段:值}, tune:[血,普攻,机制]}，只在云端试算用
const BASE3={normal:JSON.stringify(NT_PLANS.nt_siren.rule?.normal||{}),heroic:JSON.stringify(NT_PLANS.nt_siren.rule?.heroic||{})},DUTY3=NT_PLANS.nt_siren.area.duty;
function set3(o){
  const R=NT_PLANS.nt_siren.rule;
  if(R)for(const k of ['normal','heroic']){for(const x in R[k])delete R[k][x];Object.assign(R[k],JSON.parse(BASE3[k]));if((k==='heroic')===!!o.heroic)Object.assign(R[k],o.rule||{})}
  if(o.tune)bpTune('nt_siren',o.heroic?null:o.tune,o.heroic?o.tune:null);
  // 故意不做某一招：队友全体不躲柱子、不钻圈
  NT_PLANS.nt_siren.area.duty=function(g,b,n,u,c){if(o.spoil&&n.cast?.kind===o.spoil)return 0;return DUTY3.apply(this,arguments)};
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
  if(PLAY3==='human')pilot(g,p,b);
  g.input.mx=p.mx;g.input.my=p.my;
};
function one3(o){
  clean3();PLAY3=o.play||'bot';HREF((o.i||0)*31+(o.cls||'').length*7+(o.ti||0));set3(o);globalThis.__HU={};
  const {dg='night',boss,gear='T3',heroic=true,cls='mage',ti=1,i,master=6,core=1,comt=1}=o;
  reseed(1000+i*37);team(dg,{heroic,gear,crewGear:o.crew===''?'':o.crew||gear,cls,ti});CH.crewMem={};delete CH.khReview;
  const a=khOrangeId(cls,ti),c=khOrangeComId(cls);CH.khOrT={};
  if(core){CH.eq[ITEM[a].slot]=a;CH.khOrT[a]=core}if(comt){CH.eq[ITEM[c].slot]=c;CH.khOrT[c]=comt}
  const seed=45119+i*1911;reseed(seed);const g=startRaid(dg,boss,seed,{heroic,master}),b=toBoss(g,boss);
  const hk=o.hk||1;if(hk!==1){b.hpMax=Math.round(b.hpMax*hk);b.hp=b.hpMax}
  pull(g,b);
  // 队友装备一律满耐久
  for(const u of g.party)if(u!==g.player){const c=khPartyChar(u,u.tree,{eq:u.gear.eq});delete c.khGear;const a=charStats(c);if(Math.abs(a.crit-u.crit)>1e-9||a.hpMax!==u.hpMax)throw Error('装备不是满耐久 '+u.name)}
  let LOG=null;
  if(PLAY3==='walk')g.khBasic=true;
  for(let k=0;k<60&&!b.combat;k++){tickG(g);crewEvents(g);g.ev.length=0}
  const p=g.player,base=new Map(g.party.map(u=>[u.id,[u.dmg,u.heal]]));
  const melee=!!CLS[cls].auto?.melee;let nN=0,near=0,lowN=0,chill=0,st=[],lastSt=0,lost=0,lostT=0;
  const r=battle(g,b,{onTick:(g,b)=>{const n=g.night;if(n?.songLog)LOG=n.songLog;if(n&&n.stage!==lastSt){lastSt=n.stage;st.push(+(g.t-b.combatT).toFixed(0))}
    if(!p.alive)return;nN++;const t=g.byId[p.target];if(t?.alive&&t.team===1&&dist(p,t)-t.r<=(melee?p.r+MELEE_R:CLS[cls].rng))near++;if(p.res<p.resMax*.1)lowN++;if(hasBuff(b,'chill'))chill++;
    if(roleOf(p)==='tank'&&b.target!==p.id&&!isTank(g,g.byId[b.target]||p)){lost++}}});
  const T=Math.max(1,r.t),al=r.pdead===null?T:Math.max(1,r.pdead);
  return {L:LOG||undefined,HU:o.play==='human'?globalThis.__HU:undefined,h:heroic?1:0,tag:o.tag||'',b:boss,k:cls+ti,g:gear,i,p:PLAY3,w:r.win?1:0,t:r.t,hp:r.hp,d:r.deaths,why:r.reason,pd:r.pdead,dps:Math.round((p.dmg-base.get(p.id)[0])/al),
    team:Math.round(g.party.reduce((s,u)=>s+u.dmg-base.get(u.id)[0],0)/T),f:r.miss?.faults||0,near:+(near/Math.max(1,nN)).toFixed(2),low:+(lowN/Math.max(1,nN)).toFixed(2),ch:+(chill/Math.max(1,nN)).toFixed(2),st,lost:+(lost/30).toFixed(1),err:r.err||undefined,nan:r.nan||undefined,
    cil:+avg(g.party.filter(u=>u!==p).map(u=>u.il||u.gear?.il||0)).toFixed(1),pil:+(p.il||p.gear?.il||charStats(CH).il||0).toFixed(1),
    crew:o.crewOut?g.party.filter(u=>u!==p).map(u=>[u.cls+(u.flags.khBranch?u.flags.khBranch-1:u.tree),Math.round((u.dmg-base.get(u.id)[0])/T)]):undefined};
}
if(typeof PRE3==='function')PRE3(A3);
for(const c0 of A3.cells){const c={...A3.com,...c0},[f,e]=c.n||[0,1];for(let i=f;i<e;i++){try{out(JSON.stringify(one3({...c,i})))}catch(x){out(JSON.stringify({tag:c.tag,b:c.boss,k:c.cls+c.ti,i,fail:String(x.stack||x).slice(0,400)}))}}}
