/* 战斗中的短音沿用原来的合成器，接入同一组混音通道。 */
let AC = null, MASTER = null, SND_ON = true; const SND_LAST = {};
function sndInit() {
 if(!SND_ON || document.hidden)return;
 try {
  if(!AC){ AC=new (window.AudioContext||window.webkitAudioContext)(); khInitMix() }
  if(AC.state==='interrupted'||AC.state==='suspended')AC.resume()?.catch(()=>{});
 } catch(e){AC=null}
}
function tone(f0, f1, dur, type, vol, delay) {
  const t = AC.currentTime + (delay || 0), o = AC.createOscillator(), g = AC.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g); g.connect(KHS.route||MASTER); o.start(t); o.stop(t + dur + .03);
}
let NOISE = null;
function noise(dur, vol, fq, q, delay, type, f1) {
  if (!NOISE) { NOISE = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const d = NOISE.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1 }
  const t = AC.currentTime + (delay || 0), s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = NOISE; s.loop = true; f.type = type || 'bandpass'; f.frequency.setValueAtTime(fq, t); if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + dur); f.Q.value = q || 1;
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(f); f.connect(g); g.connect(KHS.route||MASTER); s.start(t, Math.random() * .5); s.stop(t + dur + .03);
}
function sfx(n, v) {
  if (!AC || !SND_ON || AC.state !== 'running') return;
  const now=AC.currentTime, k=v===undefined?1:v;
  // 野外小怪单独计时，成群倒下不叠音，也不占用队友倒地或预警的间隔。
  const field=n==='fieldDie', gap=now-(SND_LAST[n]??-Infinity);
  if(field){
    if(gap>=0 && gap<.55)return
  }else{
    if(SND_LAST[n] && gap<.05)return;
    SND_LAST[n]=now
  }
  if(n==='alarm'||n==='warn'||n==='intr'){if(!khVol('cue',90))return;KHS.route=KHS.cue;khDuck(.7)}
  else if(!khFxAllowed()) return;
  if(field)SND_LAST[n]=now;
  try {switch (n) {
    case 'swing': noise(.13, .16 * k, 2400, .8, 0, 'bandpass', 900); break;
    case 'hit': noise(.09, .22 * k, 900, 1.2); tone(160, 70, .09, 'triangle', .16 * k); break;
    case 'clang': tone(980, 620, .16, 'square', .07 * k); noise(.1, .16 * k, 3200, 2); break;
    case 'bow': tone(240, 120, .09, 'triangle', .14 * k); noise(.07, .1 * k, 3000, 1); break;
    case 'cast': tone(340, 520, .35, 'sine', .07 * k); break;
    case 'fire': noise(.28, .2 * k, 700, .7, 0, 'bandpass', 1800); tone(220, 90, .25, 'sawtooth', .06 * k); break;
    case 'fireHit': noise(.3, .28 * k, 500, .6, 0, 'lowpass', 120); tone(120, 50, .25, 'triangle', .2 * k); break;
    case 'ice': tone(1500, 2600, .12, 'triangle', .08 * k); noise(.12, .12 * k, 5200, 3); break;
    case 'heal': tone(660, 880, .22, 'sine', .09 * k); tone(990, 1320, .26, 'sine', .06 * k, .06); break;
    case 'holy': tone(880, 1180, .3, 'sine', .08 * k); tone(1320, 1760, .34, 'sine', .05 * k, .08); break;
    case 'shield': tone(520, 780, .2, 'triangle', .09 * k); break;
    case 'blink': noise(.2, .14 * k, 1200, 2, 0, 'bandpass', 5200); tone(500, 1400, .16, 'sine', .07 * k); break;
    case 'quake': noise(.45, .34 * k, 240, .7, 0, 'lowpass', 70); tone(90, 40, .4, 'sine', .3 * k); break;
    case 'taunt': tone(180, 240, .22, 'sawtooth', .1 * k); tone(270, 360, .22, 'sawtooth', .07 * k, .02); break;
    case 'warn': tone(520, 520, .13, 'square', .06 * k); tone(520, 520, .13, 'square', .06 * k, .18); break;
    case 'alarm': tone(740, 560, .2, 'sawtooth', .08 * k); tone(740, 560, .2, 'sawtooth', .08 * k, .24); tone(740, 560, .2, 'sawtooth', .08 * k, .48); break;
    case 'boom': noise(.5, .36 * k, 320, .6, 0, 'lowpass', 60); tone(110, 38, .45, 'sine', .32 * k); break;
    case 'star': noise(.35, .2 * k, 2600, 1.5, 0, 'bandpass', 500); tone(1300, 300, .32, 'triangle', .07 * k); break;
    case 'smash': noise(.22, .3 * k, 260, .8, 0, 'lowpass', 90); tone(100, 45, .2, 'sine', .28 * k); break;
    case 'intr': tone(1200, 400, .14, 'square', .09 * k); noise(.16, .2 * k, 2200, 1.5); break;
    case 'shock': noise(.9, .4 * k, 900, .5, 0, 'lowpass', 80); tone(70, 30, .9, 'sawtooth', .22 * k); tone(420, 90, .7, 'sine', .12 * k); break;
    case 'fieldDie':
      if(gap>=0 && gap<3.2){tone(245, 95, .22, 'triangle', .065 * k); break}
      // 间隔足够长的单次击杀保留原声。
    case 'die': tone(300, 90, .5, 'sawtooth', .1 * k); break;
    case 'fail': tone(180, 150, .1, 'square', .05 * k); break;
    case 'click': tone(700, 500, .06, 'triangle', .09 * k); break;
    case 'pull': tone(196, 196, .5, 'sawtooth', .07 * k); tone(294, 294, .6, 'sawtooth', .06 * k, .12); break;
    case 'win': [392, 523, 659, 784].forEach((f, i) => tone(f, f, .5, 'triangle', .11, i * .14)); break;
    case 'lose': [330, 262, 220, 165].forEach((f, i) => tone(f, f, .6, 'sawtooth', .07, i * .2)); break;
    case 'roar': noise(.8, .3 * k, 300, .9, 0, 'bandpass', 140); tone(95, 60, .8, 'sawtooth', .2 * k); break;
    case 'coin': tone(1560, 1560, .08, 'square', .05 * k); tone(2080, 2080, .14, 'square', .05 * k, .07); break;
    case 'loot': tone(784, 784, .1, 'triangle', .1 * k); tone(1047, 1047, .1, 'triangle', .1 * k, .09); tone(1319, 1319, .22, 'triangle', .1 * k, .18); break;
    case 'levelup': [392, 494, 587, 784, 988].forEach((f, i) => tone(f, f, .42, 'triangle', .12 * k, i * .1)); noise(.6, .06 * k, 5000, 2, .3); break;
    case 'quest': [523, 659, 784].forEach((f, i) => tone(f, f, .3, 'sine', .11 * k, i * .11)); break;
    case 'dice': for (let i = 0; i < 5; i++) noise(.04, .16 * k, 1800 + i * 300, 3, i * .07); break;
    case 'growl': noise(.3, .2 * k, 240, 1.2, 0, 'bandpass', 160); tone(110, 80, .3, 'sawtooth', .1 * k); break;
    case 'rush': noise(.35, .26 * k, 400, .7, 0, 'bandpass', 1400); break;
    case 'poison': tone(300, 180, .2, 'sine', .08 * k); noise(.2, .08 * k, 2600, 4); break;
    case 'open': tone(196, 262, .3, 'sine', .08 * k); break;
  }
  }finally{KHS.route=null}
}

/* 每首曲目的名称、速度、每小节拍数与主音 */
const KH_TRACKS={"title":["开荒·问天",74,4,38],"seal":["钟塔城·炉边",86,3,43],"star":["扶桑营·归雁",76,4,38],"wastes":["陨星荒原·远行",84,4,40],"marsh":["青岚泽·浮萍",68,3,41],"youshan":["幽都山·鬼径",66,4,37],"zhuolu":["涿鹿之野·征旆",114,4,38],"ruins":["星陨遗迹·沉星",82,4,38],"xiong":["凶水泽·瘴",89,3,39],"xuangong":["黑水玄宫·镜下",76,4,41],"liubo":["流波海墟·潮生",96,3,38],"tiangui":["北极天柜·霜",77,4,42],"youdu":["幽都狱·叩门",79,4,36],"tianqing":["天倾墟·逆流",102,4,38],"arena":["竞技场·争鸣",138,3,41],"bg":["战场·点兵",124,4,38],"badger":["朱厌·赤足",110,4,36],"tusk":["诸怀·冲阵",116,3,37],"bifang":["毕方·孤火",132,3,40],"qinpi":["双禽·错翼",118,4,39],"jiuying":["九婴·水火",122,4,38],"gudiao":["蛊雕·夜啼",117,4,37],"jiuweihu":["九尾狐·青丘梦",127,3,41],"yayu":["猰貐·浮沉",102,4,38],"kui":["夔·雷鼓",116,4,36],"daxie":["大蟹·破甲",126,3,39],"kun":["鲲·万里",94,4,38],"tg_dashe":["巴蛇·吞象",121,4,37],"tg_longchi":["龙螭·潜渊",129,3,41],"tg_jiufeng":["九凤·旋天",137,4,40],"t_fei":["蜚·疫潮",108,3,37],"t_taowu":["梼杌·碎骨",114,4,36],"t_tuo":["鼍·泥鼓",119,4,39],"t_qiongqi":["穷奇·逆风",132,3,41],"t_lei":["鸓·双首",139,3,38],"t_hundun":["浑沌·虚无",92,4,36],"t_yong":["颙·焦土",125,4,40],"t_taotie":["饕餮·吞天",116,4,36],"tq_xiqu":["犀渠·撼林",123,4,38],"tq_kunpeng":["鲲鹏·垂天",129,3,43],"tq_xiangliu":["相柳·九声",135,3,39],"tq_chen":["沉渊三祝·归一",112,3,41],"tq_zhurong":["祝融·赤帝",144,4,38],"tq_ge":["叔戈·烬甲",126,4,37],"tq_chiyou":["蚩尤·兵主",132,4,38],"tq_gonggong":["共工·天折",111,4,38],"golem":["碎星巨像·坠星回响",120,4,38],"night":["永夜王庭·夜钟",72,3,38],"nt_hall":["七席·赤宴",128,4,38],"nt_dragon":["黑龙·断桥挽歌",150,4,38]};
/* @include audio/night-solos.js */
/* 乐谱的时间全部使用声音设备时钟。游戏帧率只影响转场决策。 */
const KHS={key:'',desired:'',voice:null,err:0,demo:'',demoPhase:0,route:null,
 t:0,duck:0,next:0,lim:0,cost:0,foot:0,calls:0,token:0,seq:0,ambKey:'',fxTry:0,stage:0,requests:new Map()};
/* @include audio/score.js */
/* @include audio/dragon.js */
function khVol(k,def){const n=SAVE?.set?.[k];return Number.isFinite(n)?Math.max(0,Math.min(100,n)):def}
function khEase(param,v,t=.07){if(param)param.setTargetAtTime(v,AC.currentTime,t)}
function khInitMix(){
 const s=KHS;
 let output=AC.destination;
 if(AC.createDynamicsCompressor){
  const c=AC.createDynamicsCompressor();c.threshold.value=-7;c.knee.value=10;c.ratio.value=6;c.attack.value=.006;c.release.value=.22;c.connect(output);output=c;
 }
 for(const name of ['music','wind','fx','cue']){
  const g=AC.createGain();g.gain.value=0;g.connect(output);s[name]=g;
 }
 MASTER=s.fx;
 try{const C=window.OfflineAudioContext||window.webkitOfflineAudioContext;
  s.reader=C?new C(2,1,32000):AC
 }catch(_){s.reader=AC}
 khUpdateGain()
}
function khUpdateGain(){
 if(!AC)return;
 const s=KHS,a=SND_ON?1:0,quiet=s.duck>AC.currentTime;
 s.quiet=quiet;
 s.village=khVillage();
 const normal=(s.demo||!G?.player?.combat?1:.74)*(s.village?.72:1);
 khEase(s.music.gain,a*khVol('music',66)*.0102*normal*(quiet?.44:1),quiet?.034:.19);
 khEase(s.wind.gain,a*khVol('wind',48)*.01*(s.demo?0:1));
 khEase(s.fx.gain,a*khVol('fx',84)*.0064);
 khEase(s.cue.gain,a*khVol('cue',90)*.0085);
 s.t=0
}
function khDuck(sec){
 const s=KHS;s.duck=Math.max(s.duck,AC.currentTime+sec);
 if(!s.quiet)khUpdateGain()
}
function khFxAllowed(){
 const s=KHS,t=AC.currentTime;
 if(t>=s.lim){s.lim=t+.1;s.cost=0}
 return s.cost++<(SAVE?.set?.low?4:8)&&khVol('fx',84)>0
}
function khAudioBoot(){
 const unlock=()=>{if(SND_ON&&(!AC||AC.state!=='running'))sndInit()};
 for(const event of ['pointerdown','touchend','keydown'])document.addEventListener(event,unlock,{capture:true,passive:true});
 document.addEventListener('visibilitychange',()=>{
  if(!AC||!SND_ON)return;
  if(document.hidden){AC.suspend()?.catch(()=>{})}
  else{unlock();KHS.t=0}
 });
}
function khSoundSwitch(){
 saveGame();
 if(SND_ON)sndInit();
 khUpdateGain();
 if(!SND_ON){
  khChange(''); KHS.demo='';KHS.demoPhase=0;khAmbience('');
  const r=KHS.requests.get('foley');if(r)r.abort();KHS.fxTry=0;
  if(AC)setTimeout(()=>{if(AC&&!SND_ON)AC.suspend()?.catch(()=>{})},350)
 }
}
function khSceneKey(){
 if(KHS.demo)return KHS.demo;
 if(!G)return CH?.fac||'title';
 if(G.kind==='field')return khFieldMusic(G.zone?.id||ZONE.id||'wastes');
 if(G.kind==='bg'||G.kind==='arena')return G.kind;
 const b=G.boss;
 if(b?.alive&&b.combat&&G.state==='play'){
  const id=G.big?G.khFight?.id||b.mob:G.stage?.boss||b.mob;
  if(G.dgId==='night'){
   if(b.mob==='nt_dragon'||id==='nt_dragon')return 'nt_dragon';
   return KH_NIGHT_SOLOS[b.mob]?b.mob:KH_NIGHT_SOLOS[id]?id:'nt_hall'
  }
  const key=({tq_chao:'tq_chen',tq_xing:'tq_chen',gu:'qinpi',xg_sunk:'yayu'})[id]||id;
  if(KH_TRACKS[key])return key
 }
 return G.dgId||'ruins'
}
/* 钟楼的四音动机在厅堂里变成弦乐短句，断桥上改为低音号角。
   只在第一次需要该曲时合成。音符尾部绕回首拍，残响也跨过循环接缝。 */
function khNightScore(id,valid,done){
 const cache=KHS.nightMusic||(KHS.nightMusic=new Map());
 if(cache.has(id))return done(cache.get(id));
 const hall=id==='night',dragon=id==='nt_dragon',solo=KH_NIGHT_SOLOS[id];
 const [,bpm,meter,key]=KH_TRACKS[id],sr=22050,beat=60/bpm;
 const roots=solo?solo.bass:hall?[0,-2,-4,-5,-7,-4,-2,-5,0,-4,-7,-5]:
   dragon?[0,0,1,-5,0,-4,-2,-5,3,-2,-4,-5,-7,1,0,-5]:
   [0,-4,-2,-5,0,3,-7,-5,-4,-2,0,-5];
 const n=Math.round(sr*beat*meter*roots.length);
 const buffer=AC.createBuffer(1,n,sr),out=buffer.getChannelData(0);
 const notes=[];
 const trim=hall?2.6:dragon?1.67:1.88;
 const add=(inst,pitch,at,len,gain)=>notes.push([inst,pitch,Math.round(at*beat*sr),Math.round(len*beat*sr),gain*trim]);
 const bells=[[24,31,27],[26],[24,20,27],[23,19],[17,24,27],[32],[31,29,26],[23],[24,26,27],[32,31],[29,24,20],[19,23]];
 const horns=dragon?[[12,19],[24,22,19],[20,17,13],[14,11],[12,19],[20,24],[26,29,22],[23],[27,24,22],[26,22],[24,20,19],[23,14],[17,20,24],[25,20],[19,12,15],[14,11]]:
   [[24,19,15],[20,19],[22,26,29],[23],[24,27],[31,27,24],[29,24,20],[23,19],[20,24,27],[26,22],[24,19,15],[14,11]];
 for(let i=0;i<roots.length;i++){
  const r=roots[i],t=i*meter,minor=r===0||r===-7,third=minor?3:4;
  if(solo){solo.bar(add,t,r,solo.line[i],i);continue}
  add(0,r,t,meter+.34,hall?.106:.125);
  add(0,r+7,t+.08,meter+.24,.072);
  add(0,r+third+12,t+.15,meter+.21,hall?.062:.052);
  if(hall){
   bells[i].forEach((p,j)=>add(1,p,t+[0,1.5,2][j],4.2,j?.078:.145));
   if(i%3!==1)add(1,r+12,t+1,3,.066);
   if(i===0||i===8)add(1,0,t,6,.14);
   if(i>=4&&i<10)add(2,[17,15,14,11,12,15][i-4],t,3.22,.068)
  }else{
   const fig=dragon?[0,7,0,12,0,7,12,7]:[0,7,12,7,third,7,12,7];
   for(let j=0;j<8;j++){
    if(j===5&&i%2)continue;
    add(3,r+fig[j]+(dragon?0:12),t+j*.5,j%2?.39:.59,j%2?.065:.111)
   }
   const line=horns[i],times=line.length===3?[0,1.5,2]:line.length===2?[0,2.5]:[0];
   line.forEach((p,j)=>add(2,p,t+times[j],(times[j+1]??3.87)-times[j]+.12,j?.115:.139));
   for(const a of dragon?[0,1.5,2.5,3]:[0,2.5])add(4,0,t+a,1.4,a?.131:.231);
   if(i%4===3){add(4,7,t+3.5,.78,.13);add(1,31,t+3,3,.108)}
   if(dragon&&i%2===0)add(1,24,t,3.6,.112)
  }
 }
 // 一个正弦波表，按声部和音高复用最长采样。每种乐器的泛音包络独立。
 const wave=new Float32Array(2048),parts=[
  [[1,.49],[1.005,.22],[2,.15],[3.004,.105],[5,.06]],
  [[1,.49],[2.008,.24],[2.71,.21],[4.15,.075],[6.81,.041]],
  [[1,.49],[2,.29],[3,.18],[4,.075],[5.007,.049]],
  [[1,.5],[2.004,.24],[3,.16],[4,.092],[6,.052]],
  [[1,.76],[1.51,.22],[2.37,.1],[3.29,.058],[5.82,.044]]
 ];
 for(let i=0;i<2048;i++)wave[i]=Math.sin(i*Math.PI/1024);
 const samples=new Map();
 notes.sort((a,b)=>b[3]-a[3]);
 // 以固定大小的采样块为界让出主线程。转场、静音或退出试听后失效的工作不再继续。
 let j=0,pos=0,sample=null,echoTail=null;
 const lag=Math.floor(sr*beat*.75),tail=Math.floor(sr*.121);
 function block(){
  if(j===notes.length){
   // 倒序写入混响，只需留存跨循环的末尾两拍。
   if(!echoTail)echoTail=out.slice(n-2*lag);
   const end=Math.min(n,pos+4096);
   for(;pos<end;pos++){
    const i=n-1-pos;
    out[i]+=(i<lag?echoTail[i+lag]:out[i-lag])*.176
           +(i<tail?echoTail[i+2*lag-tail]:out[i-tail])*.105
           +(i<2*lag?echoTail[i]:out[i-2*lag])*.084
   }
   return pos===n
  }
  const [v,p,start,len,amp]=notes[j],code=v*128+p;
  if(!sample){
   sample=samples.get(code);
   if(!sample){
    const freq=440*2**((key+p-69)/12),step=2048*freq/sr;
    const h=parts[v].map(([ratio,level])=>[step*ratio,level]);
    const attack=[.19,.005,.073,.012,.003][v]*sr,decay=Math.exp(-[.092,1.53,.23,5.6,7.8][v]/sr);
    const dim=Math.exp(-[.27,2.6,.55,3,14][v]/sr);
    sample={data:new Float32Array(len),h,attack,decay,dim,env:1,shine:1,phase:0,drop:1.28,ready:false};samples.set(code,sample)
   }
  }
  const a=sample.data,end=Math.min(len,pos+(sample.ready?8192:2048));
  if(!sample.ready){
   // 鼓膜落音，铜管轻颤。高次泛音先于基音衰减，钟声落下后给人声留出空间。
   const [[f0,a0],[f1,a1],[f2,a2],[f3,a3],[f4,a4]]=sample.h;
   for(;pos<end;pos++){
    let x=pos;
    if(v===4){x=sample.phase;sample.phase+=1+sample.drop;sample.drop*=.9971}
    if(v===2)x+=wave[(pos*.451)&2047]*3.8;
    const body=wave[(x*f0)&2047]*a0+wave[(x*f1)&2047]*a1;
    const val=body+sample.shine*(wave[(x*f2)&2047]*a2+wave[(x*f3)&2047]*a3+wave[(x*f4)&2047]*a4);
    a[pos]=val*sample.env*Math.min(1,pos/sample.attack);
    sample.env*=sample.decay;sample.shine*=sample.dim
   }
   if(pos===len){sample.ready=true;pos=0}
  }else{
   const fade=1/Math.min(len*.45,sr*(v===0?.31:.092));
   for(;pos<end;pos++)out[(start+pos)%n]+=a[pos]*amp*Math.min(1,(len-pos)*fade);
   if(pos===len){pos=0;j++;sample=null}
  }
  return false
 }
 const sliced=typeof window.setTimeout==='function'&&typeof performance!=='undefined';
 function step(){
  if(!valid())return;
  let finished=false;
  try{
   const deadline=sliced?performance.now()+1.7:0;
   do{
    finished=block()
   }while(!finished&&(!sliced||performance.now()<deadline))
  }catch(e){if(valid())done(null);return}
  if(finished){cache.set(id,buffer);done(buffer)}
  else window.setTimeout(step,0)
 }
 step()
}
/* 每次切图取消未完成的请求。只留当前曲目、尾声和必要的阶段声部。 */
function khRead(id,valid,done){
 if(id==='night'||id==='nt_hall'||id==='nt_dragon'||KH_NIGHT_SOLOS[id])return khNightScore(id,valid,done);
 const s=KHS;
 let req,used=false;
 const finish=v=>{
  if(used)return;used=true;
  if(s.requests.get(id)===req)s.requests.delete(id);
  if(valid())done(v)
 };
 function decode(bytes){
  if(!valid())return finish(null);
  const attempt=(reader,arr)=>{
   const fail=()=>{if(reader!==AC&&valid())attempt(AC,bytes);else finish(null)};
   // Web Audio 会同时调用失败回调并拒绝 Promise，回退只由回调触发。
   try{reader.decodeAudioData(arr,b=>finish(b),fail)?.catch(()=>{})}catch(e){fail()}
  };
  attempt(s.reader,s.reader===AC?bytes:bytes.slice(0))
 }
 try{
  if(window.KH_OFFLINE?.[id]){
   const bin=atob(window.KH_OFFLINE[id]),data=new Uint8Array(bin.length);
   for(let i=0;i<bin.length;i++)data[i]=bin.charCodeAt(i);
   decode(data.buffer);return
  }
  req=new XMLHttpRequest();s.requests.set(id,req);req.open('GET','./audio/'+id+'.mp3',true);
  req.responseType='arraybuffer';req.timeout=id==='liubo_b'||id==='marsh_b'?5000:22000;
  req.onerror=req.ontimeout=req.onabort=()=>finish(null);
  req.onload=()=>{if((req.status===200||req.status===206||req.status===0)&&req.response?.byteLength)decode(req.response);else finish(null)};
  req.send()
 }catch(e){finish(null)}
}
function khFadeOut(v,d){
 if(!v)return;
 const t=AC.currentTime;
 for(const p of v.parts){
  const a=p.g.gain;
  if(a.cancelAndHoldAtTime)a.cancelAndHoldAtTime(t);else {a.cancelScheduledValues(t);a.setValueAtTime(a.value,t)}
  a.linearRampToValueAtTime(0,t+d);
  try{p.src.stop(t+d+.06)}catch(e){}
 }
}
function khLoop(v,b,amp,layer){
 const src=AC.createBufferSource(),g=AC.createGain(),t=AC.currentTime+.03;
 src.buffer=b;src.loop=true;src.connect(g);g.connect(KHS.music);
 const data=KH_TRACKS[v.id],bar=60*data[2]/data[1],expected=Math.round(b.duration/bar)*bar;
 const dur=src.loopEnd=Math.abs(expected-b.duration)<.085?Math.min(expected,b.duration):b.duration;
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(amp,t+(layer?.78:.55));
 const off=layer?((t-v.start)*v.speed)%dur:khStartOffset(v,src,t);
 src.playbackRate.value=v.speed;
 src.start(t,off);src.onended=()=>{src.disconnect();g.disconnect()};
 const p={src,g,layer,amp};v.parts.push(p);return p
}
function khChange(id){
 const s=KHS,revised=khRevised(id),preview=!!s.demo;
 if(id===s.desired&&s.revised===revised&&s.preview===preview&&!s.err)return;
 s.desired=id;s.err=0;s.revised=revised;s.preview=preview;
 const token=++s.token;
 for(const [k,x] of s.requests)if(k!=='foley')x.abort();
 const leave=d=>{
  khRememberMusic(s.voice);khFadeOut(s.voice,d);s.key='';s.voice=null
 };
 if(!id){leave(.42);return}
 // 新曲还没到就切回同一段现场音乐，保留正在走的拍点。
 const old=s.voice;
 if(old&&old.id===id&&old.preview===preview&&(old.revised===revised||old.fallback)){
  if(!revised)old.fallback=false;
  return
 }
 // 试听和首领战不能拖到下一场景。场景底曲可以继续等新曲交叉淡入。
 if(old&&(old.preview||!Object.hasOwn(KH_BEDS,old.id)))leave(.45);
 khReadEdition(id,revised,()=>token===s.token,(b,fallback=false)=>{
  if(!b){
   s.err=1;s.next=AC.currentTime+12;
   leave(.6);
   khNowPlaying();return
  }
  const v={id,parts:[],layers:{},speed:1,start:0,stage:0,preview,revised:revised&&!fallback,fallback};
  leave(.68);khLoop(v,b,1,'');s.key=id;s.voice=v;
  if(!preview&&G?.boss?.combat&&!Object.hasOwn(KH_BEDS,id))khRoar(id,true);
  khNowPlaying();s.t=0
 })
}
function khNowPlaying(){
 if(typeof $!=='function')return;
 const st=$('#khState'),title=$('#trackName'),sample=$('#khSampleState');
 if(st)st.textContent=khMusicStatus();
 if(title)title.textContent=khMusicTitle();
 if(sample)sample.textContent=KHS.demo?khMusicStatus():''
}
function khLayer(v,k,on,amp){
 const s=KHS,name=v.id+'_'+k;
 let p=v.layers[k];
 if(on&&(!p||p.retryAt<=AC.currentTime)){
  const token=s.token;v.layers[k]=true;
  khRead(name,()=>s.voice===v&&s.token===token,b=>{
   if(!b){v.layers[k]={retryAt:AC.currentTime+12};return}
   const q=khLoop(v,b,0,k);q.g.gain.cancelScheduledValues(AC.currentTime);q.g.gain.value=0;
   v.layers[k]=q;s.t=0
  })
 }else if(p?.g&&p.amp!==(on?amp:0)){p.amp=on?amp:0;khEase(p.g.gain,p.amp,.35)}
}
function khFinale(v){
 const b=G?.boss,f=b?b.hp/b.hpMax:1;
 // 共工冲撞等动作结束后才会真正转阶段。旧战斗没有阶段记录时沿用血量判断。
 const bp=G?.bp,taotie=v.id==='t_taotie';
 const phase=bp?.id===v.id?(taotie?bp.phase:bp.ph):null;
 const battle=phase>=1&&phase<=3?phase-1:f<=(taotie?.35:.40)?2:f<=.70?1:0;
 const stage=KHS.demo?KHS.demoPhase:battle===2&&f<=.10?3:battle;
 if(v.stage!==stage&&!KHS.demo)khRoar(v.id,true);
 v.stage=stage;khLayer(v,'chant',stage>=1,stage===3?.74:.6);khLayer(v,'surge',stage>=2,stage===3?.78:.56);
 if(v.layers.chant?.g&&v.layers.surge?.g){
  const speed=stage===3?1.065:1;
  if(speed!==v.speed){v.speed=speed;for(const p of v.parts)khEase(p.src.playbackRate,speed,.6)}
 }
}
/* 共享一个短噪声缓冲区，地貌决定风声、远水和室内回声。 */
const KH_BEDS={
 pine:[1020,.55,.047],peach:[2150,.47,.061],hollow:[330,2.8,.06],
 title:[430,.34,.048],seal:[760,.8,.033],star:[1820,.95,.039],wastes:[575,.42,.088],
 marsh:[2850,.33,.082],youshan:[252,3.7,.071],zhuolu:[870,.8,.079],ruins:[390,1.2,.05],
 xiong:[1720,.5,.08],xuangong:[540,2,.067],liubo:[1110,.4,.11],tiangui:[2110,3.6,.058],
 night:[310,2.5,.081],youdu:[160,2,.112],tianqing:[410,.38,.112],arena:[1300,1,.05],bg:[750,.5,.105]
};
function khAmbience(id){
 const s=KHS;if(s.ambKey===id)return;
 const old=s.bed;s.ambKey=id;s.bed=null;
 if(old){khEase(old.g.gain,0,.19);old.src.stop(AC.currentTime+1);old.lfo.stop(AC.currentTime+1)}
 if(!id)return;
 const [fq,q,vol]=KH_BEDS[id]||KH_BEDS.wastes;
 if(!s.air){
  const a=s.air=AC.createBuffer(1,88000,22000),d=a.getChannelData(0);let seed=117;
  for(let i=0;i<d.length;i++){seed=Math.imul(seed,1664525)+1013904223|0;d[i]=seed/2147483648}
 }
 const f=AC.createBiquadFilter(),src=AC.createBufferSource(),g=AC.createGain(),lfo=AC.createOscillator(),k=AC.createGain();
 src.buffer=s.air;src.loop=true;f.type='bandpass';f.frequency.value=fq;f.Q.value=q;
 lfo.frequency.value=id==='liubo'?.157:.062+fq/24500;k.gain.value=fq*.46;
 lfo.connect(k);k.connect(f.frequency);src.connect(f);f.connect(g);g.connect(s.wind);
 g.gain.value=0;khEase(g.gain,vol,.48);lfo.start();src.start();
 src.onended=()=>{for(const n of [src,f,g,lfo,k])n.disconnect()};
 s.bed={src,g,lfo}
}
function khOne(i,vol,rate=1,bus){
 const s=KHS;
 if(!SND_ON||!s.sprite||AC.state!=='running'||!bus&&!khFxAllowed())return;
 const t=AC.currentTime,src=AC.createBufferSource(),g=AC.createGain();
 src.buffer=s.sprite;src.playbackRate.value=rate;src.connect(g);g.connect(bus||MASTER);
 const d=2.41/rate;g.gain.setValueAtTime(vol,t);g.gain.setValueAtTime(vol,t+d-.12);g.gain.linearRampToValueAtTime(0,t+d);
 src.start(t,i*2.5+.015,2.43);
 src.onended=()=>{src.disconnect();g.disconnect()}
}
function khRoar(key,opening){
 if(!key||!SND_ON||!AC||AC.currentTime<KHS.calls)return;
 KHS.calls=AC.currentTime+(opening?2.5:5.8);
 let h=13;for(let i=0;i<key.length;i++)h=(h*31+key.charCodeAt(i))>>>0;
 khOne(key==='golem'?0:14+h%8,opening?.49:.23,.81+(h%11)*.038)
}
const KH_FX={w_charge:13,w_bash:3,w_quake:10,w_wall:22,m_bolt:4,m_pyro:4,m_ice:5,m_ring:5,m_freeze:5,m_blink:7,m_meteor:6,m_counter:3,m_chain:7,r_kick:3,r_step:2,r_evade:2,r_exec:8,h_trap:5,h_roll:23,h_rain:12,h_bomb:6,p_bell:7,pl_light:7,pl_ward:22,wl_rot:9,wl_pain:4,wl_soul:7,wl_drain:7,wl_plague:9,wl_hush:3,wl_shell:22,wl_lamp:7,wl_bolt:7,wl_zheng:13,wl_bifang:4,wl_order:10,wl_pounce:13};
function khFoleySkill(id,cls){
 const i=KH_FX[id]??({warrior:8,priest:7,paladin:1,hunter:2,mage:4,rogue:9,warlock:7})[cls];
 if(i!=null)khOne(i,.205,.94+(id.length%5)*.042)
}
const KH_SIG={first:[0,7,12,16,19,24],clear:[0,7,12,16],miss:[7,6,0],wipe:[7,3,0,-5],duty:[12,19],held:[7,14],gear:[7,12],talent:[0,4,12,19],relic:[0,7,14,19,23,26,31]};
function khChime(id,q){
 if(!AC||!SND_ON||AC.state!=='running')return;
 const s=KHS,notes=KH_SIG[id];if(!notes)return;
 const cue=id==='miss'||id==='duty'||id==='held';
 if(cue?!khVol('cue',90):!khFxAllowed())return;
 const base=440*2**(((KH_TRACKS[s.key]?.[3]||38)+12-69)/12),beat=id==='wipe'?.25:id==='gear'?.075:.115;
 if(cue||id==='relic'||id==='first')khDuck(cue?.75:1.35);
 if(cue)s.route=s.cue;
 try{
  for(let i=0;i<notes.length;i++){
   const f=base*2**(notes[i]/12)*(cue?1.33:1);
   tone(f,f,cue?.29:id==='gear'?.24:.85,cue?'triangle':'sine',cue?.13:.097,i*beat);
   if(!cue&&(id!=='gear'||q>1))tone(f*2.002,f*2,.46,'sine',.036,i*beat+.024)
  }
  if(id==='relic')khOne(7,.46,.8)
 }finally{s.route=null}
}
// 青岚泽地表长时间全自动时，原曲和风声逐渐退后。只动各自的声源，不动音量滑杆、战斗和预警。
function khMarshIdle(t){
 const s=KHS;
 const music=s.key==='marsh'&&s.desired==='marsh'&&s.voice?.parts?.[0];
 const wind=s.ambKey==='marsh'&&s.bed;
 if(!music&&!wind)return;
 const auto=!!(G?.kind==='field'&&G.ql&&!G.ql.sub&&G.auto&&!G.manual&&!s.demo);
 function adjust(part,base,ratio){
  if(!part)return;
  if(auto)part.autoSince??=t;
  else part.autoSince=null;
  const soft=auto&&t-part.autoSince>=90;
  if(soft===!!part.soft)return;
  part.soft=soft;
  // 约 24 秒完成大部分过渡，手动接管时平滑恢复，乐谱试听立即回到正常层次。
  const fade=soft ? 8 : s.demo ? .2 : 1.2;
  khEase(part.g.gain,soft?base*ratio:base,fade)
 }
 adjust(music,1,.63);
 adjust(wind,KH_BEDS.marsh[2],.5)
}
function khSoundTick(dt){
 const s=KHS;
 if(!AC||!SND_ON||document.hidden||AC.state!=='running'||(s.t-=dt)>0)return;
 s.t=.1;
 const t=AC.currentTime,live=!!G?.player?.combat,key=khSceneKey(),want=khVol('music',66)>0&&KH_TRACKS[key]?key:'';
 if(s.quiet!==(t<s.duck)||s.live!==live||s.listen!==!!s.demo||s.village!==khVillage()){s.live=live;s.listen=!!s.demo;khUpdateGain()}
 if(s.desired!==want||s.revised!==khRevised(want)||s.preview!==!!s.demo||s.err&&t>s.next){khChange(want);khNowPlaying()}
 if(s.voice&&s.key===want&&(want==='t_taotie'||want==='tq_gonggong'))khFinale(s.voice);
 const zone=G?.zone?.id||'wastes';
 const env=!G?CH?.fac||'title':G.kind==='field'?KH_SOUTH_AIR[zone]||zone:G.dgId||G.kind;
 const air=!s.demo&&khVol('wind',48)>0?env:'';
 if(air!==s.ambKey&&air==='hollow')s.dropAt=t+1.8;
 khAmbience(air);
 if(air==='hollow'&&!PAUSED)khWellDrops(s,t);
 khMarshIdle(t);
 if(!s.sprite&&khVol('fx',84)>0&&t>=s.fxTry&&!s.requests.has('foley')){
  s.fxTry=t+25;khRead('foley',()=>SND_ON,b=>{if(b)s.sprite=b})
 }
 if(!PAUSED&&!s.demo&&G?.player?.moving&&G.player.alive&&t>=s.foot){
  const ride=typeof khRider==='function'&&khRider(G,G.player);
  if(ride&&khRideHooves(G,ride,env,t))return;
  s.foot=t+.315;
  const water=/^(marsh|xiong|liubo|xuangong)$/.test(env),hard=/^(ruins|youdu|tiangui|tianqing|night|arena)$/.test(env);
  const at=CLS[G.player.cls]?.at,i=water?25:hard?11:at==='plate'?22:at==='cloth'?24:23;
  khOne(i,live?.053:.125,++s.seq%2?1.04:.93)
 }
}
/* 坐骑脚步。每类足音以确定性短脉冲离线写入内存；不从战斗/掉落取随机数。
   每种坐骑复用一条最多 0.38 秒的单声道缓冲，任一时刻仅自己发声。 */
function khRideHooves(g,id,env,t){
  const s=KHS,m=KH_MOUNTS[id],run=khRideSpeed(g,g.player)>1;
  if(!m)return false;
  const wet=env==='marsh'||env==='xiong'||env==='liubo'||env==='xuangong';
  const hard=env==='ruins'||env==='night'||env==='youdu'||env==='tiangui'||env==='tianqing';
  const interval=m.voice==='thunder'?.57:m.voice==='wing'||m.voice==='wave'?.53:.395;
  const pace=run?1:.85;
  s.foot=t+interval/pace;
  if(!khFxAllowed())return true;
  const cache=s.steeds||(s.steeds={});
  let b=cache[id];
  if(!b){
    const sr=16000,wing=m.voice==='wing'||m.voice==='wave',heavy=m.voice==='thunder';
    b=cache[id]=AC.createBuffer(1,Math.floor(sr*(wing||heavy?.38:.24)),sr);
    const a=b.getChannelData(0);
    const base=({hoof:312,deer:434,tusk:177,paw:126,wing:84,wave:112,thunder:80})[m.voice];
    let rand=399,muffle=0,air=0;
    const f=base*m.pace;
    for(let j=0;j<a.length;j++){
      rand=(Math.imul(rand,1664525)+1013904223)>>>0;
      const v=rand/2147483648-1,x=j/sr;
      muffle+=.17*(v-muffle);air+=.045*(muffle-air);
      let y=0;
      if(wing){
        const e=Math.sin(x*Math.PI/.38);
        y=(m.voice==='wave'?(muffle-air)*.59+air*1.9:air*2.7)*e*e;
        y+=Math.sin(6.2831853*x*(f-65*x))*(.14*e*e)
      }else if(heavy){
        y=(Math.sin(6.2831853*x*(f-57*x))*.63+muffle*.47+air)*Math.exp(-x*10.4)
      }else{
        for(let beat=0;beat<2;beat++){
          const p=beat?x-.097/m.pace:x;
          if(p<0)continue;
          const e=Math.exp(-p*41),u=6.2831853*p*(beat?f*.82:f);
          const wood=(Math.sin(u)*.44+Math.sin(u*1.983)*.17)*e;
          const pad=m.voice==='paw'?(air*2.2+muffle*.87)*Math.exp(-p*28):v*Math.exp(-p*93)*.31;
          y+=(beat?.67:1)*(pad+wood)*(beat?Math.min(1,p*1250):1)
        }
      }
      a[j]=y*Math.min(1,x*932,(a.length-j)/180)
    }
  }
  const src=AC.createBufferSource(),gain=AC.createGain();
  src.buffer=b;src.playbackRate.value=pace*(++s.seq%2?1.03:.97)*(hard?1.1:1);
  gain.gain.value=run?(wet?.103:.123):.055;
  src.connect(gain);gain.connect(MASTER);src.start(t);src.onended=()=>{src.disconnect();gain.disconnect()};
  if(run&&wet&&!(s.seq%3)&&m.voice!=='wing')khOne(25,.055,1.14);
  return true
}

