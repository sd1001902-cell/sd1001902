// 真人一样过日子：真时钟、真社交心跳、真打本。和 raid.js 一起用。
const A={w:1,days:3,guild:1,cls:'mage',ti:0,style:'fixed',...(ARG?JSON.parse(ARG):{})};
document.hidden=false;
const TQ=[];setTimeout=f=>{TQ.push(f);return TQ.length};
const settle=()=>{return Promise.resolve()};
loadGame();SND_ON=false;toast=(x)=>{LOGS.toast.push([dayN(),String(x).slice(0,80)])};
var LOGS={toast:[],w:[],g:[],mail:[],news:[],gl:[],saga:[],aid:[],feed:0};
const D00=new Date('2027-01-04T19:30').getTime();let D0N=0;
const dayN=()=>socDayN(clock.now)-D0N;
const ph=()=>!G?'city':G.kind==='dungeon'?'dg':'field';
{const o=socPush;socPush=(log,m)=>{const r=o(log,m);const ch=CH?.guild&&log===CH.guild.log?'g':SAVE.soc&&log===SAVE.soc.log[CH?.fac]?'w':'x';if(ch!=='x')LOGS[ch].push([dayN(),ph(),m.s,m.x,+(m.t||0)]);return r}}
{const o=khLetterSend;khLetterSend=(ch,p,x,kind,dg,t,topic)=>{const pre=khRelPerson(ch,p),rk=khRelRank(pre),pal=(ch.khPals||[]).includes(p?.i),mem=khGuildOwn(ch,p);const r=o(ch,p,x,kind,dg,t,topic);if(r)LOGS.mail.push([dayN(),new Date(clock.now).toTimeString().slice(0,5),p.n,Math.floor(socLv(SAVE.soc,p,clock.now)),kind||'chat',dg||'',topic||'',rk,pal?'友':'',mem?'会':'',x]);return r}}
{const o=khRelNews;khRelNews=(ch,p,x,t,j)=>{LOGS.news.push([dayN(),x]);return o(ch,p,x,t,j)}}
{const o=khLifeLog;khLifeLog=(g,x,ids,t)=>{LOGS.gl.push([dayN(),x]);return o(g,x,ids,t)}}
{const o=khSagaEvent;khSagaEvent=(W,p,t,k,x,j)=>{const r=o(W,p,t,k,x,j);if(r)LOGS.saga.push([dayN(),p.f===CH?.fac?1:0,k,x]);return r}}
async function pump(n=400){const M=khEco.get('market');if(!M)return;const pr=M.prepare();for(let i=0;i<n;i++){while(TQ.length)TQ.shift()();await Promise.resolve()}return pr}
let secA=0;
function beat(dt){clock.now+=dt*1000;secA+=dt;while(secA>=1){secA-=1;try{socUiTick()}catch(e){out('ERR socUiTick '+String(e.stack).slice(0,400));throw e}}}
async function city(min){G=null;SCREEN='city';for(let i=0;i<min*60;i++){beat(1);if(i%300===0)await pump(60)}}
function born(){
  disk.clear();disk.set('kh_party05_tut_raid','1');disk.set('kh_party05_tut_night','4');
  reseed(9001+A.w*7919);clock.now=D00;loadGame();G=null;SAVE.chars.length=0;
  const ch=outfit('T0',A.cls,A.ti),green=khGuildStarter({c:A.cls},LV_CAP);ch.name='检查员';ch.lv=LV_CAP;ch.qd.q11=1;ch.gold=800;
  SLOTS.forEach((s,i)=>{if((i+A.w)%2&&green[s])ch.eq[s]=green[s]});
  addChar(ch);CH=ch;socWorld();D0N=socDayN(clock.now);ksEnsure(CH);SCREEN='city';
  SAVE.soc.sed=0;
}
const real=m=>m&&m.id!==undefined;
