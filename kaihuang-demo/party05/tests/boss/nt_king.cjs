module.exports=function(g,b,s,assert){
  const o=s.plan,n=g.night,p=g.player;
  o.used(g,p,'m_ice',false,n);
  for(const id of ['m_blink','m_counter','m_bolt'])o.used(g,p,id,false,n);
  assert.equal(n.recent,'m_ice');
  n.next=g.t;o.area.tick(g,b,n,.01);assert.equal(n.cast.id,'m_ice');
  assert.equal(castSk(g,p,'m_ice'),'cd');
  const q=g.byId[n.cast.guard];q.stun=1;o.area.tick(g,b,n,.01);
  assert.equal(n.lock,null);assert.equal(p.cds.m_ice,0);
  assert.equal(o.power(g,p,'m_ice',false,n),2.2);assert.equal(o.power(g,p,'m_ice',false,n),1);
  n.next=g.t;o.area.tick(g,b,n,.01);n.cast.age=9;o.area.tick(g,b,n,.01);
  assert.equal(n.lock.until,g.t+8);assert.equal(n.streak,1);
};
