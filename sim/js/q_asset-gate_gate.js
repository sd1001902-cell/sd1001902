// 十人本里自己的声音有多少被队友的同名声音挡掉。跑真实战斗，把画面层的发声调用记下来，再按游戏自己的规则过一遍
loadGame();const AG=JSON.parse(ARG);
AC={state:'running',currentTime:0};SND_ON=true;KHS.music=null;khDuck=()=>{};const LOG=[];let bad={};
sfx=(n,v)=>{LOG.push([G.t,n,v===undefined?1:v,0])};khOne=(i,v)=>{LOG.push([G.t,'采样'+i,v,1])};khChime=i=>{LOG.push([G.t,'信号'+i,1,1])};khRoar=()=>{LOG.push([G.t,'首领吼',1,1])};tone=()=>{};noise=()=>{};
const tr=(f,k)=>{try{f()}catch(e){bad[k]=(bad[k]||0)+1;bad[k+'文']=String(e).slice(0,120)}};
for(const c of AG.cells){try{
  LOG.length=0;bad={};team(c.dg,{heroic:true,gear:'T3',crewGear:'T3',cls:c.cls,ti:c.ti});reseed(77);const g=startRaid(c.dg,c.boss,45119,{heroic:true,master:12}),b=toBoss(g,c.boss);pull(g,b);
  const me=g.player,t0=g.t;let k=0;for(;k<30*(AG.sec||90)&&g.state==='play';k++){if(b.combat)drivePlayer(g,b,{play:'bot'});tickG(g);AC.currentTime=g.t;tr(()=>khStageEvents(g),'场');tr(()=>drainEvents(g),'画');g.ev.length=0;for(const u of g.party)if(u.alive&&u.hp<u.hpMax*.7)u.hp=u.hpMax}
  const last={};let lim=0,cost=0;const own={n:0,hit:0,full:0,by:{}},all={n:0,hit:0,full:0};
  for(const [t,n,v,s] of LOG){const mine=v>=.45||s;all.n++;if(mine)own.n++;const cue=n==='alarm'||n==='warn'||n==='intr'||n.startsWith('信号');
    if(!s){if(last[n]!==undefined&&t-last[n]<.05){all.hit++;if(mine){own.hit++;own.by[n]=(own.by[n]||0)+1}continue}last[n]=t}
    if(!cue){if(t>=lim){lim=t+.1;cost=0}if(!(cost++<8)){all.full++;if(mine){own.full++;own.by[n]=(own.by[n]||0)+1}}}}
  const cnt={};for(const [,n,v,s] of LOG)if(v>=.45||s)cnt[n]=(cnt[n]||0)+1;
  out(JSON.stringify({dg:c.dg,boss:MOB[c.boss].n,cls:c.cls,ti:c.ti,sec:Math.round(k/30),all:all.n,allHit:all.hit,allFull:all.full,own:own.n,ownHit:own.hit,ownFull:own.full,pct:+(100*(own.hit+own.full)/Math.max(1,own.n)).toFixed(1),by:own.by,cnt,bad}))
}catch(e){out('出错',JSON.stringify(c),String(e.stack||e).slice(0,400))}}
