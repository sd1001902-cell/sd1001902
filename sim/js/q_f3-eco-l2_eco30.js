// 一个市场连过 30 天：物价、居民的钱、各行熟练度、架上货量。ARG={who:'idle'|'raid',w:种子,days}
const AL=JSON.parse(ARG);loadGame();SND_ON=false;reseed(777+AL.w*7919);
clock.now=new Date('2027-01-04T12:00').getTime()+AL.w*864e5;
const M=khEco.get('market'),C=khEco.get('craft'),PL=khEco.get('plans'),H=3600000,MI=60000;
SAVE.chars.length=0;
const ch=outfit('T1','mage',1);ch.name='检查员';ch.lv=40;ch.qd.q11=1;ch.gold=30000;addChar(ch);CH=ch;socWorld();socTick();
const ref=id=>M.reference(id),base=id=>M.base(id);
const go=t=>{clock.now=t;socWorld();socTick();let r=M.trade(CH);for(let i=0;i<60&&!r.ok;i++){clock.now+=3000;r=M.trade(CH)}if(!r.ok)throw Error('市集 '+r.error);return r};
const list=()=>(khEco.read(CH).market.orders||[]).filter(o=>o.seller&&!o.gear);
const have=id=>C.recipes[id]?khEco.read(CH).gather.work?.stock?.[id]||0:PL.catalog[id]?PL.count(khEco.read(CH),id):khEco.read(CH).mats[id]||0;
function buyUp(id,want,max){let got=0;for(let k=0;k<60&&have(id)<want;k++){const l=list().filter(o=>o.mat===id&&o.qty<=want-have(id)+3&&o.buy/o.qty<=ref(id)*max&&o.buy<=CH.gold).sort((a,b)=>a.buy/a.qty-b.buy/b.qty);if(!l.length)break;const r=M.trade(CH,{kind:'buy',id:l[0].id});if(!r.ok)break;got+=l[0].qty}return got}
function eat(id,n){const w=CH.khEco.gather.work;if(w?.stock[id]){w.stock[id]=Math.max(0,w.stock[id]-n);if(!w.stock[id])delete w.stock[id]}}
const PACK={banquet4:4,sun4:6,guard4:6,aid4:6,dawn4:12,pot4:3,heal1:10,bolt4:8,cold4:6,roast3:6,membrane4:6,repairbot4:1,repairkit3:2};
const goods=C.modern.map(r=>r.id),mats=Object.keys(khEco.catalog),plans=Object.keys(PL.catalog).filter(i=>!PL.catalog[i].legacy);
const R={},note=id=>{const v=ref(id)/base(id),r=R[id]??={lo:9,hi:0,s:0,n:0};r.lo=Math.min(r.lo,v);r.hi=Math.max(r.hi,v);r.s+=v;r.n++;r.end=v};
const med=a=>{a=a.slice().sort((x,y)=>x-y);return a[a.length>>1]};
const need={},got={},seen={};
function look(d){
  const P=SAVE.khMarket.people,g=P.map(p=>p.gold+p.held).sort((a,b)=>a-b),q=f=>g[Math.floor((g.length-1)*f)],xp={};
  for(const j of Object.keys(C.jobs)){const x=P.filter(p=>p.job===j).map(p=>p.xp).sort((a,b)=>a-b);xp[j]=[x.length,x[x.length>>1],x.filter(v=>v>=C.jobs[j].need[2]).length,x.filter(v=>v>=C.jobs[j].need[3]).length]}
  const idx=ids=>+(ids.reduce((s,id)=>s+ref(id)/base(id),0)/ids.length).toFixed(3),st={};
  for(let i=0;i<P.length;i++){const r=M.resident(i);if(r)for(const k in r.stock)st[k]=(st[k]||0)+r.stock[k]}
  const cookGold=med(P.filter(p=>p.job==='cook').map(p=>p.gold+p.held)),other=med(P.filter(p=>p.job!=='cook').map(p=>p.gold+p.held));
  out(JSON.stringify({x:'day',who:AL.who,w:AL.w,d,n:P.length,gold:[q(.1),q(.25),q(.5),q(.75),q(.9),g.reduce((a,b)=>a+b,0)],cookGold,other,xp,
    idx:{原料:idx(mats),制品:idx(goods),烹饪:idx(goods.filter(i=>C.recipes[i].job==='cook')),鱼:idx(mats.filter(i=>i.startsWith('fish'))),图纸:idx(plans)},
    know:Object.fromEntries(['banquet4','cold4','roast3','sun4','soup4','steam3'].map(id=>[id,P.filter(p=>p.learned.includes(id)).length])),
    st:Object.fromEntries(['banquet4','cold4','roast3','steam3','soup4','dry1','sashimi2','fat1','glue2','sun4','guard4','fish1','fish2','fish3','fish4'].map(k=>[k,st[k]||0])),vol:SAVE.khMarket.volume,tax:SAVE.khMarket.tax,turn:SAVE.khMarket.turn,orders:M.snapshot(CH).orders.length}))
}
const start=clock.now;
for(let d=0;d<(AL.days||30);d++){
  for(const h of [.5,6.5,8,9.5,14,20]){
    go(start+d*24*H+h*H);for(const id of goods.concat(mats,plans))note(id);
    const L=list(),by={};for(const o of L)(by[o.mat]??=0,by[o.mat]+=o.qty);
    for(const id of goods){const s=seen[id]??=[0,0];if(by[id]){s[0]++;s[1]+=by[id]}}
    if(AL.who==='raid'&&h>=6&&h<10)for(const id in PACK){need[id]??=0;got[id]=(got[id]||0)+buyUp(id,PACK[id],1.35)}
  }
  for(const id in PACK){need[id]=(need[id]||0)+PACK[id];eat(id,PACK[id])}
  if(AL.who==='raid')CH.gold=30000;
  if(d%5===0||d===(AL.days||30)-1)look(d)
}
for(const k in R){const r=R[k];R[k]=[+(r.s/r.n).toFixed(3),+r.lo.toFixed(3),+r.hi.toFixed(3),+r.end.toFixed(3)]}
const snaps=(AL.days||30)*6;for(const k in seen)seen[k]=[+(seen[k][0]/snaps).toFixed(3),+(seen[k][1]/snaps).toFixed(1)];
out(JSON.stringify({x:'end',who:AL.who,w:AL.w,R,seen,need,got}));
