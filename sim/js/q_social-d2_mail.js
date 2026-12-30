// 来信：每天上线几段，主城里待着，看一个月收到多少信、说了什么、对不对。A.pals 初始好友数
const ch=mk(A.cls||'mage',{gear:A.gear||'T1',lv:A.lv||40,fac:A.fac||'seal',fresh:A.fresh});
G=null;const W=socWorld();
const now0=socNow();
if(A.pals){const on=W.P.filter(p=>p.f===ch.fac).sort((a,b)=>Math.abs(a.L-ch.lv)-Math.abs(b.L-ch.lv)).slice(0,A.pals);khPals();ch.khPals=on.map(p=>p.i);for(const p of on)khRelChange(ch,p,[A.close||30,A.trust||10,5],'pal','加为好友。');}
if(A.guild){guildNew(ch,'同舟',2,1);for(const p of W.P.filter(p=>p.f===ch.fac&&p.L>=Math.max(3,ch.lv-6)&&!socInMyGuilds(p.i)).slice(0,A.guild))guildDo(ch.guild,{k:'join',i:p.i,t:socNow()})}
if(A.ks){ksSync(ch);ch.keystone={dg:'ruins',lv:A.ks,wk:ksWeekN(socNow())};if(A.score){ch.ksBest=ch.ksBest||{}}}
const DAYS=A.days||30,WIN=A.win||[[12,12.7],[20,22]];
const start=new Date(clock.now);start.setHours(0,0,0,0);
const all=[];const seen=new Set();let ask=0;const act={};
const grab=()=>{for(const m of ch.khRel?.mail||[]){const k=m.i+'|'+m.t+'|'+m.x;if(seen.has(k))continue;seen.add(k);const p=W.P[m.i];
  all.push({t:m.t,at:clock.now,n:p.n,c:p.c,lv:socLv(W,p,m.t),kind:m.kind,x:m.x,dg:m.dg,ks:m.ks,item:m.item,gift:m.gift,topic:m.topic,issue:m.issue,on:socOnline(W,p,m.t)?1:0,best:socLv(W,p,m.t)>=40?ksPeep(W,p,m.t)?.best:null,train:p.train?.ks,acts:khLetterActions(m).map(a=>a.label),dgok:m.dg?dgWhy(m.dg):'' });}};
const t0=realNow();const perDay=[];
for(let d=0;d<DAYS;d++){const n0=all.length;for(const [a,b] of WIN){
  clock.now=start.getTime()+(d+1)*DAY+a*HR;const end=start.getTime()+(d+1)*DAY+b*HR;
  while(clock.now<end){clock.now+=5000;socTick();khRelTick(W,socNow());if(clock.now%60000<5000)grab()}
  // 玩家一半时间回信
  if(A.reply)for(const m of ch.khRel?.mail||[]){if(m.state||m.kind==='chat'&&m.sent)continue;const as=khLetterActions(m);const k=as.find(a=>['reply','decline','take','explain','stay','envy'].includes(a.key));if(k){act[k.label]=(act[k.label]||0)+1;khLetterAct(m,k.key,()=>{})}else khLettersRead(m.i)}
  }perDay.push(all.length-n0)}
const kinds={};for(const m of all){kinds[m.kind]=(kinds[m.kind]||0)+1}
const cnt={};for(const m of all){const k=m.x.replace(/\+\d+/g,'+N').replace(/【[^】]+】/g,'【装】').replace(/\d+ 层/g,'N 层');cnt[k]=(cnt[k]||0)+1}
const bad={};const add=(k,m)=>{(bad[k]=bad[k]||[]).push([fmt(m.t),m.n,m.lv,m.x,m.dgok||''])};
let prev;for(const m of all){if(!m.on)add('写信时不在线',m);if(m.dg&&m.dgok)add('约的本你现在进不去',m);if(m.x.length>30&&m.kind!=='chat')add('超过三十字被截',m);if(/undefined|NaN|\{/.test(m.x))add('坏字',m);if(m.ks&&m.best!=null&&m.ks.lv>m.best+1&&!m.ks.own)add('他开的层数高过自己最高',m);
  if(prev&&prev.n===m.n&&prev.x===m.x)add('同一人同一句连发',m);prev=m;const h=new Date(m.t).getHours();if(/今晚/.test(m.x)&&(h<11))add('上午说今晚',m)}
const news=(ch.khRel?.news||[]).length,ppl=Object.keys(ch.khRel?.people||{}).length;
jl({arg:A,ms:realNow()-t0,total:all.length,perDay:perDay.join(','),kinds,top:Object.entries(cnt).sort((a,b)=>b[1]-a[1]).slice(0,25),bad:Object.fromEntries(Object.entries(bad).map(([k,v])=>[k,{n:v.length,ex:v.slice(0,6)}])),act,news,ppl,pals:khPals().length,relKB:+(JSON.stringify(ch.khRel||{}).length/1024).toFixed(1)});
for(const m of all.slice(0,A.dump||60))out('M',fmt(m.t),m.n,m.lv,m.kind,m.topic||'',m.ks?JSON.stringify(m.ks):m.dg||'','|',m.x,'|',m.acts.join('/'));
