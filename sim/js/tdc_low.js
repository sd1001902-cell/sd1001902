// 残局：只剩一坦一奶 / 只剩一奶 / 只剩两奶 / 玩家倒下只剩三个队友。看多久结束
const AL=JSON.parse(ARG);
for(const c of AL.cells)for(let i=c.n[0];i<c.n[1];i++){try{
  const {g,b,dg,id}=mkScene(c.id,{i,gear:c.gear,heroic:c.heroic!==false,cls:c.cls||'mage',ti:c.ti??2,master:12});
  const at=c.at??20;for(let k=0;k<30*(at+400)&&g.state==='play'&&(g.t-b.combatT<at||g.rideQuest&&g.rideQuest.phase!=='grave'&&id==='nt_rider');k++){for(const u of g.party)if(u.alive)u.hp=u.hpMax;drivePlayer(g,b,{play:'bot'});tickG(g);if(g.ev.length&&g.state==='play'&&b.alive)crewEvents(g);g.ev.length=0}
  setHp(g,b,c.hp||.6);
  const P=g.player,keep=new Set();const T=g.tanks.filter(u=>u.alive&&u!==P),H=g.heals.filter(u=>u.alive&&u!==P),D=g.party.filter(u=>u.alive&&u!==P&&roleOf(u)==='dps');
  if(c.sc==='坦奶'){keep.add(T.find(u=>u.id===b.target)||T[0]);keep.add(H[0])}
  if(c.sc==='一奶')keep.add(H.find(u=>u.cls===(c.hc||u.cls))||H[0]);
  if(c.sc==='两奶'){keep.add(H[0]);keep.add(H[1]||D[0])}
  if(c.sc==='三人'){keep.add(T.find(u=>u.id===b.target)||T[0]);keep.add(H[0]);keep.add(D[0])}
  if(c.sc==='一坦')keep.add(T.find(u=>u.id===b.target)||T[0]);
  if(c.sc==='玩家坦')keep.add(P);
  const names=[...keep].filter(Boolean).map(u=>u.cls+':'+roleOf(u));
  for(const u of g.party)if(u.alive&&!keep.has(u))kill(g,u,b);
  const t0=g.t,h0=b.hp;const r=battle(g,b,{play:'bot',cap:(c.cap||900)+(g.t-b.combatT)});
  out(JSON.stringify({low:1,id,h:c.heroic!==false?1:0,sc:c.sc,i,who:names,sec:+(g.t-t0).toFixed(0),state:g.state,win:!b.alive,hp0:c.hp||.6,hp:+(100*b.hp/b.hpMax).toFixed(1),alive:liveP(g).length,why:g.bpWhy||g.night?.reason||r.reason,err:r.err||undefined}));
}catch(x){out(JSON.stringify({low:1,id:c.id,sc:c.sc,i,fail:String(x.stack||x).slice(0,500)}))}}
