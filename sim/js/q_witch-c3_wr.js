// v3 自己写的团本计量。ARG={com:{公共},cells:[{dg,boss,gear,crew,cls,ti,n:[从,到],core,comt,master,play,tag}]}
loadGame();
const A3=JSON.parse(ARG),DISK3=[...disk.entries()];
const clean3=()=>{disk.clear();for(const [k,v] of DISK3)disk.set(k,v);reseed(4111);loadGame();G=null};
let PLAY3='bot';
{ // 只走位：手动按的技能一律不放，基础自动照打
  const c0=castSk;castSk=function(g,u,id,loud,basic){if(PLAY3==='walk'&&g&&u===g.player&&!basic)return 'cd';return c0.apply(this,arguments)};
}
// 像人的玩家：反应 0.5～0.8 秒，每隔两三成秒才改一次方向，只会推八个方向，一成五的时候整个人慢半拍。
// naive 是头一回见（先近后远直着走，眼前有洞才绕，见了影线有一半机会想起来躲）；learned 是练过两把（会先看整条路）。
let H={};const HREF=()=>{H={n:{}}};HREF();
const R3=()=>Math.random(),P8=a=>Math.round(a/(PI/4))*PI/4,rt3=()=>.5+.3*R3()+(R3()<.15?1.2+R3():0);
const seg3=(z,a,c)=>{const x=c.x-a.x,y=c.y-a.y,k=Math.max(0,Math.min(1,((z.x-a.x)*x+(z.y-a.y)*y)/(x*x+y*y||1)));return Math.hypot(z.x-a.x-x*k,z.y-a.y-y*k)};
function hand3(g,p,b,old){
  const n=g.night,j=n?.cast,R=R3;
  for(const w of n?.tr?.list||[])if(!w.hand){w.hand=1;w.late[p.id]=R()<.15?99:.5+.3*R()}
  if(j!==H.j){H.j=j;H.go=g.t+rt3()+(j?.kind==='mirror'?(old?.35+.35*R():.2+.5*R()):(old?.4+.6*R():.9+1.3*R()));H.way=null;H.dir=null;H.at=0;H.hits=0;H.n.left=0;H.see=undefined;H.wrong=R()<(old?.08:.4)}
  if(!j)return false;
  if(j.kind==='mirror'&&j.owner===p.id){
    p.mx=p.my=0;if(g.t<H.go)return true;
    if(j.hits>H.hits){H.hits=j.hits;H.go=g.t+.45+.3*R();H.way=null;return true}
    const left=j.shards.filter(q=>!q.done);if(!left.length)return true;
    if(H.n.left!==left.length){H.n.left=left.length;if(!old||H.hits)H.way=null}
    if(!H.way)H.way=old&&j.route?j.route.map(q=>({x:q.x+(R()-.5)*24,y:q.y+(R()-.5)*24})):null;
    let to;
    if(H.way){while(H.way.length>1&&Math.hypot(p.x-H.way[0].x,p.y-H.way[0].y)<26)H.way.shift();to=H.way[0];if(H.way.length===1&&Math.hypot(p.x-to.x,p.y-to.y)<26)to=left[0]}
    else to=left.slice().sort((u,v)=>Math.hypot(u.x-p.x,u.y-p.y)-Math.hypot(v.x-p.x,v.y-p.y))[0];
    if(g.t>=H.at||H.dir===null){
      H.at=g.t+.18+.16*R();const want=Math.atan2(to.y-p.y,to.x-p.x);let best=null,bv=1e9;
      if(H.see===undefined||g.t>H.seeT){H.see=R()<(old?.92:.5);H.seeT=g.t+1.2}
      for(let k=0;k<8;k++){
        const a=k*PI/4,q={x:p.x+Math.cos(a)*95,y:p.y+Math.sin(a)*95};let v=Math.abs(Math.atan2(Math.sin(a-want),Math.cos(a-want)));
        for(const z of j.holes)if(seg3(z,p,q)<66)v+=3;
        if(H.see)for(let i=6;i<(j.trail?.length||0)-20;i+=6)if(seg3(j.trail[i],p,q)<26){v+=2;break}
        if(v<bv){bv=v;best=a}
      }
      H.dir=best
    }
    if(Math.hypot(to.x-p.x,to.y-p.y)<6)return true;
    p.mx=Math.cos(H.dir);p.my=Math.sin(H.dir);return true
  }
  if(j.kind==='veil'&&!j.found){
    p.mx=p.my=0;
    if(g.t>=H.go&&!p.target){
      const f=j.fakes.map(id=>g.byId[id]).filter(u=>u?.alive);
      if(H.wrong&&f.length){p.target=f[R()*f.length|0].id;H.wrong=R()<(old?.05:.3);H.go=g.t+.7+.5*R()}else p.target=b.id;
      g.input.target=p.target
    }
    const tg=g.byId[p.target];
    if(tg){const r=p.r+tg.r+(CLS[p.cls].auto?.melee?18:CLS[p.cls].rng-60),d=Math.hypot(tg.x-p.x,tg.y-p.y);
      if(d>r){const a=P8(Math.atan2(tg.y-p.y,tg.x-p.x));p.mx=Math.cos(a);p.my=Math.sin(a)}else if(g.tick%8===0)g.input.press.push(0,1)}
    return true
  }
  return false
}
// 试参数：rule 改宽松和伤害，tune 是 [血,普攻,机制]。spoil：mirror 拾镜的人站着不动，pull 坦克不拖，veil 没人认真身。
const PLAN3=NT_PLANS.nt_witch,BASE3=JSON.stringify(PLAN3.rule||{}),DUTY3=PLAN3.area.duty;
function set3(o){
  if(PLAN3.rule){const B=JSON.parse(BASE3);for(const k in B)Object.assign(PLAN3.rule[k],B[k],(k==='heroic')===!!o.heroic?o.rule:null)}
  if(o.tune)bpTune('nt_witch',o.heroic?null:o.tune,o.heroic?o.tune:null);
  PLAN3.area.duty=function(g,b,n,u){const j=n.cast;
    if(o.spoil==='mirror'&&j?.kind==='mirror'&&j.owner===u.id)return 2;
    if(o.spoil==='pull'&&j?.kind==='mirror'&&isTank(g,u))return 2;
    if(o.spoil==='veil'&&j?.kind==='veil')j.look=1e9;
    return DUTY3.apply(this,arguments)}
}
const HK3={};      // 首领生命再乘多少（试算用）
drivePlayer=function(g,b,o){
  const p=g.player;if(!p.alive||!b.combat)return;
  if(['wolf','stone'].includes(g.night?.cast?.kind))dutyHold(p);
  const human=PLAY3==='naive'||PLAY3==='learned';
  if(!human||!hand3(g,p,b,PLAY3==='learned')){botAI(g,p,TICK);if(human&&(p.mx||p.my)){const a=P8(Math.atan2(p.my,p.mx));p.mx=Math.cos(a);p.my=Math.sin(a)}}
  if(g.tick%30===0&&g.khDuty)khRaidActive(g);
  const n=g.night;
  if(PLAY3!=='walk'&&g.t-b.combatT>1&&!(p.cds[p.sk[SK_SLOTS]]>0)&&(b.mob!=='nt_dragon'||roleOf(p)==='tank'||n?.stage===1&&b.hp>b.hpMax*.86||n?.stage===4))g.input.press.push(SK_SLOTS);
  // 站桩：够不着才往首领跟前走，别的一概不躲、不管
  if(PLAY3==='still'){p.mx=p.my=0;const R=CLS[p.cls].auto?.melee?p.r+MELEE_R-6:CLS[p.cls].rng-20;if(dist(p,b)-b.r>R&&!p.cast)moveTo(p,b.x,b.y,b.r+R-4)}
  g.input.mx=p.mx;g.input.my=p.my;
};
function one3(o){
  clean3();PLAY3=o.play||'bot';HREF();set3(o);globalThis.__HU={};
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
  const r=battle(g,b,{onTick:(g,b)=>{const n=g.night;if(n?.tally)LOG=n.tally;if(n&&n.stage!==lastSt){lastSt=n.stage;st.push(+(g.t-b.combatT).toFixed(0))}
    if(!p.alive)return;nN++;const t=g.byId[p.target];if(t?.alive&&t.team===1&&dist(p,t)-t.r<=(melee?p.r+MELEE_R:CLS[cls].rng))near++;if(p.res<p.resMax*.1)lowN++;if(hasBuff(b,'chill'))chill++;
    if(roleOf(p)==='tank'&&b.target!==p.id&&!isTank(g,g.byId[b.target]||p)){lost++}}});
  const T=Math.max(1,r.t),al=r.pdead===null?T:Math.max(1,r.pdead);
  return {L:LOG||undefined,h:heroic?1:0,tag:o.tag||'',b:boss,k:cls+ti,g:gear,i,p:PLAY3,w:r.win?1:0,t:r.t,hp:r.hp,d:r.deaths,why:r.reason,pd:r.pdead,dps:Math.round((p.dmg-base.get(p.id)[0])/al),
    team:Math.round(g.party.reduce((s,u)=>s+u.dmg-base.get(u.id)[0],0)/T),f:r.miss?.faults||0,near:+(near/Math.max(1,nN)).toFixed(2),low:+(lowN/Math.max(1,nN)).toFixed(2),ch:+(chill/Math.max(1,nN)).toFixed(2),st,lost:+(lost/30).toFixed(1),err:r.err||undefined,nan:r.nan||undefined,
    cil:+avg(g.party.filter(u=>u!==p).map(u=>u.il||u.gear?.il||0)).toFixed(1),pil:+(p.il||p.gear?.il||charStats(CH).il||0).toFixed(1),
    crew:o.crewOut?g.party.filter(u=>u!==p).map(u=>[u.cls+(u.flags.khBranch?u.flags.khBranch-1:u.tree),Math.round((u.dmg-base.get(u.id)[0])/T)]):undefined};
}
if(typeof PRE3==='function')PRE3(A3);
for(const c0 of A3.cells){const c={...A3.com,...c0},[f,e]=c.n||[0,1];for(let i=f;i<e;i++){try{out(JSON.stringify(one3({...c,i})))}catch(x){out(JSON.stringify({tag:c.tag,b:c.boss,k:c.cls+c.ti,i,fail:String(x.stack||x).slice(0,400)}))}}}
