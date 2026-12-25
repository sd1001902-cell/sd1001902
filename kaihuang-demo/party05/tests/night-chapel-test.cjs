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
    const g=newDungeon(charStats(ch),'night',seed,{from:0,done:list.slice(0,list.indexOf(mob)),heroic});
    if(!g.m7)m7Init(g);
    for(const u of g.units)if(u.team===1&&u.pk)u.alive=false;
    const b=g.bossU.find(u=>u.mob===mob),p=g.player;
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
  // 冲锋不点近战输出，改由队友去引，所以全队都按自己的职责走位。miss 是被点的人头几次故意站错。
  function ride({g,p,b,n,j},miss=0){
    const end=g.t+22;
    function go(u){
      u.mx=u.my=0;ntDuty(g,u);
      u.x+=u.spd*u.mx*TICK;u.y+=u.spd*u.my*TICK;
    }
    while(n.cast&&g.t<end){
      for(const u of g.party)if(u.alive){
        if(u.id!==j.by||!j.pillar||j.tries>miss)go(u);
        else if(!j.lock){u.x=b.x;u.y=b.y+65}
      }
      step(g);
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
        const melee=roleOf(p)==='dps'&&!!CLS[p.cls].auto?.melee,lead=g.byId[j.by];
        assert.equal(melee,cls==='rogue');assert.equal(lead!==p,melee,cls+' 引冲锋的人');
        if(melee)assert(roleOf(lead)==='dps'&&!CLS[lead.cls].auto?.melee,'优先点远程输出');
        assert.equal(initial-b.hp,heroic?Math.round(.045*(n.hero==='dps'?.80:1)*b.hpMax):0);
        assert.equal(j.tries,1);
        assert.equal(n.sweep,1+Number(late));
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
  // 十八个主修各引一次：只有近战输出不被点。没有别人能引时，近战输出也得上。
  for(const cls of CLS_LIST)for(let ti=0;ti<3;ti++){
    const {g,p,b,n,j}=fight('nt_rider',cls,true,false,0,45119,ti);
    const melee=roleOf(p)==='dps'&&['warrior','paladin','rogue'].includes(cls);
    assert.equal(khMeleeDps(p),melee);
    const call=()=>{j.wave=null;j.pillar=null;j.tries=0;b.bc=null;g.ev.length=0;step(g);assert(j.pillar);return g.ev.find(e=>e.k==='khDuty').text};
    let text=call();assert.equal(j.by===p.id,!melee,cls+ti);
    assert.equal(text,melee?'让开冲锋线':'拉到金柱背后');
    assert.equal(NT_CHAPEL.status(g,b,n),melee?'队友在引 · 让开冲锋线':'引到金柱后方');
    g.ev.length=0;NT_CHAPEL.start(g,b,{...n});
    assert.equal(g.ev.find(e=>e.k==='khDuty').text,'避开幽骑 · '+(melee?'让开冲锋线':'引冲锋撞金柱'));
    if(melee){
      for(const u of g.party)if(u!==p)u.alive=false;
      text=call();assert.equal(j.by,p.id);assert.equal(text,'拉到金柱背后');
    }
    count++;
  }
  for(const miss of [1,2]){
    const s=fight('nt_rider','priest',false,false);
    ride(s,miss);
    assert.equal(s.j.tries,2);
    assert.equal(s.n.won,miss===1?1:0);
    assert.equal(s.n.zones.length,miss-1);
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
    // 同一固定的首轮扫过整圈，英雄的金柱不应自动出现在当前冲锋线上。
    {
      const {g,p,b,j}=fight('nt_rider','mage',heroic,false);
      let aligned=0;
      j.wave=null;
      for(let i=0;i<72;i++){
        p.x=b.x+dcos(i*TAU/72)*250;p.y=b.y+dsin(i*TAU/72)*250;
        b.bc=null;j.pillar=null;j.tries=0;
        step(g);
        assert(j.pillar&&j.at-g.t>=dist(p,j.behind)/Math.max(120,p.spd)+1);
        step(g);
        if(j.lined)aligned++;
      }
      assert.equal(aligned,heroic?0:71);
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
        assert.equal(n.sweep,2);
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
      assert(heroic?p.hp<p.hpMax*.6:p.hp>p.hpMax*.8);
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
