// 多快就倒：玩家（穿 T3 双橙）对各档，几秒内被打死；谁最快把人秒掉；头 5 秒里最大的一串伤害是什么
loadGame();const A=JSON.parse(ARG),POOL=CLS_LIST.flatMap(cls=>[0,1,2].map(tree=>({cls,tree}))),NM=k=>CLS[POOL[k].cls].n+'·'+TREE[POOL[k].cls][POOL[k].tree].n;
function suit(cls,ti,gear){const ch=outfit(gear,cls,ti);const id='set3_'+cls+'_weapon';if(gear==='T3')ch.eq.weapon=id;return ch}
const by={},all=[],mine={};let worst=null;
for(let i=A.i[0];i<A.i[1];i++){const ch=suit(POOL[i].cls,POOL[i].tree,A.gear||'T3'),rand=mkRng(77+i);for(let j=0;j<18;j++)for(let k=0;k<A.rep;k++){const f=arenaFoe(ch,rand,{...POOL[j],tier:A.tier}),g=G=newArena(arenaStats(ch),f.ps,Math.floor(rand()*1e9),{lvl:A.tier});g.auto=true;const P=g.arena.a,O=g.arena.b,L=[];
  for(let x=0;x<4000&&g.state!=='over';x++){tickG(g);for(const e of g.ev)if(e.k==='dmg'&&e.t===P.id&&g.arena.t<8)L.push([+g.arena.t.toFixed(1),e.v,e.crit?1:0]);g.ev.length=0}
  const t=g.arena.t,lose=g.result==='lose';all.push([t,lose]);const b=by[j]||=[0,0,99,0];b[0]++;if(lose&&t<5)b[1]++;if(lose&&t<b[2])b[2]=t;if(lose&&t<8)b[3]++;const m=mine[i]||=[0,0];m[0]++;if(lose&&t<5)m[1]++;if(lose&&(!worst||t<worst.t))worst={t,me:NM(i),foe:NM(j),hp:P.hpMax,L};G=null}}
out(JSON.stringify({tier:A.tier,i:A.i,n:all.length,t5:all.filter(x=>x[0]<5).length,lose5:all.filter(x=>x[1]&&x[0]<5).length,lose8:all.filter(x=>x[1]&&x[0]<8).length,lose:all.filter(x=>x[1]).length,by:Object.fromEntries(Object.entries(by).map(([j,b])=>[NM(+j),b])),mine:Object.fromEntries(Object.entries(mine).map(([j,b])=>[NM(+j),b])),worst}))
