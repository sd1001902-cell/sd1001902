// 竞技场 18×18、玩家真装备对各档电脑、战场。ARG={k:'mx',i:[起,止],rep,lv}|{k:'me',specs,gear,rep}|{k:'bg',lv,n,from}
loadGame();const A=JSON.parse(ARG),POOL=CLS_LIST.flatMap(cls=>[0,1,2].map(tree=>({cls,tree})));
function hero(cls,ti,lv,name='检查员'){const ch=newChar('seal','human',cls,name);ch.lv=lv;
  for(const j of botTrees(cls,ti))for(const t of TREE[cls][j].t)for(let n=0;n<t.max;n++)if(!talAdd(ch,t.id))break;
  khMainSet(ch,ti);lvLearn(ch);while(ch.bar.length<SK_SLOTS)ch.bar.push('');khMainBarRefresh(ch);ch.eq={...khBotStarter({c:cls,n:name,r:'human'},lv).eq};return ch}
function fight(a,b,sd,lp,l){const g=newArena(a,b,sd,{lvl:l,lvlP:lp});g.auto=true;G=g;let x=0;for(;x<6000&&g.state!=='over';x++){tickG(g);g.ev.length=0}
  const r=g.result==='draw'?.5:g.result==='win'?1:0,t=g.arena.t;G=null;return [r,t,g.state==='over'?0:1]}
if(A.k==='mx'){const ch=A.lv===40?outfit('T3','mage',0):hero('mage',0,A.lv);ch.lv=A.lv;
  for(let i=A.i[0];i<A.i[1];i++){const rand=mkRng(4242+i*977),W=[],T=[];let to=0;for(let j=0;j<18;j++){let w=0,t=0;for(let k=0;k<A.rep;k++){const a=arenaFoe(ch,rand,{...POOL[i],tier:2}),b=arenaFoe(ch,rand,{...POOL[j],tier:2}),v=fight(a.ps,b.ps,Math.floor(rand()*1e9),2,2);w+=v[0];t+=v[1];to+=v[2]}W.push(+(w/A.rep).toFixed(2));T.push(Math.round(t/A.rep))}
    out(JSON.stringify({k:'mx',lv:A.lv,key:POOL[i].cls+POOL[i].tree,W,T,to}))}}
if(A.k==='me')for(const key of A.specs)for(const [gear,or] of A.gear){const cls=key.slice(0,-1),ti=+key.slice(-1),ch=outfit(gear,cls,ti);ch.khOrT={};if(or){const a=khOrangeId(cls,ti),c=khOrangeComId(cls);ch.eq[ITEM[a].slot]=a;ch.khOrT[a]=or;ch.eq[ITEM[c].slot]=c;ch.khOrT[c]=or}
  for(const tier of [1,2,3]){const rand=mkRng(777+ti);let w=0,t=0;for(let k=0;k<A.rep;k++){const f=arenaFoe(ch,rand,{...POOL[k%18],tier}),v=fight(arenaStats(ch),f.ps,Math.floor(rand()*1e9),2,tier);w+=v[0];t+=v[1]}
    out(JSON.stringify({k:'me',key,gear,or,tier,w:+(w/A.rep).toFixed(3),t:Math.round(t/A.rep)}))}}
if(A.k==='bg')for(let i=A.from||0;i<(A.from||0)+A.n;i++){const p=POOL[(i*7)%18];reseed(700+i*13);const ch=hero(p.cls,p.tree,A.lv,'检查员'+i);SAVE.chars.length=0;addChar(ch);CH=ch;const rnd=mkRng(3300+i*71+A.lv),T=bgTeams(CH,rnd),g=G=newBg(T.a,T.b,8800+i*131,{});g.auto=true;g.bar=CH.bar;
  let x=0;for(;x<30*620&&g.state!=='over';x++){tickG(g);g.ev.length=0}const S=g.bg;out(JSON.stringify({k:'bg',lv:A.lv,i,key:p.cls+p.tree,over:g.state==='over'?1:0,res:g.result,t:Math.round(S.t),sc:S.sc.map(Math.round),kills:S.kills,me:[Math.round(g.player.dmg),g.player.kb,g.player.dd]}));G=null}
