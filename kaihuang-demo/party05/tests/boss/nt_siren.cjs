module.exports=function(g,b,s,assert){
  const n=g.night,o=s.plan;
  n.cast=null;n.quiet=[];g.t=n.silence;
  o.area.tick(g,b,n,TICK);
  assert.equal(n.cast.kind,'hush');assert.equal(n.cast.go-g.t,3);
  g.t=n.cast.go;
  const id='m_bolt',p=g.player,u=g.party[1];
  assert.equal(o.block(g,p,id,false,true,n),'mute');
  for(let i=0;i<3;i++)assert.equal(o.power(g,p,id,false,n),1.6);
  assert.equal(o.power(g,u,id,false,n),1.6);
  assert.equal(n.cast.parts[p.id].num,3);
  assert.equal(n.cast.parts[u.id].num,1);
  n.quiet=[{x:p.x,y:p.y,r:115,left:10}];
  for(let i=0;i<10;i++)assert.equal(o.power(g,p,id,false,n),1.6);
  assert.equal(n.quiet[0].left,0);assert.equal(n.cast.over,0);
  assert.equal(o.power(g,p,id,false,n),1);assert.equal(n.cast.over,1);assert(p.ntMuteUntil>g.t);
  // 低血量施法者的第四声触发破音，死亡会同步清空读条。
  u.cast={id,dur:2,t:0};u.hp=1;u.shield=0;
  n.cast.parts[u.id].num=3;
  o.used(g,u,id,false,n);
  assert.equal(n.cast.over,2);assert(!u.alive);assert(!n.pending[u.id]);
};
