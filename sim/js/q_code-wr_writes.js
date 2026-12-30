// 站着 10 分钟写几次盘、每次多大、主城和野外和副本各多少；一直跑动呢
const o2=(...a)=>console.log(...a);khFault=(w,e)=>o2('报错',w,String(e?.stack||e).split('\n').slice(0,3).join(' | '));
SAVE.chars.length=0;for(const [c,t] of [['mage',0],['warrior',1],['priest',0],['hunter',1]]){const ch=outfit('T3',c,t);ch.name='检'+c;ch.qd.q11=1;addChar(ch)}SAVE.cur=0;CH=SAVE.chars[0];socWorld();saveGame();
const run=async(name,sec,move)=>{const n0=io.n,b0=io.bytes,k0={...io.keys};const f=30;for(let i=0;i<sec*f;i++){if(move&&G&&i%45===0){const a=MRND()*6.28;JOY.on=false;KEYS.w=Math.sin(a)>.3?1:0;KEYS.s=Math.sin(a)<-.3?1:0;KEYS.a=Math.cos(a)<-.3?1:0;KEYS.d=Math.cos(a)>.3?1:0}clock.now+=1000/f;khFrame(performance.now());if(i%30===0){for(const t of timers)if(t.on&&t.ms<=1100)t.f();await flush(4)}if(SCREEN!=='play'&&SCREEN!=='city'){const b=[...btns()];if(b.length&&SCREEN==='pop')b[b.length-1].onclick?.({});else uiShow('')}}
 for(const k of 'wasd')delete KEYS[k];const d={};for(const k in io.keys){const v=io.keys[k]-(k0[k]||0);if(v)d[k.replace('kh_party05','·')]=v}o2(name,(G?.pine?.zone||G?.kind||SCREEN),'写盘',io.n-n0,'次 共',((io.bytes-b0)/1048576).toFixed(1)+'MB',JSON.stringify(d))};
enterCity();await flush(40);await run('主城站着 10 分钟',600);await run('主城走动 5 分钟',300,1);
South.enter('waste');await flush(60);await run('荒原站着 10 分钟',600);await run('荒原走动 5 分钟',300,1);
await Ridge.QL.enter('zhuolu');await flush(60);await run('涿鹿站着 10 分钟',600);
G=null;enterDungeon('ruins');await flush(20);uiShow('');PAUSED=false;await run('五人本站着 5 分钟',300);
// 一次存盘要多久（本机 node，只看相对）
let t=realNow();for(let i=0;i<40;i++)saveGame();o2('存一次',((realNow()-t)/40).toFixed(1)+'毫秒','主档',(localStorage.getItem(SAVE_KEY).length/1024|0)+'KB');
