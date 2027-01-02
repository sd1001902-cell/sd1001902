'use strict';
// 第七、八战。使用临时角色，模拟输入和时间推进，拒绝跨场残留。
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const raw=fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(raw);
function throne(){
  let rounds=0;
  function battle(mob,seed,heroic,cls='mage'){
    const ch=newChar('seal','human',cls,'断桥');ch.lv=40;lvLearn(ch);
    const list=raidBosses('night'),done=list.slice(0,list.indexOf(mob));
    // 旧版王座与黑龙的直接开战及阶段函数。正式入场由 crown-full-route、crown-throne-ground 和 crown-runs 覆盖。
    const g=newDungeon(charStats(ch),'night',seed,{crown:false,from:0,done,heroic});
    const b=g.bossU.find(u=>u.mob===mob),p=g.player;
    // 这里只查机制流程，场上没有治疗，机制倍率按一倍算，调数值不会改变结果。真实倍率下的伤害由 raid-strike-test 核对。
    b.khRaidTune=[b.khRaidTune[0],1,1];
    g.t=4;
    for(const u of g.units)if(u.team===1&&u.pk)u.alive=false;
    g.party.forEach((u,i)=>{u.x=u.px=b.x+(i-5)*18;u.y=u.py=b.y+118+i*3});
    p.target=b.id;engage(g,b,p);raidMapTick(g,TICK);
    g.seal.closed=1;for(const u of g.party)u.sealIn=1;
    ntStart(g,b);NT_TERROR.mute(g.night);return {g,b,p,n:g.night};
  }
  const classes=['warrior','mage','priest','rogue','paladin','hunter'];
  const tick=(g,b,n,t)=>{g.t=t;ntArea(b.mob).tick(g,b,n,TICK)};
  for(const heroic of [true,false])for(const late of [true,false])for(const cls of classes){
    for(let seed=1;seed<=4;seed++){
      const {g,b,n,p}=battle('nt_king',seed,heroic,cls);
      if(late)b.hp=Math.round(b.hpMax*.46);
      const plan=g.bp.plan;
      const k={hunter:'h_quick',mage:'m_ice',rogue:'r_exec',priest:'p_ward',warrior:'w_quake',paladin:'pl_ward'}[cls];
      plan.used(g,p,k,false,n);
      tick(g,b,n,n.next-2);assert(n.ready);
      tick(g,b,n,n.next);
      const j=n.cast,q=g.byId[j.guard];
      assert(!j.sealed&&!j.ray);assert(q.alive&&ntRest(g,q)&&q.bc.intr);
      assert.equal(n.next-j.t0,late?18:24);
      // 影卫先留给真人：普通和主坦三秒，其他英雄六秒，队友之后才转火。英雄里真人一出手，队友满三秒就跟上。
      const mate=g.party.find(u=>u!==p&&!isTank(g,u)),wait=heroic&&g.tank!==p?6:3;
      assert.equal(ntTarget(g,mate,b),b);g.t=j.t0+wait-.01;assert.equal(ntTarget(g,mate,b),b);
      g.t=j.t0+wait+.01;assert.equal(ntTarget(g,mate,b),q);
      if(heroic){j.mine=true;g.t=j.t0+3.01;assert.equal(ntTarget(g,mate,b),q);j.mine=false}
      // 主坦未碰过影卫仍可由同伴解救，非主坦仍需本人参与。
      if(!heroic||p!==g.tank||seed!==2)p.target=q.id;
      assert.equal(n.lock.id,j.id);
      assert.equal(castSk(g,p,j.id,false),'cd');
      if(seed===1)kill(g,q,p);
      else if(seed===2)q.stun=1;
      else if(seed===3)addBuff(q,'root',1);
      else assert(tryIntr(g,p,q));
      tick(g,b,n,g.t+.1);
      assert(!n.cast&&!q.alive&&!n.lock&&n.prize);
      assert.equal(p.cds[j.id],0);assert.equal(n.prize.until,g.t+8);
      assert.equal(plan.power(g,p,j.id,false,n),2.2);
      assert.equal(plan.power(g,p,j.id,false,n),1);
      assert(!g.zones.some(z=>['坠星','斩星','回斩'].includes(z.n)));
      ntReset(g);assert(!g.night);rounds++;
    }
  }
  // 英雄伪王主坦交接：起手和收尾任一时刻负责扛王，可交给队友打断，仍不授予碎冠。
  for(const when of ['start','end','neither']){
    const {g,b,n,p}=battle('nt_king',51,true,'warrior');
    const ally=g.party.find(u=>u!==p&&isTank(g,u));
    g.tank=when==='start'?p:ally;n.recent='w_quake';tick(g,b,n,n.next);
    const j=n.cast,q=g.byId[j.guard];g.tank=when==='end'?p:ally;
    q.stun=1;tick(g,b,n,j.t0+1);
    assert.equal(!!n.prize,when!=='neither');assert(!g.bp.hard);
  }
  for(const heroic of [false,true]){
    const {g,b,n,p}=battle('nt_witch',5,heroic,'mage');
    b.khRaidTune[2]=heroic?4.75:4.54;
    tick(g,b,n,n.next);const j=n.cast;j.holes=[];j.check=Infinity;assert.equal(j.owner,p.id);
    // 倒影正好走到脚下。掉的血就是表里写的那个数，机制倍率不能再乘一遍。
    j.trail=[{t:j.t0-9,x:p.x,y:p.y,f:0,w:0,m:0}];j.born=j.t0;
    const hp=p.hp;tick(g,b,n,j.t0+1);
    assert(Math.abs((hp-p.hp)/p.hpMax-(heroic?.62:.38))<.01,'倒影倍率重复 '+(hp-p.hp)/p.hpMax);
  }
  {
    const {g,b,n,p}=battle('nt_dragon',24,true,'rogue');
    g.crown=true;
    p.x=b.x+90;p.y=b.y;p.target=b.id;b.face=0;b.target=g.tank.id;
    assert(behind(p,b));b.target=p.id;assert(!behind(p,b));
    const pos=[p.x,p.y];p.flags.shcrit=true;p.gcd=0;p.cds.r_step=0;
    assert.equal(castSk(g,p,'r_step'),'ok');assert(hasBuff(p,'shcrit'));
    t2behind(g,p,b);assert.deepEqual([p.x,p.y],pos);
    g.khDuty.waveCd=g.t+1;
    ntResult(g,false,'追咬','bite');assert.equal(n.faults,1);assert.equal(n.brand,1);
    assert(!g.khDuty.wave,'龙牙震裂不得再补一次重击');
    g.t+=10;ntResult(g,false,'追咬','bite');assert.equal(n.faults,2);assert(g.party.every(v=>!v.alive));
  }
  for(const cls of ['warrior','priest','mage']){
    const {g,b,n,p}=battle('nt_king',47,true,cls);
    n.recent=cls==='priest'?'p_ward':cls==='warrior'?'w_quake':'m_ice';
    b.hp=Math.round(b.hpMax*.38);const hp=b.hp;
    tick(g,b,n,n.next);const j=n.cast;
    // 偷到手的当下不给盾也不回血，九秒没夺回才给。
    assert(!(n.armor>0));assert.equal(b.hp,hp);
    if(cls==='mage'){tick(g,b,n,g.t+2.1);assert.equal(g.zones.filter(z=>z.n==='窃星回响').length,2)}
    for(const u of g.party)u.hp=u.hpMax;      // 这一局没人加血，先抬满：第一次没夺回来不该把满血的团打光
    tick(g,b,n,j.until);
    if(cls==='warrior')assert(n.armor>0);
    if(cls==='priest')assert(b.hp>hp);
    assert(n.miss===1&&!n.cast&&n.zones.length===1,[cls,n.miss,!n.cast,n.zones.length,g.state,JSON.stringify(g.party.map(u=>Math.round(100*u.hp/u.hpMax)))].join(" "));
    assert.equal(n.lock.until,g.t+8);
    assert(dist(n.zones[0],b)<250);
    g.khRetreat='manual';retryStage(g);
    assert(!g.night&&!g.seal);
  }
  for(const heroic of [true,false])for(const cls of classes){
    const {g,b,n,p}=battle('nt_dragon',12,heroic,cls);
    // 前两段的龙甲倍率还会再调，从表里取
    const [plain,hard]=KH_RAID_BALANCE.night,armored=Math.round(1000/(heroic?1.35*hard.nt_dragon[0]:1.25*plain.nt_dragon[0]));
    assert.equal(ntDamage(g,p,b,1000,{}),armored);
    assert.equal(ntDamage(g,p,b,1000,{khEcho:1}),1000);
    assert.equal(ntDamage(g,p,b,b.hpMax,{}),b.hp-Math.ceil(b.hpMax*.7));
    for(let turn=0;turn<2;turn++){
      tick(g,b,n,n.next);
      const j=n.cast,m=g.byId[j.scale],before=b.hp;
      assert(j.kind==='scale'&&m.alive&&ntTarget(g,p,b)===m);
      assert.equal(m.hpMax,Math.ceil(b.hpMax*.014));
      assert.equal(ntDamage(g,p,m,1000,{}),1000);
      assert.equal(j.side,turn===0?-1:1);
      dealDmg(g,p,m,m.hpMax*2,{raw:1});
      tick(g,b,n,g.t+TICK);
      assert(n.shards===turn+1&&b.hp<before);
      const breath=n.cast,wall=breath.walls[turn];
      assert(breath.kind==='breath'&&wall.r>100&&ntRest(g,b));
      assert(ntDuty(g,p)>0);
      for(const u of g.party){u.x=wall.x;u.y=wall.y}
      const hp=p.hp;
      g.t=breath.until;ntBreathTick(g,b,n,breath);
      assert(!n.cast&&p.hp===hp&&n.zones.length);
    }
    b.hp=ntFloor(n,b);ntDragon(g,b,n,TICK);
    assert.equal(ntDamage(g,p,b,1000,{}),armored);
    assert(n.stage===2&&!n.zones.length&&n.split[1].length===5&&n.split[2].length===5);
    g.t=n.next;ntDragon(g,b,n,TICK);
    const j=n.cast;
    assert.equal(j.kind,'wing');
    const side=n.split[1].includes(p.id)?1:2;
    assert.equal(ntTarget(g,p,b).id,j.parts[side]);
    const far=g.byId[j.parts[3-side]];
    assert.equal(ntDamage(g,p,far,1000,{}),0);
    g.t=j.sweep;ntDragon(g,b,n,TICK);assert(g.zones.some(z=>z.khWave==='wing'));
    for(const i of [1,2]){
      const u=g.byId[n.split[i][0]],q=g.byId[j.parts[i]];
      assert.equal(ntTarget(g,u,b),q);
      dealDmg(g,u,q,q.hpMax*2,{raw:1});assert(!q.alive);
      if(i===1){delete g.byId[q.id];ntWingTick(g,b,n,j);assert.equal(n.cast,j)}
    }
    g.t+=TICK;ntDragon(g,b,n,TICK);
    assert(n.wing===1&&!n.split&&b.ntPose==='down');
    g.t=n.aftershock;ntDragon(g,b,n,TICK);
    const faults=g.zones.filter(z=>z.n==='断桥余震');
    assert.equal(faults.length,2);assert(faults[0].a!==faults[1].a&&faults[0].t<faults[1].t);
    b.hp=ntFloor(n,b);ntDragon(g,b,n,TICK);assert.equal(n.stage,3);
    assert.equal(ntDamage(g,p,b,1000,{}),1220);
    b.hp=ntFloor(n,b);
    for(let i=0;i<4;i++){
      g.t=n.final-39.9+i*10;ntDragon(g,b,n,TICK);
      if(n.cast){
        const m=n.cast.light,u=g.byId[m.by];assert.equal(u===p,i%2===1);
        assert(ntDuty(g,u)>0);u.x=m.x;u.y=m.y;u.moving=1;
        g.t+=TICK;ntDragon(g,b,n,TICK);
        if(!heroic)assert(!n.cast&&m.r===53&&!g.zones.some(z=>z.n==='晨光余焰'));
        else{
          assert(n.cast&&m.hold>0&&n.lights===i,'擦过光柱不能激活');
          u.x=b.x+400;g.t+=TICK;ntDragon(g,b,n,TICK);
          assert(m.hold<TICK,'离开后进度回退');
          const until=n.cast.until;
          while(n.cast&&g.t<until){
            u.x=m.x;u.y=m.y;g.t+=TICK;ntDragon(g,b,n,TICK);
          }
          const fires=g.zones.filter(z=>z.n==='晨光余焰');
          assert.equal(fires.length,Math.floor((i+1)/2));
          if(u===p)assert(fires.at(-1).t>=1.8&&fires.at(-1).x===m.x&&n.goal.includes('出红圈'));
        }
      }
      assert.equal(n.lights,i+1);
    }
    g.t=n.final;ntDragon(g,b,n,TICK);
    assert.equal(n.stage,4);assert.equal(n.perfect,heroic);assert.equal(n.until,g.t+15);
    // 英雄龙心厚两成；坦克、治疗带队再厚一成（队友带橙装后补回的难度）。
    assert.equal(NT_HEART_MATE,1.10);
    assert.equal(ntDamage(g,p,b,1000,{}),Math.round(1000*NT_HEART[n.hero]*(heroic?1.15/(1.20*(n.hero==='dps'?1:1.10)):1)));
    assert.equal(ntDamage(g,p,b,1000,{khEcho:1}),1000,'不重复削减已结算的龙心追击和四钟反噬');
    const before=b.hp;
    for(const time of [1,4,7,10]){g.t=n.final+time;ntDragon(g,b,n,TICK)}
    assert(n.sunHits===4&&b.hp<before);
    const cracks=g.zones.filter(z=>z.n==='碎心裂隙');
    assert.equal(cracks.length,heroic?2:0);
    assert(cracks.every(z=>z.t===2&&z.kind==='line'));
    assert.equal(n.until,n.final+15,'碎心裂隙不可改动龙心时限');
    g.t=n.until+.01;ntDragon(g,b,n,TICK);
    assert(n.reason.includes('龙心未碎'));rounds++;
  }
  for(const heroic of [false,true]){
    const {g,b,n,p}=battle('nt_dragon',47,heroic);
    ntAdvance(g,b,n,3);
    const ab=b.abil.find(a=>a.a.k==='cone'),wind=ab.a.wind;
    n.bite=g.t+10;n.beat=g.t+7;
    b.hp=Math.ceil(b.hpMax*.30)+1;
    tick(g,b,n,g.t);assert(!n.fury);
    const first=ab.t;
    b.hp=Math.floor(b.hpMax*.30);
    tick(g,b,n,g.t);tick(g,b,n,g.t);
    assert.equal(!!n.fury,heroic);
    assert.equal(n.bite,g.t+10*(heroic?.85:1),'狂暴只触发一次');
    assert.equal(ab.t<first,heroic);
    assert.equal(ab.a.wind,wind,'龙颚横扫的预警时长不变');
    const hp=p.hp;
    tick(g,b,n,n.beat);
    assert(p.hp<hp);
    assert.equal(n.beat,g.t+7*(heroic?.85:1));
    assert.equal(n.final,49,'接光窗口不能被狂暴压缩');
    assert(n.cast?.kind==='bell'&&n.goal.includes('接光'));
    n.count=n.lights=4;b.hp=ntFloor(n,b);g.t=n.final;
    ntAdvance(g,b,n,4);tick(g,b,n,n.final+2);
    const end=n.until;
    tick(g,b,n,n.final+7.05);
    assert.equal(n.heartCracks||0,heroic?1:0);
    tick(g,b,n,n.final+7.15);
    assert.equal(n.heartCracks||0,heroic?2:0);
    assert.equal(n.until,end);assert.equal(end,n.final+15);
    g.khRetreat='manual';retryStage(g);
    assert(!g.night&&!g.khDuty);
  }
  for(const heroic of [false,true])for(const hero of ['dps','tank','heal']){
    const {g,b,n,p}=battle('nt_dragon',49,heroic);
    n.hero=hero;
    const active=heroic&&hero==='dps';
    // 前两段黑龙被自己招式反伤：输出带队最少，治疗带队打折，坦克带队和普通难度照满。真扣的血和系数一致
    const recoil=ntRecoilK(g,b),was=b.hp;
    if(active)assert.equal(recoil,NT_HERO_RECOIL.nt_dragon);
    else if(heroic&&hero==='heal')assert(recoil>NT_HERO_RECOIL.nt_dragon&&recoil<1,'治疗带队 '+recoil);
    else assert.equal(recoil,1);
    ntBacklash(g,b,.02);assert(Math.abs(was-b.hp-b.hpMax*.02*recoil)<=1,hero+' 前两段反噬');
    // 单独测第三阶段接光。主流程测试会把血量设到转阶段下限，反噬被截断。
    ntAdvance(g,b,n,3);
    assert.equal(ntRecoilK(g,b),1,'第三段起不打折');
    b.hp=Math.ceil(b.hpMax*.35);
    const before=b.hp;
    g.t=n.final-39.9;
    ntBellTick(g,b,n,TICK);
    const light=n.cast.light,catcher=g.byId[light.by];
    for(let i=0;i<60&&n.cast;i++){
      catcher.x=light.x;catcher.y=light.y;
      g.t+=TICK;ntBellTick(g,b,n,TICK);
    }
    assert.equal(n.lights,1);
    const rate={tank:.029,heal:.023,dps:.020}[hero];
    assert(Math.abs(before-b.hp-b.hpMax*rate)<=1,hero+' 接光反噬');
    for(const stage of [1,2,3]){
      n.stage=stage;b.hp=Math.ceil(b.hpMax*[0,1,.7,.35][stage]);
      n.faults=0;n.brand=1;
      const normal=stage<=2?1000/khDragonPhaseK(heroic):1220;
      assert.equal(ntDamage(g,p,b,1000,{}),Math.round(normal),'仅个人追击不强化龙甲');
      for(const count of [1,2]){
        n.faults=count;
        const expected=active&&stage===3?[620,460][count-1]:normal;      // 错一次强甲轻一些，错两次最重
        assert.equal(ntDamage(g,p,b,1000,{}),Math.round(expected),'第 '+count+' 次关键失误后的强甲');
        assert.equal(ntDamage(g,p,b,1000,{khEcho:1}),1000);
        assert.equal(NT_THRONE.status(g,b,n).includes('强甲'+['一层','两层'][count-1]),active&&stage===3);
        if(!active)assert(!NT_THRONE.status(g,b,n).includes('强甲'));
      }
    }
  }
  for(const k of ['scale','wing','bell']){
    const {g,n,b}=battle('nt_dragon',92,true);
    if(k==='wing')ntAdvance(g,b,n,2);
    if(k==='bell')ntAdvance(g,b,n,3);
    g.t=k==='bell'?n.final-39.9:n.next;ntDragon(g,b,n,TICK);
    const j=n.cast;assert.equal(j.kind,k);
    if(k==='bell')g.byId[j.light.by].x=b.x+400;
    g.t=j.until+.01;ntDragon(g,b,n,TICK);
    assert.equal(n.miss,1);
    assert.equal(g.khDuty.wave.reason,NT_HERO_FAULT[k][0]+' · 再错一次团灭');
    if(k==='scale')assert(!n.shards&&n.cast.walls.length===1);
    if(k==='wing')assert(!n.wing&&n.zones.length);
    if(k==='bell'){
      n.count=4;n.lights=3;b.hp=ntFloor(n,b);
      g.player.x=b.x+400;g.t=n.final-7;ntDragon(g,b,n,TICK);
      const m=n.cast.light;
      assert.equal(n.cast.channel,.5);
      for(let i=0;i<30&&n.cast;i++){
        g.player.x=m.x;g.player.y=m.y;g.t+=TICK;ntDragon(g,b,n,TICK);
      }
      assert(n.lights===4&&!n.cast);
      g.t=n.final;ntDragon(g,b,n,TICK);
      assert(n.stage===4&&!n.perfect);
    }
    g.khRetreat='manual';retryStage(g);
    assert(!g.night&&!g.khDuty&&!g.seal);
  }
  // 走位追击仅看本人是否真的中招。普通和英雄都是预警后一次重击，并给全团叠一层永夜烙印，不计入失误次数。
  const own={};
  for(const heroic of [false,true]){
    const {g,b,p}=battle('nt_dragon',76,heroic);
    const d=g.khDuty,n=g.night;
    function fire(u){
      addZone(g,{kind:'circle',x:u.x,y:u.y,r:6,s:b.id,ntShock:'fire',t:.01,dmg:1});
    }
    fire(g.party.find(u=>dist(u,p)>45));tickG(g);
    assert(!d.wave&&!n.brand);
    fire(p);fire(p);tickG(g);
    assert(d.wave&&d.wave.beats===1);
    assert.equal(g.ev.filter(e=>e.k==='khShockWarning').length,1,'同拍只算一次');
    assert.equal(d.wave.at,g.t+2.6);
    assert(n.brand===1&&!n.faults,'个人追击只叠烙印，不计失误');
    const start=g.t,base=d.wave.pct,hp=p.hp;own[heroic]=base;
    g.t=d.wave.at-.01;khAftershockTick(g,d);
    assert.equal(p.hp,hp);
    g.t=d.wave.at;khAftershockTick(g,d);
    assert(!d.wave&&p.hp<hp,'一次重击后结束');
    ntFaultWave(g,'fire');assert(!d.wave&&n.brand===1,'冷却期间不叠加');
    g.t=start+12;ntFaultWave(g,'fire');
    assert(d.wave.pct===base&&n.brand===2);
    assert.equal(ntBrandK(g,p),1+2*(heroic?.15:.10));
    assert.equal(ntBrandK(g,b),1,'烙印只加在玩家一方');
    g.khRetreat='manual';retryStage(g);
    assert(!g.night&&!g.khDuty);
  }
  assert(own[true]>own[false],'英雄重击更重');
  // 关键失误：英雄黑龙第一次重击可扛，第二次团灭。普通黑龙只重击、叠烙印，不因失误团灭。烙印最多三层。
  for(const heroic of [false,true]){
    const {g,b,p}=battle('nt_dragon',77,heroic);
    const d=g.khDuty,n=g.night;
    ntFaultWave(g,'scale');
    assert(n.faults===1&&n.brand===1);
    assert.equal(d.wave.reason,NT_HERO_FAULT.scale[0]+(heroic?' · 再错一次团灭':''));
    const first=d.wave.pct;
    d.wave=null;g.t=d.waveCd+.1;
    ntFaultWave(g,'scale');
    assert(n.faults===2&&n.brand===2);
    if(heroic){
      assert(g.party.every(u=>!u.alive),'英雄第二次关键失误团灭');
      assert(n.reason.includes('第二次失误'));
    }else{
      for(let i=3;i<=5;i++){
        assert.equal(d.wave.pct,first,'普通每次一样重');assert(!d.wave.reason.includes('团灭'));
        d.wave=null;g.t=d.waveCd+.1;
        ntFaultWave(g,'scale');
        assert(n.faults===i&&n.brand===3,'烙印最多三层');
      }
      assert(g.party.every(u=>u.alive)&&!n.reason,'普通黑龙不因失误团灭');
    }
    rounds++;
  }
  return rounds;
}
const env={assert,window:{addEventListener(){}},setInterval(){},document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}}}};
vm.runInNewContext(raw.replace('/* party05-end */',()=> 'globalThis.rounds=('+throne+')()'),env,{timeout:30000});
console.log('旧版王座 6 职业、双难度、影卫反制与黑龙四阶段通过',env.rounds,'组，另测三类窃取、转火失败、补光与重整。');
