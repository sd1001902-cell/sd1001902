// 全技能单下伤害占对方满血的比例：竞技场 18 主修各打 36 场，战场 3 局。看还有没有别的一招秒人
loadGame();const A=JSON.parse(ARG||'{}'),POOL=CLS_LIST.flatMap(cls=>[0,1,2].map(tree=>({cls,tree}))),NM=k=>CLS[POOL[k].cls].n+'·'+TREE[POOL[k].cls][POOL[k].tree].n;
if(A.sb)T2K.soulburn=A.sb;
let CUR=null;{const f=releaseSkill;releaseSkill=function(G,u,id){const k=CUR;CUR=id;try{return f.apply(this,arguments)}finally{CUR=k}}}
const hit={};{const wrap=(f)=>function(G,s,t,a,o){const h0=t.hp+t.shield,r=f.apply(this,arguments),d=h0-t.hp-t.shield;if(s&&s!==t&&d>0){const key=CUR||(o&&(o.khPeriodic||o.khFrom))||'弹道';const H=hit[key]||=[0,0,''];const p=d/t.hpMax;H[1]++;if(p>H[0]){H[0]=p;H[2]=Math.round(d)+' 打 '+t.cls+'@'+(G.arena?G.arena.t:G.bg.t).toFixed(1)}}return r};arenaDmg=wrap(arenaDmg);bgDmg=wrap(bgDmg)}
{const f=khProjectileDamage;khProjectileDamage=function(G,s,t,p){const k=CUR;CUR=p.khFrom||p.k;try{return f.apply(this,arguments)}finally{CUR=k}}}
const show=t=>{out(t,Object.entries(hit).sort((a,b)=>b[1][0]-a[1][0]).slice(0,12).map(([k,h])=>(SK[k]?SK[k].n:k)+' '+Math.round(h[0]*100)+'%（'+h[2]+'）').join('；'));for(const k in hit)delete hit[k]};
const ch=outfit('T3','mage',0);
for(let i=0;i<18;i++)for(let j=0;j<18;j++){const rand=mkRng(100+i*18+j);for(let k=0;k<(A.rep||2);k++){const a=arenaFoe(ch,rand,{...POOL[i],tier:2}),b=arenaFoe(ch,rand,{...POOL[j],tier:2}),g=G=newArena(a.ps,b.ps,Math.floor(rand()*1e9),{lvl:2,lvlP:2});g.auto=true;for(let x=0;x<4000&&g.state!=='over';x++){tickG(g);g.ev.length=0}G=null}}
show('竞技场单下最高占满血');
if(!A.nobg){for(let q=0;q<2;q++){const c=outfit('T3','priest',2);SAVE.chars.length=0;addChar(c);CH=c;const T=bgTeams(c,mkRng(50+q)),g=G=newBg(T.a,T.b,99+q,{});g.auto=true;for(let x=0;x<30*500&&g.state!=='over';x++){tickG(g);g.ev.length=0}G=null}show('战场单下最高占满血')}
