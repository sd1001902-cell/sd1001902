// 离线远征：队员水平、装备拉到顶，还打不打得过。只跑离线推算
loadGame();SND_ON=false;
const A=JSON.parse(ARG),cells=A.cells;
for(const [dg,boss] of cells)for(const h of [true])for(const gear of ['T3','H3'])for(const [sk,ld,pr,nm] of [[.68,60,3,'普通会员'],[.95,95,8,'顶尖会员']]){
  team(dg,{heroic:h,gear,crewGear:gear,cls:'mage',ti:1});const W=SAVE.soc,T=[],used=new Set();
  for(const [c,sp] of [['warrior',0],['paladin',0],['priest',0],['priest',1],['mage',0],['mage',1],['hunter',0],['rogue',1],['warrior',1],['rogue',0]]){const p=W.P.find(z=>!used.has(z.i)&&z.L>=40&&z.c===c)||W.P.find(z=>!used.has(z.i)&&z.c===c);used.add(p.i);p.skill=sk;const ch=outfit(gear,c,sp);p.kit={...(p.kit||{log:[]}),eq:ch.eq,path:{core:h?3:0,common:h?3:0,runs:50,best:20}};
    let sp2=sp;const e=khPartyChar({cls:c,lv:40,name:p.n,race:p.r,fac:p.f},sp,{...p.kit,eq:ch.eq},40).eq;T.push({p,m:{},lv:40,role:TREE[c][sp]?.role||'dps',tree:sp2,eq:e,practice:pr})}
  const lead={...T[0],command:ld,tactics:ld,teamwork:ld>80?1:.3};let w=0,left=0;const n=60,why={};
  for(let j=0;j<n;j++){const x=khAutoFight(W,T,dg,boss,lead,mkRng(7000+j*131),h);w+=x.win?1:0;left+=x.left;if(!x.win)why[x.why]=(why[x.why]||0)+1}
  out([dg,boss,h?'英雄':'普通',gear,nm,'胜率',(w/n).toFixed(2),'平均剩血',(left/n).toFixed(0)+'%',JSON.stringify(Object.entries(why).sort((a,b)=>b[1]-a[1])[0]||'')].join(' '))}
