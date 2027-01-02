'use strict';
// node tests/raid-strike-test.cjs index.html。英雄卡点首领的炸团规则：六个首领各走一遍真实结算，王庭另查失误次数和夺回。
// 只摆站位、快进到结算那一拍，不改首领配置。规则没做对当场报错；伤害数值和规则对不上的攒到最后一起报。
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const raw=fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(raw);
const gear=fs.readFileSync(path.join(__dirname,'heroic-gear-sim.cjs'),'utf8');
const outfit=gear.slice(gear.indexOf('  function outfit('),gear.indexOf('  function fight('));
function strikeTest(){
  assert.equal(typeof bpStrike,'function','旧版没有炸团规则');
  const raidOf=m=>['youdu','tianqing','night'].find(d=>raidBosses(d).includes(m));
  const full=g=>{for(const u of g.party)if(u.alive){u.hp=u.hpMax;u.shield=0}};
  const dead=g=>g.party.filter(u=>!u.alive).length;
  // 把倒下的人扶起来接着查，返回刚才倒了谁。
  const lift=g=>{const a=g.party.filter(u=>!u.alive);for(const u of g.party)u.alive=true;full(g);g.state='play';return a};
  const wipes=g=>g.ev.filter(e=>e.k==='bpWipe').length;
  function pull(g,b){
    if(g.crown&&(b.mob==='nt_king'||b.mob==='nt_dragon')){
      // 王座和攀城要先播放完入场，直接 engage 会被入口拦住。
      ntMoveParty(g,g.map.regions[3],[b.arena.x,b.arena.y+125]);
      ntDistrictTick(g,0,true);
      assert.equal(raidPullTarget(g)?.id,b.id);
      g.input.pull=1;g.input.ntPullId=b.id;
      for(let i=0;i<Math.ceil(6/TICK)&&!g.seal;i++)tickG(g);
      assert.equal((b.mob==='nt_king'?g.crownKing:g.crownClimb).phase,'ready');
      tickG(g);
    }else{
      g.party.forEach((u,i)=>{u.x=u.px=b.x+(i-5)*16;u.y=u.py=b.y+105+i*4});
      g.player.target=b.id;engage(g,b,g.player);raidMapTick(g,TICK);
    }
    assert.equal(g.seal?.b,b.id,b.mob);
    if(!g.bp&&KH_PLANS[b.mob])bpBegin(g,b);
    g.seal.closed=1;for(const u of g.party)u.sealIn=1;
    if(b.mob.startsWith('nt_')){ntStart(g,b);NT_TERROR.mute(g.night)}
    b.swing=null;b.stun=0;full(g);
  }
  function scene(mob,{heroic=true,cls='mage',ti=1,tier='',seed=45119,crown}={}){
    let ch;
    if(tier)ch=outfit(tier,cls,ti);
    else{ch=newChar('seal','human',cls,'卡点');ch.lv=40;lvLearn(ch)}
    const dg=raidOf(mob),list=raidBosses(dg);
    const g=newDungeon(charStats(ch),dg,seed,{from:0,crown,done:list.slice(0,list.indexOf(mob)),heroic});
    if(g.dg.m7&&!g.m7)m7Init(g);
    for(const u of g.units)if(u.team===1&&u.pk)u.alive=false;
    const b=g.bossU.find(u=>u.mob===mob);
    g.t=40;pull(g,b);
    return {g,b,p:g.player};
  }
  // 只推首领方案自己的钟。每拍抬满血，机制之外的伤害不会把人提前打没。
  function run(c,seconds,each){
    const {g,b}=c;
    for(let i=Math.ceil(seconds/TICK-1e-6);i>0&&g.state==='play'&&g.bp&&dead(g)<10;i--){
      full(g);each?.();g.t+=TICK;g.bp.plan.tick(g,b,g.bp,TICK);
    }
  }
  const at=(u,q,dx=0,dy=0)=>{u.x=u.px=q.x+dx;u.y=u.py=q.y+dy};
  const mates=(g,n,ok=()=>true)=>g.party.filter(u=>u!==g.player&&u.alive&&!isTank(g,u)&&ok(u)).slice(0,n);
  // 谁没做好：me 玩家自己，n 个队友。
  const who=(g,miss,ok)=>miss==='me'?[g.player]:mates(g,miss,ok);

  // —— 六个首领，各自把这一招走到结算，miss 是没做好的人 ——
  const act={
    t_qiongqi(c,miss,eat=0){
      const {g,b,p}=c,s=g.bp;
      s.flew=true;s.wave=null;s.pounce=null;s.fed={};s.miss={};b.bc=null;s.next=g.t;
      for(const u of g.party)at(u,b,0,60);
      run(c,TICK);const w=s.wave;assert(w);
      // 前 eat 个输出或治疗算吃过肉，其余除主坦外都要进圈分摊。
      for(const u of mates(g,eat))s.fed[u.id]=g.t+20;
      w.items=[];w.pounced=true;g.t=w.share-TICK;run(c,TICK*2);assert.equal(w.parties.length,2);
      for(const q of w.parties)if(q.mark===p)q.mark=q.group.find(u=>u!==p);
      const marks=w.parties.map(q=>q.mark),out=who(g,miss,u=>!marks.includes(u));
      for(const u of g.party)at(u,b,0,-250);
      w.parties.forEach((q,i)=>{at(q.mark,b,i?170:-170);for(const u of q.group)if(u!==q.mark)at(u,q.mark,20)});
      c.out=out;out.forEach(u=>at(u,b,0,250));at(g.tank,b,0,-60);
      g.t=w.end-TICK;run(c,TICK*2);assert.equal(s.wave,null)
    },
    t_hundun(c,miss,kind='eye'){
      const {g,b}=c,s=g.bp;
      b.stun=0;s.dig=s.cast=null;s.rounds=9;s.open={[kind]:g.t};b.face=0;
      for(const u of g.party)at(u,b,-120,u.id%5*8);
      run(c,TICK);const v=s.cast;assert.equal(v.k,kind);
      const out=c.out=who(g,miss);
      if(kind==='ear')for(const u of g.party)at(u,v,out.includes(u)?0:130);
      else out.forEach(u=>at(u,b,120));
      s.cast.end=g.t+2*TICK;run(c,TICK*3);assert.equal(s.cast,null)
    },
    t_taotie(c,miss){
      const {g,b}=c,s=g.bp;
      b.bc=null;b.stun=0;s.phase=1;s.go=s.belly=null;s.next=g.t;run(c,TICK);
      assert(s.go);const crew=mates(g,2);
      g.t=s.go.until-TICK;for(const u of g.party)at(u,b,-150);
      for(const u of [g.player,...crew])at(u,s.go);
      run(c,TICK*2);assert.equal(s.belly.people.length,3);c.out=s.belly.people;
      if(!miss)kill(g,s.belly.mob,g.player);else g.t=s.belly.end-TICK;
      run(c,TICK*2);assert.equal(s.belly,null)
    },
    tq_ge(c,miss){
      const {g,b,p}=c,s=g.bp;
      s.duel=g.m7.duel=null;b.bc=null;s.cd=0;run(c,TICK);
      const d=s.duel;assert.equal(d.id,p.id);c.out=[p];
      // 失手：站着不动挨满五招。做对：按提示走位。
      run(c,14,()=>{
        if(s.duel!==d||miss)return;
        p.mx=p.my=0;s.plan.duty(g,b,s,p);p.x+=p.mx*p.spd*TICK;p.y+=p.my*p.spd*TICK
      });
      assert.equal(s.duel,null);c.ok=d.ok;assert(miss?d.ok<=3:d.ok>=4,'拆对 '+d.ok)
    },
    // 玩家拿着矛被追。做对：坦克站到背后喝断，玩家进背后扇形。没做成：没人绕到背后，时间走完。
    tq_chiyou(c,miss){
      const {g,b,p}=c,s=g.bp;
      s.q=s.fog=s.cart=null;s.open=0;s.cd=0;s.turns=0;s.bare=false;s.taken=new Set(['axe','yue','hook']);
      b.bc=null;b.stun=0;b.hp=b.hpMax*.9;
      run(c,TICK);const q=s.q;assert(q.by===p&&q.id==='spear');
      run(c,.8,()=>at(p,q.spot));assert.equal(q.stage,'run');
      c.out=miss?[p]:[];
      run(c,24,()=>{
        if(s.q!==q)return;
        for(const u of g.tanks)s.plan.duty(g,b,s,u);
        for(const u of g.party)at(u,b,0,260);
        at(p,b,q.turn?.t>.3?90:150);
        for(const u of g.tanks)at(u,b,miss?90:-85)
      });
      assert(!s.q||dead(g)===10);assert.equal(s.taken.has('spear'),!miss)
    },
    tq_gonggong(c,miss,low=false){
      const {g,b}=c,s=g.bp;
      s.ph=2;s.ramp=99;s.eddy=s.ram=s.jump=s.wave=null;s.roar=0;b.stun=0;b.hp=b.hpMax*.6;
      if(!c.cols){c.cols=1;for(const q of s.cols)q.alive=true;s.count=0}
      for(const u of g.party)at(u,b.arena);
      s.cd=0;run(c,TICK);s.cd=99;assert(s.ram);
      run(c,s.ram.t+TICK*2,()=>{for(const u of g.party)at(u,b.arena)});
      if(!g.heroic){assert(!s.wave);return}
      const w=s.wave;assert(w&&w.places[g.player.id]);
      // 每根断柱四个位子，坦克也占位，所以按位子挑人。
      const seated=g.party.filter(u=>u!==g.player&&w.places[u.id]);
      assert.equal(seated.length,Math.min(9,4*s.count-1));
      // 残血用例选非坦克先吃浪，避免坦克的保命效果干扰。
      if(low)seated.sort((a,b)=>Number(isTank(g,a))-Number(isTank(g,b)));
      const out=c.out=miss==='me'?[g.player]:seated.slice(0,miss);
      run(c,w.t+TICK*2,()=>{
        for(const u of g.party)if(w.places[u.id]&&!out.includes(u))at(u,w.places[u.id]);else at(u,b.arena);
        // run 每帧补血，只在浪命中前让一名漏站者残血。
        if(low&&s.wave&&w.t<=TICK)out[0].hp=Math.round(out[0].hpMax*.1);
      });
      assert.equal(s.wave,null)
    }
  };
  const words={t_qiongqi:'噬义缺人',t_hundun:'怒视',t_taotie:'胃结未破',tq_ge:'斩将失手',tq_chiyou:'矛没捅出去',tq_gonggong:'换边浪'};
  const six=Object.keys(act);
  assert.deepEqual(Object.keys(KH_PLANS).filter(id=>KH_PLANS[id].deadly).sort(),six.slice().sort(),'六个卡点首领');
  const count=c=>c.g.bp?.strikes||0;
  let checks=0;
  function expect(mob,want,label,miss,opt,extra){
    const c=scene(mob,opt);act[mob](c,miss,extra);
    assert.equal(count(c),want,mob+' '+label);checks++;return c
  }
  // 触发条件：都做好不算，玩家自己没做好算，差一个队友不算，差两个算。
  // 顺带记下：整招全做对、人人满血，却还是有人被这一招打死的。
  const wrong=[],perfect=[],early=[],self=[];
  // 失误当拍倒下的人：犯错的人自己倒下只列出来给人看，没犯错的满血的人被打死才算不对。
  const casualties=(c,label)=>{
    const a=lift(c.g),n=a.filter(u=>!c.out.includes(u)).length;
    if(n)early.push(label+' '+n+' 人');if(a.length>n)self.push(label+' '+(a.length-n)+' 人')
  };
  for(const mob of six){const c=expect(mob,0,'都做好了',0),n=dead(c.g);if(n)perfect.push('英雄'+MOB[mob].n+' '+n+' 人')}
  for(const heroic of [false,true])for(const eat of [2,3]){
    const c=scene('t_qiongqi',{heroic});act.t_qiongqi(c,0,eat);assert.equal(count(c),0);
    if(dead(c.g))perfect.push((heroic?'英雄':'普通')+'穷奇（'+eat+' 人吃肉）'+dead(c.g)+' 人')
  }
  for(const miss of ['me',1,2]){
    const c=scene('t_qiongqi',{heroic:true});
    act.t_qiongqi(c,miss);
    const fault=miss==='me'||miss===2?1:0;
    assert.equal(count(c),fault);assert.deepEqual({...bpStrikes(c.g)},{n:fault,cap:2});
    assert.equal(wipes(c.g),0);assert.equal(!!c.g.khDuty.wave,!!fault);
  }
  for(const mob of ['t_hundun','tq_gonggong']){
    expect(mob,1,'玩家自己缺席','me');expect(mob,0,'只差一个队友',1);expect(mob,1,'差两个队友',2);
  }
  // 有位置却被浪当场打死，仍按命中前的漏站人数判定。只差一名队友依旧不记。
  for(const tier of ['T2','T3'])for(const miss of ['me',1,2]){
    const c=scene('tq_gonggong',{tier}),{g}=c;
    act.tq_gonggong(c,miss,true);
    assert(!c.out[0].alive,'残血漏站者应被换边浪击倒');
    assert.equal(count(c),miss===1?0:1,'换边浪首次漏站 '+tier+' '+miss);
    assert.equal(wipes(g),0);checks++;
    if(miss===1)continue;
    const next=scene('tq_gonggong',{tier});
    act.tq_gonggong(next,miss);
    assert.equal(count(next),1);
    next.g.t+=BP_STRIKE.gap+.1;
    act.tq_gonggong(next,miss,true);
    assert.equal(wipes(next.g),1,'换边浪第二次漏站 '+tier+' '+miss);
    assert.equal(dead(next.g),10);checks++;
  }
  expect('t_hundun',1,'闻声砸中玩家','me',{},'ear');expect('t_hundun',0,'闻声砸中一个队友',1,{},'ear');expect('t_hundun',1,'闻声砸中两个队友',2,{},'ear');
  // 浑沌怒视照到主坦不算，坦克本来就在正面。
  {
    const c=scene('t_hundun'),{g,b}=c,s=g.bp;
    s.rounds=9;s.open={eye:g.t};b.face=0;for(const u of g.party)at(u,b,isTank(g,u)?120:-120,u.id%5*8);
    run(c,2.2);assert.equal(s.cast,null);assert.equal(count(c),0,'怒视照到两名坦克');
    // 凿窍：打满一侧算成，拖到时间就算没凿开。
    for(const win of [true,false]){
      const c=scene('t_hundun'),{g,b}=c,s=g.bp;
      s.start=g.t-15;run(c,TICK);assert(s.dig);
      if(win)dealDmg(g,g.player,b,s.dig.need*3,{raw:1,nocrit:1});else run(c,9.1);
      assert.equal(s.dig,null);assert.equal(count(c),win?0:1,win?'凿开了':'没凿开');checks++
    }
  }
  // 饕餮：英雄里输出玩家得自己进肚，没人替。坦克、治疗和普通难度由第三名队友补上。
  for(const [heroic,cls,own] of [[true,'mage',true],[true,'priest',false],[true,'warrior',false],[false,'mage',false]]){
    const c=scene('t_taotie',{heroic,cls}),{g,b}=c,s=g.bp;
    s.next=g.t;run(c,TICK);for(const u of g.party)at(u,b,-150);
    run(c,3.1);assert.equal(s.go.crew.length,own?2:3,cls+' 进肚人数');checks++
  }
  expect('t_taotie',1,'胃结没打破','me');
  // 饕餮本体加血后，胃结改按新本体占比。两种难度都只有十六秒，英雄需要更高的实际输出。
  {
    const stomach=heroic=>{
      const c=scene('t_taotie',{heroic}),{g,b}=c,s=g.bp;
      s.next=g.t;run(c,TICK);g.t=s.go.until-TICK;at(g.player,s.go);run(c,TICK*2);
      const {mob,at:entered,end}=s.belly;
      assert.equal(end-entered,16);
      assert.equal(mob.hpMax,Math.round(b.hpMax*(heroic?.0065:.005)));
      return mob.hpMax;
    };
    const hard=stomach(true),normal=stomach(false),id='t_taotie';
    const ratio=KH_HEROIC.boss.hp*khRaidBossHpK(id,true)/khRaidBossHpK(id,false)*.0065/.005;
    assert(Math.abs(hard-normal*ratio)<2&&hard>normal,'英雄胃结需按实际首领血量和难度结算且高于普通');checks++
  }
  // 叔戈：英雄五招错两招就算失手，只错一招不算。
  expect('tq_ge',1,'站着不动','me');
  for(const ok of [3,4]){
    const c=scene('tq_ge'),{g}=c,s=g.bp;s.cd=0;run(c,TICK);Object.assign(s.duel,{n:5,ok,elapsed:12});run(c,TICK);
    assert.equal(s.duel,null);assert.equal(count(c),ok===3?1:0,'拆对 '+ok);checks++
  }
  // 蚩尤：拿到兵器没捅出去就算。
  expect('tq_chiyou',1,'没捅出去','me');
  // 共工水涡：玩家泡满三秒，或三个队友泡满三秒。
  for(const [miss,want] of [['me',1],[2,0],[3,1]]){
    const c=scene('tq_gonggong'),{g,b}=c,s=g.bp;
    s.ph=3;s.cd=99;s.ramp=TICK/2;at(g.player,b.arena);run(c,TICK);const e=s.eddy;assert(e);s.ramp=99;
    const out=who(g,miss);run(c,5.2,()=>{for(const u of g.party)at(u,e,out.includes(u)?0:150)});
    assert.equal(count(c),want,'水涡 '+miss);checks++
  }

  // —— 第一次重伤、第二次覆灭、七秒内只算一次、重整清零。本档装备和高一档各走一遍 ——
  const shown=[],realPopup=popup;popup=(title,html)=>shown.push([title,html]);
  function popupReason(g){
    G=g;g.ev.length=0;tickG(g);assert.equal(g.state,'wipe');
    shown.length=0;showRaidWipe();PAUSED=false;
    assert(/^炸团 · /.test(shown[0][0]),shown[0][0]);return shown[0][1]
  }
  // 从满血开始吃完这一波，返回每个人掉了几成。
  function wave(g){
    const d=g.khDuty;full(g);
    while(d.wave){g.t=Math.max(g.t,d.wave.at);khAftershockTick(g,d)}
    return g.party.map(u=>1-u.hp/u.hpMax)
  }
  for(const mob of six)for(const tier of [raidOf(mob)==='youdu'?'T1':'T2',raidOf(mob)==='youdu'?'T2':'T3']){
    const c=scene(mob,{tier}),{g,b}=c,label=mob+' '+tier;
    assert.deepEqual({...bpStrikes(g)},{n:0,cap:2},label);
    act[mob](c,'me');
    const s=g.bp,d=g.khDuty,first=s.strikeAt;
    assert.equal(s.strikes,1,label);assert(!s.hard,'称号挑战要断');
    assert.deepEqual({...bpStrikes(g)},{n:1,cap:2},label);
    assert(d.wave.reason.startsWith(words[mob])&&d.wave.reason.includes('再错一次炸团'),d.wave.reason);
    assert.equal(d.wave.beats,3);
    // 炸团规则本身第一次只给重伤。若原招式当场打死了人，先记下，扶起来接着查规则。
    casualties(c,'英雄'+MOB[mob].n);
    // 七秒内的连锁只算一次。
    for(const later of [0,3,BP_STRIKE.gap-.01]){g.t=first+later;assert.equal(bpStrike(g,'连锁'),false);assert.equal(s.strikes,1)}
    const loss=wave(g);
    assert.equal(dead(g),0,label+' 满血不死');assert.equal(g.state,'play');
    // 坦克和护身天赋有减伤，其余人掉六成上下。装备高一档也一样，因为按最大生命算。
    const mid=loss.slice().sort((x,y)=>x-y)[5];
    const pct=KH_PLANS[mob].pct?.[1]??BP_STRIKE.pct;
    assert(Math.abs(mid-pct)<.08&&Math.max(...loss)<pct+.15&&Math.min(...loss)>.25,label+' '+loss.map(v=>v.toFixed(2)));
    // 过了七秒再犯：全团覆灭，弹窗写明是哪一招、第几次。
    g.t=Math.max(g.t,first+BP_STRIKE.gap+.01);full(g);act[mob](c,'me');
    assert.equal(dead(g),10,label+' 第二次覆灭');assert.equal(wipes(g),1);assert(b.alive);
    const why=words[mob]+' · 第二次失误，全团覆灭';
    assert.equal(g.bpWhy,why);assert(popupReason(g).includes(why),label+' 团灭弹窗');
    assert.equal(bpStrikes(g),null,'团灭后不再画失误格');
    // 重整再开：次数清零，旧原因不带过来，第一次仍是重伤。
    retryStage(g);assert.equal(g.state,'play');assert(!g.bp&&!g.khDuty);
    pull(g,b);assert.deepEqual({...bpStrikes(g)},{n:0,cap:2},label+' 新一轮清零');assert(!g.bpWhy);
    c.cols=0;act[mob](c,'me');assert.equal(g.bp.strikes,1,label+' 新一轮重新数');assert.equal(wipes(g),0,label+' 新一轮第一次不覆灭');
    checks++;
  }
  // 首领倒下、脱战之后不再结算。
  {
    const c=scene('t_qiongqi'),{g,b}=c;b.combat=false;assert.equal(bpStrike(g,'x'),false);
    b.combat=true;g.state='wipe';assert.equal(bpStrike(g,'x'),false)
  }
  // 普通难度：同样的失误全队震掉四成多血，几次都不炸团，不画失误格。
  for(const mob of six){
    const c=scene(mob,{heroic:false}),{g}=c,d=g.khDuty;
    // 蚩尤普通也会灭，只是多给一次机会。
    if(mob==='tq_chiyou'){
      for(let i=1;i<4;i++){
        act[mob](c,'me');
        if(i<3){
          assert.deepEqual({...bpStrikes(g)},{n:i,cap:3});casualties(c,'普通'+MOB[mob].n);
          const mid=wave(g).sort((x,y)=>x-y)[5];assert(Math.abs(mid-.6)<.08,'普通蚩尤 '+mid);assert.equal(dead(g),0);g.t+=8
        }
      }
      assert.equal(dead(g),10);assert.equal(wipes(g),1);checks++;continue
    }
    for(let i=0;i<3;i++){
      act[mob](c,'me');casualties(c,'普通'+MOB[mob].n);
      // 共工普通没有换边浪：本人一个人错，只罚本人。
      if(mob==='tq_gonggong'){assert(!g.bp.strikes);g.t+=8;continue}
      assert(d.wave&&d.wave.reason.includes('全团受震'),mob+' 普通 '+d.wave?.reason);
      const mid=wave(g).sort((x,y)=>x-y)[5];assert(Math.abs(mid-BP_STRIKE.normal)<.08,mob+' 普通 '+mid);
      assert.equal(dead(g),0,mob+' 普通满血不死');g.t+=8
    }
    assert.equal(wipes(g),0);assert.equal(bpStrikes(g),null);assert.equal(g.state,'play');checks++
  }
  // 不在名单里的英雄首领没有这条规则。
  for(const mob of ['t_fei','tq_zhurong']){
    const {g}=scene(mob);assert.equal(bpStrikes(g),null);assert.equal(bpStrike(g,'x'),false);assert(!g.bp.strikes)
  }

  // —— 王庭：女巫、骑士、女妖、伪王、黑龙两次，其余三次。普通只有女妖有上限（三次），别的不因失误团灭 ——
  const fault={nt_gargoyle:'stone',nt_wolf:'wolf',nt_count:'coffin',nt_witch:'witch',nt_rider:'horse',nt_siren:'note',nt_king:'king',nt_dragon:'scale'};
  const two=['nt_witch','nt_rider','nt_siren','nt_king','nt_dragon'],heavy=[];
  for(const mob in fault)for(const heroic of [true,false]){
    const {g,b}=scene(mob,{heroic}),n=g.night,d=g.khDuty,cap=!heroic?mob==='nt_siren'?3:Infinity:two.includes(mob)?2:3;
    const label=(heroic?'英雄':'普通')+MOB[mob].n,name=NT_HERO_FAULT[fault[mob]][0];
    assert.equal(ntFaultCap(g,n),cap,label);
    for(let i=1;i<=(isFinite(cap)?cap:5);i++){
      full(g);d.wave=null;d.waveCd=0;g.t+=8;ntFaultWave(g,fault[mob]);
      assert.equal(n.faults,i,label);
      if(i===cap){
        assert.equal(dead(g),10,label+' 第'+i+'次团灭');
        const why=name+' · 第'+(cap===2?'二':'三')+'次失误，永夜吞没全团';
        assert.equal(n.reason,why);assert(popupReason(g).includes(why),label+' 弹窗');break
      }
      assert.equal(dead(g),0);assert.equal(g.state,'play');
      const q=bpStrikes(g);
      if(two.includes(mob)&&heroic)assert.deepEqual({...q},{n:i,cap:2});
      else if(!heroic&&NT_SOFT[mob])assert.deepEqual({...q},{n:mob==='nt_rider'?0:i,cap:3},label+' 普通三格');
      else assert.equal(q,null,label+' 不画失误格');
      const tip=!isFinite(cap)?'':i===cap-1?' · 再错一次团灭':' · 还能错一次';
      assert.equal(d.wave.reason,name+tip,label);
      // 预警期内的连锁只算一次。
      ntFaultWave(g,fault[mob]);assert.equal(n.faults,i,label+' 连锁');
      // 第一次只该是重击：满血、没叠过烙印以外的伤，吃完要站得住。先记下，跑完一起报。
      if(i===1){const hit=d.wave.pct*(b.khRaidTune?.[2]||1);wave(g);if(lift(g).length)heavy.push(label+' '+Math.round(hit*100)+'%')}
      checks++
    }
    if(!isFinite(cap)){assert(!n.reason&&n.faults===5);continue}
    retryStage(g);pull(g,b);assert(!g.night.faults,label+' 新一轮清零')
  }
  if(heavy.length)wrong.push('王庭第一次关键失误就把满血的人打死（ntFaultWave 的百分比没除掉首领机制倍率）：'+heavy.join('，'));

  // —— 伪王旧版亲手夺回规则（演武场）：英雄里被偷的人要亲手碰过影卫，队友破了不算；人倒了由队友代劳。普通谁破都算 ——
  for(const [heroic,mine,alive,ok] of [[true,true,true,true],[true,false,true,false],[true,false,false,true],[false,false,true,true]])for(const hand of ['kill','stun']){
    const {g,b,p}=scene('nt_king',{heroic,crown:false}),n=g.night,tick=()=>{g.t+=TICK;ntArea('nt_king').tick(g,b,n,TICK)};
    n.beat=Infinity;n.next=g.t;tick();
    const j=n.cast,q=g.byId[j.guard],mate=mates(g,1)[0];p.target=b.id;tick();assert.equal(j.mine,false);
    if(mine)dealDmg(g,p,q,1,{raw:1,nocrit:1});
    if(!alive)kill(g,p,b);
    if(hand==='kill')kill(g,q,mate);else q.stun=1;
    full(g);tick();
    const label=[heroic?'英雄':'普通',mine?'亲手':'没碰',alive?'活着':'倒下',hand].join(' ');
    assert(!n.cast,label);assert.equal(n.won,ok?1:0,label);assert.equal(n.faults||0,ok?0:1,label);
    assert.equal(!!n.lock,!ok,label+' 技能封锁');
    if(ok)assert.equal(n.prize.id,j.id);else assert(n.failure.includes('没亲手夺回'),n.failure);
    checks++
  }
  // 没人破影卫，英雄普通都算献星；普通不记失误次数。
  for(const heroic of [true,false]){
    const {g,b}=scene('nt_king',{heroic,crown:false}),n=g.night;n.beat=Infinity;n.next=g.t;ntArea('nt_king').tick(g,b,n,TICK);
    g.t=n.cast.until;full(g);ntArea('nt_king').tick(g,b,n,TICK);assert.equal(n.won,0);assert.equal(n.faults||0,heroic?1:0);checks++
  }

  // —— 狼王两处数值要讲得通：杀掉幼狼群嚎只会更轻，血痕留得下抬血的工夫 ——
  for(const heroic of [true,false]){
    const {g,b}=scene('nt_wolf',{heroic}),n=g.night,label=heroic?'英雄':'普通';
    n.maul=n.wave=Infinity;
    const howl=count=>{
      for(const w of bridgePack(g,n))w.alive=false;
      if(count)bridgeCallPack(g,b,n,count);
      for(const u of g.party)u.alive=true;full(g);g.state='play';n.brand=0;n.snared=false;n.lone=true;n.howl=g.t;
      bridgeWolfCycle(g,b,n);return dead(g)
    };
    const falls=[0,1,2,3,4].map(howl);
    if(falls.some((v,i)=>i&&v<falls[i-1]))wrong.push(label+'群嚎倒挂，场上 0 到 4 只幼狼时满血团倒下 '+falls.join('、')+' 人，留着四只反而最安全');
    n.howl=0;let hurt=0;
    for(let i=0;i<12;i++){lift(g);n.wound=null;n.maul=g.t;bridgeWolfCycle(g,b,n);n.maul=Infinity;hurt+=dead(g)}
    if(hurt)wrong.push(label+'血痕把满血的输出和治疗当场打死，来不及抬血');
  }
  if(perfect.length)wrong.push('整招全做对，满血的人仍被打死：'+perfect.join('，'));
  if(early.length)wrong.push('第一次失误，没犯错的满血的人当场被打死：'+[...new Set(early)].join('，'));
  popup=realPopup;
  return {checks,wrong,self:[...new Set(self)]}
}
const env={assert,console,window:{addEventListener(){}},setInterval(){},setTimeout(){},
  document:{querySelectorAll(){return []},querySelector(){return null},getElementById(){return null},head:{insertAdjacentHTML(){}}}};
vm.runInNewContext(raw.replace('/* party05-end */',()=>outfit+'\nglobalThis.result=('+strikeTest+')()'),env,{timeout:60000});
const {checks,wrong,self}=env.result;
console.log('炸团规则 '+checks+' 项通过：触发条件、第一次重伤、第二次覆灭、七秒合并、普通不触发、高一档装备、重整清零、王庭次数、伪王亲手夺回、失误格');
if(self.length)console.log('供参考 · 满血也会因自己这次失误当场倒下：'+self.join('，'));
assert(!wrong.length,'\n'+wrong.join('\n'));
