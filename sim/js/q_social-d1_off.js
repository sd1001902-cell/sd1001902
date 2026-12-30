// 离线 N 天再回来：结算耗时、存档变大多少、堆了多少消息红点，好友和世界往前走了多少；还有时钟倒退、时区变化
const ch=mk(A.cls||'mage',{gear:'T1',lv:40,fac:A.fac||'seal'});G=null;const W=socWorld();
guildNew(ch,'同舟',2,1);for(const p of W.P.filter(p=>p.f===ch.fac&&p.L>=34&&!socInMyGuilds(p.i)).slice(0,18))guildDo(ch.guild,{k:'join',i:p.i,t:socNow()});
khPals();for(const p of W.P.filter(p=>p.f===ch.fac&&p.L<40).slice(0,6)){ch.khPals.push(p.i);khRelChange(ch,p,[30,12,5],'pal','加为好友。')}
const step=(sec)=>{const e=clock.now+sec*1000;while(clock.now<e){clock.now+=1000;socTick();if(clock.now%30000<1000)khRelTick(W,socNow())}};
step(1800);
const snap=()=>({save:Math.round(JSON.stringify(SAVE).length/1024),soc:Math.round(JSON.stringify(SAVE.soc).length/1024),g:Math.round(JSON.stringify(ch.guild).length/1024),rel:Math.round(JSON.stringify(ch.khRel||{}).length/1024),P:W.P.length,cap:W.P.filter(p=>p.L>=40).length,mail:(ch.khRel?.mail||[]).length,unread:(ch.khRel?.mail||[]).filter(m=>!m.read).length,ask:(ch.khPalAsk||[]).length,app:ch.guild.app?.list.length||0,rep:ch.guild.auto?.reports.length||0,news:(ch.khRel?.news||[]).length,ev:W.life?.events.length||0,wlog:W.log[ch.fac].length,glog:ch.guild.log.length,pal:khPals().map(i=>Math.floor(W.P[i].L)).join('/'),mem:ch.guild.mem.length,palIl:khPals().map(i=>socIl(W.P[i],socLv(W,W.P[i],socNow()))).join('/')});
const res={before:snap()};
for(const n of A.off||[1,7,30,120]){
  clock.now+=n*DAY;const t=realNow();let days=[];
  // 逐日补，记最慢的一天
  let today=socDayN(socNow());while(W.d<today){const a=realNow();socDays(W,today,Math.min(W.d+1,today));days.push(realNow()-a)}
  guildDays(W,ch,today);const ms=realNow()-t;const l0=W.log[ch.fac].length;
  SOCU.warm={};socEnsure();step(120);
  res['离线'+n+'天']={...snap(),ms,slow:Math.max(0,...days),after2min:W.log[ch.fac].filter(m=>m.t>clock.now-125e3).length,g2min:ch.guild.log.filter(m=>m.t>clock.now-125e3).length};
}
// 时钟往回拨 3 天，再回来
const back=clock.now;clock.now-=3*DAY;let err='';try{socTick();step(60);khRelTick(W,socNow())}catch(e){err=String(e.stack).slice(0,300)}
res.back={...snap(),err,d:W.d,today:socDayN(socNow())};clock.now=back+2*DAY;try{step(60)}catch(e){err=String(e.stack).slice(0,300)}
res.fwd={...snap(),err,d:W.d,today:socDayN(socNow())};
// 存档能不能再读进来
let v='';try{const raw=JSON.parse(JSON.stringify(SAVE));v=typeof khCheckSave==='function'?'有':'';}catch(e){v=String(e)}
jl({arg:A,res,v});
