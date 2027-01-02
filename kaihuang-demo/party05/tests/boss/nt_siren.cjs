module.exports=function(g,b,s,assert){
  const n=g.night,o=s.plan,p=g.player,R=g.heroic?{dirge:6,cap:2}:{dirge:7.5,cap:3};
  const tick=()=>o.area.tick(g,b,n,TICK),place=(u,x,y)=>{u.x=u.px=x;u.y=u.py=y};
  const full=()=>{for(const u of g.party){u.alive=true;u.hp=u.hpMax;u.shield=0;u.buffs.length=0;delete u.ntMuteUntil}};
  const sing=()=>{g.t=Math.max(g.t,n.posts[0].ready,n.next)+TICK;n.choir=Infinity;if(n.court){n.court.trial=n.court.crush=null}place(b,n.spot.x,n.spot.y);b.stun=0;tick();assert.equal(n.cast.kind,'dirge')};
  // 四根石柱都立在走得到的地方，背后也站得下人。四个落点轮着看一遍。
  assert.equal(n.posts.length,4);
  for(const q of n.posts){assert(ntRoomHas(b.arena,q.x,q.y,18));assert(ntRoomHas(b.arena,q.x*1.3-n.spot.x*.3,q.y*1.3-n.spot.y*.3,12))}
  // 开唱时间两档不同。每根挡四个，第五个照样挨打，三个人以上没躲住算一次失误。
  sing();
  const j=n.cast;assert(Math.abs(j.at-g.t-R.dirge)<1e-6);
  const back=(q,d=46,k=0)=>{const x=q.x-b.x,y=q.y-b.y,l=len2(x,y);return [q.x+x/l*d-y/l*k,q.y+y/l*d+x/l*k]};
  g.party.forEach((u,i)=>place(u,...back(n.posts[i<5?0:1+(i%3)],40+(i%5)*9,(i%3-1)*12)));
  full();g.t=j.at-TICK;tick();g.t=j.at;tick();
  assert.equal(n.songLog.没躲住,1);assert.equal(n.faults||0,0);assert.equal(n.cast.kind,'songRing');
  assert(g.party.filter(u=>u.ntMuteUntil>g.t).length===1);
  assert(n.posts.every(q=>!q.gone&&q.ready>g.t+10),'新的四根要慢慢长');
  // 圈从女妖身上往外扩。站在缺口里没事，站在别处掉血，缺口每圈顺时针转九十度。
  const w=n.cast,half=w.half;
  for(let i=1;i<3;i++)assert(Math.abs(angDiff(w.list[i-1].a,w.list[i].a)-PI/2)<1e-6);
  const stand=i=>g.party.forEach((u,k)=>{const a=w.list[i].a+(u===p?PI:((k%3)-1)*half*.6);place(u,b.x+100*dcos(a),b.y+100*dsin(a))});
  full();
  for(let i=0;i<3;i++){stand(i);full();while(!w.list[i].done[p.id]){g.t+=TICK;tick()}assert.equal(w.list[i].done[p.id],2);assert(p.alive&&p.hp<p.hpMax);for(const u of g.party)if(u!==p){while(!w.list[i].done[u.id]){g.t+=TICK;tick()}assert.equal(w.list[i].done[u.id],1)}}
  assert.equal(n.songLog.撞圈,3);
  while(n.cast){g.t+=TICK;tick()}
  assert(!(n.weak>g.t),'自己撞了圈就没有失声');
  // 全员躲住、钻完三圈，女妖失声六秒。
  sing();g.party.forEach((u,i)=>place(u,...back(n.posts[i%4],46+(i>>2)*22)));full();g.t=n.cast.at;tick();
  const v=n.cast;
  for(let i=0;i<3;i++){g.party.forEach(u=>place(u,b.x+90*dcos(v.list[i].a),b.y+90*dsin(v.list[i].a)));full();while(!g.party.every(u=>v.list[i].done[u.id])){g.t+=TICK;tick()}}
  while(n.cast){g.t+=TICK;tick()}
  assert(n.weak-g.t>5.9&&n.weakK===1.25);
  // 只有玩家自己没躲住也算一次失误，提示里写明还能错几次。
  n.faults=0;n.brand=0;g.khDuty.wave=null;g.khDuty.waveCd=0;
  sing();g.party.forEach((u,i)=>place(u,...(u===p?[b.x+40,b.y+40]:back(n.posts[i%4],46+(i>>2)*22))));full();g.ev.length=0;g.t=n.cast.at;tick();
  assert.equal(n.faults,1,'自己没躲住要记失误');assert(!n.brand&&p.alive,'一个人的错不连累全队');assert.equal(ntFaultCap(g,n),R.cap);assert(n.goal.includes(R.cap===2?'再错一次团灭':'还能错一次'),n.goal);
  n.cast.list.forEach(q=>q.go=-9999);tick();assert(!n.cast);
  // 都不躲：满血的人剩一口气，第二次（普通第三次）灭团。
  n.faults=0;n.brand=0;
  for(let i=1;i<=R.cap;i++){
    g.khDuty.wave=null;g.khDuty.waveCd=0;
    sing();g.party.forEach((u,k)=>place(u,b.x+60*dcos(k),b.y+60*dsin(k)));full();n.brand=0;g.t=n.cast.at;tick();
    if(i<R.cap){
      assert.equal(n.faults,i);assert.equal(g.state,'play');
      for(const u of g.party){assert(u.alive,'满血挨一下不死');assert(u.hp<u.hpMax*.62,u.cls+' '+u.hp/u.hpMax)}
      n.cast.list.forEach(q=>q.go=-9999);tick();assert(!n.cast)
    }else assert(g.party.every(u=>!u.alive),'第'+i+'次灭团')
  }
  ntReset(g);
  assert.equal(g.pillars.length,0);assert(!b.bc);assert(g.party.every(u=>!u.ntMuteUntil));assert.equal(b.def.ranged,MOB.nt_siren.ranged)
};
