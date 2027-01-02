// 同一个存档连着过 16 天：三种玩家逛拍卖行。ARG={who:'new'|'raid'|'trade',w:种子,days}
const AL=JSON.parse(ARG);loadGame();SND_ON=false;reseed(777+AL.w*7919);
clock.now=new Date('2027-01-04T12:00').getTime()+AL.w*864e5;
const M=khEco.get('market'),C=khEco.get('craft'),PL=khEco.get('plans'),H=3600000,MI=60000;
SAVE.chars.length=0;
const ch=outfit(AL.who==='new'?'T0':'T1','mage',1);ch.name='检查员';ch.lv=AL.who==='new'?20:40;ch.qd.q11=1;ch.gold=AL.who==='new'?600:AL.who==='trade'?5000:30000;
if(AL.who==='new'){for(const s of SLOTS){const g=greenFor('mage',s,tierOf(20));if(g)ch.eq[s]=g}}
addChar(ch);CH=ch;socWorld();socTick();
const ref=id=>M.reference(id),base=id=>M.base(id);
const go=t=>{clock.now=t;socWorld();socTick();let r=M.trade(CH);for(let i=0;i<40&&!r.ok;i++){clock.now+=3000;r=M.trade(CH)}if(!r.ok)throw Error('市集 '+r.error);return r};
const list=()=>(khEco.read(CH).market.orders||[]).filter(o=>o.seller&&!o.gear);
const have=id=>C.recipes[id]?khEco.read(CH).gather.work?.stock?.[id]||0:PL.catalog[id]?PL.count(khEco.read(CH),id):khEco.read(CH).mats[id]||0;
let spent=0;
function buyUp(id,want,max){let got=0;for(let k=0;k<60&&have(id)<want;k++){const l=list().filter(o=>o.mat===id&&o.qty<=want-have(id)+3&&o.buy/o.qty<=ref(id)*max&&o.buy<=CH.gold).sort((a,b)=>a.buy/a.qty-b.buy/b.qty);if(!l.length)break;const g=CH.gold,r=M.trade(CH,{kind:'buy',id:l[0].id});if(!r.ok)break;spent+=g-CH.gold;got+=l[0].qty}return got}
function eat(id,n){const w=CH.khEco.gather.work;if(w?.stock[id]){w.stock[id]=Math.max(0,w.stock[id]-n);if(!w.stock[id])delete w.stock[id]}}
const PACK={raid:{banquet4:4,sun4:6,guard4:6,aid4:6,dawn4:12,pot4:3,heal1:10,bolt4:8,cold4:6,membrane4:6,repairbot4:1,repairkit3:2},new:{heal1:6,sashimi2:3,edge1:4,dry1:6,wake2:4,wax3:1,pad2:2,spike2:2},trade:{}}[AL.who];
const SEEN={},STAT={},start=clock.now;
const all=C.modern.map(r=>r.id);let snaps=0;
for(let day=0;day<(AL.days||16);day++){
  const d0=start+day*24*H,line={x:'day',who:AL.who,w:AL.w,d:day,need:{},got:{},gold0:CH.gold,spent:0,n:[],gear:[]};spent=0;
  const times=[d0+.5*H];for(let m=0;m<=180;m+=15)times.push(d0+7.5*H+m*MI);      // 中午看一眼，晚上七点半到十点半
  for(const [k,t] of times.entries()){
    go(t);const L=list();snaps++;
    const byId={};for(const o of L)(byId[o.mat]??=[]).push(o);
    for(const id of all.concat(Object.keys(khEco.catalog),Object.keys(PL.catalog).filter(i=>!PL.catalog[i].legacy))){const s=SEEN[id]??={in:0,q:0,lo:0};const r=byId[id];if(r){s.in++;s.q+=r.reduce((a,o)=>a+o.qty,0);s.lo+=Math.min(...r.map(o=>o.buy/o.qty))/base(id)}}
    line.n.push(L.length);
    const rows=(M.gearSnapshot(CH).offers||[]);const ups=rows.filter(o=>{const it=ITEM[o.piece?.id];return it&&khCanNeed(CH,it)&&isUp(CH,it.id)&&CH.lv>=(it.minLv||0)&&o.price<=CH.gold});line.gear.push([rows.length,ups.length]);
    for(const id in PACK){line.need[id]=PACK[id];const g=buyUp(id,PACK[id],1.35);line.got[id]=(line.got[id]||0)+g}
  }
  line.end={};for(const id in PACK){line.end[id]=have(id);eat(id,PACK[id])}
  line.spent=spent;line.gold1=CH.gold;if(AL.who==='raid')CH.gold=30000;else if(AL.who==='new')CH.gold=600;
  line.n=[Math.min(...line.n),Math.round(line.n.reduce((a,b)=>a+b,0)/line.n.length),Math.max(...line.n)];line.gear=[Math.round(line.gear.reduce((a,b)=>a+b[0],0)/line.gear.length),+(line.gear.reduce((a,b)=>a+b[1],0)/line.gear.length).toFixed(1)];
  out(JSON.stringify(line));
}
for(const id in SEEN){const s=SEEN[id];SEEN[id]=[+(s.in/snaps).toFixed(3),+(s.q/snaps).toFixed(2),s.in?+(s.lo/s.in).toFixed(2):0]}
const b=SAVE.khMarket,cons={};for(const r of b.journal)for(const k in r.consumed||{})cons[k]=(cons[k]||0)+r.consumed[k];
const people=b.people,gold=people.map(p=>p.gold).sort((a,b)=>a-b),q=f=>gold[Math.floor(gold.length*f)];
out(JSON.stringify({x:'end',who:AL.who,w:AL.w,snaps,seen:SEEN,cons7:cons,kits:['case3','bench3','box3','satchel3','drum4'].map(k=>people.filter(p=>p.kits.includes(k)).length),n:people.length,gold:[q(.1),q(.5),q(.9)],vol:b.volume,turn:b.turn}));
