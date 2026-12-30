// 频道一个月：每天按时段上线，逐秒推进。把每句话和当时的说话人状态记下来，先在这里做机器能查的矛盾
const ch=mk(A.cls||'mage',{gear:A.gear||'T1',lv:A.lv||40,fac:A.fac||'seal',fresh:A.fresh});
const W=socWorld();
if(A.guild){guildNew(ch,'同舟',2,1);for(let i=0;i<4;i++){const l=ch.guild.app&&ch.guild.app.list.slice();for(const a of l||[])khInviteApprove(a.i);clock.now+=DAY;socTick();}
  // 直接补到二十来人，省得先等三周
  const d=socDayN(socNow());for(const p of W.P.filter(p=>p.f===ch.fac&&p.L>=(A.lv>=40?40:Math.max(3,ch.lv-6))&&!socInMyGuilds(p.i)).slice(0,A.guild-ch.guild.mem.length))guildDo(ch.guild,{k:'join',i:p.i,t:socNow()});REC=[]}
if(A.ks){ch.keystone={dg:'ruins',lv:A.ks,wk:ksWeekN(socNow())};ch.khKsBest=ch.khKsBest}
const DAYS=A.days||30,WIN=A.win||[[19,22]];
const start=new Date(clock.now);start.setHours(0,0,0,0);
let ticks=0;const t0=realNow();
for(let d=0;d<DAYS;d++)for(const [a,b] of WIN){
  clock.now=start.getTime()+d*DAY+a*HR+(d?0:DAY);const end=start.getTime()+d*DAY+b*HR+(d?0:DAY);
  while(clock.now<end){clock.now+=1000;socTick();if(clock.now%30000<1000)khRelTick(W,socNow());ticks++}
}
const ms=realNow()-t0;
// —— 机器查得出的毛病 ——
const items=new Map(Object.values(ITEM).map(i=>[i.n,i]));
const lvOf=id=>DUNGEON[id].min||DUNGEON[id].lv;
const bossDg=new Map();for(const id of DG_LIST)for(const b of socBosses(id)){bossDg.set(socBossName(b),id)}
const oldArea=new Set(['芦苇荡','浅滩','蛇谷','败军坡','断戟沟','鼓阵原','东海崖','万人冢','兵主旧垒']);
const bad={};const add=(k,r)=>{(bad[k]=bad[k]||[]).push(r)};
const last=new Map();const exact=new Map();
const names=new Set(W.P.map(p=>p.n));
let prev=null,sys=0;const byTopic={};
REC.sort((a,b)=>a.t-b.t);
for(const r of REC){
  if(r.s===-2){sys++;continue}
  if(/\{\w+\}/.test(r.x))add('占位符没填',r);
  if(/undefined|NaN|null|\[object/.test(r.x))add('坏字',r);
  if(!r.on)add('说话时不在线',r);
  for(const m of r.x.matchAll(/【([^】]+)】/g))if(!items.has(m[1])&&!SOC_GUILDS.seal.includes(m[1])&&!SOC_GUILDS.star.includes(m[1])&&m[1]!=='同舟')add('方括号里不是装备也不是公会',r);
  for(const n of oldArea)if(r.x.includes(n))add('地名新图没有',r);
  for(const id of DG_LIST)if(r.x.includes(DUNGEON[id].n)&&r.lv<lvOf(id)&&!/几级|听说|等不及|门在哪|主城|掉的|级能进|哪个本|能进/.test(r.x))add('等级不够却说打这个本',r);
  for(const [n,id] of bossDg)if(n.length>1&&r.x.includes(n)&&r.lv<lvOf(id)&&!/听说|怎么打|哪|掉的|技巧/.test(r.x))add('等级不够却说打这个首领',r);
  const h=new Date(r.t).getHours();
  if(/晚上好|今晚|晚上打|夜猫子|晚安/.test(r.x)&&h>=5&&h<16)add('白天说晚上的话',r);
  if(/早上好|早啊|早起/.test(r.x)&&(h>=12||h<4))add('不是早上说早上好',r);
  if(/中午好|午休/.test(r.x)&&(h<11||h>=15))add('不是中午说中午好',r);
  if(/下班/.test(r.x)&&(h<17&&h>5))add('没到点说下班',r);
  for(const cl of CLS_LIST){const nm=clsN(cl,r.f);if(new RegExp('我(的|这)?'+nm).test(r.x)&&cl!==r.c)add('自称的职业不对',r)}
  if(prev&&prev.s===r.s&&prev.chn===r.chn&&r.t-prev.t<120e3)add('同一人连着说',{...r,prev:prev.x});
  const e=exact.get(r.chn+r.x);if(e&&r.t-e.t<10*60e3&&r.x.length>4&&e.s!==r.s)add('十分钟内两人一字不差',{...r,other:e.n});exact.set(r.chn+r.x,{t:r.t,s:r.s,n:r.n});
  prev=r;
}
const cnt={};for(const r of REC)if(r.s>=0){const k=r.x.replace(/[\u{1F300}-\u{1FAFF}]/gu,'').replace(/(hhh|233|orz|QAQ|=。=|QwQ|哈哈+|～|！+|…+|？+| 求解| 无语| 唉|嘿嘿)$/,'').trim();cnt[k]=(cnt[k]||0)+1}
const talk=REC.filter(r=>r.s>=0);
const top=Object.entries(cnt).sort((a,b)=>b[1]-a[1]).slice(0,40);
jl({arg:A,ms,ticks,total:talk.length,w:talk.filter(r=>r.chn==='w').length,g:talk.filter(r=>r.chn==='g').length,sys,uniq:Object.keys(cnt).length,top,perHour:+(talk.length/(ticks/3600)).toFixed(1),
  bad:Object.fromEntries(Object.entries(bad).map(([k,v])=>[k,{n:v.length,ex:v.slice(0,8).map(r=>[fmt(r.t),r.chn,r.n,r.lv,r.x,r.prev||r.other||''])}]))});
if(A.dump){const s=talk.filter((r,i)=>i%Math.max(1,Math.floor(talk.length/A.dump))===0);for(const r of s)out('L',fmt(r.t),r.chn,r.n,r.lv,clsN(r.c,r.f),r.k,'|',r.x)}
if(A.sys)for(const r of REC.filter(r=>r.s===-2).slice(0,A.sys))out('S',fmt(r.t),r.chn,r.x);
if(A.all)fs.writeFileSync(A.all,REC.map(r=>[r.t,r.chn,r.s,r.n,r.f,r.c,r.k,r.lv,r.on,r.g?1:0,r.x].join('\t')).join('\n'));

if(A.tsv)for(const r of REC)out('T\t'+[r.t,r.chn,r.s,r.n,r.f,r.c,r.k,r.lv,r.on,r.g?1:0,r.x].join('\t'));
