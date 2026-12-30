// 竞技场里电脑有没有呆站、顶墙、跑到圈外；谁放了哪些技能；打断、保命用没用。ARG={tier,rep}
loadGame();const A=JSON.parse(ARG||'{}'),POOL=CLS_LIST.flatMap(cls=>[0,1,2].map(tree=>({cls,tree}))),ch=outfit('T3','mage',0),tier=A.tier??2;
for(let i=0;i<18;i++){const rand=mkRng(311+i*17),sk={},S={idle:0,imax:0,where:'',wall:0,out:0,t:0,intr:0,cc:0,n:0,cast0:0};
  for(let k=0;k<(A.rep||12);k++){const j=(i*5+k*7)%18,a=arenaFoe(ch,rand,{...POOL[j],tier}),b=arenaFoe(ch,rand,{...POOL[i],tier}),g=newArena(a.ps,b.ps,Math.floor(rand()*1e9),{lvl:tier,lvlP:tier});g.auto=true;G=g;const O=g.arena.b,P=g.arena.a;let still=0,wx=O.x,wy=O.y,wt=0;
    for(let x=0;x<4000&&g.state!=='over';x++){tickG(g);for(const e of g.ev){if(e.k==='sk'&&e.u===O.id)sk[e.id]=(sk[e.id]||0)+1;if(e.k==='intr'&&e.by===O.id)S.intr++;if(e.k==='aCc'&&e.t===P.id&&e.cc!=='imm')S.cc++}g.ev.length=0;
      if(g.state!=='play'||g.arena.cd>0||!O.alive)continue;S.t+=TICK;const mv=Math.abs(O.x-O.px)+Math.abs(O.y-O.py)>.05;
      if(!mv&&!O.cast&&!(O.gcd>0)&&!(O.stun>0)&&O.act!=='atk'){still+=TICK;S.idle+=TICK;if(still>S.imax){S.imax=still;S.where=CLS[P.cls].n+' 距'+Math.round(dist(O,P))+' 蓝'+Math.round(O.res)+' '+O.sk.filter(q=>q&&O.cds[q]>0).length+'个在冷却'}}else still=0;
      if((O.mx||O.my)&&!hasBuff(O,'root')&&!(O.stun>0)){if(len2(O.x-wx,O.y-wy)>6){wx=O.x;wy=O.y;wt=0}else{wt+=TICK;if(wt>1)S.wall+=TICK}}else{wx=O.x;wy=O.y;wt=0}
      if(len2(O.x,O.y)>ARENA.r+2)S.out++}
    S.n++;G=null}
  const all=arenaFoe(ch,mkRng(5),{...POOL[i],tier}).ps.sk.slice(0,SK_SLOTS).filter(Boolean);
  out(CLS[POOL[i].cls].n+'·'+TREE[POOL[i].cls][POOL[i].tree].n,'场均秒',Math.round(S.t/S.n),'空站占',Math.round(S.idle/S.t*100)+'%','最长空站',S.imax.toFixed(1)+'秒('+S.where+')','顶墙',S.wall.toFixed(1),'出圈',S.out,'每场打断',(S.intr/S.n).toFixed(1),'控制',(S.cc/S.n).toFixed(1),'一次没放过的',all.filter(q=>!sk[q]).map(q=>SK[q].n).join('、')||'无')}
