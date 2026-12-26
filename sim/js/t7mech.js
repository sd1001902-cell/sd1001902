// 团本逐个首领看过程。接在 raid.js 后面。ARG={com:{},cells:[{dg,boss,gear,cls,ti,n:[从,到],heroic,master,play,tag}]}
loadGame();
const A7=JSON.parse(ARG),DISK7=[...disk.entries()];
let PLAY7='bot',DEC=null;
const clean7=()=>{disk.clear();for(const [k,v] of DISK7)disk.set(k,v);reseed(4111);loadGame();G=null};
{
  const c0=castSk;castSk=function(g,u,id,loud,basic){if(PLAY7==='walk'&&g&&u===g.player&&!basic)return 'cd';return c0.apply(this,arguments)};
  const r0=raidCrewDecision;raidCrewDecision=function(g,u,d){r0.apply(this,arguments);if(DEC){DEC.n++;if((skState(u).misses||0)>0){DEC.miss++;if(d.forgot||d.wrong||d.late>1.6)DEC.bad++}}};
  const f0=bpFail;bpFail=function(g,u){if(DEC){const k=!u?'团':u===g.player?'玩':'友';DEC.fail[k]=(DEC.fail[k]||0)+1}return f0.apply(this,arguments)};
  const v0=khReviewFault;khReviewFault=function(g,key){if(DEC)DEC.rev[key]=(DEC.rev[key]||0)+1;return v0.apply(this,arguments)};
}
drivePlayer=function(g,b,o){
  const p=g.player;if(!p.alive||!b.combat)return;
  if(g.tick%30===0&&g.khDuty)khRaidActive(g);
  if(PLAY7==='none'){g.input.mx=g.input.my=0;return}
  if(['wolf','stone'].includes(g.night?.cast?.kind))dutyHold(p);
  botAI(g,p,TICK);
  const n=g.night;
  if(PLAY7!=='walk'&&g.t-b.combatT>1&&!(p.cds[p.sk[SK_SLOTS]]>0)&&(b.mob!=='nt_dragon'||roleOf(p)==='tank'||n?.stage===1&&b.hp>b.hpMax*.86||n?.stage===4))g.input.press.push(SK_SLOTS);
  if(PLAY7==='still'){p.mx=p.my=0;const R=CLS[p.cls].auto?.melee?p.r+MELEE_R-6:CLS[p.cls].rng-20;if(dist(p,b)-b.r>R&&!p.cast)moveTo(p,b.x,b.y,b.r+R-4)}
  g.input.mx=p.mx;g.input.my=p.my;
};
function one7(o){
  clean7();PLAY7=o.play||'bot';DEC=null;
  const {dg,boss,gear,heroic=true,cls='mage',ti=1,i,master=6}=o;
  reseed(1000+i*37);team(dg,{heroic,gear,crewGear:gear,cls,ti});CH.crewMem={};delete CH.khReview;
  const a=khOrangeId(cls,ti),c=khOrangeComId(cls);CH.khOrT={};
  for(const k of [a,c]){CH.eq[ITEM[k].slot]=k;CH.khOrT[k]=1}
  const seed=45119+i*1911;reseed(seed);const g=startRaid(dg,boss,seed,{heroic,master}),b=toBoss(g,boss);
  pull(g,b);if(PLAY7==='walk')g.khBasic=true;
  for(let k=0;k<60&&!b.combat;k++){tickG(g);crewEvents(g);g.ev.length=0}
  DEC={n:0,miss:0,bad:0,fail:{},rev:{}};
  const p=g.player,s=g.bp,T0=b.combatT,base=new Map(g.party.map(u=>[u.id,[u.dmg,u.heal]])),mis0=new Map(g.party.map(u=>[u.id,{...u.mis}]));
  const last={},dead=[],hurt={},casts=[],st=[];let rageLeft=null,tmin=1,tlow=0,rmin=1,lost=0,own=0,nT=0,lostN=0,wasLost=0,lc=null,ls=0,lostBy={},hard=0,enr=0,lim=heroic?null:b.def.enrage,pmin=1,hitMax={};
  const who=u=>u===p?'玩家':({tank:'坦',heal:'奶',dps:'输'})[roleOf(u)];
  const r=battle(g,b,{onEv:e=>{
    if(e.k==='enrage')enr=+(g.t-T0).toFixed(0);
    if(e.k==='dmg'){const u=g.byId[e.t];if(!u||u.team!==0||!base.has(u.id))return;const q=g.byId[e.s],nm=(e.n||(e.av?'地面招':q===b?'平砍':'其他'))+(q&&q!==b&&q.team===1?'〔'+(q.name||q.mob).split('·').pop().trim()+'〕':'');
      if(e.v>0)last[u.id]=[nm,g.t,e.v/u.hpMax];const k=(isTank(g,u)?'坦|':'散|')+nm,h=hurt[k]||(hurt[k]=[0,0,0]);h[0]++;h[1]+=(e.v+(e.abs||0))/u.hpMax;h[2]=Math.max(h[2],(e.v+(e.abs||0))/u.hpMax)}
    if(e.k==='die'){const u=g.byId[e.u];if(u&&base.has(u.id)){const l=last[u.id];dead.push([who(u),+(g.t-T0).toFixed(0),l&&g.t-l[1]<.2?l[0]:'处决/直接倒下',l?+l[2].toFixed(2):0])}}
  },onTick:g=>{
    const n=g.night,R=g.khDuty?.rage;if(R){lim=R.limit;rageLeft=R.start+R.limit-g.t}
    if(n){if(n.stage!==ls){ls=n.stage;st.push(+(g.t-T0).toFixed(0))}if(n.cast&&n.cast!==lc)casts.push(n.cast.kind+'@'+Math.round(g.t-T0));lc=n.cast}
    if(s?.hard)hard=1;else hard=0;
    let m=0,k=0;for(const u of g.party){if(u.alive){m+=u.hp/u.hpMax;k++}}if(k)rmin=Math.min(rmin,m/g.party.length);
    for(const u of g.tanks)if(u.alive){const x=u.hp/u.hpMax;if(x<tmin)tmin=x;if(x<.3)tlow++}
    if(p.alive)pmin=Math.min(pmin,p.hp/p.hpMax);
    if(g.t-T0>5&&b.alive&&g.tanks.some(u=>u.alive&&!(u.swal>0))){nT++;const t=g.byId[b.target];if(t===p&&isTank(g,p))own++;
      const L=t&&t.team===0&&t.alive&&!isTank(g,t);if(L){lost++;if(!wasLost){lostN++;lostBy[t.cls]=(lostBy[t.cls]||0)+1}}wasLost=L}
  }});
  const D=DEC;DEC=null;const T=Math.max(1,r.t),al=r.pdead===null?T:Math.max(1,r.pdead);
  let bm={hit:0,intr:0,gap:0},pm=0;for(const u of g.party){const z=mis0.get(u.id)||{};if(u===p)pm=(u.mis?.hit||0)-(z.hit||0);else for(const k in bm)bm[k]+=(u.mis?.[k]||0)-(z[k]||0)}
  const by=(f)=>g.party.filter(f).reduce((x,u)=>x+u.heal-base.get(u.id)[1],0);
  const top=Object.entries(hurt).sort((x,y)=>y[1][1]-x[1][1]).slice(0,9).map(([k,v])=>[k,v[0],+v[1].toFixed(1),+v[2].toFixed(2)]);
  return {tag:o.tag||'',b:boss,h:heroic?1:0,k:cls+ti,role:roleOf(p),i,p:PLAY7,m:master,w:r.win?1:0,t:r.t,hp:r.hp,lim,left:lim==null?null:+(lim-r.t).toFixed(1),enr,d:r.deaths,why:r.reason,rounds:s?.rounds??casts.length,first:s?.first==null?(casts[0]?+casts[0].split('@')[1]:null):+s.first.toFixed(1),hard,
    casts,st,dead,tmin:+tmin.toFixed(2),tlow:+(tlow/30).toFixed(1),rmin:+rmin.toFixed(2),pmin:+pmin.toFixed(2),pd:r.pdead,hps:Math.round(by(()=>1)/T),hhps:Math.round(by(u=>roleOf(u)==='heal')/T),
    dps:Math.round((p.dmg-base.get(p.id)[0])/al),phps:Math.round((p.heal-base.get(p.id)[1])/al),team:Math.round(g.party.reduce((x,u)=>x+u.dmg-base.get(u.id)[0],0)/T),
    dec:[D.n,D.miss,D.bad],fail:D.fail,rev:D.rev,bm,pm,nf:r.miss,lost:+(lost/Math.max(1,nT)).toFixed(3),lostS:+(lost/30).toFixed(1),lostN,lostBy,own:+(own/Math.max(1,nT)).toFixed(2),mt:g.tanks[0]===p?1:0,tanks:g.tanks.map(u=>u.cls),top,err:r.err||undefined,nan:r.nan||undefined};
}
for(const c0 of A7.cells){const c={...A7.com,...c0},[f,e]=c.n||[0,1];for(let i=f;i<e;i++){try{out(JSON.stringify(one7({...c,i})))}catch(x){out(JSON.stringify({tag:c.tag,b:c.boss,k:c.cls+c.ti,i,fail:String(x.stack||x).slice(0,400)}))}}}
