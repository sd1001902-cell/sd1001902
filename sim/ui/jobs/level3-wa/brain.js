/* 从新号玩到满级的「玩家」：在游戏私有作用域里跑，无画面和真浏览器共用一份。
   只用游戏自己的入口：行记追踪、点交互、弹窗选项、全自动、集合石外的正常进本。不改攻击力，不塞经验。 */
window.BR=(()=>{
const REAL=navigator.userAgent!=='Local test',MS=100;
const flush=async(n=1)=>{for(let j=0;j<n;j++){if(REAL)await new Promise(r=>setTimeout(r,0));else for(let i=0;i<30;i++)await Promise.resolve()}};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
let vt=performance.now()+1e7,gt=0,off=0,A={},R=null,stop=false,paintOn=false;
const EPOCH=1798500000000;
const render0=render,drawHud0=drawHud,cityPaint0=paintCity;
function lights(on){paintOn=on;if(REAL){render=on?render0:()=>{};drawHud=on?drawHud0:()=>{};paintCity=on?cityPaint0:()=>{}}else{render=()=>{};drawHud=()=>{};paintCity=()=>{}}}
/* —— 记账 —— */
const xpAll=ch=>{let n=ch.xp;for(let i=1;i<ch.lv;i++)n+=xpNeed(i);return n};
let TAG='';
const gain0=gainXp;gainXp=(ch,v)=>{
  const r=gain0(ch,v);
  if(R&&ch===CH&&r.v>0){
    const s=String(new Error().stack);
    const k=/khBossXp/.test(s)?'首领':/gainKillXp|onKill/.test(s)?'打怪':/discover/.test(s)?'探索':/award|pass/.test(s)&&/Object\.pass|at pass/.test(s)?'主线':/complete/.test(s)?'主线':TAG||(/wind8|settle|at .*wind/i.test(s)?'事件':'支线');
    R.xp[k]=(R.xp[k]||0)+r.v;
  }
  return r};
const kill0=gainKillXp;gainKillXp=(ch,b)=>{const r=kill0(ch,b);if(R&&ch===CH&&r.bonus){R.rest+=r.bonus}return r};
const pop0=popup;popup=(t,h,b,c)=>{const r=pop0(t,h,b,c);if(R){const s=String(h||'').replace(/<style[\s\S]*?<\/style>/g,'').replace(/<[^>]+>/g,'').replace(/\s+/g,'');R.pops++;R.chars+=s.length+String(t||'').length+b.reduce((a,x)=>a+String(x.t).length,0);const k=(t||'(掉落)')+'｜'+b.map(x=>x.t).join('/');R.popk[k]=(R.popk[k]||0)+1}return r};
const feed0=feed;feed=(s,...a)=>{if(R&&R.feeds.length<4000&&/学会|开放|满级|天赋|坐骑|橙/.test(s))R.feeds.push([Math.round(gt),CH?.lv,String(s).slice(0,60)]);return feed0(s,...a)};
const toast0=toast;toast=(s,...a)=>{if(R){const k=String(s).slice(0,40);R.toasts[k]=(R.toasts[k]||0)+1}return toast0(s,...a)};
const SL=()=>SLOTS.filter(s=>s!=='ring2'&&s!=='trinket2'||CH.eq[s]);
let prev={},lv=0,alive=true,ox=0,oy=0,idle=0,idleAt=0,downs=0,last={},eqs={},bubble=null,mapNow='',inDg=null,lastSave=0,lastGoal='';
const sync0=()=>{try{if(G?.pine)South.sync();else if(G?.ql)QL.sync();else if(G?.ridge)Ridge.QL.sync()}catch(e){}};
function where(){const g=G;return !g?SCREEN:g.kind==='dungeon'?'副本 '+g.dg.n:g.pine?DZONE[g.pine.zone][0]:g.ql?(g.ql.sub?'水下 '+QDeep.names[QDeep.at(g.player.x,g.player.y)]:QPts[g.ql.id]?.n):g.ridge?Ridge.QPts[g.ridge.id]?.n:g.kind}
function goalText(){try{return (HUD.track||[]).map(x=>x.txt).join(' ').slice(0,70)}catch(e){return ''}}
function snapRow(){
  const st=charStats(CH),w=ITEM[CH.eq.weapon];
  return {lv:CH.lv,t:Math.round(gt),kills:CH.kills,deaths:downs,gold:CH.gold,il:st.il,pow:st.power,hp:st.hpMax,pot:CH.pot,bag:CH.bag.length,stash:CH.khStash?.length||0,
    empty:SLOTS.filter(s=>!CH.eq[s]).length,blue:SLOTS.filter(s=>ITEM[CH.eq[s]]?.q>=2).length,wp:w?w.n+'/'+w.il:'',tal:talSpent(CH),left:talLeft(CH),sp:khSpec(CH)?.ti??-1,role:roleOfChar(CH),
    bar:CH.bar.filter(Boolean).join(' '),sk:knownSkills(CH).filter(id=>SK[id]&&SK[id].lv<=CH.lv).length,xp:{...R.xp},rest:R.rest,use:{...R.use},why:{...R.why},pops:R.pops,chars:R.chars,dg:R.dg.length,map:where(),goal:goalText(),far:R.maxIdle}
}
function mark(k,extra){if(R.marks[k]!==undefined)return;R.marks[k]={t:Math.round(gt),lv:CH.lv,...(extra||{})};if(A.log)console.log('里程碑',k,JSON.stringify(R.marks[k]))}
function checkMarks(){
  if(talPoints(CH.lv)>0)mark('开天赋');if(khSpec(CH))mark('定主修');if(dgOpen())mark('五人本开放');if(CH.guild)mark('有公会');
  if(khMountClaimable(CH,'horse'))mark('坐骑可领');if(Object.keys(KH_MOUNTS).some(id=>khMountOwned(CH,id)))mark('有坐骑');
  if(ksOpen(CH))mark('秘境开放');if(!dgWhy('youdu',false))mark('团本开放');if(CH.bag.concat(SLOTS.map(s=>CH.eq[s])).some(id=>ITEM[id]?.khOrange))mark('第一件橙装');
}
function obs(dt){
  const g=G,p=g&&g.player;let k='ui';
  if(!CH)return;
  if(g&&p&&SCREEN==='play'&&!PAUSED){
    const mv=Math.abs(p.x-ox)+Math.abs(p.y-oy);ox=p.x;oy=p.y;
    k=!p.alive?'dead':p.combat||g.calm<.5||p.cast?'fight':mv>1.5?'walk':'idle';
    if(p.alive!==alive){alive=p.alive;if(!alive){downs++;R.deaths.push([Math.round(gt),CH.lv,where(),(p.killer||g.units.filter(e=>e.team===1&&e.alive&&e.combat).map(e=>e.name||MOB[e.mob]?.n).slice(0,4).join('、'))])}}
    if(k==='idle'){
      const C=CLS[p.cls],w=p.hp<p.hpMax*.85?'回血':p.resRegen&&C.res.max>100&&p.res<p.resMax*.4?'回蓝':!g.auto?'手动':g.units.some(e=>e.team===1&&e.alive&&!e.reset&&!e.elite&&e.lv<=p.lv+2&&Math.hypot(e.x-p.x,e.y-p.y)<1100)?'有怪不动':'没怪';
      R.why[w]=(R.why[w]||0)+dt;if(!idle)idleAt=gt;idle+=dt;if(REAL&&idle>=15&&idle-dt<15&&w!=='手动'&&(R.idleShot=(R.idleShot||0)+1)<=14)want.push('站了15秒_'+CH.lv+'级_'+where().replace(/[\s·]+/g,'_')+'_'+w);
      if(A.dbg&&idle>=3&&!R.dbgd){R.dbgd=1;const o=g.autoOpt||{},L=g.units.filter(e=>e.team===1&&e.alive&&!e.reset).map(e=>({n:e.mob,lv:e.lv,el:!!e.elite,d:Math.round(Math.hypot(e.x-p.x,e.y-p.y)),da:Math.round(Math.hypot(e.x-o.ax,e.y-o.ay)),b:e.fieldBlocked>g.t?1:0})).sort((a,b)=>a.d-b.d).slice(0,4);
        console.log('停',Math.round(gt),w,where(),'auto',g.auto,'hold',!!o.hold,'r',Math.round(o.r),'hp',(p.hp/p.hpMax).toFixed(2),'res',Math.round(p.res),'resp',(g.respawn||[]).length,JSON.stringify(L),goalText())}}else{if(idle>=20)R.stuck.push([Math.round(idleAt),CH.lv,Math.round(idle),where(),goalText()]);if(idle>R.maxIdle)R.maxIdle=Math.round(idle);if(idle>0){const b=idle<1?'<1':idle<3?'1-3':idle<8?'3-8':idle<20?'8-20':'20+';R.idleB[b]=(R.idleB[b]||0)+idle}idle=0;R.dbgd=0}
    if(g.pine?.bubble&&g.pine.bubble!==bubble){bubble=g.pine.bubble;R.bubbles++;R.chars+=String(bubble.body||'').length}
  }
  progress();
  const u=inDg?'dg_'+k:k;R.use[u]=(R.use[u]||0)+dt;
  const m=!g?SCREEN:g.kind==='dungeon'?'副本 '+g.dg.n:g.pine?DZONE[g.pine.zone][0]:g.ql?(g.ql.sub?'水下':'青岚泽'):g.ridge?(g.ridge.id[0]==='s'?'幽都山':'涿鹿之野'):g.kind;
  if(m!==mapNow){mapNow=m;R.maps.push([Math.round(gt),CH.lv,m])}
  if(g&&k!=='ui'){const w=where();if(w&&!been.has(w)){been.add(w);R.places.push([Math.round(gt),CH.lv,w]);want.push('地点_'+w.replace(/[\s·]+/g,'_'))}}
  if(CH.lv!==lv){
    for(let l=lv+1;l<=CH.lv;l++){const row={...snapRow(),lv:l};R.levels.push(row);if(A.log)console.log('升级',l,Math.round(gt/60)+'分',row.kills,row.il,row.map,row.goal)}
    if(!A.nosnap&&[8,12,15,20,22,25,30,32,35].includes(CH.lv)&&CH.lv!==lv){sync0();R.snaps[CH.lv]=JSON.parse(JSON.stringify(CH))}
    lv=CH.lv;want.push('lv'+String(lv).padStart(2,'0'));
  }
}
const been=new Set();let progAt=0,progK='',progT=0;
// 剧情多久没往前走了：主线步、支线、藏物、五人本都算往前
function progress(){
  if(gt-progT<2)return;progT=gt;let k='';
  try{const s=CH.southV1?.story||{},q=CH.qlV1||{},r=CH.ridgeV1||{};k=[s.i,s.part,Object.values(s.steps||{}).reduce((a,b)=>a+b,0),q.main,q.part,Object.keys(q.extras||{}).length,r.main,JSON.stringify(r.journey?.parts||{}),Object.keys(r.sides||{}).length,inDg||''].join('|')}catch(e){}
  if(k!==progK){if(progK&&gt-progAt>300)R.gaps.push([Math.round(progAt),R.gapLv,CH.lv,Math.round(gt-progAt),where()]);progK=k;progAt=gt;R.gapLv=CH.lv}
}
let eqAt=0;
function gearWatch(){
  progress();
  if(gt-eqAt<5)return;eqAt=gt;checkMarks();
  for(const s of SLOTS)if(CH.eq[s]&&CH.eq[s]!==eqs[s]){const it=ITEM[CH.eq[s]],src=CH.khFinds?.[it.id];R.equips.push([Math.round(gt),CH.lv,s,it.id,it.n,it.il,it.q,src?.source||(src?.boss?'首领 '+(MOB[src.boss]?.n||src.boss):'野外掉落'),ITEM[eqs[s]]?.il||0]);eqs[s]=CH.eq[s]}
}
/* —— 时间 —— */
const want=[];          // 想截的图，浏览器那边来取
let hold=null;
async function snap(name){if(!REAL||!A.shots)return;want.push(name);await serve()}
async function serve(){while(REAL&&A.shots&&want.length){window.__want=want[0];while(window.__want)await wait(15);want.shift()}want.length=REAL&&A.shots?want.length:0}
let spent=0,sliceAt=performance.now();
function fr(){
  vt+=MS;gt+=MS/1000;NOWQ=gt;
  try{khFrame(vt)}catch(e){khFault('frame',e)}
  obs(MS/1000);
}
let NOWQ=0;
async function adv(n){          // 走 n 帧，每帧 0.1 秒（3 拍）
  for(let i=0;i<n;i++){
    if(stop)throw Error('停');
    if(gt>A.cap)throw Error('超时 '+Math.round(gt));
    fr();
    if(KH_FAULT.open||khFaults().length>R.faults){const f=khFaults();R.faults=f.length;R.errs.push([Math.round(gt),CH.lv,where(),f[0]?.where+' '+f[0]?.text]);if(KH_FAULT.open)throw Error('游戏弹出「这一场出了点问题」 '+f[0]?.text)}
    if(SCREEN!=='play')break;
  }
  if(REAL&&performance.now()-sliceAt>120){await serve();await wait(0);sliceAt=performance.now()}
  else if(!REAL&&(spent+=n)>200){spent=0;await flush()}
}
/* —— 弹窗 —— */
const tried=new Map(),KNOWN=['立起缠绳的支柱','压下木杆','打开支渠','翻开湿草','拨开落花','先减速再拉开','留出冲锋距离','先淬毒再撕裂','西 · 盗墓坑','继续主线','我去看看','沿外环救人','收好家书','两长一短','停在下刻痕','向左搓麻','沿钩背带动'];
const btns=()=>[...$('#pbtns').children].filter(b=>!b.disabled&&b.textContent);
function popAnswer(prefer){
  const B=btns(),title=$('#ptitle').textContent||'',body=String($('#pbody').innerHTML||'').replace(/<[^>]+>/g,'');
  if(!B.length)throw Error('弹窗没有按钮 '+title);
  let b=null;
  if(prefer)b=B.find(x=>prefer.test(x.textContent));
  if(!b){
    const code=body.match(/灯纹\s*([麦舟日月 ›]+)\s*已对\s*(\d+)/);
    if(code)b=B.find(x=>x.textContent===code[1].replace(/[^麦舟日月]/g,'')[+code[2]]);
  }
  if(!b)b=B.find(x=>KNOWN.includes(x.textContent));
  if(!b)b=B.find(x=>/(^| )big( |$)/.test(x.className||''));
  if(!b){const L=B.filter(x=>x.textContent!=='稍后'),key=title+L.map(x=>x.textContent),n=tried.get(key)||0;tried.set(key,n+1);b=(L.length?L:B)[n%(L.length||B.length)]}
  R.choice.push([Math.round(gt),CH.lv,title,b.textContent]);if(R.choice.length>4000)R.choice.shift();
  b.onclick()
}
async function qClick(ds){          // 青岚泽和山原的面板共用 #s-ql
  const el=$('#s-ql');
  if(REAL){const sel=Object.entries(ds).map(([k,v])=>'[data-'+k.replace(/[A-Z]/g,c=>'-'+c.toLowerCase())+'="'+v+'"]').join('');const b=el.querySelector(sel);if(!b)throw Error('找不到按钮 '+sel);el.onclick({target:b,preventDefault(){},stopPropagation(){}})}
  else el.onclick({target:{closest:()=>({dataset:ds})}});
  await flush()
}
/* —— 平时打理：点天赋、换装、卖杂物。都是玩家在菜单里能点到的事 —— */
let impAt=-99,impKills=-1,impLv=0;
function improve(force){
  if(!CH||!G?.player?.alive||khGearLocked(CH))return;
  if(!force&&gt-impAt<(A.lazy||6))return;impAt=gt;
  let n=0;
  if(impLv!==CH.lv||talLeft(CH)>0){
    for(const j of botTrees(CH.cls,A.tree))for(const t of TREE[CH.cls][j].t)for(let i=0;i<t.max;i++){if(!talAdd(CH,t.id))break;n++}
    if(talSpent(CH,A.tree)>=5&&khSpec(CH)?.ti!==A.tree&&khMainSet(CH,A.tree))n++;impLv=CH.lv
  }
  n+=equipBest(CH);
  for(const r of (CH.khStash||[]).slice())if(CH.bag.length<khBagCap(CH)-2)khStashTake(CH,r);
  if(CH.bag.length>khBagCap(CH)-8){const s=sellJunk(CH);R.sold+=s.g;n+=s.n}
  if(khMountClaimable(CH,'horse')&&khMountGrant(CH,'horse',{source:'驿站来信'}))n++;
  if(n){eachSkillBar(CH,lvLearn);if(G.pine)G.pine.fight.stats();syncHero()}
  gearWatch()
}
/* —— 第一章 —— */
const PLAN=[[7,'tools'],[8,'millHunt'],[9,'teeth'],[10,'boatBed'],[12,'tithe'],[13,'pitHunt'],[15,'shards'],[18,'archHunt'],[21,'fordHunt']];
const SKIP=new Set();
async function south(goal=10){
  let lastK='',changed=gt,progress=gt,kills=CH.kills,lastAct=-10;const planned=new Set();
  while(CH.lv<goal){
    if(SCREEN==='pop'){popAnswer();await flush();continue}
    if(!G?.pine){South.enter(CH.southV1?.zone||(CH.fac==='seal'?'pine':'peach'));await flush();continue}
    const d=G.pine,s=d.state.story,pl=G.player;
    if(!d.fight.info().battle)improve();
    if(s.i>=15)mark('点亮遗迹路标');
    if(A.gate&&s.i>=21&&CH.lv>=8&&!d.trip&&!d.fight.battle()&&await A.gate())continue;
    if(!s.track&&d.zone==='waste'&&!d.trip&&!d.fight.battle()&&A.side!=='none'){
      let id='';
      if(A.side==='all'){const q=d.story.log().find(q=>q.type==='side'&&!q.done&&!SKIP.has(q.id)&&(s.i>=8));id=q?.id||''}
      else id=(PLAN.find(([at,id])=>s.i>=at&&!planned.has(id)&&d.story.log().some(q=>q.id===id&&!q.done))||[])[1]||'';
      if(id){planned.add(id);d.story.track(id)}
    }
    const q=d.story.info(),key=[d.zone,s.i,s.part,s.track,q.title,q.label,q.desc].join('/');
    if(key!==lastK){lastK=key;changed=gt;if(d.trip)d.stop()}
    if(CH.kills!==kills){kills=CH.kills;progress=gt}
    const target=d.zone===q.zone?dFocus(d.zone,q.at):null,gap=target?dDist(d.p,target):1e5;
    const nearby=q.id==='teeth'&&!q.label&&gap<65;if(nearby&&d.trip)d.stop();
    const id=q.gate8?'gate8':['east','west'].includes(q.id)?'main':q.id,act=d.controls().find(a=>a.id===id);
    if(act&&gt-lastAct>=1&&pl.alive){lastAct=gt;R.acts++;act.act()}
    else if(!nearby&&!d.trip&&pl.alive&&q.at&&gap>5&&(!d.fight.battle()||q.label||q.gate8))d.track();
    if(SCREEN!=='play')continue;
    if(gt-changed>150&&!q.practice||gt-Math.max(progress,changed)>200){
      R.stuck.push([Math.round(changed),CH.lv,Math.round(gt-changed),where(),'任务不动：'+key.slice(0,90)]);
      if(s.track){SKIP.add(s.track);planned.add(s.track);d.story.track('main');changed=progress=gt}
      else if(gt-changed>900)throw Error('主线卡住 '+key);
      else{changed=gt-1;progress=gt;const a=Math.random()*6.28,t=DT.snap(d.zone,d.p.x+60*Math.cos(a),d.p.y+60*Math.sin(a));d.walk(d.zone,t);await adv(30)}
    }
    if(!G.auto&&A.mode===2)khSetMode(2);
    await adv(5);
  }
  R.south={i:G?.pine?.state.story.i,steps:{...(CH.southV1.story.steps||{})}};
}
/* 走到北桥，过桥进青岚泽 */
async function toMarsh(){
  const t0=gt;
  for(let k=0;k<4000&&!G?.ql;k++){
    if(SCREEN==='pop'){popAnswer();await flush();continue}
    if(!G?.pine){Journey.home();await flush(3);continue}
    const d=G.pine;if(!d.fight.info().battle)improve();
    if(d.state.story.track)d.story.track('main');
    if(d.zone!=='waste'){if(!Journey.canWarp('marsh')){await Journey.warp('marsh');await flush(2)}await adv(5);continue}
    const a=d.controls().find(a=>a.id==='toMarsh');
    if(a&&!d.fight.info().battle&&G.player.alive){a.act();await flush(3);for(let i=0;i<400&&REAL&&!G?.ql;i++)await wait(50)}
    else if(!d.trip&&G.player.alive&&!d.fight.battle())d.walk('waste',DT.maps.waste.points.toMarsh);
    if(gt-t0>900){await Journey.warp('marsh');await flush(3)}
    await adv(5);
  }
  if(!G?.ql)throw Error('没走到青岚泽');mark('进青岚泽');await snap('青岚泽')
}
/* —— 第二章 —— */
async function marsh(goal=20){
  if(SCREEN==='ql')QL.close();
  let st=QL.state;      // 进过副本再回来，存档对象会换新的，每圈重取
  if(A.mate&&!st.mates){QL.panel('mates');await qClick({action:'mate',v:A.mate});QL.close()}
  if(A.mode===2)khSetMode(2);improve(true);
  let ctx='',began=gt,lastMove=0,lastKill=gt,kills=CH.kills,swap=false,dialogs=0;
  const step=async()=>{await adv(4);if(CH.kills!==kills){kills=CH.kills;lastKill=gt}if(G?.ql&&!QL.locked())improve()};
  const guide=async()=>{
    if(SCREEN==='play'&&!G.ql.road&&!QL.locked()&&G.player.alive){QL.guide();await flush()}
    while(SCREEN==='ql'){
      const a=QStory.current(),html=$('#s-ql').innerHTML;let i=0;
      if(html.includes('data-choice="2"')&&html.includes('长光'))i=html.includes('长 · 长')?1:0;
      else if(!st.track&&a?.choices)i=a.correct;
      if(st.main===20)i=-1;
      R.dialogs++;if(++dialogs>400)throw Error('反复弹窗 '+st.main+'.'+st.part);
      R.chars+=html.replace(/<[^>]+>/g,'').length;
      await qClick({choice:String(i)})
    }
    if(!G.auto&&A.mode===2)khSetMode(2);await step()
  };
  const travel=async({pt,label})=>{if(QL.locked()||G.ql.road)return;if(G.ql.sub){QStory.rise();await flush(2);if(!G.auto&&A.mode===2)khSetMode(2);return}if(dist(pt,G.player)>480)QL.nav(pt,label)};
  while(CH.lv<goal){
    if(SCREEN==='pop'){popAnswer();await flush();continue}
    if(!G?.ql)throw Error('不在青岚泽 '+SCREEN);
    if(await A.gate?.())continue;
    st=QL.state;
    const i=Math.min(4,Math.floor(st.main/4)),ms=[1,4,8,15,16][i],h=(st.extras['hunt'+i]?'huntB':'hunt')+i,find='find'+i;
    const need=A.side==='none'?(st.main===8?14:st.main===16?18:st.main===20?20:0):st.main&&st.main%4===0?10+st.main/2:0;
    const free=need>CH.lv&&!(st.part>0),route=free?Math.floor((CH.lv-10)/2):i;
    const hunt=A.side!=='none'&&st.main>=ms&&!st.extras[h]&&!free,relic=A.side!=='none'&&G.ql.sub&&!st.extras[find]&&G.ql.room===i&&st.main>=i*4;
    const next=free?'free'+CH.lv:hunt?h:relic?find:st.main+'.'+st.part;
    if(ctx!==next){ctx=next;began=gt;swap=false}
    if(gt-began>420&&!free&&!hunt){R.stuck.push([Math.round(began),CH.lv,Math.round(gt-began),where(),'主线不动：'+next+' '+(QStory.target()?.label||'')]);began=gt;if(gt-began>1500)throw Error('主线停滞 '+next)}
    if(free||hunt){
      if(hunt&&st.track!==h&&!QL.locked()){QStory.track(h);await flush()}
      if(!G.auto&&A.mode===2)khSetMode(2);
      if(!G.ql.sub&&!QL.locked()&&!G.ql.road&&gt-Math.max(began,lastKill,lastMove)>60){swap=!swap;lastMove=gt;R.swaps++}
      const site=QStory.ground(route,(free?CH.lv%2===1:!!st.extras['hunt'+i])!==swap);
      if(G.player.alive&&(G.ql.sub||dist(site.pt,G.player)>1050||gt-lastKill>60))await travel(site);
      await step();
    }else if(relic){if(st.track!==find&&!QL.locked()){QStory.track(find);await flush()}await guide()}
    else{if(st.track&&!QL.locked()){QStory.track('');await flush()}await guide()}
  }
  R.marsh={main:st.main,extras:Object.keys(st.extras)};mark('第二章主线到 '+st.main);
}
/* —— 第三、四章 —— */
async function ridge(zone){
  const {QL:L,Journey:J,Flight:F,Beast:B,QPts:M}=Ridge,z=zone==='youshan'?'s':'g',from=z==='s'?20:30;
  for(let k=0;k<200&&Journey.canWarp(zone);k++){if(SCREEN==='pop')popAnswer();await adv(10)}
  if(G?.zone?.id!==zone){const r=await Journey.warp(zone);await flush(3);if(!G?.ridge)throw Error('进不去 '+zone+' '+r+' '+Journey.canWarp(zone))}
  mark(z==='s'?'进幽都山':'进涿鹿之野');await snap(zone);
  if(!Ridge.__br){Ridge.__br=1;const done0=L.done;L.done=(o={})=>{TAG=o.side?'支线':'主线';try{return done0(o)}finally{TAG=''}}}
  const gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),mode=n=>{if(khMode(G)!==n)khSetMode(n)},ap=()=>G.auto||A.mode===2?2:A.mode;
  if(A.mate&&!G.ridge.ally){L.panel('hero');await qClick({op:'mate',val:A.mate});L.close()}
  const err=m=>Error(m+' '+JSON.stringify({lv:CH.lv,t:Math.round(gt),id:G?.ridge?.id,at:[G?.player?.x|0,G?.player?.y|0],task:J.target()?.key,kind:J.target()?.kind,scr:SCREEN}));
  const tick=async(n=1)=>{for(let i=0;i<n;i++){await adv(1);if(SCREEN==='pop'){popAnswer();await flush()}if(!G?.ridge&&!inDg)throw err('不在山原')}};
  const fight=async()=>{const e=gt+240;while(L.locked()&&!F.active){mode(ap());await tick(2);if(gt>e){R.stuck.push([Math.round(e-240),CH.lv,240,where(),'一直没脱战']);break}}if(!L.locked()&&!B.form)improve()};
  const go=async(to,r=32)=>{
    await fight();mode(A.mode===2?1:A.mode);if(gap(G.player,to)<r)return true;
    L.nav(to,'赶路',Math.min(26,r*.68));const end=gt+200;
    while(gt<end){
      if(L.locked()){await fight()}
      mode(A.mode===2?1:A.mode);if(gap(G.player,to)<r){L.cancel();return true}
      if(!G.ridge.road)L.nav(to,'继续',Math.min(26,r*.68));await tick(1)
    }
    R.stuck.push([Math.round(end-200),CH.lv,200,where(),'走不到 '+[to.x|0,to.y|0]]);return false};
  const fly=async t=>{L.launch(t.id);if(!F.active)throw err('不能滑翔');for(let i=0;i<320&&F.active;i++){const a=F.data.aim;if(F.data.flown&&!F.data.brake&&gap(G.player,a)<24)F.touchDown();await tick(1)}if(F.active)throw err('没降落')};
  const train=async(when,site)=>{
    if(!when())return;if(B.form)B.leave();await go(M[site],38);
    let k0=CH.kills,at=gt;
    const pick=()=>{const f=G.units.filter(e=>e.wildPoint&&e.alive&&!e.reset&&!e.elite&&e.zoneId===site&&!e.wildPoint.road).sort((a,b)=>gap(G.player,a)-gap(G.player,b));return f.find(e=>e.lv<=CH.lv+2)};
    let n=pick();if(n)await go(n,95);mode(ap());
    while(when()){
      if(await A.gate?.()){if(!G?.ridge)return;await go(M[site],38);mode(ap())}
      await tick(3);if(k0!==CH.kills){k0=CH.kills;at=gt}
      if(!L.locked())improve();
      if(gt-at>150){R.stuck.push([Math.round(at),CH.lv,Math.round(gt-at),where(),'练级点两分半没杀到怪 '+M[site].n]);at=gt}
      if(!L.locked()&&gt-at>20){n=pick();if(n){await go(n,110);mode(ap());G.input.target=n.id}}
    }
    await fight()};
  const finish=async key=>{
    if(J.has(key))return true;if(!J.track(key[0]==='m'?'':key))return false;
    for(let n=0;n<40&&!J.has(key);n++){
      const t=J.target();if(!t||t.key!==key)throw err('目标跳转 '+key);
      if(t.kind==='train'){await train(()=>CH.lv<t.lv,t.id);continue}
      if(t.kind==='hunt'){await train(()=>J.target()?.kind==='hunt'&&J.target()?.key===key,t.id);continue}
      if(B.form&&t.kind!=='power')B.leave();
      await go(t,Math.min(t.r-6,50));
      if(J.has(key)||J.target()?.part!==t.part)continue;
      if(t.kind==='go')await tick(1);
      else if(t.kind==='flight')await fly(t);
      else if(t.kind==='power'){if(B.form!==t.form)B.enter(t.form);if(B.press(1))for(let i=0;i<40&&B.busy();i++)await tick(1);else await tick(5)}
      else if(t.kind==='talk'){if(J.activate()){R.dialogs++;R.chars+=String($('#s-ql').innerHTML||'').replace(/<[^>]+>/g,'').length;$('#answer').onclick();await flush();await tick(1)}else await tick(3)}
      else if(t.kind==='battle'){mode(ap());if(!J.activate()){mode(1);await go(J.target()||t,24)}else{await tick(1);await fight()}}
      else throw err('不认识的目标')
    }
    improve(true);return J.has(key)};
  const all=z==='s'?[['m00','m01','s00','s01','m02','m03'],['s02','m04','m05','s03','m06','m07'],['m08','s04','m09','m10','s05','m11'],['m12','m13','s06','m14','m15','s07'],['m16','m17','m18','m19','s08','s09']]
    :[['m20','g00','m21','g01','m22','m23'],['m24','g02','m25','m26','g03','m27'],['m28','g04','m29','m30','m31','g05'],['m32','g06','m33','m34','g07','m35'],['m36','g08','m37','m38','g09','m39']];
  const sites=z==='s'?['s02','s05','s07','s11','s14']:['g03','g06','g08','g13','g17'];
  for(let i=0;i<5&&CH.lv<from+10;i++){
    for(const key of all[i]){
      if(CH.lv>=from+10&&A.side!=='all')break;
      if(key[0]!=='m'&&A.side==='none')continue;
      while(await A.gate?.());
      if(!await finish(key))R.stuck.push([Math.round(gt),CH.lv,0,where(),'做不完 '+key]);
      if(A.side!=='none')for(const h of J.hunts().filter(h=>!h.done&&(A.side==='all'||!['s03','s15','g01','g16'].includes(h.id)))){if(CH.lv>=from+10)break;await finish(h.key)}
    }
    mark((z==='s'?'幽都山':'涿鹿')+' 第'+(i+1)+'章完');await snap((z==='s'?'ys':'zl')+(i+1));
    if(A.side!=='none')await train(()=>CH.lv<from+2*(i+1),sites[i]);
  }
  // 主线做完还差等级，就在最后一处练
  const spot=()=>{const L=Object.entries(M).filter(([k])=>k[0]===z).map(([k,v])=>[k,Math.abs(v.lv-CH.lv)]).filter(([k])=>G.units.some(e=>e.wildPoint&&e.zoneId===k)||sites.includes(k)).sort((a,b)=>a[1]-b[1]);return L[0]?.[0]||sites[4]};
  while(CH.lv<from+10){const l=CH.lv;await train(()=>CH.lv===l&&CH.lv<from+10,spot())}
  R[z==='s'?'youshan':'zhuolu']={main:L.state.main,sides:Object.keys(L.state.sides||{}).length};
}
/* —— 五人本：从主城进，队友自动配，全自动打 —— */
async function dungeon(id,note=''){
  const why=dgWhy(id);if(why){R.dg.push({id,lv:CH.lv,why});return false}
  const home=CH.khWayBack?.id,row={id,n:DUNGEON[id].n,lv:CH.lv,t0:Math.round(gt),il:charStats(CH).il,note},x0=xpAll(CH),g0=CH.gold,eq0=JSON.stringify(CH.eq);
  if(!Journey.canWarp(CH.fac==='seal'?'bell':'sun')){Journey.home();await flush(3)}
  enterCity();await flush(3);if(SCREEN==='pop')popAnswer();
  enterDungeon(id);await flush(3);
  if(G?.kind!=='dungeon')throw Error('没进本 '+id+' '+SCREEN);
  inDg=id;row.party=G.party.map(u=>u.cls+u.lv+':'+(u.il||u.gear?.il||''));const d0=downs;row.wipes=0;const start=gt;
  await snap('dg_'+id);
  for(let k=0;k<9000&&G?.kind==='dungeon';k++){
    if(SCREEN==='pop'){
      const t=$('#ptitle').textContent;
      if(/打通/.test(t)){row.t=Math.round(gt-start);row.win=1;row.hit=G.st.hitZone;row.dead=G.st.deaths;row.share=+(G.player.dmg/G.party.reduce((s,u)=>s+u.dmg,0)).toFixed(3);await snap('dgwin_'+id);popAnswer(/^回/);await flush(3);break}
      if(/团灭/.test(t)){if(++row.wipes>=5){popAnswer(/离开/);await flush(3);break}popAnswer(/重试/);await flush();continue}
      popAnswer(/需求|入包|继续|收下|知道/);await flush();continue
    }
    if(SCREEN==='tut'||SCREEN==='guide'){const b=$('#s-'+SCREEN).querySelector('button');b?.onclick?.();await flush()}
    if(SCREEN==='play'&&!G.auto)khSetMode(2);
    await adv(5);
    if(gt-start>3000){row.fail='五十分钟没打完';break}
  }
  inDg=null;row.t??=Math.round(gt-start);if(G?.kind==='dungeon'){enterCity();await flush(3)}
  row.dn=downs-d0;row.xp=xpAll(CH)-x0;row.lv2=CH.lv;row.gold=CH.gold-g0;improve(true);row.newEq=SLOTS.filter(s=>CH.eq[s]!==JSON.parse(eq0)[s]).map(s=>s+':'+ITEM[CH.eq[s]]?.il);row.il2=charStats(CH).il;
  R.dg.push(row);if(A.log)console.log('副本',JSON.stringify(row));
  if(SCREEN==='pop'){popAnswer();await flush()}
  if(home){await Journey.warp('resume');await flush(3)}
  return true
}
/* —— 总流程 —— */
function begin(a){
  A={cls:'mage',fac:'seal',sex:'male',tree:0,seed:5019,side:'plan',mode:2,mate:'',cap:16*3600,goal:40,dgs:[],...a};
  R={arg:{...A},levels:[],marks:{},equips:[],stuck:[],deaths:[],errs:[],faults:0,dg:[],xp:{},use:{},why:{},idleB:{},rest:0,sold:0,pops:0,popk:{},chars:0,bubbles:0,dialogs:0,acts:0,swaps:0,maxIdle:0,gaps:[],gapLv:1,places:[],maps:[],choice:[],feeds:[],toasts:{},snaps:{}};
  Date.now=()=>EPOCH+Math.round(gt*1000)+off;Math.random=MRND=mkRng(A.seed);
  localStorage.setItem('kh_party05_tut_field','1');SAVE.set.snd=0;SND_ON=false;
}
// 到了等级就去一趟五人本；休息经验按剧本给（A.offline=[[几级, 睡几小时]…]）
const doneDg=new Set();
async function gate(){
  for(const [lv,id] of A.dgs)if(CH.lv>=lv&&!doneDg.has(lv+id)&&G?.player?.alive&&!(G.ql?QL.locked():G.ridge?Ridge.QL.locked()||Ridge.Flight.active:G.pine?.fight.info().battle)){
    doneDg.add(lv+id);await dungeon(id);return true}
  if(A.spam&&CH.lv>=8&&CH.lv<40&&G?.player?.alive&&!(G.ql?QL.locked():G.ridge?Ridge.QL.locked()||Ridge.Flight.active:G.pine?.fight.info().battle)){
    const c=['ruins','xiong','xuangong','liubo','tiangui'].filter(id=>!dgWhy(id)&&DUNGEON[id].lv-CH.lv>-3);
    if(c.length&&(gate.n=(gate.n||0)+1)<90){await dungeon(c[c.length-1],'刷');return true}}
  if(A.sleep&&gt-(gate.at||0)>A.sleep[0]*3600){gate.at=gt;off+=A.sleep[1]*3600e3;const r=idleCalc(CH,Date.now());R.sleeps=(R.sleeps||[]).concat([[Math.round(gt),CH.lv,r?.added||0]])}
  return false
}
async function play(a,ch){
  begin(a);
  if(!ch){ch=newChar(A.fac,khBodyRace(A.fac),A.cls,A.name||'初行');ch.sex=A.sex;if(!addChar(ch))throw Error('建不了号');enterCity();await flush(3)}
  else if(typeof ch==='object'){SAVE.chars.length=0;if(!addChar(ch))throw Error('接不上号');enterCity();await flush(3)}
  lights(false);lv=CH.lv;R.levels.push(snapRow());A.gate=A.dgs.length||A.sleep?gate:null;
  try{
    if(CH.lv<10){if(Capital.active()&&!CH.southV1?.story?.i){South.enter(CH.fac==='seal'?'pine':'peach');await flush(2)}await south(Math.min(10,A.goal))}
    if(CH.lv>=10&&CH.lv<20&&A.goal>10){while(await gate());await toMarsh();await marsh(Math.min(20,A.goal))}
    if(CH.lv>=20&&CH.lv<30&&A.goal>20){while(await gate());await ridge('youshan')}
    if(CH.lv>=30&&CH.lv<40&&A.goal>30){while(await gate());await ridge('zhuolu')}
    if(CH.lv>=40){checkMarks();while(await gate());}
  }catch(e){R.fail=String(e&&e.stack||e).slice(0,700)}
  await serve();checkMarks();R.end=snapRow();R.sec=Math.round(gt);R.ch=JSON.parse(JSON.stringify(CH));
  return R
}

/* —— 小对照：同一个号、同一处、同样十分钟，全自动对手动。手动 = 点最近的怪，走过去，亮了就按，圈里走开，每次换怪愣 0.4 秒 —— */
function handStep(st){
  const g=G,P=g?.player;if(!P||SCREEN!=='play')return;JOY.on=true;JOY.id=-77;const I=g.input;I.mx=I.my=0;if(!P.alive)return;
  const D=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),foes=g.units.filter(e=>e.team===1&&e.alive&&!e.reset&&!(e.pineActor&&!e.mob));
  const eng=foes.filter(e=>e.combat&&D(e,P)<520);
  let t=g.byId[st.id];
  if(!t||!t.alive||t.reset||eng.length&&!t.combat){
    const L=(eng.length?eng:foes.filter(e=>!e.elite&&!e.pineActor?.rare&&!e.pineActor?.event&&e.lv<=P.lv+2&&e.lv>=P.lv-4)).sort((a,b)=>D(a,P)-D(b,P));
    t=L[0];st.id=t?.id;st.at=gt+.4;st.way=null}
  if(P.hp<P.hpMax*.35&&P.pot>0&&!(P.potCd>0))I.pot=1;
  const z=g.zones.find(z=>z.team===0&&inZone(z,P.x,P.y,14));
  if(z){const a=Math.atan2(P.y-z.y,P.x-z.x);I.mx=Math.cos(a);I.my=Math.sin(a);return}
  if(!t||gt<st.at)return;
  if(P.target!==t.id)I.target=t.id;
  if(!eng.length&&P.hp<P.hpMax*.6)return;
  const mel=CLS[P.cls].auto?.melee,R=mel?P.r+MELEE_R-12:CLS[P.cls].rng-40,d=D(t,P)-t.r;
  const pine=g.pine,see=pine?DT.clear(pine.zone,{x:P.x/pine.K,y:P.y/pine.KY},{x:t.x/pine.K,y:t.y/pine.KY}):g.ql?QGeo.clear(P.x,P.y,t.x,t.y,g.ql.sub):Ridge.QGeo.clear(P.x,P.y,t.x,t.y);
  if(d>R||!see){
    if(P.cast)return;
    if(!st.way||gt>st.re){st.re=gt+.8;st.way=see?[{x:t.x,y:t.y}]:pine?DT.path(pine.zone,{x:P.x/pine.K,y:P.y/pine.KY},{x:t.x/pine.K,y:t.y/pine.KY}).map(q=>({x:q.x*pine.K,y:q.y*pine.KY})):(g.ql?QGeo:Ridge.QGeo).path(P.x,P.y,t.x,t.y,g.ql?g.ql.sub:false)||[]}
    while(st.way.length>1&&D(st.way[0],P)<16)st.way.shift();
    const q=st.way[0];if(!q){st.bad=(st.bad||new Set()).add(t.id);st.id=0;return}
    const n=D(q,P)||1;I.mx=(q.x-P.x)/n;I.my=(q.y-P.y)/n;return}
  if(P.cast||P.gcd>0)return;
  const ready=i=>{const id=g.bar[i];return id&&P.sk[i]&&SK[id].tg==='enemy'&&!(P.cds[id]>0)&&P.res>=khSkillCost(g,P,id)};
  if(P.sk[SK_SLOTS]&&!(P.cds[P.sk[SK_SLOTS]]>0)&&t.combat){I.press.push(SK_SLOTS);return}
  for(let i=1;i<SK_SLOTS;i++)if(ready(i)){I.press.push(i);return}
  if(ready(0))I.press.push(0);
}
async function bench(o){
  begin({cls:o.ch.cls,fac:o.ch.fac,tree:o.tree,seed:o.seed||5,cap:o.secs+4000,mode:2,dbg:o.dbg});
  SAVE.chars.length=0;const ch=JSON.parse(JSON.stringify(o.ch));delete ch.khLoot;addChar(ch);CH=ch;enterCity();await flush(3);lights(false);lv=CH.lv;
  const put=async()=>{
    if(o.map==='waste'){South.enter('waste',DT.maps.waste.points[o.id]);await flush(2)}
    else if(o.map==='marsh'){if(!G?.ql){await Journey.warp('marsh');await flush(4)}QL.setup(o.id)}
    else{if(G?.zone?.id!==o.map){await Journey.warp(o.map);await flush(4)}Ridge.QL.setup(o.id)}
  };
  await put();if(!G||G.kind!=='field')throw Error('没到 '+o.id+' '+SCREEN);improve(true);
  const k0=CH.kills,x0=xpAll(CH),d0=downs,g0=gt,u0={...R.use},l0=CH.lv;R.why={};const st={};
  if(o.hand){khSetMode(1)}else khSetMode(2);
  while(gt-g0<o.secs){
    if(SCREEN==='pop'){popAnswer(/稍后/);await flush();continue}
    if(o.hand){handStep(st);fr();if(REAL&&performance.now()-sliceAt>120){await wait(0);sliceAt=performance.now()}}
    else{if(!G.auto)khSetMode(2);await adv(5)}
  }
  JOY.on=false;
  return {cls:ch.cls,tree:o.tree,lv0:l0,lv1:CH.lv,map:o.map,id:o.id,hand:!!o.hand,secs:o.secs,kills:CH.kills-k0,xp:xpAll(CH)-x0,deaths:downs-d0,use:Object.fromEntries(Object.entries(R.use).map(([k,v])=>[k,Math.round(v-(u0[k]||0))])),why:R.why,il:charStats(CH).il,errs:R.errs}
}
/* 浏览器截图用：真画 n 帧 */
function paint(n=20){const was=paintOn;lights(true);for(let i=0;i<n;i++){vt+=1000/60;gt+=1/60;try{khFrame(vt)}catch(e){khFault('frame',e)}}lights(was);return SCREEN}
return {play,bench,handStep,paint,lights,snap,dungeon,improve,adv,flush,where,begin,snapRow,popAnswer,south,marsh,ridge,toMarsh,gate,get R(){return R},get A(){return A},get gt(){return gt},stop(){stop=true},xpAll,setOff(h){off+=h*3600e3},fr}
})();
