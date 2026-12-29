/* @include raid/court-pressure.js */
// 王庭前七战。沿用首领各自的目标、反应延迟与读条，在原机制的实际动作上追加结算。
// 全部附加状态挂在本场 g.night。击杀、撤退和重整时由 ntReset 一并回收。
(()=>{
  const rules={
    nt_gargoyle:[232,'裂岩重爪','碎岩共振'],
    nt_wolf:[246,'裂喉','蚀月长嗥'],
    nt_count:[264,'穿心刺','逆流'],
    nt_witch:[276,'穿镜刺','镜裂'],
    nt_rider:[279,'斩魂','亡军战鼓'],
    nt_siren:[290,'断弦','哀歌'],
    nt_king:[310,'裁决','王冠震荡']
  };
  function hit(g,b,u,pct,name){
    // 各招按减伤前的最大生命占比设计。抵消首领原有机制倍率，护盾、主动减伤、装备与烙印仍生效。
    if(u?.alive&&g.state==='play')raidHit(g,b,u,pct/b.khRaidTune[2],name)
  }
  function pulse(g,b,pct,name){
    for(const u of g.party)hit(g,b,u,isTank(g,u)?pct*.62:pct,name)
  }
  function mark(g,s,k,text,wait,extra){
    s.stats[k]=(s.stats[k]||0)+1;
    s.event={k,text,at:g.t+wait,t:g.t,...extra};
    khCall(g,'night'+g.night.b,text);
  }
  function flank(g,b,u){
    // 选留得出落脚空间的一侧，避免把圆心裁到凹角后仍与大团重叠。
    let best,score=-Infinity;
    for(let i=0;i<12;i++){
      const a=i*TAU/12,z=ntNear(b,u.x+205*dcos(a),u.y+205*dsin(a),35);
      const r=Math.min(...g.party.filter(p=>p.alive&&p!==u).map(p=>dist(p,z)),dist(z,b));
      if(r>score){best=z;score=r}
    }
    return best
  }
  function trigger(g,b,n,s,old){
    const j=n.cast;
    switch(b.mob){
      case 'nt_gargoyle':
        if(old?.kind==='stone'&&!j){
          const need=(g.heroic?4:3)+(s.phase===3?1:0);
          // 石翼要重新拉开，分摊点留在石躯后侧，双坦不参与集合。
          const z=ntNear(b,b.x-137*dcos(old.facing),b.y-137*dsin(old.facing),96);
          mark(g,s,'stone','碎岩共振 · '+need+' 人进金圈',g.heroic?4.0:4.1,{z,r:s.clock?104:94,need});
        }break;
      case 'nt_wolf':
        if(old?.kind==='ring'&&!j){
          const u=bpLeader(g);
          if(u)mark(g,s,'wolf',u===g.player?'月痕点你 · 远离人群':'月痕 · 远离红圈',3.25,
            {u,z:flank(g,b,u),r:g.heroic?109:92});
        }break;
      case 'nt_count':{
        const m=n.manor;
        if(m.batch&&m.batch!==s.batch&&!m.drops.length){
          s.batch=m.batch;
          const ids=Object.keys(m.taken).filter(id=>m.taken[id]>=2);
          if(s.clock)for(const id of ids)hit(g,b,g.byId[id],.59,'逆流穿刺');
          mark(g,s,'blood',ids.length?(g.heroic?'逆流 · 标记者抬到八成':'逆流 · 标记者抬到七成'):'逆流 · 准备团疗',3.6,{ids,miss:m.failed});
        }break
      }
      case 'nt_witch':
        // 取第一片后原地留印。向下一片移动即可避开，后半场第二片也会留印。
        if(j?.kind==='mirror'){
          if(j!==s.mirror){
            s.mirror=j;s.found=0;
            if(s.clock){
              const z={x:j.x,y:j.y};
              const ids=liveP(g).filter(v=>!isTank(g,v)&&v.id!==j.owner).sort((x,y)=>dist(x,z)-dist(y,z)).slice(0,3).map(v=>v.id);
              s.support={kind:'mirror',z,r:92,owner:j.owner,ids,t:g.t,at:g.t+5.3,j,text:'两人守镜心'}
            }
            // 镜片有完整九秒可拾取，留三秒抬血再结算镜裂。下一轮照镜间隔三十秒。
            mark(g,s,'mirror','镜裂 · 离开残像再拾片',j.until-g.t+3,{j});
          }
          if(j.found>s.found){
            s.found=j.found;
            if(j.found===1||s.phase>=2&&j.found===2){
              const u=g.byId[j.owner];
              addZone(g,{s:b.id,kind:'circle',x:u.x,y:u.y,r:g.heroic?82:68,t:2.35,n:'镜片残像',dmg:1200*b.pow});
              s.stats.glass=(s.stats.glass||0)+1;
            }
          }
        }break;
      case 'nt_rider':{
        const q=g.rideQuest;
        if(q?.phase==='grave'&&q.danger&&q.danger!==s.lock){
          s.lock=q.danger;
          if(++s.volley%3===1){
            // 锁魂封住带队者原位，横向骑阵在一秒后扫过另一人。墓园内不使用旧演武场的边界。
            const u=g.party.find(p=>p.alive&&!isTank(g,p)&&p!==g.player&&dist(p,q.danger)>130)||g.player;
            addZone(g,{s:b.id,kind:'line',x:4230,y:u.y,a:0,len:1420,w:g.heroic?142:120,t:3.5,n:'亡骑横贯',dmg:1830*b.pow});
            mark(g,s,'ride','亡骑横贯 · 离开红圈再躲横线',3.5,{y:u.y});
          }
        }break
      }
      case 'nt_siren':
        if(j?.kind==='hush'&&j!==old){
          // 青圈给施法者留次数，另由两位治疗轮流领唱。其余人要靠近接唱。
          const u=g.heals.filter(p=>p.alive)[s.stats.song%2]||g.heals.find(p=>p.alive)||bpLeader(g);
          if(u)mark(g,s,'song','接唱 · 进金圈仍限三声',6.2,{u,z:u,r:g.heroic?124:149});
        }break;
      case 'nt_king':
        if(j?.kind==='king'&&j!==old){
          // 影卫被立即打断也会留下封印，副坦截住飞向王座的星火，进圈者共同承伤。
          const q=g.byId[j.guard],z={x:q.x,y:q.y};
          mark(g,s,'seal','破印 · 副坦截星火',g.heroic?4.35:4.8,{z,r:s.clock?92:86,guard:j.guard});
        }break;
    }
  }
  function resolve(g,b,n,s,a){
    const name=rules[b.mob][2],late=s.phase-1;
    let failed=false,pct=.68+.05*late+(g.heroic?.055:0);
    switch(a.k){
      case 'stone':{
        const near=liveP(g).filter(u=>(!s.clock||!isTank(g,u))&&dist(u,a.z)<=a.r);
        if(s.clock&&near.length+1<a.need)ntFaultWave(g,'terror','碎岩分摊缺员');
        failed=near.length<a.need;
        for(const u of near)hit(g,b,u,.72/near.length,'碎岩分摊');
        break
      }
      case 'wolf':
        for(const u of liveP(g))if(u!==a.u&&dist(u,a.u)<=a.r){
          failed=true;hit(g,b,u,.27,'月痕溅射')
        }
        if(s.clock&&a.u.alive){
          addZone(g,{s:b.id,kind:'circle',x:a.u.x,y:a.u.y,r:106,t:2.4,n:'残月追猎',dmg:Math.round(a.u.hpMax*.72)});
          khCall(g,'moonStep','月痕已落 · 离开旧印')
        }
        if(failed)bridgeCallPack(g,b,n,1);
        break;
      case 'blood':
        for(const id of a.ids){
          const u=g.byId[id];
          if(!u?.alive||u.hp<u.hpMax*(g.heroic?.8:.7)){
            failed=true;
            if(!s.clock||!u?.alive)NT_MANOR.feed(b,n.manor,12);
            else{
              s.support??={kind:'blood',ids:[],at:g.t+2.8,text:'补救 · 抬到八成'};
              s.support.ids.push(u.id)
            }
          }
          hit(g,b,u,.19,'逆流撕咬')
        }
        pct=Math.min(.83,pct+.035*a.miss);
        break;
      case 'mirror':
        failed=a.j.found<3;break;
      case 'ride':
        failed=liveP(g).some(u=>Math.abs(u.y-a.y)<(g.heroic?71:60));
        if(s.clock&&g.rideQuest?.phase==='grave'){
          const u=liveP(g).sort((v,w)=>Math.abs(w.y-a.y)-Math.abs(v.y-a.y))[0];
          if(u){
            addZone(g,{s:b.id,kind:'line',x:4230,y:u.y,a:0,len:1420,w:120,t:2.75,n:'亡骑回马',dmg:Math.round(u.hpMax*.75)});
            khCall(g,'riderTurn','回马封路 · 避开第二道横线')
          }
        }
        break;
      case 'song':
        for(const u of liveP(g)){
          const out=!isTank(g,u)&&dist(u,a.z)>a.r;
          if(out)failed=true;
          hit(g,b,u,isTank(g,u)?.32:pct*.70+(out?.23:0),name)
        }
        if(s.clock&&(!a.u.alive||liveP(g).filter(u=>!isTank(g,u)&&dist(u,a.z)<=a.r).length<4)){
          ntFaultWave(g,'note','接唱不足四人');failed=true
        }
        pct=0;break;
      case 'seal':{
        const inside=liveP(g).filter(u=>dist(u,a.z)<=a.r);
        failed=!inside.some(u=>isTank(g,u)&&(!s.clock||b.target!==u.id||g.tanks.filter(p=>p.alive).length===1));
        if(failed&&s.clock){
          s.support={kind:'seal',t:g.t,at:g.t+3.2,z:a.z,r:94,text:'补截 · 一坦或三人'};
          khCall(g,'starReturn','星火归座 · 一坦或三人补截',-1)
        }
        for(const u of inside)hit(g,b,u,(g.byId[a.guard]?.alive?.50:.35)/inside.length,'截星');
        break
      }
    }
    if(failed)s.stats.failed++;
    // 漏片按片数在拾取结束时扣血。失败照常记入统计，镜裂只打自身的团伤。
    if(pct)pulse(g,b,pct+(failed&&a.k!=='mirror'?.17:0),name);
    if(s.phase>=2)s.echo={at:g.t+1.6,repeat:s.phase===3&&a.k!=='song'};
  }
  function tick(g,b,n,s,old){
    s.phase=Math.max(s.phase,b.hp<=b.hpMax*.30?3:b.hp<=b.hpMax*.65?2:1);
    if(b.mob==='nt_king')n.stage=s.phase;
    if(b.mob==='nt_rider'&&g.rideQuest){
      const q=g.rideQuest;
      if(q.phase==='run'||s.clock&&['break','fall'].includes(q.phase)){
        s.crush=null;s.next=g.t+6;
        if(s.clock){s.trial=s.support=s.event=s.echo=null;s.clock.cool=g.t+4}
        return
      }
      if(q.phase==='grave')n.stage=b.hp<=b.hpMax*.25?3:2;
    }
    trigger(g,b,n,s,old);
    if(s.clock)ntCourtSupport(g,b,n,s,hit);
    if(g.state!=='play')return;
    if(s.event&&g.t>=s.event.at){
      const a=s.event;s.event=null;
      resolve(g,b,n,s,a);
    }
    if(s.echo&&g.t>=s.echo.at){
      pulse(g,b,g.heroic?.33:.29,'余震');
      s.echo=s.echo.repeat?{at:g.t+1.6}:null;
    }
    if(g.state!=='play')return;
    if(s.clock){
      ntCourtPressure(g,b,n,s,hit);
      if(g.state!=='play'||s.trial)return
    }
    // 重击先锁当下承伤者，留出减伤与预读窗口。每轮机制可能与重击同时出现。
    if(g.t>=s.next&&!s.crush){
      const u=g.byId[b.target],tank=u?.alive&&isTank(g,u)?u:g.tanks.find(p=>p.alive);
      if(!tank)return;
      s.crush={u:tank,at:g.t+2.7};
      s.next=g.t+(s.phase===1?25:s.phase===2?21:17);
      if(n.hero!=='dps')khCall(g,'night'+n.b,rules[b.mob][1]+' · 照看'+tank.name);
    }
    if(s.crush&&g.t>=s.crush.at){
      hit(g,b,s.crush.u,.69+.055*s.phase+(g.heroic?.045:0),rules[b.mob][1]);
      s.crush=null;s.stats.crush++;
    }
  }
  function duty(g,b,n,u){
    if(n.court?.clock){
      const result=ntCourtAide(g,b,n,n.court,u)||ntCourtAssistStep(g,b,n,n.court,u);
      if(result)return result
    }
    const a=n.court?.event;
    if(!a)return 0;
    const intercept=a.k==='seal'&&isTank(g,u)&&((n.court.clock?b.target!==u.id:u!==g.tank)||g.tanks.every(p=>p===u||!p.alive));
    if(!intercept&&!(a.k==='stone'&&!isTank(g,u)||a.k==='wolf'&&u===a.u||a.k==='song'&&u!==a.u&&!isTank(g,u)))return 0;
    const r=ntReacts(g,u,a);if(r.forgot||g.t<a.t+r.late)return 0;
    if(dist(u,a.z)<(a.k==='wolf'?19:a.r*.81))return dutyStand(g,u);
    return ntWalkTo(g,u,a.z,a.k==='wolf'?12:a.r*.55)
  }
  function ground(c,g,n,b){
    const s=n.court,a=s.event;
    if(s.clock){ntCourtDrawTrial(c,g,s);ntCourtDrawStep(c,g,s)}
    if(a?.z){
      const spread=a.k==='wolf',z=spread?a.u:a.z;
      const color=spread?'#ff765e':'#ffe08c';
      ntDisk(c,z,a.r,color,spread?'#ed3e3433':'#e9b43333',3);
      ntDisk(c,z,a.r*clamp((a.at-g.t)/(a.at-a.t),0,1),color,null,1.6);
      if(a.k==='seal'){
        const [x,y]=W2S(z.x,z.y),[X,Y]=W2S(b.x,b.y);
        c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle='#ffc860';c.lineWidth=2;c.stroke();
      }
    }
    if(a?.k==='blood')for(const id of a.ids){
      const u=g.byId[id];if(!u?.alive)continue;
      const ready=u.hp>=u.hpMax*(g.heroic?.8:.7),color=ready?'#77f9c9':'#ff799d';
      ntDisk(c,u,36,color,null,3);
      const [x,y]=W2S(u.x,u.y);
      txt(c,ready?'已止血':'逆流',x,y+19,'bold 11px '+FONT,color,'center',3);
    }
    if(s.crush?.u.alive){
      ntDisk(c,s.crush.u,34,'#ff9877',null,3);
      const [x,y]=W2S(s.crush.u.x,s.crush.u.y);
      txt(c,rules[b.mob][1]+' '+Math.max(0,s.crush.at-g.t).toFixed(1),x,y-44,'bold 11px '+FONT,'#ffe1bc','center',3);
    }
  }
  for(const [id,[limit]] of Object.entries(rules)){
    MOB[id].enrage=limit;
    const area=NT_PLANS[id].area,base={...area};
    const plan=NT_PLANS[id],previousHeal=plan.heal;
    plan.heal=(g,b,s,src,tg,val,opt)=>ntCourtHeal(g,b,tg,previousHeal?.(g,b,s,src,tg,val,opt)??val);
    area.start=(g,b,n)=>{
      base.start(g,b,n);
      if(g.crown)n.court={phase:1,next:g.t+10,volley:0,stats:{crush:0,failed:0,song:0}};
      if(n.court&&g.heroic)n.court.clock=khRaidSequence(g,[.81,.52,.24],14,27)
    };
    area.tick=(g,b,n,dt)=>{
      const old=n.cast;
      base.tick(g,b,n,dt);
      if(n.court&&b.alive&&g.state==='play'&&g.night===n)tick(g,b,n,n.court,old)
    };
    area.duty=(g,b,n,u,crew)=>duty(g,b,n,u)||base.duty?.(g,b,n,u,crew);
    area.ground=(c,g,n,b,t)=>{
      base.ground?.(c,g,n,b,t);
      if(n.court)ground(c,g,n,b)
    };
    area.status=(g,b,n)=>{
      const s=n.court;
      if(s?.trial?.cover)return khLastTankHint(s.trial,g.t);
      if(s?.trial?.failed)return s.trial.rescue+' · 连震 '+s.trial.strikes+'/3';
      if(s?.support)return s.support.text+' '+Math.max(0,s.support.at-g.t).toFixed(1)+'秒';
      if(s?.trial)return s.trial.name+' · '+s.trial.hint;
      if(s?.event?.k==='mirror'){
        const j=s.event.j;
        if(n.cast===j&&g.t<j.until)return '离开残像 · 拾片 '+j.found+'/3 · '+Math.ceil(j.until-g.t)+'秒';
        return '镜裂 · 抬满团血 '+Math.max(0,s.event.at-g.t).toFixed(1)+'秒'
      }
      if(s?.event)return s.event.text+' '+Math.max(0,Math.ceil(s.event.at-g.t))+'秒';
      if(s?.echo)return '余震 · '+Math.max(0,s.echo.at-g.t).toFixed(1)+'秒';
      if(s?.crush)return rules[id][1]+' · '+s.crush.u.name+' '+Math.max(0,Math.ceil(s.crush.at-g.t))+'秒';
      return base.status?.(g,b,n)||n.title
    }
  }
})();
