// 同装同主修：玩家代打 / 全自动 / 只开基础自动 / 按亮键 与电脑队友，五人本里打木桩。接 h.js。ARG={specs,gear:[[g,o]],n:[1,3],seeds,skill:[1,.5]}
const A=JSON.parse(ARG);const BA=botAI;let QUIET=null;botAI=function(G,u,dt){if(QUIET&&QUIET.has(u.id)){u.mx=u.my=0;return}return BA(G,u,dt)};
function wear2(cls,ti,gear,o){const ch=dress(cls,ti,{gear,core:o,com:o});if(gear==='T3'||gear==='H3'){const id='set3_'+cls+'_weapon';ch.eq.weapon=gear==='H3'?khHeroItemId(id):id}return ch}
function run(cls,ti,gear,o,who,n,seed,secs,skill){loadGame();mobAI=()=>{};
  const ch=wear2(cls,ti,gear,o);SAVE.chars.length=0;addChar(ch);CH=ch;socWorld();CH.crewMem={};
  const g=G=newDungeon(charStats(ch),'tiangui',seed,{auto:who==='auto'}),p=g.player;for(const u of g.units)if(u.team===1){u.alive=false}
  let bot=null;const old=g.party.find(u=>u!==p&&roleOf(u)==='dps')||g.party.find(u=>u!==p);
  bot=mkHero(g,{...botSheet(cls,40,'seal','双子'),race:ch.race,name:'双子',skill},p.x+30,p.y,false);if(skill!=null)bot.skill=skill;g.party.splice(g.party.indexOf(old),1);old.alive=false;
  const e0=outfit(gear,cls,ti);if(gear==='T3'||gear==='H3'){const id='set3_'+cls+'_weapon';e0.eq.weapon=gear==='H3'?khHeroItemId(id):id}
  khPartyBind(bot,{eq:e0.eq,path:o?{core:o,common:o}:{}},ti,40,'t',{c:cls,r:ch.race,n:'双子',f:'seal'});
  const others=g.party.filter(u=>u!==p&&u!==bot);QUIET=new Set(others.map(u=>u.id));for(const u of others){u.x=u.px=p.x-900}
  const me=who==='bot'?bot:p,off=who==='bot'?p:bot;QUIET.add(off.id);off.x=off.px=p.x-900;off.sk=off===p?p.sk.map(()=>''):off.sk;
  const es=[],x0=me.x,y0=me.y-150;for(let i=0;i<n;i++){const e=mkMob(g,i?'tq_panzu':'t_fei',40,x0+(i?Math.cos(i*2.1)*45:0),y0+(i?Math.sin(i*2.1)*45:0),{face:0});e.kind=i?'mob':'boss';e.combat=true;e.combatT=g.t;e.hp=e.hpMax=1e10;e.def={...e.def,prio:undefined,abil:undefined};e.target=me.id;e.threat={[me.id]:1e9};es.push(e)}
  g.boss=es[0];g.calm=0;g.pull=true;g.pullT=g.t;g.manual=who!=='auto';g.khBasic=who==='basic'||who==='glow';me.target=es[0].id;p.target=es[0].id;
  const F=Math.round(secs/TICK);let casts={},burst=0,x=0,next=0;const seen={};
  for(let i=0;i<F;i++){for(const e of es)e.hp=Math.round(e.hpMax*(1-i/F));
    if(who==='best'){soloAI(g,p,TICK);g.input.mx=p.mx;g.input.my=p.my;if(g.t>1&&!(p.cds[p.sk[SK_SLOTS]]>0))g.input.press.push(SK_SLOTS)}
    else if(who==='botai'){botAI(g,p,TICK);g.input.mx=p.mx;g.input.my=p.my;if(i>30&&!(p.cds[p.sk[SK_SLOTS]]>0))g.input.press.push(SK_SLOTS)}
    else if(who==='glow'||who==='basic'){g.input.mx=g.input.my=0;const R=CLS[cls].auto?.melee?p.r+20:CLS[cls].rng-40,d=dist(p,es[0]);if(d-es[0].r>R){g.input.mx=(es[0].x-p.x)/d;g.input.my=(es[0].y-p.y)/d}
      if(who==='glow'&&g.t>=next){const now=glowMap(g,p);for(const id of [...now.keys()])seen[id]??=g.t;for(const id in seen)if(!now.has(id))delete seen[id];const id=[...now.keys()].find(q=>g.t-seen[q]>=.3&&canPress(g,p,id_(q)));if(id){pressIdx(g,p,id);next=g.t+.25}}}
    for(const u of g.party)if(u!==me){u.hp=u.hpMax}me.hp=me.hpMax;
    try{tickG(g)}catch(err){out('ERR',err.stack.slice(0,300));break}
    for(const e of g.ev){if(e.k==='sk'&&e.u===me.id)casts[e.id]=(casts[e.id]||0)+1;if(e.k==='khBurst'&&e.u===me.id)burst++}g.ev.length=0;if(g.state!=='play'){x=1;break}}
  return {dps:me.dmg/(secs),burst,casts,x,pow:me.pow,crit:me.crit,or:(me.flags.khOrT||0)+''+(me.flags.khOrComT||0)}}
const id_=q=>q;
for(const key of A.specs)for(const [g,o] of A.gear)for(const n of A.n||[1]){const cls=key.slice(0,-1),ti=+key.slice(-1),r={key,g,o,n};
  for(const who of A.who||['best','botai','auto','glow','basic','bot']){let d=0,b=0,q;const S=A.seeds||3;for(let s=0;s<S;s++){q=run(cls,ti,g,o,who,n,45119+s*1911,A.secs||120,A.skill??1);d+=q.dps/S;b+=q.burst/S}r[who]=Math.round(d);r['b_'+who]=+b.toFixed(1);if(A.casts)r['c_'+who]=q.casts;if(q.x)r.x=1;if(who==='bot'||who==='best')r['p_'+who]=[+q.pow.toFixed(2),+q.crit.toFixed(3),q.or]}
  out(JSON.stringify(r))}
