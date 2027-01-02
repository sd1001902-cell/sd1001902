/* 蔷薇内庭。血池跟随中咒者至落地，贯镜光只在锁定前跟人。
   所有攻击、转火、换坦和打断走现有战斗管线。临时状态随当前首领清空。 */
// 普通伯爵：漏了血滴，血能正好涨满，「血月盛宴」会和「逆流」落在同一秒，两下加起来超过一管血，没人活得下来。
// 普通难度把两下错开这么多秒，治疗来得及抬一口。英雄照旧。
const NT_FEAST_GAP={normal:4.5,heroic:0};
const NT_MANOR=(()=>{
  function start(g,b,n){
    const t=g.t;
    n.manor={count:b.mob==='nt_count',energy:0,moon:0,bleeds:{},burn:[],pools:[],adds:[],
      claw:t+5,boil:t+9,spawn:t+7,cast:t+(b.mob==='nt_count'?17:15),
      debt:{},reflect:{},beam:null,flash:null};
    if(g.heroic&&n.manor.count){n.manor.inner=b.arena.r*.64;n.manor.feasts=0}
    n.title=b.mob==='nt_count'?'鲜血契约':'银镜照影';
  }
  function feed(b,m,energy,heal){
    m.energy=Math.max(0,Math.min(100,m.energy+energy));
    if(heal)b.hp=Math.min(b.hpMax,b.hp+Math.round(b.hpMax*heal));
  }
  function cast(g,b,n,m){
    const c=m.read;
    if(c){
      if(b.bc===c)return;
      m.read=null;
      // 读完与职业打断都会移除 bc。只有读条时钟真正走到末尾才结算。
      if(c.t>=c.dur){
        const count=m.adds.filter(a=>a.u.alive).length;
        if(m.count)feed(b,m,g.heroic?32:26,g.heroic?.024:.009);
        ntResult(g,false,m.count?'虹吸完成 · 血能上升':'回响 · '+count+' 面镜追加震波',m.count?'coffin':'witch');
        ntPulse(g,b,g.heroic?(m.count?.21:.18+.135*count):(m.count?.17:.15+.115*count),c.n);
      }else{
        if(m.count)feed(b,m,-14);
        ntResult(g,true,m.count?'虹吸逆流 · 血能下降':'回响已断 · 镜甲开裂',m.count?'coffin':'witch');
        if(m.count)ntBacklash(g,b,g.heroic?.017:.014);
        else {n.weak=g.t+5;n.weakK=1.28}
      }
      return;
    }
    if(g.t<m.cast||b.bc||b.swing||b.stun>0||m.moon||m.beam)return;
    const a={k:'cast',n:m.count?'鲜血虹吸':'万镜回响',cast:3.1,intr:1,eff:'ntManor'};
    mobAbil(g,b,{a},g.byId[b.target]||g.player,true);
    m.read=b.bc;m.cast=g.t+(m.count?(n.stage===3?18:24):(n.stage===2?21:26));
  }
  function tear(g,b,n,m){
    const t=g.t;
    for(const id in m.bleeds){
      const h=m.bleeds[id],u=g.byId[id];
      if(!u.alive||h.end<=t){delete m.bleeds[id];continue}
      if(t>=h.next){h.next+=2;raidHit(g,b,u,.034*h.level,'撕裂')}
    }
    const v=g.byId[b.target];
    if(!v?.alive)return;
    if(t>=m.claw&&!b.bc&&dist(v,b)<=b.r+v.r+65){
      const h=m.bleeds[v.id]||{next:t+2,level:0};
      h.level=Math.min(4,h.level+1);h.end=t+15;m.bleeds[v.id]=h;
      m.claw=t+(n.stage===3?7:8.5);
      raidHit(g,b,v,.08+.035*h.level,'撕裂');
      if(h.level>=2){
        const off=g.tanks.find(p=>p.alive&&p!==v);
        // 输出帮不上换坦，只告诉坦克和治疗。层数写在坦克脚下。
        if(n.hero!=='dps')ntSay(g,off===g.player?'撕裂两层 · 嘲讽接手':n.hero==='heal'?'撕裂加深 · 保住前排':'撕裂两层 · 交接仇恨',t+3);
      }
    }
  }
  function spill(g,b,n,m){
    const t=g.t;
    if(t>=m.boil&&!m.moon){
      const ids=pickMarks3(g,b,3,'ntBoilN',khMeleeDps(g.player));
      m.boil=t+(n.stage===3?(g.heroic?14:17):23);
      for(const [i,u] of ids.entries()){
        const a=datan2(u.y-b.arena.y,u.x-b.arena.x)+(i-1)*.64;
        m.burn.push({u,end:t+4.5,next:t+.6,x:b.arena.x+dcos(a)*b.arena.r*.78,y:b.arena.y+dsin(a)*b.arena.r*.78});
      }
      // 没点到你就不出声，看别人脚下的红圈就够了。
      if(ids.includes(g.player))ntSay(g,g.heroic?'沸腾点你 · 越过金线排池':'沸腾点你 · 到外圈排血池',t+4.5);
      else if(n.hero==='tank')ntSay(g,'远离血池 · 别让伯爵汲血',t+4.5);
    }
    for(let i=m.burn.length-1;i>=0;i--){
      const a=m.burn[i],u=a.u;
      if(t>=a.end||!u.alive){
        m.burn.splice(i,1);
        // 边界只看落地时的脚下位置。排进内圈当场献血，随后仍可把首领拉开。
        if(g.heroic&&dist(b.arena,u)<m.inner){
          feed(b,m,38,.031);
          ntResult(g,false,'内圈献血 · 下次越过金线排池','coffin');
        }
        m.pools.push({x:u.x,y:u.y,r:54,end:t+19,next:t+1});
      }else if(t>=a.next){a.next+=1;raidHit(g,b,u,.051,'鲜血沸腾')}
    }
    for(let i=m.pools.length-1;i>=0;i--){
      const p=m.pools[i];
      if(t>=p.end){m.pools.splice(i,1);continue}
      if(t<p.next)continue;
      p.next+=1;
      if(dist(b,p)<=p.r+b.r*.65){
        feed(b,m,g.heroic?22:18,g.heroic?.015:.01);m.pools.splice(i,1);
        ntResult(g,false,'伯爵吞掉血池 · 拉开首领','coffin');
      }
      for(const u of g.party)if(u.alive&&dist(p,u)<=p.r)raidHit(g,b,u,.095,'血池');
    }
  }
  function bats(g,b,n,m,dt){
    const t=g.t;
    if(n.stage>=2&&t>=m.spawn&&!m.adds.length){
      const prey=liveP(g).filter(u=>!isTank(g,u)).sort((a,c)=>dist(c,b)-dist(a,b));
      for(const [i,v] of prey.slice(0,2).entries()){
        const a=datan2(v.y-b.y,v.x-b.x)+(i?-.32:.32);
        const p=ntNear(b,b.x+dcos(a)*260,b.y+dsin(a)*260);
        const u=ntSpawn(g,b,'nt_bat',p,{hpK:g.heroic?(n.stage===3?3:2.35):2.15});u.name='嗜血蝠';u.prio=4;
        m.adds.push({u,prey:v,feed:t+4.5,back:false});
      }
      m.spawn=t+(n.stage===3?18:25);
      ntSay(g,n.hero==='heal'?'蝠群扑向后排 · 预铺治疗':'拦截血蝠 · 回巢会补血',t+4.5);
    }
    for(let i=m.adds.length-1;i>=0;i--){
      const a=m.adds[i],u=a.u;
      if(!u.alive){
        m.adds.splice(i,1);feed(b,m,-8);ntBacklash(g,b,g.heroic?.0135:.014);
        if(!b.alive)return;
        if(!m.adds.length&&b.alive)ntResult(g,true,'血蝠已清 · 血能下降','coffin');
        continue;
      }
      if(t>=a.feed&&!a.back){
        if(a.prey.alive)raidHit(g,b,a.prey,.19,'血蝠');
        a.back=true;u.act='cast';u.actT=0;
      }
      const dest=a.back?b:a.prey;
      if(a.back&&dist(u,b)<b.r+18){
        ntDismiss(g,u.id);m.adds.splice(i,1);feed(b,m,g.heroic?25:20,g.heroic?.022:.012);
        ntResult(g,false,'血蝠回巢 · 伯爵汲血','coffin');continue;
      }
      if(u.stun>0||hasBuff(u,'root'))continue;
      const d=dist(u,dest),step=Math.min(Math.max(0,d-16),dt*(a.back?59:83));
      if(step>0){u.face=datan2(dest.y-u.y,dest.x-u.x);u.x+=dcos(u.face)*step;u.y+=dsin(u.face)*step;u.walk+=step*.1}
    }
  }
  function blood(g,b,n,m,dt){
    const t=g.t;
    if(n.stage===1&&b.hp<=b.hpMax*.7){n.stage=2;n.title=NT_PLANS.nt_count?'血怒':'血蝠夜袭';m.spawn=t+1}
    if(n.stage===2&&b.hp<=b.hpMax*.35){n.stage=3;n.title='猩红满月';m.spawn=Math.min(m.spawn,t+5)}
    tear(g,b,n,m);spill(g,b,n,m);if(!NT_PLANS.nt_count)bats(g,b,n,m,dt);
    if(!b.alive||g.state!=='play')return;
    if(m.moon){
      if(t>=m.moon){
        m.moon=0;
        if(m.energy<100)ntResult(g,true,'血能已削弱 · 盛宴中止','coffin');
        else{
          m.energy=0;
          ntPulse(g,b,g.heroic?Math.min(.59,.46+.05*m.feasts++):.39,'血月盛宴');
          ntSay(g,g.heroic?'盛宴加深 · 抬起全团':'血月盛宴 · 抬起全团',t+2);
        }
      }
    }else{
      feed(b,m,dt*(g.heroic?[0,2.2,2.65,4.35]:[0,1.75,2.1,3.5])[n.stage]);
      if(m.energy>=100){
        const back=n.court?.event,gap=NT_FEAST_GAP[g.heroic?'heroic':'normal'];
        m.moon=Math.max(t+3.5,gap&&back?.k==='blood'?back.at+gap:0);
        ntSay(g,g.heroic?'盛宴 '+(m.feasts+1)+' · '+(m.read?'打断虹吸':m.adds.length?'速杀血蝠':'交团队减伤'):'血月盛宴 · 交团队减伤',m.moon);
      }
    }
  }
  function summon(g,b,n,m){
    const v=pickMarks3(g,b,1,'ntBeamN')[0]||liveP(g)[0];
    if(!v)return;
    const a=datan2(v.y-b.y,v.x-b.x);
    for(let i=0;i<n.stage;i++){
      const angle=a+(i?-1.35:.55);
      const p=ntNear(b,b.x+dcos(angle)*180,b.y+dsin(angle)*180);
      const u=ntMinion(g,b,'nt_image',p,'nt_choir','银镜化身',{hpK:g.heroic?4.1:3.1});
      u.def={...u.def,art:['dyb','nt_witch',.52],ranged:900,spd:0};
      u.spd=0;u.r=22;u.prio=4;
      u.abil=[{a:{k:'cast',n:'镜刺',cast:2.2,dmg:540,eff:'bolt',cd:4.9},t:2.25}];
      const image={u,end:g.t+(g.heroic&&n.stage===2?13:g.heroic?16:18)};
      if(g.heroic&&i===0)image.gold=true;
      m.adds.push(image);
    }
    m.beam={u:v,lock:g.t+4,fire:g.t+5.6,a,x:b.x,y:b.y,len:700,w:86,kind:'line'};
    // 引光者锁线后应有完整的侧移窗口。碎镜与落雷顺延到光束落定，不吞掉技能。
    for(const ab of b.abil)if(ab.a.k==='circleT')ab.t=Math.max(ab.t,5.7);
    if(g.khDuty&&v===g.player)g.khDuty.nextBolt=Math.max(g.khDuty.nextBolt||0,m.beam.fire+.1);
    m.spawn=g.t+(n.stage===2?21:26);
    if(!g.heroic)ntSay(g,v===g.player?'贯镜光点你 · 引光穿过化身':'镜甲反伤 · 转火银镜化身',m.beam.lock);
    else ntSay(g,v===g.player?'引光穿过金镜 · 锁定后侧移':n.stage===2?'镜甲反伤 · 先打无甲化身':'镜甲反伤 · 远离光路',m.beam.lock);
  }
  function ray(g,b,n,m){
    const z=m.beam;
    if(!z)return;
    if(!z.fixed){
      z.x=b.x;z.y=b.y;
      if(z.u.alive)z.a=datan2(z.u.y-b.y,z.u.x-b.x);
      if(g.t<z.lock)return;
      z.fixed=true;
      addZone(g,{kind:z.kind,x:z.x,y:z.y,a:z.a,len:z.len,w:z.w,t:z.fire-g.t,
        dmg:2150*b.pow*b.dmgK,s:b.id,n:'贯镜光'});
      ntSay(g,'光路锁定 · 侧移避开',z.fire);
    }
    if(g.t<z.fire)return;
    for(const image of m.adds){
      const u=image.u;
      if(u.alive&&inZone(z,u.x,u.y,u.r)){
        image.pierced=true;
        kill(g,u,z.u);ntResult(g,true,'贯镜光 · 化身破碎','witch');
      }else if(u.alive&&image.gold){
        // 引偏后金镜失去护甲，留下的本体护盾可用下一次穿镜消除。
        image.missed=true;
        n.armor=Math.round(b.hpMax*.04);
        ntResult(g,false,'引光偏离 · 速破金镜，打断回响','witch');
      }
    }
    m.beam=null;m.flash=z;
  }
  function glass(g,b,n,m){
    const t=g.t;
    if(n.stage===1&&b.hp<=b.hpMax*.5){
      n.stage=2;n.title='双镜裂境';
      m.spawn=Math.min(m.spawn,t+4);
    }
    if(t>=m.spawn&&!m.adds.length&&!m.beam&&!m.read&&
       (!g.heroic||!g.zones.some(z=>z.s===b.id&&z.kind==='circle'&&z.t>0))){
      summon(g,b,n,m);
      m.cast=t+8;
    }
    ray(g,b,n,m);
    if(m.flash&&t>m.flash.fire+.38)m.flash=null;
    for(let i=m.adds.length-1;i>=0;i--){
      const {u,end,pierced,missed,gold}=m.adds[i];
      if(!u.alive){
        m.adds.splice(i,1);
        if(n.stage===2)ntHazard(g,b,u,50,'碎镜残片',6);
        if(!m.adds.length){n.weak=t+5;n.weakK=1.28;ntNote(g,true,'镜甲破碎 · 集火女巫')}
        if(pierced&&gold)n.armor=0;
        if(!missed)ntBacklash(g,b,(g.heroic?.024:.021)+(pierced?(g.heroic?.009:.005):0));
        if(!b.alive)return;
      }else if(t>=end){
        ntDismiss(g,u.id);m.adds.splice(i,1);
        ntResult(g,false,'化身迸裂 · 团队受创','witch');
        ntPulse(g,b,g.heroic?.235:.115,'化身迸裂');
      }
    }
    for(const id in m.debt){
      const u=g.byId[id],pct=m.debt[id];
      delete m.debt[id];m.reflect[id]=t+2;
      if(u?.alive)raidHit(g,b,u,pct,'镜甲反伤');
    }
  }
  // 弹道和持续伤害均合并到同一玩家的返伤上限，避免多段技能瞬间致死。
  function damage(g,b,n,src,tg,d,o){
    const m=n.manor;
    if(m.beam&&m.adds[0]?.gold&&m.adds[0].u===tg)return d*.14;
    if(!m.count&&tg===b&&src?.team===0&&src.alive&&!o.khEcho&&
       !(m.reflect[src.id]>g.t)&&m.adds.some(a=>a.u.alive)){
      m.debt[src.id]=Math.min(.065,(m.debt[src.id]||0)+d*.35/src.hpMax);
    }
    return d;
  }
  function tick(g,b,n,dt){
    const m=n.manor;
    if(m.count)blood(g,b,n,m,dt);else glass(g,b,n,m);
    if(g.state==='play'&&b.alive)cast(g,b,n,m);
  }
  function rest(g,b,n,e){return e.ntOwner===b.id&&e.mob==='nt_bat'}
  function target(g,b,n,u){
    if(isTank(g,u))return b;
    const m=n.manor;
    return (g.heroic&&m.beam&&m.adds.find(a=>!a.gold&&a.u.alive)?.u)||m.adds.find(a=>a.u.alive)?.u||b;
  }
  function duty(g,b,n,u){
    const m=n.manor;
    // 追刺锁定的原坦不能因旧撕裂规则把仇恨立即抢回来。
    if(m.count&&n.court?.trial?.u!==u&&isTank(g,u)&&b.target!==u.id&&m.bleeds[b.target]?.level>=2&&!m.bleeds[u.id]){
      u.target=b.id;castSk(g,u,TANK_TAUNT[u.cls]);
    }
    const burn=m.burn.find(a=>a.u===u);
    if(burn){dutyHold(u);return moveTo(u,burn.x,burn.y,14)?2:1}
    const z=m.beam;
    if(z&&z.u===u&&!z.fixed){
      const v=m.adds.find(a=>a.u.alive)?.u;
      if(v){
        u.target=v.id;
        const pt=g.heroic?ntNear(b,v.x,v.y):ntNear(b,(b.x+v.x)*.5,(b.y+v.y)*.5);
        dutyHold(u);return moveTo(u,pt.x,pt.y,9)?2:1;
      }
    }
    for(const p of m.pools){
      if(dist(u,p)>p.r+12&&!(b.target===u.id&&dist(b,p)<p.r+b.r+16))continue;
      const a=datan2(b.arena.y-p.y,b.arena.x-p.x),r=b.target===u.id?168:94;
      const pt=ntNear(b,p.x+dcos(a)*r,p.y+dsin(a)*r);
      dutyHold(u);return moveTo(u,pt.x,pt.y,7)?2:1;
    }
    return 0;
  }
  function status(g,b,n){
    const m=n.manor;
    if(m.count){
      const detail=m.moon?'盛宴 '+Math.max(0,m.moon-g.t).toFixed(1)+'秒':
        '撕裂 '+(m.bleeds[b.target]?.level||0)+'层';
      return '血能 '+Math.floor(m.energy)+'/100 · '+detail;
    }
    const z=m.beam;
    if(z&&!z.fixed)return g.heroic?'引光穿金镜 · '+Math.max(0,z.lock-g.t).toFixed(1)+'秒':'镜甲反伤 · 化身 '+m.adds.length;
    if(g.heroic&&n.armor>0)return '镜盾 '+Math.ceil(n.armor*100/b.hpMax)+'% · 下次穿镜可破';
    return m.adds.length?'反伤 · 化身 '+m.adds.length+' · '+Math.ceil(m.adds[0].end-g.t)+'秒':'镜甲消失 · 集火本体';
  }
  function ground(c,g,n,b,t){
    const m=n.manor,s=VIEW.z;
    function disc(p,r,fill,stroke){
      const [x,y]=W2S(p.x,p.y);c.beginPath();c.ellipse(x,y,r*s,r*s*KY,0,0,Math.PI*2);
      c.fillStyle=fill;c.fill();c.strokeStyle=stroke;c.stroke();
    }
    function link(a,v,col,width){
      c.beginPath();c.moveTo(...W2S(a.x,a.y));c.lineTo(...W2S(v.x,v.y));
      c.lineWidth=width;c.strokeStyle=col;c.stroke();
    }
    c.save();
    c.lineWidth=1.6;
    if(g.heroic&&m.burn.length)disc(b.arena,m.inner,'#b305180f','#ffd975');
    for(const p of m.pools){
      disc(p,p.r,NT_PLANS.nt_count?'#410e23ce':'#770c2dc9','#ff5c7b');
      disc(p,p.r*(1-(t%1)*.87),NT_PLANS.nt_count?'#6615307d':'#af062c79','#de7a898a');
    }
    c.setLineDash([6,4]);
    for(const a of m.burn){
      disc(a.u,54,'#ce173447','#ffc39b');
      disc(a.u,54*Math.min(1,Math.max(0,(a.end-g.t)/4.5)),'#f643474d','#ff635f');
    }
    for(const a of m.adds)if(a.u.alive){
      if(m.count)link(a.u,a.back?b:a.prey,a.back?'#ffb664':'#fb4468',2);
      else{
        link(a.u,b,'#b380ffbf',1.8);
        if(a.gold&&m.beam)disc(a.u,37,'#ffe65447','#ffe976');
        else disc(a.u,33,'#9f79ff52','#beefff');
      }
    }
    const z=m.beam||m.flash;
    if(z&&(!z.fixed||m.flash)){
      const end={x:z.x+dcos(z.a)*z.len,y:z.y+dsin(z.a)*z.len};
      c.setLineDash([]);
      link(z,end,'#ae75ff83',m.flash?z.w*s:10);
      link(z,end,'#e4fdff',m.flash?6:2);
      if(!z.fixed)disc(z.u,27,'#f4deff4f','#f5eaff');
    }
    c.restore();
  }
  function top(c,g,n,b){
    const m=n.manor;
    c.save();
    c.font='700 11px '+FONT;c.textAlign='center';c.lineWidth=3;c.strokeStyle='#1e1121';
    function label(u,txt,col){
      if(!u?.alive)return;
      const [x,y]=W2S(u.x,u.y);
      // 点到自己的字画在头顶，脚下会被血条挡住。
      const h=u===g.player?Math.max(64,y-92*VIEW.z):Math.min(y+22*VIEW.z,(HUD.vitals?.y||LH)-54);
      c.font=(u===g.player?'700 14px ':'700 11px ')+FONT;
      c.strokeText(txt,x,h);c.fillStyle=col;c.fillText(txt,x,h);
    }
    for(const id in m.bleeds)label(g.byId[id],'撕裂 ×'+m.bleeds[id].level,'#ff978b');
    for(const a of m.burn){
      const safe=g.heroic&&dist(a.u,b.arena)>=m.inner;
      label(a.u,(!g.heroic?'排池 ':safe?'外圈 ':'越线 ')+Math.max(0,a.end-g.t).toFixed(1),safe?'#a3ffbf':'#ffb777');
    }
    for(const a of m.adds)if(a.u.alive)label(a.u,m.count?(a.back?'回巢':'吸血'):a.gold&&m.beam?'◆ 金镜':'◇ 化身',m.count?'#ffb2a6':a.gold&&m.beam?'#ffe976':'#acebff');
    if(m.moon)label(b,'血月盛宴','#ff7393');
    if(m.beam&&!m.beam.fixed)label(m.beam.u,'引光','#ffed91');
    c.restore();
  }
  return {start,tick,damage,target,duty,rest,status,ground,top,blood,cast,feed};
})();
