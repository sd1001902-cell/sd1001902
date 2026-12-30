const flush=async(n=24)=>{for(let i=0;i<n;i++)await Promise.resolve()};
const NEWV=typeof Journey!=='undefined';
const say=(...a)=>console.log(...a);
// 定时器推进：ms 毫秒，每秒一次跑 1 秒定时器
const passTime=async(sec,{frames=0,step=1}={})=>{for(let i=0;i<sec;i+=step){clock.now+=step*1000;for(const t of timers.slice())if(t.on&&t.ms<=1000*step)try{t.f()}catch(e){say('定时器异常',e.stack)}
  for(let j=later.length-1;j>=0;j--)if(later[j]&&later[j][0]<=clock.now){const f=later[j][1];later.splice(j,1);try{f()}catch(e){say('延时异常',e.stack)}}
  if(frames)for(let k=0;k<frames;k++)oneTick();await flush(4)}};
function oneTick(){if(!G||PAUSED||SCREEN!=='play')return;NOW+=TICK;FDT=TICK;tickG(G);metaEvents();if(G)drainEvents(G);if(G)G.ev.length=0;if(G&&!(G.tick%6))slowTick()}
// 按真实主循环走 n 帧（1/30 秒一帧），含 PEND / 存盘计时
function fr(n=1,dt=1000/30){for(let i=0;i<n;i++){clock.now+=dt;khFrame(performance.now())}}
const btns=()=>$('#pbtns').children;
const clickBtn=t=>{const b=[...btns()].find(b=>String(b.textContent).includes(t));if(!b)return false;b.onclick();return true};
boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
for(const k of ['field','dg','raid','night'])localStorage.setItem('kh_party05_tut_'+k,k==='raid'?'3':k==='night'?NT_HERO_GUIDE:'1');
function mk(fac,cls,lv,name='甲'){const ch=newChar(fac,FAC[fac].races[0],cls,name);ch.lv=lv;ch.qd.q11=lv>=8?1:undefined;if(!ch.qd.q11)delete ch.qd.q11;eachSkillBar(ch,lvLearn);if(!addChar(ch))throw Error('addChar');return ch}
if(typeof arenaPaint!=='undefined')arenaPaint=()=>{};
if(typeof bgThumb!=='undefined')bgThumb=()=>{};
