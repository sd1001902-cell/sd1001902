module.exports=function(g,b,s,assert){
  const o=s.plan,n=g.night,p=g.player;
  o.used(g,p,'m_ice',false,n);
  for(const id of ['m_blink','m_counter','m_bolt'])o.used(g,p,id,false,n);
  assert.equal(n.recent,'m_ice');
  n.next=g.t;o.area.tick(g,b,n,.01);assert.equal(n.cast.id,'m_ice');
  assert.equal(castSk(g,p,'m_ice'),'cd');
  // 英雄里被偷的人要亲手碰过影卫才算夺回，普通谁破都算。
  const q=g.byId[n.cast.guard];if(g.heroic)p.target=q.id;q.stun=1;o.area.tick(g,b,n,.01);
  assert.equal(n.lock,null);assert.equal(p.cds.m_ice,0);
  assert.equal(o.power(g,p,'m_ice',false,n),2.2);assert.equal(o.power(g,p,'m_ice',false,n),1);
  s.hard=true;n.next=g.t;o.area.tick(g,b,n,.01);n.cast.age=9;o.area.tick(g,b,n,.01);
  assert.equal(n.lock.until,g.t+8);assert.equal(n.streak,1);
  // 称号条件是每次亲手夺回，献星成了一次就断。
  assert(!s.hard);
  // 12 秒内用过的里挑冷却最长的，过了 12 秒就不算。
  const long=p.sk.filter(id=>id!==CLS[p.cls].sk[0]&&ntCanCount(id)&&SK[id].cd>0).sort((a,c)=>SK[c].cd-SK[a].cd);
  const take=log=>{ntDrop(g);n.lock=null;n.log=log;n.next=g.t;o.area.tick(g,b,n,.01);return n.cast.id};
  if(long.length>1)assert.equal(take({[long[0]]:g.t-5,[long[1]]:g.t}),long[0]);
  assert.equal(take({[long[0]]:g.t-12.1}),n.recent);
  // 自己打过影卫才算亲手夺回，夺回时首领掉血。
  s.hard=true;p.target=b.id;const hp=b.hp;
  dealDmg(g,p,g.byId[n.cast.guard],10,{});assert(n.cast.mine);
  g.byId[n.cast.guard].stun=1;o.area.tick(g,b,n,.01);
  assert(b.hp<hp-b.hpMax*.017);assert(s.hard);
  assert.equal(KH_REVIEW.king,s.plan.fault);assert(!/斩星/.test(KH_REVIEW.king.join()));
  take({});p.target=b.id;g.byId[n.cast.guard].stun=1;n.cast.mine=false;o.area.tick(g,b,n,.01);assert(!s.hard);
  assert.equal(!!n.lock,g.heroic,'队友代破：英雄继续封锁，普通照样归还');
  // 同一句提示只说两遍，失误照说。
  const heard=(text,st)=>{const from=g.ev.length;khCall(g,'x',text,st);return g.ev.slice(from).filter(e=>e.k==='khDuty').length};
  assert.deepEqual([1,1,1].map(()=>heard('试一句')),[1,1,0]);
  assert.deepEqual([1,1,1].map(()=>heard('试失误',-1)),[1,1,1]);
};
