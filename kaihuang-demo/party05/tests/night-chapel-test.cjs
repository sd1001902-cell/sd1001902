'use strict';
function testChapel(){
  // ti 不写就是没点天赋：战士是坦克，牧师是治疗，法师、刺客是输出。
  function fight(mob,cls,heroic,late,edge=0,seed=45119,ti=-1){
    const ch=newChar('seal','human',cls,'教堂演练');
    ch.lv=40;
    if(ti>=0){
      for(const tree of botTrees(cls,ti))for(const t of TREE[cls][tree].t)for(let i=0;i<t.max;i++)if(!talAdd(ch,t.id))break;
      assert(khMainSet(ch,ti));
    }
    const list=raidBosses('night');
    // 单独覆盖旧骑阵的落马与回马，正式追逐在 rider-pursuit 与 crown-runs 中验证。
    const g=newDungeon(charStats(ch),'night',seed,{crown:mob!=='nt_rider',from:0,done:list.slice(0,list.indexOf(mob)),heroic});
    if(!g.m7)m7Init(g);
    for(const u of g.units)if(u.team===1&&u.pk)u.alive=false;
    const b=g.bossU.find(u=>u.mob===mob),p=g.player;
    // 这里只查机制流程，场上没有治疗，机制倍率按一倍算，调数值不会改变结果。真实倍率下的伤害由 raid-strike-test 核对。
    b.khRaidTune=[b.khRaidTune[0],1,1];
    g.t=17;
    g.party.forEach((u,i)=>{u.x=u.px=b.x+(i-5)*16;u.y=u.py=b.y+100+i*4});
    p.target=b.id;
    engage(g,b,p);raidMapTick(g,TICK);
    assert.equal(g.seal.b,b.id);
    g.seal.closed=1;
    for(const u of g.party)u.sealIn=1;
    if(late)b.hp=Math.floor(b.hpMax*.46);
    if(edge){
      const r=b.arena.r-42;
      p.x=b.arena.x+r*dcos(edge);p.y=b.arena.y+r*dsin(edge);
      b.x=b.arena.x+r*dcos(edge+.38);b.y=b.arena.y+r*dsin(edge+.38);
    }
    ntStart(g,b);NT_TERROR.mute(g.night);
    const n=g.night;
    n.next=g.t;ntTick(g,TICK);
    const j=n.cast;
    assert.equal(n.stage,late?2:1);
    assert.equal(j.kind,mob==='nt_rider'?'horse':'note');
    assert(!ntRest(g,b));
    return {g,p,b,n,j};
  }
  function step(g){
    g.t+=TICK;ntTick(g,TICK);
  }
  // 整团出骑阵后追马，脚下跟速和斩击减速与正式移动一致。
  function ride({g,p,b,n,j}){
    const end=g.t+24;
    while(n.cast&&g.t<end){
      for(const u of g.party)if(u.alive){
        u.mx=u.my=0;ntDuty(g,u);
        const k=n.chase?khRideSpeed(g,u):1;
        u.x+=k*u.spd*u.mx*TICK;u.y+=k*u.spd*u.my*TICK;
      }
      step(g)
    }
    assert(!n.cast);
  }
  let count=0;
  for(const cls of ['priest','warrior','mage','rogue']){
    for(const heroic of [true,false])for(const late of [true,false]){
      for(const edge of [0,count*.73+.31]){
        const s=fight('nt_rider',cls,heroic,late,edge,45119+count);
        const {g,b,p,n,j}=s;
        const initial=b.hp;
        ride(s);
        assert(!j.pillar);assert.equal(j.kind,'chase');
        assert(initial>b.hp);assert.equal(n.sweep,1);
        assert.equal(n.won,1);
        const h=g.byId[n.head];
        assert.equal(h.mob,'nt_head');assert(ntRest(g,h));assert(dist(h,b.arena)<b.arena.r);
        p.target=h.id;
        const hp=b.hp;
        dealDmg(g,p,h,1000,{raw:1,nocrit:1});
        assert.equal(hp-b.hp,2400);
        p.target=b.id;
        dealDmg(g,p,h,1000,{raw:1,nocrit:1});
        assert.equal(hp-b.hp,2400);
        assert.equal(ntDamage(g,p,b,1000,{}),260);
        g.t=n.wake;step(g);
        assert(!h.alive&&!n.head);
        count++;
      }
    }
  }
  // 每个主修都能上马、贴身输出和拦截，落后超时必须付出团伤。
  for(const cls of CLS_LIST)for(let ti=0;ti<3;ti++){
    const {g,p,b,n,j}=fight('nt_rider',cls,true,false,0,45119,ti);
    g.t=j.wave.end;step(g);
    assert.equal(j.kind,'chase');assert.equal(khRideSpeed(g,p),1.7);
    assert.equal(n.chase.hp,100);assert.equal(n.chase.end-n.chase.go,14);
    g.t=n.chase.end;step(g);
    assert(!n.chase&&!n.head&&!n.cast);assert(n.miss>0);assert(p.hp<p.hpMax);
    count++;
  }
  for(const late of [false,true])for(const heroic of [false,true]){
    const {g,p,b,n,j}=fight('nt_siren','mage',heroic,late);
    assert.equal(n.sisters.length,late?2:1);
    assert.equal(j.left,late?4:3);
    const s=g.byId[n.sisters[0].id];
    assert.equal(ntTarget(g,p,b),s);
    s.abil[0].t=0;s.lock=0;mobAI(g,s,TICK);step(g);
    assert(tryIntr(g,p,s));step(g);
    assert.equal(j.verses,0);
    kill(g,s,p);step(g);
    assert.equal(n.hush.length,1);
    if(late){
      const t=g.byId[n.sisters[1].id];
      t.abil[0].t=0;t.lock=0;mobAI(g,t,TICK);step(g);
      assert(t.bc?.intr);
      assert.equal(j.singers,1);
      t.x=s.x;t.y=s.y;step(g);
      assert(!t.bc);assert.equal(j.singers,0);
    }
    p.x=s.x;p.y=s.y;p.hp=Math.round(p.hpMax*.49);
    const hp=p.hp,initial=b.hp;
    for(let k=0;k<4&&n.cast;k++){
      if(heroic&&late&&k===2){
        assert(Math.abs(n.hush[0].x-p.x)<5);
        p.x=n.hush[0].to;
        assert.equal(Math.round(Math.abs(p.x-s.x)),182);
        g.byId[n.sisters[1].id].x=p.x;
      }
      g.t=j.beat;step(g);
    }
    assert(hp>p.hp&&p.alive&&!p.ntMuteUntil);
    assert.equal(initial-b.hp,heroic?Math.round((late?.0425:.0525)*.82*b.hpMax):0);
    assert.equal(n.sisters.length,0);assert.equal(n.hush.length,0);
    assert.equal(n.won,1);assert(n.weak>g.t);
    count++;
  }
  {
    const {g,p,b,n,j}=fight('nt_siren','priest',false,false);
    const s=g.byId[n.sisters[0].id];
    s.abil[0].t=0;s.lock=0;mobAI(g,s,TICK);step(g);
    mobAI(g,s,s.bc.dur);step(g);
    assert.equal(j.verses,1);
    p.hp=Math.floor(p.hpMax*.48);
    g.t=j.beat;step(g);
    assert(p.ntMuteUntil>g.t);
    assert.equal(j.singers,1);
    ntReset(g);
    assert(!p.ntMuteUntil&&!s.alive);
    count++;
  }

  for(const heroic of [false,true]){
    {
      const {g,b,n,p,j}=fight('nt_rider','mage',heroic,false);
      g.t=j.wave.end;step(g);
      const q=n.chase;assert(q);
      g.t=q.go;step(g);assert(Number.isFinite(b.face));
      q.icd=g.t;q.run=.39;const t=g.tank;q.by=t.id;
      t.x=b.x+dcos(b.face)*120;t.y=b.y+dsin(b.face)*120;
      step(g);step(g);assert.equal(q.intercepts,1);assert(q.hp<=86);
      assert(q.stop>g.t);assert(q.icd>g.t+3&&q.icd<g.t+3.3);
      count++;
    }
    {
      const {g,n,p,j,b}=fight('nt_siren','mage',heroic,true);
      for(const q of n.sisters)kill(g,g.byId[q.id],p);
      step(g);
      const initial=b.hp;
      kill(g,p,b);
      for(let k=0;k<4;k++){g.t=j.beat;step(g)}
      assert.equal(j.cover,0);
      assert.equal(n.won,heroic?0:1);
      assert.equal(n.weak>g.t,!heroic);
      assert.equal(b.hp,initial);
      count++;
    }
    for(const avoid of heroic?[false,true]:[false]){
      const f=fight('nt_rider','mage',heroic,true);
      ride(f);
      const {g,n,p}=f,head=n.head;
      while(g.t<n.wake&&!n.cast)step(g);
      if(!heroic){
        assert(!n.head&&!n.cast&&!n.returnAt,JSON.stringify({h:n.head,c:n.cast?.kind,t:g.t,w:n.wake,nx:n.next,r:n.returnAt}));
        assert.equal(n.sweep,1);
        count++;
        continue;
      }
      const q=n.cast.wave,hp=p.hp;
      assert(q.back&&q.terror.waves[0].at-g.t>=1.6);
      assert.equal(ntTarget(g,p,g.boss).id,head);
      while(n.cast&&g.t<n.wake){
        if(avoid){
          p.mx=p.my=0;ntDuty(g,p);
          p.x+=p.spd*p.mx*TICK;p.y+=p.spd*p.my*TICK;
        }
        step(g);
      }
      assert.equal(!!q.terror.hit[p.id],!avoid);
      if(!avoid)assert(g.khDuty.wave);
      assert.equal(p.hp===hp,avoid);
      assert.equal(n.head,head);
      g.t=n.wake;step(g);
      assert(!n.head&&!n.cast,JSON.stringify({h:n.head,c:n.cast?.kind,t:g.t,w:n.wake,nx:n.next,r:n.returnAt,avoid}));
      count++;
    }
    {
      const {g,n,p,j}=fight('nt_siren','mage',heroic,true);
      const s=g.byId[n.sisters[0].id];
      for(const q of n.sisters){const u=g.byId[q.id];u.x=s.x;u.y=s.y;kill(g,u,p)}
      step(g);
      p.x=s.x;p.y=s.y;
      for(let k=0;k<4;k++){g.t=j.beat;step(g)}
      assert.equal(j.cover,heroic?2:4);
      assert.equal(!!g.khDuty.wave,heroic);
      assert.equal(n.miss,heroic?1:0);
      assert(n.hush.length===0&&p.alive);
      // 伤害层按当前调参表还原。全程在圈内只承受四拍的 32%，漏两拍会多受两次回响。
      const loss=(1-p.hp/p.hpMax)/g.boss.khRaidTune[2];
      assert(heroic?loss>.40:loss>.10&&loss<.20,JSON.stringify({heroic,loss}));
      count++;
    }
  }
  // 跑真战斗帧检查普通招式、队友寻路、转火和整轮战斗不会彼此卡住。
  for(const mob of ['nt_siren','nt_rider'])for(const cls of ['priest','mage','warrior','rogue'])for(const late of [false,true]){
    const {g,p,b,n}=fight(mob,cls,false,late);
    const end=g.t+23;
    while(n.cast&&g.state==='play'&&g.t<end){
      p.mx=p.my=0;ntDuty(g,p);g.input.mx=p.mx;g.input.my=p.my;
      tickG(g);g.ev.length=0;
    }
    assert.equal(n.won,1,[mob,cls,late,n.failure].join(' '));
    assert.equal(n.cast,null);assert(b.alive);
    count++;
  }
  return count;
}
if(require.main===module){
  const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
  const raw=fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
  assert(raw);
  const env={assert,window:{addEventListener(){}},setInterval(){},
    document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}}}};
  vm.runInNewContext(raw.replace('/* party05-end */',()=>'\nglobalThis.result=('+testChapel+')()'),env,{timeout:30000});
  console.log('通过 · 教堂 '+env.result+' 场机制演练，骑阵、落马、回马、转火、打断、静音区与失声');
}
