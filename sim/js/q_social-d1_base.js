// 公用：造角色、建公会、把频道里每一句话都截下来
document.hidden=false;
const A=ARG?JSON.parse(ARG):{};
reseed(A.seed||4111);
const T0=new Date(A.start||'2026-12-30T19:00:00').getTime();clock.now=T0;
const SEC=1000,MIN=60e3,HR=3600e3,DAY=864e5;
let REC=[];const REC_ON={v:1};
const _push=socPush;
socPush=function(log,m){const r=_push(log,m);if(REC_ON.v){const W=SAVE.soc,chn=CH&&CH.guild&&log===CH.guild.log?'g':'w';const p=m.s>=0?W.P[m.s]:null;
  REC.push({t:m.t,now:clock.now,chn,s:m.s,n:p?p.n:m.s===-1?CH.name:'系统',f:p?p.f:'',c:p?p.c:'',k:p?SOC_PERS[p.p].k:'',lv:p?socLv(W,p,m.t):0,on:p?(socOnline(W,p,m.t)?1:0):1,fk:p?p.fk:0,g:p?!!socGuildOf(p):0,x:m.x})}return r};
function mk(cls,o={}){const ch=makeChar(cls,{tree:o.tree||0,gear:o.gear||'T1',lv:o.lv||40,name:o.name||'检查员'});ch.fac=o.fac||'seal';ch.race='human';ch.sex='male';
  // 升级期用同级绿装，不要拿满级套装冒充
  if((o.lv||40)<40){ch.eq=khGuildStarter({c:cls},ch.lv);ch.raid=null;ch.dg={}}
  if(o.fresh){ch.dg={};ch.raid=undefined;ch.khBook=undefined;ch.khHeroBook=undefined}
  ch.qd=ch.qd||{};ch.qd.q11=1;CH=ch;khTalkSession(ch);return ch}
function jl(o){out(JSON.stringify(o))}
const fmt=t=>{const d=new Date(t);return (d.getMonth()+1)+'/'+d.getDate()+' '+('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2)};
