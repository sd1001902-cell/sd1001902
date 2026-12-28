// 20–40 级两张新图：像玩家一样点。ARG={runs:[{fac,cls,ti,seed,side,read,fly,beast,auto,to,fights,verbose}]}
//  side 0 只跟主线；1 每段先做支线。fly 1 幽都山里直接飞去目标。beast 1 草原上用化身打怪。auto 2 进战开全自动，1 只基础自动
const A=JSON.parse(ARG);
const strip=h=>String(h).replace(/<[^>]*>/g,'').replace(/&[a-z]+;/g,' ').replace(/\s+/g,'');
const flush=async(n=60)=>{for(let i=0;i<n;i++)await Promise.resolve()};
const RJ=Ridge.Journey,RQ=Ridge.QL,RB=Ridge.Beast,RF=Ridge.Flight,QG=()=>Ridge.QGeo;
const dd=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const g0=gainXp,a0=addItem2;
function green20(ch){for(const s of SLOTS){const id=greenFor(ch.cls,s,tierOf(['shoulder','neck','back','ring','ring2','wrist','trinket2'].includes(s)?15:18));if(ITEM[id]&&mayEquip(ch,ITEM[id]))ch.eq[s]=id}}
function care(ch,o){let used=0;for(const j of botTrees(ch.cls,o.ti))for(const t of TREE[ch.cls][j].t)for(let n=0;n<t.max;n++){if(!talAdd(ch,t.id))break;used=1}
  if(used)try{khMainSet(ch,o.ti)}catch(e){}
  for(let i=ch.bag.length-1;i>=0;i--){const id=ch.bag[i];if(ITEM[id]&&khSingleUp(ch,id)&&equip(ch,i)){used=1;(o.R.wear||=[]).push([ch.lv,id])}}
  return used}
async function life(o){
 clock.now=new Date('2026-12-29T09:00').getTime()+(o.seed||0)*977e3;reseed(9001+(o.seed||0)*7919);performance.now=()=>clock.now;
 disk.clear();disk.set('kh_party05_tut_field','1');SAVE.chars.length=0;SAVE.cur=-1;boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;G=null;CH=null;
 const R=o.R={fac:o.fac,cls:o.cls,ti:o.ti,seed:o.seed,side:o.side,fly:o.fly,beast:o.beast,auto:o.auto,lvAt:{},rd:{},qAt:[],xp:{},kills:{},deaths:[],stalls:[],err:[],tap:{track:0,act:0,dialog:0,mode:0,skill:0,menu:0,land:0},items:[],chars:0,fights:[],big:[],now:[0,0,0,0],snaps:{},noPath:[],minHp:{}};
 const ch=newChar(o.fac,o.race||FAC[o.fac].races[(o.seed||0)%FAC[o.fac].races.length],o.cls,'新人');addChar(ch);CH=ch;
 let x=0;for(let i=1;i<20;i++)x+=xpNeed(i);g0(CH,x);CH.gold=1300;CH.pot=8;green20(CH);care(CH,o);saveGame();loadGame();pickChar(SAVE.cur);
 let T=0,read=0,src='';
 gainXp=(c,v)=>{const l=c.lv,r=g0(c,v);if(c===CH){const s=new Error().stack,k=/onKill/.test(s)?'打怪':/\bdone\b/.test(s)?'任务':'其他';const b=R.xp[l]||={};b[k]=(b[k]||0)+r.v;for(let q=l+1;q<=c.lv;q++){R.lvAt[q]=Math.round(T);R.rd[q]=Math.round(read);if(q%5===0||q===39)R.snaps[q]=null}}return r};
 addItem2=(c,id,z)=>{const r=a0(c,id,z);if(c===CH)R.items.push([c.lv,id,ITEM[id]?.il,ITEM[id]?.q,ITEM[id]?.slot,r]);return r};
 R.snaps[20]=JSON.stringify(CH);
 enterCity();await flush();
 if(!await Journey.warp('youshan'))throw Error('进不去幽都山');await flush();
 if(SCREEN!=='play'){R.err.push('进图后页面 '+SCREEN);uiShow('');PAUSED=false}
 const fightT=new Map();let dead=false,hist='',lastKey='';
 function scan(g){const P=g.player;
  if(g.tick%3===0)for(const e of g.units)if(e.team===1&&e.alive&&e.combat&&!fightT.has(e)&&(e.target===P.id||P.target===e.id))fightT.set(e,{t:T,hp:P.hp/P.hpMax});
  for(const [e,b]of fightT)if(!e.alive){if(e.hp<=0&&T-b.t<300){const row=[CH.lv,e.mtype||e.mob,e.lv,+(T-b.t).toFixed(1),+(b.hp-P.hp/P.hpMax).toFixed(2),e.elite?1:0,RB.form||''];(e.elite?R.big:R.fights).push(row)}fightT.delete(e)}else if(!e.combat)fightT.delete(e);
  const n=g.units.filter(e=>e.team===1&&e.alive&&e.combat);if(n.length){hist=n.slice(0,6).map(e=>(e.name)+e.lv).join('、');R.maxPull=Math.max(R.maxPull||0,n.length)}
  if(P.alive){const l=CH.lv;R.minHp[l]=Math.min(R.minHp[l]??1,+(P.hp/P.hpMax).toFixed(2))}}
 const where=()=>G?.ridge?G.ridge.id+' '+Math.round(G.player.x)+','+Math.round(G.player.y):'?';
 const task=()=>{const t=RJ.target();return t?t.key+'.'+t.part+' '+t.title+'/'+t.desc.slice(0,18)+'/'+t.kind+(t.verb?'·'+t.verb:''):'—'};
 function frame(){NOW+=TICK;T+=TICK;clock.now+=TICK*1000;const g=G;tickG(g);scan(g);metaEvents();if(G!==g)return;drainEvents(G);G.ev.length=0;if(G.tick%6===0)slowTick();if(G.tick%600===0)saveGame();
  const u=G.player,f=RQ.locked()&&!RF.active;R.now[RF.active?3:f?0:(u.mx||u.my)?1:2]+=TICK;
  if(!u.alive&&!dead){dead=true;R.deaths.push([CH.lv,Math.round(T),where(),task(),hist])}if(u.alive&&dead){dead=false;R.back=(R.back||0)+1;(R.backAt||=[]).push(where()+' 血'+(u.hp/u.hpMax).toFixed(2)+' 形'+RB.form)}}
 let rest=false,careT=0,sig='',sigT=0,lastAct=-9,sk=0;const real0=realNow(),maxT=(o.maxh||4)*3600;let tick=0,side='';
 function pickSide(){const z=G.ridge.id[0],L=[];for(let i=0;i<10;i++){const k=z+'0'+i;if(!RJ.has(k)&&!RJ.blocked(k)&&!(o.skip||{})[k])L.push(k)}
   // 只做已经走到的那一段的支线
   const main=RQ.state.main-(z==='g'?20:0),stage=Math.floor(main/4);return L.find(k=>Math.floor(+k[2]/2)<stage||main>=20)}
 while(T<maxT&&CH.lv<=40){
  if(realNow()-real0>(o.realSec||600)*1000){R.err.push('真实时间用完');break}
  if(SCREEN==='ql'){const h=$('#s-ql').innerHTML,b=$('#answer').onclick;if(h.includes('storyTalk')&&b){const n=strip(h).length;R.chars+=n;read+=n/6+1;R.tap.dialog++;b();await flush(20)}else{RQ.close()}continue}
  if(SCREEN==='pop'){(R.pops||=[]).push($('#ptitle').textContent);const L=[...$('#pbtns').children];(L.at(-1))?.onclick?.();uiShow('');PAUSED=false;continue}
  if(SCREEN!=='play'){(R.odd||={})[SCREEN]=1;uiShow('');PAUSED=false;continue}
  if(PAUSED){R.err.push('暂停未恢复');PAUSED=false}
  frame();tick++;if(KH_FAULT.open){R.err.push('运行异常 '+JSON.stringify(khFaults()[0]));break}
  for(const k in R.snaps)if(!R.snaps[k])R.snaps[k]=JSON.stringify(CH);
  if(tick%6)continue;
  const g=G,u=g.player,z=g.ridge.id[0];
  {const t=RJ.target(),key=z+(t?t.key+'.'+t.part:'—');if(key!==lastKey){R.qAt.push([key,Math.round(T),Math.round(read),CH.lv,t?t.kind:'']);lastKey=key}}
  // 停滞检测
  {const s=lastKey+'|'+RQ.state.main+'|'+(RF.active?1:0)+'|'+Math.round(u.x/40)+','+Math.round(u.y/40)+'|'+Math.round(u.hp/u.hpMax*20)+'|'+CH.xp;if(s!==sig){sig=s;sigT=T}
   if(T-sigT>45){R.stalls.push([where(),task(),'血'+(u.hp/u.hpMax).toFixed(2),'模式'+khMode(g),'锁'+RQ.locked(),'按钮'+(HUD.ctxOn?.s||''),Math.round(T),hist]);sigT=T;for(let i=0,a=MRND()*6.28;i<40;i++){G.input.mx=Math.cos(a);G.input.my=Math.sin(a);frame()}G.input.mx=G.input.my=0;if(R.stalls.length>12)break;continue}}
  if(!u.alive)continue;
  if(RF.active){const f=RF.data,a=f.aim;if(!f.brake&&a){if(!f.auto&&dd(u,a)>=a.r*.9&&f.t>1&&!f.steer){R.err.push('飞行停住没到 '+f.id);RF.press(RF_guide(),{pointerId:1})}
     const lim=Math.min((a.r||60)*.75,o.landR||60);if(dd(u,a)<lim&&f.t>1){RF.touchDown();if(G.ridge&&RF.data?.brake)R.tap.land++;else (R.landFail||=[]).push([where(),task()])}}
     if(f.t>60){R.err.push('飞了60秒没落地 '+where()+task());RF.touchDown()}continue}
  if(RQ.locked()){ // 战斗
    if(o.beast&&RB.form){if(tick%12===0){RQ.beastAction(1);R.tap.skill++}continue}
    if(o.beast&&z==='g'&&RJ.forms().length&&!RB.form){const L=RJ.forms();RQ.release;RB.enter(o.beast===1?L.at(-1):L.includes(o.beast)?o.beast:L.at(-1));continue}
    const m=o.auto||2;let q=0;while(khMode(g)!==m&&q++<3){khCycleMode();R.tap.mode++}continue}
  if(T>=careT){careT=T+20;if(care(CH,o)){R.tap.menu++;read+=5;syncHero()}}
  if(rest){if(u.hp>=u.hpMax*.85)rest=false;else continue}else if(u.hp<u.hpMax*.5){rest=true;RQ.cancel();continue}
  if(g.ridge.road)continue;
  if(T-lastAct<.8)continue;
  let t=RJ.target();
  if(o.side&&!RQ.state.track&&(!t||t.part===0)){const s=pickSide();if(s){RJ.track(s);R.tap.menu+=3;read+=4;lastAct=T;side=s;continue}}
  if(!t){
    if(z==='s'&&CH.lv>=30){R.tToG=Math.round(T);if(!await Journey.warp('zhuolu')){R.err.push('去不了草原 '+Journey.canWarp('zhuolu'));break}await flush();R.tap.menu+=2;continue}
    if(z==='s'&&CH.lv<30){R.err.push('雪山主线做完不到30级 '+CH.lv+' xp'+CH.xp);R.short=[CH.lv,CH.xp];if(!R.grind){R.grind=[Math.round(T),CH.lv,CH.xp]}if(khMode(g)!==2)khSetMode(2);continue}
    if(z==='g'){R.done=1;break}}
  lastAct=T;
  const at=dd(u,t)<=t.r;
  if(at&&t.kind==='power'&&RB.form===t.form&&!(o.alt&&t.verb.includes('绕'))){RQ.beastAction(1);R.tap.skill++;continue}
  if(at&&t.kind==='power'&&t.verb.includes('绕')&&!o.alt&&RJ.unlocked(t.form)){RQ.beastAction;RB.enter(t.form);R.tap.act++;continue}
  if(at&&t.kind!=='go'){RQ.status();if(HUD.ctxOn){const s=HUD.ctxOn.s;HUD.ctxOn.fn();R.tap.act++;(R.acts||={})[s]=((R.acts||{})[s]||0)+1;await flush(20)}else{R.err.push('到了没有按钮 '+task()+where())}continue}
  if(o.fly&&z==='s'&&!at&&dd(u,t)>400){RQ.launch(g.ridge.id);R.tap.act++;if(RF.active)continue}
  if(RB.form&&!o.beast&&t.kind!=='power'){RQ.beastAction(3);R.tap.act++}
  RQ.guide();R.tap.track++;
  if(!G.ridge.road&&!at&&dd(u,t)>t.r)R.noPath.push([where(),task()]);
 }
 if(!R.snaps[40]&&CH.lv===40)R.snaps[40]=JSON.stringify(CH);
 R.T=Math.round(T);R.read=Math.round(read);R.lv=CH.lv;R.xpEnd=CH.xp;R.main=RQ.state.main;R.sides=Object.keys(RQ.state.sides||{}).length;R.gold=CH.gold;R.pot=CH.pot;R.killsN=CH.kills;R.at=where();R.eq=Object.fromEntries(Object.entries(CH.eq).map(([k,v])=>[k,v&&[v,ITEM[v]?.il,ITEM[v]?.q]]));R.now=R.now.map(Math.round);R.real=Math.round((realNow()-real0)/1000);R.faults=khFaults().slice(0,3);
 return R}
const RF_guide=()=>{const x=LW-SAFE.r-71,y=LH-Math.max(0,SAFE.b-8)-65;return {x:x-95,y}};
if(!A.lib)(async()=>{for(const o of A.runs){try{const R=await life({to:40,side:0,seed:1,auto:2,ti:0,...o});if(!o.keep)R.snaps=undefined;out('RES '+JSON.stringify(R))}catch(e){out('ERR '+JSON.stringify({o:{...o,R:0},e:String(e.stack).slice(0,1200)}))}}})();
