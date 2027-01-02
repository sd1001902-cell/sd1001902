'use strict';
// node tests/witch-shadow-test.cjs index.html。镜中女巫「影子追你」：路一定走得通、走回头路会吃亏、队友真的会做、认真身、两个难度同一套招、打完清干净。不访问玩家存档。
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const raw=fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(raw);
function witch(){
  const HOLE=55;
  function start(cls,heroic,seed,soft=true){
    const ch=newChar('seal','human',cls,'照镜检查');ch.lv=40;
    const list=raidBosses('night'),g=newDungeon(charStats(ch),'night',seed,{heroic,from:0,done:list.slice(0,list.indexOf('nt_witch'))});
    for(const u of g.units)if(u.team===1&&u.kind!=='boss')u.alive=false;
    const b=g.bossU.find(u=>u.mob==='nt_witch'),p=g.player;
    b.hpMax*=80;b.hp=b.hpMax;if(soft)b.khRaidTune=[b.khRaidTune[0],.02,1];
    g.party.forEach((u,i)=>{u.x=u.px=b.x+(i%5-2)*60;u.y=u.py=b.y+120+(i/5|0)*45;if(u!==p)u.khCrewXP={nt_witch:8}});
    g.t=1;p.target=b.id;return {g,b,p}
  }
  // 只推进首领机制，人由测试自己摆。
  function still(cls,heroic,seed){
    const r=start(cls,heroic,seed),{g,b}=r;
    g.boss=b;b.combat=true;b.combatT=g.t;b.target=g.tank.id;khDutyStart(g,b);bpBegin(g,b);ntStart(g,b);
    NT_TERROR.mute(g.night);if(g.night.court)g.night.court.clock=null;r.n=g.night;return r
  }
  const tick=r=>{const {g}=r;g.t+=TICK;g.tick++;g.ev.length=0;for(const u of g.party){u.px=u.x;u.py=u.y}ntTick(g,TICK);if(r.keep)for(const u of g.party)if(u.alive)u.hp=u.hpMax};
  const run=(r,sec,each)=>{for(let i=0;i<sec/TICK&&r.g.state==='play';i++){each?.();tick(r)}};
  const open=r=>{r.n.next=r.g.t;tick(r);return r.n.cast};
  function gap(z,a,c){
    const x=c.x-a.x,y=c.y-a.y,k=clamp(((z.x-a.x)*x+(z.y-a.y)*y)/(x*x+y*y||1),0,1);
    return len2(z.x-a.x-x*k,z.y-a.y-y*k)
  }

  // 1 摆位：随便站在哪，都有一条不穿洞、不踩自己脚印的路；两个难度同一颗种子摆得一模一样。
  {
    let snag=0,far=0;const N=90;
    for(let k=1;k<=N;k++){
      const lay=[];
      for(const heroic of [true,false]){
        const r=still('mage',heroic,k*977),{g,b,p,n}=r,a=b.arena;
        g.rnd=mkRng(k*31);const q=ntNear(b,a.x+(g.rnd()-.5)*700,a.y+(g.rnd()-.4)*520,40);p.x=p.px=q.x;p.y=p.py=q.y;
        const from={x:p.x,y:p.y},j=open(r);
        assert(j?.route,'第'+k+'组没有可走的路');assert.equal(j.shards.length,3);assert.equal(j.holes.length,2);assert(j.extra);
        assert(j.shards.every(z=>ntRoomHas(a,z.x,z.y,30)),'镜片落在墙里');
        // 手机横屏 874×402，按这一场的镜头量：队伍框、技能键、血条那几块不放镜片。
        assert(j.shards.every(z=>z.x-a.x>-440&&z.x-a.x<420&&z.y-a.y>-360&&z.y-a.y<260),'镜片落到画面边上');
        // 照着路走一遍，量离洞多远、离自己三秒前踩过的地方多远。
        const walk=[from];let c=from;
        for(const w of j.route){const d=dist(c,w),m=Math.max(1,Math.ceil(d/6));for(let i=1;i<=m;i++)walk.push({x:lerp(c.x,w.x,i/m),y:lerp(c.y,w.y,i/m)});c=w}
        let len=0;const s=[0];for(let i=1;i<walk.length;i++)s.push(len+=dist(walk[i],walk[i-1]));
        for(let i=0;i<walk.length;i++){
          for(const z of [...j.holes,j.extra])assert(dist(walk[i],z)>=HOLE,'第'+k+'组的路穿过黑洞');
          for(let h=0;h<i&&s[h]<s[i]-130;h++)assert(dist(walk[i],walk[h])>13,'第'+k+'组的路要踩自己的脚印')
        }
        assert(j.until-j.t0>=len/p.spd+2.5,'第'+k+'组时间不够走');if(len>1400)far++;
        if(heroic){
          // 先近后远直着走，会不会撞上自己的脚印：不先看清楚就要吃亏。
          const left=j.shards.slice(),w=[from];while(left.length){left.sort((u,v)=>dist(u,w.at(-1))-dist(v,w.at(-1)));w.push(left.shift())}
          let bad=false;for(let i=1;i<40;i++){const q={x:lerp(w[2].x,w[3].x,i/40),y:lerp(w[2].y,w[3].y,i/40)};if(gap(q,w[0],w[1])<20||gap(q,w[1],w[2])<20&&dist(q,w[2])>110)bad=true}
          snag+=bad
        }
        lay.push(JSON.stringify([...j.shards.map(z=>[z.x,z.y]),...j.holes.map(z=>[z.x,z.y])]))
      }
      assert.equal(lay[0],lay[1],'普通和英雄的摆位必须同一套')
    }
    console.log('摆位',N,'组 × 两难度全走得通，先近后远直着走会踩到自己的有',snag,'，路特别长的',far);
    assert(snag>=N*.7,'直着捡也没事的摆位太多 '+snag+'/'+N);assert(far<=N*.06,'路太长 '+far)
  }

  // 2 倒影：站着不动被追上、走回头路被撞、撞上掉一片；摇杆往哪推就往哪走。
  for(const heroic of [true,false]){
    const r=still('mage',heroic,45119),{g,b,p}=r,j=open(r);r.keep=true;
    assert.equal(j.owner,p.id,'头一轮是玩家');p.x=p.px=b.arena.x+200;p.y=p.py=b.arena.y;j.holes.length=0;j.check=Infinity;j.shards.forEach(q=>q.x+=3000);
    j.until=g.t+60;run(r,(heroic?1.6:2.2)+2.8);assert.equal(j.hits,0,'三秒没到不该撞');
    run(r,.5);assert.equal(j.hits,1,'站着不动三秒后要被自己的倒影追上');
    // 掉一片：手上有一片，撞了就掉回地上，落点仍然走得到。
    const q=j.shards[0];q.done=true;j.found=1;j.order=[q];j.trail=[];j.head=0;j.born=g.t;r.keep=false;for(const u of g.party)u.hp=u.hpMax;
    run(r,3.3);assert.equal(j.hits,2);assert.equal(j.found,0);assert(!q.done&&ntRoomHas(b.arena,q.x,q.y,30),'掉的那片要落在走得到的地方');
    const lost=1-p.hp/p.hpMax;assert(heroic?lost>.45&&lost<.75:lost>.25&&lost<.5,'撞一下掉血 '+lost.toFixed(2));
    // 踩影线：走一段直线，绕个圈回来横穿。
    j.trail=[];j.head=0;j.born=g.t;r.keep=true;q.x+=3000;const hits=j.hits,x0=p.x;
    run(r,1.6,()=>{p.x+=158*TICK});run(r,1,()=>{p.y+=158*TICK});run(r,.9,()=>{p.x-=158*TICK});assert.equal(j.hits,hits);
    run(r,1.6,()=>{p.y-=158*TICK});assert.equal(j.hits,hits+1,'横穿自己走过的路要吃亏');assert(p.x>x0)
  }
  for(const [mx,my] of [[1,0],[-1,0],[0,1],[0,-1]]){
    const r=start('mage',true,47030),{g,b,p}=r;g.input.pull=1;
    while(!g.night?.cast&&g.t<40){for(const u of g.party)u.hp=u.hpMax;tickG(g);g.ev.length=0}
    const j=g.night.cast;assert.equal(j.owner,p.id);p.x=p.px=b.arena.x+(b.x>b.arena.x?-120:120);p.y=p.py=b.arena.y+90;j.holes.length=0;j.extra=null;const x=p.x,y=p.y;
    for(let i=0;i<20;i++){g.input.mx=mx;g.input.my=my;tickG(g);g.ev.length=0}
    assert((p.x-x)*mx+(p.y-y)*my>50&&Math.abs((p.x-x)*my)+Math.abs((p.y-y)*mx)<12,'摇杆方向必须正常')
  }

  // 3 做对有回报，做错第一次重伤、第二次（普通第三次）灭团。
  for(const heroic of [true,false]){
    {
      const r=still('mage',heroic,48941),{g,b,p,n}=r,j=open(r);r.keep=true;j.holes.length=0;j.extra=null;
      const hp=b.hp;for(const q of j.shards){p.x=q.x;p.y=q.y;tick(r)}
      assert(!n.cast&&n.weak>g.t+6.5&&n.weakK===1.3,'收齐要易伤');assert(b.hp<hp);assert.equal(n.court.event?.k,'mirror','收齐三秒后镜裂')
    }
    const r=still('mage',heroic,50852),{g,p,n}=r,low=[];
    for(let turn=1;turn<=3&&g.state==='play';turn++){
      for(const u of g.party)u.hp=u.hpMax;
      const j=open(r);assert.equal(j?.kind,'mirror');j.check=Infinity;j.holes.length=0;j.trail=[];j.born=Infinity;j.shards.forEach(q=>q.x+=3000);
      n.court.next=Infinity;run(r,j.until-g.t+.05);
      if(g.state!=='play')break;
      assert(!n.cast);assert.equal(n.faults,turn);for(const u of g.party)u.hp=u.hpMax;
      for(let i=0;i<5.5/TICK&&g.state==='play';i++){g.t+=TICK;if(g.khDuty.wave)khAftershockTick(g,g.khDuty);g.ev.length=0}
      low.push(1-p.hp/p.hpMax);assert(g.party.every(u=>u.alive),'第'+turn+'次失误不该直接死人');g.khDuty.wave=null;g.khDuty.waveCd=0
    }
    console.log(heroic?'英雄':'普通','漏收镜片一次掉血',low.map(v=>v.toFixed(2)).join(' '),'，第',n.faults,'次灭团');
    assert.notEqual(g.state,'play','一直不做必须灭团');assert.equal(n.faults,heroic?2:3);
    assert(low[0]>(heroic?.45:.2)&&low[0]<.85,'第一次失误掉血 '+low)
  }

  // 坦克的活：女巫四秒多还贴着镜子，全队被照伤、多开一个洞；拖出去就没事。
  for(const heroic of [true,false])for(const out of [false,true]){
    const r=still('mage',heroic,47030),{g,b,p,n}=r,j=open(r);j.trail=[];j.born=Infinity;n.court.next=Infinity;j.shards.forEach(q=>q.x+=3000);
    const c=datan2(j.pull.y-j.y,j.pull.x-j.x);if(out){b.x=j.x+170*dcos(c);b.y=j.y+170*dsin(c)}
    p.x=b.arena.x;p.y=b.arena.y+150;j.holes.length=0;run(r,4.9);
    const lost=1-g.party.at(-1).hp/g.party.at(-1).hpMax;
    if(out){assert(lost<.02&&j.extra&&!n.tally.glare,'拖出去了不该挨照')}
    else{assert(lost>(heroic?.2:.12)&&lost<.5,'贴着镜子要挨照 '+lost.toFixed(2));assert.equal(j.holes.length,1);run(r,4);assert.equal(n.tally.glare,2,'赖着不走每四秒一次')}
    for(const u of g.party)u.hp=u.hpMax;j.check=Infinity;for(const q of j.shards)q.done=true;j.found=3;tick(r);assert(!n.cast);
    assert.equal(n.faults||0,out?0:1,'拾镜结束还在圈里算一次关键失误');assert.equal(n.weak>g.t,out,'没拖开就没有易伤')
  }

  // 4 三个女巫：长得一样，只差影子。点错挨一下，点对全队转火，超时算失误。
  for(const heroic of [true,false]){
    const veil=seed=>{const r=still('mage',heroic,seed);r.b.hp=r.b.hpMax*.4;tick(r);r.n.next=Infinity;r.n.veilAt=r.g.t;tick(r);r.j=r.n.cast;assert.equal(r.j?.kind,'veil');return r};
    const r=veil(52763),{g,b,p,n,j}=r,fakes=j.fakes.map(id=>g.byId[id]);
    assert.equal(fakes.length,2);assert.equal(j.unlit,b.id);
    for(const f of fakes)assert(f.mob===b.mob&&f.name===b.name&&f.hp===b.hp&&f.hpMax===b.hpMax&&f.r===b.r&&f.kind===b.kind,'假的不能从名字、血量、大小看出来');
    assert(g.party.every(u=>!u.target),'目标要清空');assert(khFoxHide(g,p),'不能自动替人挑');
    // 场上残留的持续伤害、队友的手不能露底。
    const mate=g.party.find(u=>u!==p&&roleOf(u)==='dps');assert(!dealDmg(g,mate,b,9999,{}));assert(!j.found);
    p.target=fakes[0].id;assert(!dealDmg(g,p,fakes[0],9999,{}));tick(r);
    assert(!fakes[0].alive&&p.hp<p.hpMax*(heroic?.75:.85)&&p.alive,'点错要挨一下');assert(!j.found);
    p.target=b.id;dealDmg(g,p,b,9999,{});assert(j.found&&j.by===p.id&&!fakes[1].alive,'点对了假的全碎');
    assert(g.party.every(u=>u===p||u.target===b.id),'全队要转火');
    j.dealt=j.need;tick(r);assert(!n.cast&&n.weak>g.t+5&&!n.faults);
    const late=veil(54674);late.keep=true;late.j.look=Infinity;run(late,late.j.until-late.g.t+.1);
    assert(!late.n.cast&&late.n.faults===1,'没打破真身算一次失误');assert(late.g.units.filter(u=>u.alive&&u.mob==='nt_witch').length===1)
  }

  // 5 电脑队友真会做：拾镜、拖女巫、认真身。真实走路，血抬住不死人。两个难度都要九成以上。
  for(const heroic of [true,false]){
    const sum={};
    for(const [cls,seed] of [['mage',45119],['warrior',47030],['hunter',62318],['priest',64229]]){
      const r=start(cls,heroic,seed,false),{g,b,p}=r;b.khRaidTune=[b.khRaidTune[0],.02,.02];
      for(const u of g.party){u.hpMax*=40;u.hp=u.hpMax}g.input.pull=1;
      while(g.t<200&&g.state==='play'){
        const n=g.night;if(n){NT_TERROR.mute(n);n.faults=n.slips=0;if(n.court)n.court.clock=null}
        if(g.t>95&&b.hp>b.hpMax*.45)b.hp=b.hpMax*.45;
        if(n?.cast?.need)n.cast.need=Math.min(n.cast.need,b.hpMax*1e-6);      // 白板装，只查会不会认、会不会转火
        botAI(g,p,TICK);g.input.mx=p.mx;g.input.my=p.my;for(const u of g.party)u.hp=u.hpMax;
        tickG(g);g.ev.length=0
      }
      assert.equal(g.state,'play');for(const k in g.night.tally)sum[k]=(sum[k]||0)+g.night.tally[k];
      kill(g,b,p);tickG(g);assert(!g.units.some(u=>u.alive&&u.ntOwner===b.id),'打完还留着假女巫或银镜')
    }
    console.log(heroic?'英雄':'普通','队友实走',JSON.stringify(sum));
    const done=(sum.veilWon||0)+(sum.veilLost||0);      // 停表时还没结算的那次不算
    assert(sum.theirs>=6&&done>=6);
    assert((sum.short||0)<=sum.mirror*.1,'没收齐太多');assert((sum.extra||0)<=sum.mirror*.1,'坦克没把女巫拖开');
    assert(sum.veilWon>=done*.9&&sum.botSpot>=done*.9,'队友认不出真身')
  }
  console.log('通过 · 镜中女巫影子追你、认真身、两难度同一套招')
}
const node={querySelectorAll(){return []},classList:{add(){},remove(){}}};
const env={assert,console,window:{addEventListener(){}},setInterval(){},requestAnimationFrame(){},performance:{now:()=>0},
  document:{head:{insertAdjacentHTML(){}},querySelector(){return node},querySelectorAll(){return []}},localStorage:{getItem(){return null},setItem(){},removeItem(){}}};
vm.runInNewContext(raw.replace('/* party05-end */',()=>'('+witch.toString()+')();'),env,{timeout:400000});
