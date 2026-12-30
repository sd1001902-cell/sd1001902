(()=>{
/* 首领每一招都拍下来：蓄力那一帧、命中那一帧。全队不会死，首领的血按时间往下走，好把各阶段都走到。 */
const R=window.__R={on:false,b:null,T:150,t0:0,keys:{},q:[],shots:[],log:[],calls:{},max:46,cw:776,ch:358,wipe:[],die:[],minHp:.04};
const now=()=>G?+(G.t-R.t0).toFixed(1):0;
const sx=s=>String(s==null?'':s).slice(0,40);
const grab=(label)=>{if(R.shots.length>=R.max||!G)return;const f=FDT;FDT=0;try{render(G,1);drawHud(CX,G);try{if(G.big&&(G.khNotice||G.khDuty?.warned||G.khDuty?.wave))khObjective(CX,G);if(G.ydRaid)ydInfo(CX,G)}catch(e){}}finally{FDT=f}
  const c=document.createElement('canvas');c.width=R.cw;c.height=R.ch;const k=c.getContext('2d');k.imageSmoothingQuality='high';k.drawImage(CV,0,0,CV.width,CV.height,0,0,R.cw,R.ch);
  k.font='600 15px sans-serif';const t=label+'  '+now()+'秒';const m=k.measureText(t).width;k.fillStyle='rgba(0,0,0,.75)';k.fillRect(0,R.ch-20,m+8,20);k.fillStyle='#ffe9b0';k.fillText(t,4,R.ch-5);
  R.shots.push([t,c])};
const plan=(key,label,at,why)=>{R.q.push({key,label,at,why})};
const once=(key,n=1)=>{const v=R.keys[key]=(R.keys[key]||0)+1;return v<=n};
const T0=tickG,KC=khCall,KL=kill;
khCall=function(G0,task,text,st){if(R.on){const k=sx(task)+'|'+sx(text);R.calls[k]=(R.calls[k]||0)+1;if(once('call:'+task,1))plan('call:'+task,'提示「'+sx(text)+'」',G0.t+.35)}return KC.apply(this,arguments)};
kill=function(G0,u,src){if(R.on&&u&&u.team===0){R.die.push([now(),u===G0.player?'玩家':u.name,sx(G0.bpWhy||'')]);u.hp=u.hpMax;u.alive=true;return}return KL.apply(this,arguments)};
if(typeof bpWipe==='function'){const W=bpWipe;bpWipe=function(g,b,why){if(R.on){R.wipe.push([now(),sx(why)]);if(once('wipe:'+why))grab('炸团判定「'+sx(why)+'」');return}return W.apply(this,arguments)}}
const zoneN=z=>(z.n||z.kh||'地圈')+'·'+z.kind;
function watch(g){
  const b=R.b;if(!b)return;
  for(const u of g.units){if(u.team!==1||!u.alive||!(u.kind==='boss'||u.combat&&g.boss&&u.sumBy))continue;
    const bc=u.bc;if(bc&&bc!==u.__bc){u.__bc=bc;const k='bc:'+u.mob+':'+(bc.n||bc.id);if(once(k,1)){const d=bc.dur||1;plan(k,MOB[u.mob].n.split(' · ').pop()+'「'+(bc.n||bc.id)+'」蓄力',g.t+d*.62-(bc.t||0));plan(k,'「'+(bc.n||bc.id)+'」出手',g.t+d+.1);R.log.push([now(),'bc',u.mob,bc.n||bc.id,+(d).toFixed(2),bc.intr?1:0])}}}
  for(const z of g.zones)if(!z.__s){z.__s=1;const k='zone:'+zoneN(z);if(once(k,1)){plan(k,'地圈「'+zoneN(z)+'」预警',g.t+z.t*.6);plan(k,'地圈「'+zoneN(z)+'」落下',g.t+z.t+.08);R.log.push([now(),'zone',z.n||'',z.kind,{r:z.r,len:z.len,w:z.w,half:z.half&&+z.half.toFixed(2),t:+z.t.toFixed(2),dmg:Math.round(z.dmg||0)}])}}
  const n=g.night?.cast;if(n&&n!==R.__nc){R.__nc=n;const k='night:'+n.kind;if(once(k,1)){const d=n.dur||n.t||2;plan(k,'王庭机关「'+(n.n||n.kind)+'」',g.t+Math.min(2.2,Math.max(.4,d*.55)));plan(k,'「'+(n.n||n.kind)+'」结算',g.t+Math.min(9,d)+.1);R.log.push([now(),'night',n.kind,n.n||'',+(+d).toFixed(2)])}}
  for(const e of g.ev){if(e.k==='mcast'||e.k==='frenzy'||e.k==='enrage'||e.k==='fixate'||e.k==='pads'||e.k==='soak'||e.k==='summon'||e.k==='adds'||e.k==='phase'||/^(yd|m4|m5|m6|m7|nt|bp|kh(Shock|Wave|Swap|Ground))/.test(e.k)){const k='ev:'+e.k+':'+sx(e.n||e.id||'');if(!R.keys[k])R.log.push([now(),'ev',e.k,sx(e.n||''),sx(e.id||'')]);if(once(k,1)&&R.shots.length<R.max-4)plan(k,'事件 '+e.k+(e.n?'「'+sx(e.n)+'」':''),g.t+.3)}}
  // 首领自己的机关字段：谁冒出来就拍一张
  const s=g.bp;if(s)for(const f in s){const v=s[f];if(v&&typeof v==='object'&&!Array.isArray(v)&&!/^(boss|plan|front|stats|landPlan|stay|burst|scars|task|m7|r3)$/.test(f)&&!R.keys['bp:'+f]&&!(v.team!==undefined)){R.keys['bp:'+f]=1;R.log.push([now(),'bp',f]);plan('bp:'+f,'机关 '+f,g.t+.8)}}
}
tickG=function(g){
  if(R.on&&R.b&&g===G){const b=R.b,p=g.player;
    if(R.drive!==false&&b.combat&&p.alive){try{botAI(g,p,TICK)}catch(e){R.err=String(e.stack).slice(0,300)}
      if(g.night&&g.tick%30===0)g.input.press.push(0);if(!(p.cds[p.sk[SK_SLOTS]]>0)&&g.t-b.combatT>3)g.input.press.push(SK_SLOTS);g.input.mx=p.mx;g.input.my=p.my}
    for(const u of g.party){u.hp=Math.max(u.hp,u.hpMax*.75)}
    if(b.alive&&b.combat){const f=Math.max(R.minHp,1-(g.t-R.t0)/R.T);if(b.hp>b.hpMax*f+1&&!(b.guardK>0&&b.guardK<.2))b.hp=Math.max(1,Math.round(b.hpMax*f));else if(b.hp<b.hpMax*(f-.06))b.hp=Math.round(b.hpMax*(f-.03));if(b.def.enrage&&!R.keepRage)b.combatT=Math.max(b.combatT,g.t-200);}
  }
  const r=T0.apply(this,arguments);if(R.on&&G===g)try{watch(g)}catch(e){R.err=String(e.stack).slice(0,300)}return r};
window.__recTick=n=>{for(let i=0;i<n;i++){__fr(1);if(!G)break;for(let j=R.q.length-1;j>=0;j--)if(G.t>=R.q[j].at){const q=R.q.splice(j,1)[0];grab(q.label)}}return [now(),R.shots.length,R.b&&R.b.alive?+(R.b.hp/R.b.hpMax).toFixed(2):0,G?G.state:0,SCREEN]};
window.__recStart=(b,o={})=>{Object.assign(R,{b,t0:G.t,on:true,keys:{},q:[],shots:[],log:[],calls:{},wipe:[],die:[],err:null,__nc:null},o);G.player.target=b.id;return 1};
window.__recStop=()=>{R.on=false;return {log:R.log,calls:R.calls,wipe:R.wipe.slice(0,12),die:R.die.length,dies:R.die.slice(0,8),err:R.err,n:R.shots.length,labels:R.shots.map(s=>s[0])}};
window.__recSheet=(from,cols,rows)=>{const L=R.shots.slice(from,from+cols*rows);if(!L.length)return null;const c=document.createElement('canvas');c.width=cols*(R.cw+4);c.height=Math.ceil(L.length/cols)*(R.ch+4);const k=c.getContext('2d');k.fillStyle='#222';k.fillRect(0,0,c.width,c.height);L.forEach((s,i)=>k.drawImage(s[1],(i%cols)*(R.cw+4),Math.floor(i/cols)*(R.ch+4)));return c.toDataURL('image/jpeg',.8)};
/* 五人本：直接跳到第 i 关的首领跟前 */
window.__five=(dg,i)=>{dgWhy=()=>'';G=null;uiShow('');enterDungeon(dg);PAUSED=false;saveGame=()=>true;showRoll=()=>{};showResult=()=>{};metaEvents=()=>{};return [G.stageI,G.dg.stages.length,G.units.length]};
return 1})()
