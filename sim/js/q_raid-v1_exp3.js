// 公会离线团：用世界里真实的会员，换上同一档整套，打 24 个首领
loadGame();
const O=JSON.parse(ARG);reseed(4242);
const ch=outfit('T1','mage',2);ch.name='检查员';SAVE.chars.length=0;addChar(ch);CH=ch;const W=socWorld();
const NEED=[['tank','warrior',0],['tank','paladin',0],['heal','priest',0],['heal','paladin',1],['dps','mage',2],['dps','rogue',1],['dps','hunter',1],['dps','warrior',2],['dps','mage',0],['dps','priest',2]];
function dress(k,c,sp){if(k==='H1'||k==='H2'){const u=outfit('T'+k[1],c,sp);for(const s in u.eq){const id=khHeroItemId(u.eq[s]);if(ITEM[id])u.eq[s]=id}return u.eq}return outfit(k,c,sp).eq}
const res=[];
for(const [k,v] of Object.entries(O.hp||{}))KH_AUTO_BOSS[k][0]=v;for(const [k,v] of Object.entries(O.hh||{}))KH_AUTO_BOSS[k][1]=+(KH_AUTO_BOSS[k][1]*v).toFixed(3);for(const [k,v] of Object.entries(O.lim||{}))KH_AUTO_NORMAL_LIMIT[k]=v;
for(const gear of O.gear){
  const used=new Set(),team=[];
  for(const [role,c,tree] of NEED){const p=W.P.find(p=>p.c===c&&!used.has(p.i)&&p.f===CH.fac)||W.P.find(p=>p.c===c&&!used.has(p.i));used.add(p.i);if(O.skill)p.skill=O.skill;const kit={eq:dress(gear,c,tree),lv:40,log:[],seen:[],path:{core:O.core||0,common:O.common||0}};p.kit=kit;team.push({p,m:{},lv:40,role,tree,eq:kit.eq,practice:O.practice||2})}
  let il=0;try{il=team.reduce((s,u)=>s+khGuildIl(u.eq),0)/10}catch(e){il=String(e).slice(0,80)}
  for(const dg of ['youdu','tianqing','night'])for(const boss of raidBosses(dg))for(const h of [false,true]){
    if(!O.pair.some(x=>x[0]===gear&&x[1]===dg&&x[2]===(h?1:0)))continue;
    let w=0,s=0,left=[],why={};
    for(let i=0;i<O.n;i++){let sd=(i+1)*7919+boss.length*131;const R=()=>((sd=Math.imul(sd,1664525)+1013904223>>>0)/4294967296);
      const x=khAutoFight(W,team,dg,boss,{p:team[0].p,command:O.cmd||60,tactics:O.cmd||60,teamwork:O.tw||.3},R,h);if(x.win)w++;else{left.push(x.left);why[x.why]=(why[x.why]||0)+1}s+=x.seconds}
    out(JSON.stringify({gear,il:typeof il==='number'?+il.toFixed(1):il,dg,b:boss,h:h?1:0,win:Math.round(100*w/O.n),sec:Math.round(s/O.n),left:left.length?Math.round(left.reduce((a,b)=>a+b,0)/left.length):0,why:Object.entries(why).sort((a,b)=>b[1]-a[1])[0]}));
  }
}
