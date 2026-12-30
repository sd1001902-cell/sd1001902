// 谁能一下打掉对方半管血以上：把来源、技能、飞行物、增益都记下来。ARG={bg:局数,ar:每对场数,min:.45,seed}
loadGame();const A=JSON.parse(ARG||'{}'),POOL=CLS_LIST.flatMap(cls=>[0,1,2].map(tree=>({cls,tree}))),NM=(c,t)=>CLS[c].n+'·'+(TREE[c][t]?TREE[c][t].n:'?');let CUR=null,PJ=null;const H={},MIN=A.min||.45;
{const f=releaseSkill;releaseSkill=function(G,u,id){const k=CUR;CUR=id;try{return f.apply(this,arguments)}finally{CUR=k}}}
{const f=khProjectileDamage;khProjectileDamage=function(G,s,t,p){const k=PJ;PJ=p;try{return f.apply(this,arguments)}finally{PJ=k}}}
const tr=u=>u.flags.khBranch?u.flags.khBranch-1:(u.tree??0);
const wrap=f=>function(G,s,t,a,o){const h0=t.hp+t.shield,r=f.apply(this,arguments),d=h0-Math.max(0,t.hp)-t.shield,real=r<0?-r-1:r;const p=Math.max(real,d)/t.hpMax;
  if(s&&s!==t&&p>=MIN){const key=(G.arena?'竞':'战')+' '+NM(s.cls,tr(s))+' '+(PJ?'弹'+PJ.k+'/'+(PJ.khFrom||''):CUR||o&&(o.khFrom||o.khSkill)||'?');const e=H[key]||=[0,0,''];e[0]++;if(p>e[1]){e[1]=p;e[2]=Math.round(Math.max(real,d))+'打'+t.cls+'满血'+t.hpMax+' @'+(G.arena?G.arena.t:G.bg.t).toFixed(1)+' 原始'+Math.round(a)+' o='+JSON.stringify(o||{}).slice(0,120)+' 飞行物='+(PJ?JSON.stringify({k:PJ.k,dmg:Math.round(PJ.dmg||0),big:PJ.big,hs:PJ.hs,phys:PJ.phys,from:PJ.khFrom,cp:PJ.cp}).slice(0,160):'')+' 自己增益='+s.buffs.map(b=>b.id).join(',')+' 对方='+t.buffs.map(b=>b.id).join(',')+' 强度'+s.pow.toFixed(2)+' aK'+(s.aK||0).toFixed(2)}}return r};
arenaDmg=wrap(arenaDmg);bgDmg=wrap(bgDmg);
const ch=outfit('T3','mage',0);let n=0;
for(let i=0;i<18&&A.ar;i++)for(let j=0;j<18;j++){const rand=mkRng((A.seed||900)+i*18+j);for(let k=0;k<A.ar;k++){const a=arenaFoe(ch,rand,{...POOL[i],tier:2}),b=arenaFoe(ch,rand,{...POOL[j],tier:2}),g=G=newArena(a.ps,b.ps,Math.floor(rand()*1e9),{lvl:2,lvlP:2});g.auto=true;for(let x=0;x<4000&&g.state!=='over';x++){tickG(g);g.ev.length=0}G=null;n++}}
for(let q=0;q<(A.bg||0);q++){const p=POOL[(q*7+3)%18],c=outfit('T3',p.cls,p.tree);SAVE.chars.length=0;addChar(c);CH=c;const T=bgTeams(c,mkRng((A.seed||900)+q)),g=G=newBg(T.a,T.b,(A.seed||900)*3+q,{});g.auto=true;for(let x=0;x<30*500&&g.state!=='over';x++){tickG(g);g.ev.length=0}G=null}
out('竞技场',n,'场；战场',A.bg||0,'局');for(const [k,e] of Object.entries(H).sort((a,b)=>b[1][1]-a[1][1]))out(k,'次数',e[0],'最高',Math.round(e[1]*100)+'%',e[2])
