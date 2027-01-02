/* @include raid/cadence.js */
/* @include raid/sky-relay.js */
// 幽都狱、天倾墟。沿用每一场自己的先手招式，在真实动作结束或场上目标出现时发动追招。
// 每次战斗状态只挂在 g.bp 上；没有跨地图的时钟，不更改地图、仇恨、挑战与周锁。
const KH_LAND_BEATS={
  t_fei:['孢潮','黑土正在喷发，离开枯地。连片黑土越多，全队承受的疫伤越重。','裂蹄'],
  t_taowu:['铁桩回弹','铁桩绷断时碎石溅向后排，避开落点。残留铁链会加强震击。','断脊'],
  t_tuo:['回鼓','最后一拍结束，迅速离开余音落点。半血后还要躲一次跟拍。','沉鼓'],
  t_qiongqi:['嗅血','分摊完立即散开，贪食者脚下会炸出血雾。','饥爪'],
  t_lei:['羽烬','落岛后避开燃烧的落点，别站着等下一次振翅。','穿云喙'],
  t_hundun:['窍震','破窍后立刻散开，别让耳鸣追到人群。每多打开一窍，震波更重。','碎岳'],
  t_yong:['蒸泉','有水的泉眼能挡住蒸汽。焦渴越高，阵外受到的烫伤越重。','烈喙'],
  t_taotie:['空腹震','胃结出现时外场进金圈护住治疗，腹内仍先打胃结。','噬盾'],
  tq_xiqu:['踏林','冲锋后崩石飞向后排，躲出落点，被撞倒的树旁也有余震。','挑角'],
  tq_kunpeng:['潮汐回卷','退浪后让开岸边落水点，展翅时站对翅膀比躲水花优先。','裂浪'],
  tq_xiangliu:['毒脉','封颈与断歌优先，喷发前再离开毒血。留在场上的断颈会加强全团毒伤。','蛇牙'],
  tq_chen:['逆流滩','回流结束后离开旧影落点。每倒下一祝，波及的位置就多一处。','水锤'],
  tq_zhurong:['熔核余烬','熔核出现时避开余烬，尽快借炎吐清核。剩余熔核会增加全团火伤。','熔锤'],
  tq_ge:['护旗','单挑时其余队员在决斗圈外集合护旗，决斗者只管拆招。','斩甲'],
  tq_chiyou:['兵冢伏兵','夺兵的空档才来，离开箭雨落点。捅碎的兵器越多，箭雨越轻。','破军'],
  tq_gonggong:['倒灌','撞柱后靠内圈集合挡住洪流，末段还能缓解水压。石柱断裂时，先上石墩避浪。','决堤']
};
(()=>{
  const {alive,pt,near,walk,circle,label,line}=tqPlanKit;
  const valid=u=>alive(u)&&!u.belly;
  function hurt(g,b,u,k,n){
    if(g.state!=='play'||!valid(u))return;
    // 此处采用减伤前的生命比例，不能再乘一次通用团本倍率。
    raidHit(g,b,u,k/(b.khRaidTune?.[2]||1),n)
  }
  function partyHit(g,b,k,n){
    for(const u of g.party)hurt(g,b,u,isTank(g,u)?k*.64:k,n)
  }
  const point=(g,p)=>{const v={x:p.x,y:p.y,r:18};clampB(g,v);return v};
  function plant(g,b,s,q,spots){
    // 由实际落点决定覆盖范围。站在同一点只生成一枚，踩重叠处也只算一次失误。
    for(const p of spots)if(p&&!q.points.some(v=>dist(p,v)<48))q.points.push(point(g,p));
    if(!q.points.length)q.points=[point(g,b)];
  }
  function begin(g,b,s,a,old){
    const team=g.party.filter(valid);
    const rear=team.filter(u=>!isTank(g,u)).sort((u,v)=>dist(v,b)-dist(u,b));
    if(!rear.length)return;
    const aim=rear[a.stats.cast%rear.length];
    const q={name:KH_LAND_BEATS[s.id][0],start:g.t,at:g.t+(g.heroic?2.8:3.3),points:[],r:90,avoid:true,jobs:new Map()};
    const splash=(n=2)=>rear.slice(0,n+(a.phase===3?1:0));
    const ring=(p,r,n)=>{
      q.r=r;q.need=n;q.avoid=false;q.points=[point(g,p)];q.at=g.t+4.7;
    };
    switch(s.id){
      case 't_fei':{
        const dead=s.fields.filter(f=>f.dead);
        q.plus=Math.min(.18,dead.length*.018);q.r=100;
        plant(g,b,s,q,dead.length?dead.slice(-3):[aim]);break
      }
      case 't_taowu':
        q.plus=s.posts.filter(v=>!v.broken).length*.035;
        plant(g,b,s,q,[...splash(1),...s.posts.filter(v=>v.broken).slice(-2)]);break;
      case 't_tuo':
        q.repeat=b.hp<=b.hpMax*.5;plant(g,b,s,q,splash());break;
      case 't_qiongqi':
        plant(g,b,s,q,[...rear.filter(u=>s.fed[u.id]>g.t).slice(0,3),aim]);break;
      case 't_lei':
        q.r=78;plant(g,b,s,q,old.wind?.islands||splash());break;
      case 't_hundun':
        q.plus=Object.keys(s.open).length*.04;plant(g,b,s,q,[...splash(1),aim]);break;
      case 't_yong':{
        const wells=s.wells.filter(v=>v.left>0);
        if(wells.length){q.r=108;q.avoid=false;q.water=true;q.points=wells.map(v=>point(g,v));q.at=g.t+4}
        else plant(g,b,s,q,splash());
        break
      }
      case 't_taotie':
        ring(g.heals.find(valid)||aim,124,g.heroic?3:2);break;
      case 'tq_xiqu':
        plant(g,b,s,q,[...splash(),old.ram?.to]);break;
      case 'tq_kunpeng':
        q.r=s.flying?66:104;plant(g,b,s,q,s.flying?[aim]:splash());break;
      case 'tq_xiangliu':
        q.r=68;plant(g,b,s,q,[...s.necks.slice(0,2),aim]);break;
      case 'tq_chen':
        plant(g,b,s,q,splash(1+s.lost.size));break;
      case 'tq_zhurong':
        q.r=75;plant(g,b,s,q,[...g.m7.cores,aim]);break;
      case 'tq_ge':{
        // 旗位在决斗圈的对面，保证两圈不相交。
        const p=pt(b.arena,datan2(b.arena.y-s.duel.y,b.arena.x-s.duel.x),Math.max(300,b.arena.r*.58));
        ring(p,126,g.heroic?4:3);q.skip=s.duel?.id;break
      }
      case 'tq_chiyou':
        q.plus=Math.max(0,3-s.taken.size)*.03;plant(g,b,s,q,splash());break;
      case 'tq_gonggong':{
        // 让集合点沿内圈朝本次落点转动。治疗进圈后仍能照顾柱前的坦克。
        const v=b.arena,dir=datan2(b.y-v.y,b.x-v.x);
        ring(g.heroic?pt(v,dir,Math.min(140,dist(v,b))):v,175,g.heroic?4:3);
        if(g.heroic){
          // 优先让靠近金圈的人处理，留一个替补。剩余近战不必跟着来回跑。
          const cost=u=>dist(u,q.points[0])+(CLS[u.cls].auto?.melee?65:0);
          q.shelter=team.filter(u=>u!==g.tank).sort((u,w)=>cost(u)-cost(w)).slice(0,q.need+1)
        }
        break
      }
    }
    const action=q.water?'进泉雾':q.avoid?'离开红圈':q.need+' 人进金圈';
    khCall(g,'landBeat',q.name+' · '+action);
    a.event=q;a.stats.cast++;
  }
  function resolve(g,b,s,a,q){
    const team=g.party.filter(valid).filter(u=>u.id!==q.skip);
    const on=u=>q.points.some(p=>dist(p,u)<=q.r);
    const before=a.stats.hit;
    const n=team.filter(on).length,miss=q.need&&n<q.need;
    let k=.19+.035*a.phase+(g.heroic?.045:0)+(q.plus||0);
    if(s.id==='tq_xiangliu')k+=Math.min(.15,s.necks.length*.055);
    if(s.id==='tq_zhurong')k+=Math.min(.18,g.m7.cores.length*.06);
    if(a.sky&&q.need&&!miss){
      if(s.id==='tq_ge')s.bannerUntil=g.t+28;
      if(s.id==='tq_gonggong')s.drained=g.t+17
    }
    if(s.id==='tq_gonggong'&&q.need&&!miss&&s.ph===3)s.pressure=Math.max(0,s.pressure-.018);
    if(miss){a.stats.missed++;k+=.25;khCall(g,'landBreak',q.name+' · 人数不足',-1)}
    for(const u of team){
      const bad=q.avoid&&on(u),dry=q.water&&!on(u);
      if(bad||dry){a.stats.hit++;if(u===g.player)khReviewFault(g,s.id)}
      const extra=bad?.33:dry?.12+.02*Math.min(9,u.thirst||0):0;
      hurt(g,b,u,Math.min(.82,(isTank(g,u)?.58:1)*k+extra),q.name)
    }
    // 分摊满足人数，避圈或进泉最多两人失误。连胜时刷新时长，易伤不叠层。
    if(a.counter&&g.state==='play'){
      const c=a.counter,ok=!miss&&a.stats.hit-before<=2&&khMarchReady(g);
      if(ok){
        c.n++;
        if(c.n>=3){
          const duration=Math.min(25,15+(c.n-3)*5);
          c.until=g.t+duration;a.stats.openings=(a.stats.openings||0)+1;
          // 幽都的第五次和以后连续化解追招时，狱阵逆转。保留收尾和场地保护，不替玩家补刀。
          let recoil=0;
          if(g.ydRaid&&c.n>=5&&b.alive&&b.combat&&!b.reset&&!b.fly&&!s.belly&&!s.wind&&b.hp>.16*b.hpMax&&
             !g.yd?.twin&&!s.dig&&!s.wave&&!s.cast&&!s.drum&&!s.link&&!(b.vulnT>0)){
            const ward={id:0,team:1,kind:'trap',x:b.x,y:b.y,dmg:0};
            recoil=dealDmg(g,ward,b,Math.round(b.hpMax*.08),{raw:1,nocrit:1,khExtra:1,khWeapon:1,khN:'狱阵逆转'});
            if(recoil>0){
              a.stats.recoils=(a.stats.recoils||0)+1;
              ev(g,{k:'khCrossfire',t:b.id,v:recoil,recoil:true})
            }
          }
          khCall(g,'landCounter',q.name+(recoil>0?' · 狱阵逆转':'')+' · 破势'+duration+'秒',1)
        }else khCall(g,'landCounter',q.name+' · 反制 '+c.n+'/3',1)
      }else{c.n=0;c.until=0;khCall(g,'landCounter',q.name+' · 反制中断',-1)}
    }
    a.event=null;
    if(q.repeat){
      const p=team.find(u=>u===g.player)||team[0];
      if(p)a.event={name:'追鼓',start:g.t,at:g.t+2.6,points:[point(g,p)],r:100,avoid:true,jobs:new Map()}
    }
    if(a.phase>=2&&!q.repeat)a.echo={at:g.t+1.7,name:q.name+'余震',power:a.phase===2?.18:.26};
  }
  // 借用当前机制留下的空间与目标。时钟兜底只在没有冲突指令的空档触发。
  function follow(g,b,s,a,old){
    switch(s.id){
      case 't_fei':return s.rounds>0&&s.rounds%3===1&&g.t>=s.task?.at&&s.lastField!==s.task;
      case 't_taowu':return s.times.length>old.links||!s.post&&!g.r3.spread&&g.t>a.next;
      case 't_tuo':return old.drum&&!s.drum;
      case 't_qiongqi':return old.wave&&!s.wave;
      case 't_lei':return old.wind&&!s.wind;
      case 't_hundun':return old.dig&&!s.dig||!s.dig&&!s.cast&&g.t>a.next;
      case 't_yong':return s.wave&&s.next-g.t<20&&s.next-g.t>14;
      case 't_taotie':return !old.belly&&s.belly||s.phase===2&&!s.drum&&!s.wind&&g.t>a.next;
      case 'tq_xiqu':return old.ram&&!s.ram;
      case 'tq_kunpeng':return old.dive&&!s.dive||s.flying&&!s.shake&&g.t>a.next;
      case 'tq_xiangliu':return old.song&&!s.song;
      case 'tq_chen':return old.back&&!s.back;
      case 'tq_zhurong':return g.m7.cores.length&&s.core<21&&s.core>15;
      case 'tq_ge':return !old.duel&&s.duel;
      case 'tq_chiyou':return !s.fog&&!s.cart&&!(s.open>0)&&s.cd>6.5&&g.t>a.next;
      case 'tq_gonggong':return old.jump&&!s.jump&&!s.wave||old.wave&&!s.wave||!s.ram&&!s.jump&&!s.wave&&!s.roar&&g.t>a.next;
    }
  }
  function advance(g,b,s,a,old){
    const fraction=s.all?s.all.reduce((v,e)=>v+(alive(e)?e.hp:0),0)/s.all.reduce((v,e)=>v+e.hpMax,0):b.hp/b.hpMax;
    a.phase=Math.max(a.phase,fraction<=.33?3:fraction<=.68?2:1);
    // 腹内阶段结束时，清空仅针对原外场的招式，吐出的队员不吃上一波的判定。
    if(s.id==='t_taotie'&&old.belly&&!s.belly){
      a.event=null;a.echo=null;a.heavy=null;a.swing=Math.max(a.swing,g.t+4);
      if(a.cadence)a.cadence.deferred=null;
    }
    if(a.sky&&tqRelayTick(g,b,s,a,fraction,hurt))return;
    const c=a.cadence;
    if(c){
      // 场地题重叠时撤掉额外红圈和余震。落地、分摊或端水后再给完整预警。
      if(khYdBusy(g,b,s)&&a.event){
        if(!c.deferred)c.deferred={...old};
        a.event=null;a.echo=null;a.stats.skips++;
      }
      if((s.wind||s.drum||s.id==='t_qiongqi'&&s.wave)&&a.echo)a.echo=null;
      khYdComboTick(g,b,s,a,fraction,hurt);
      if(g.state!=='play')return;
      if(c.job||a.rupture||c.cool>g.t)return;
    }
    if(a.event&&g.t>=a.event.at)resolve(g,b,s,a,a.event);
    if(a.echo&&g.t>=a.echo.at){partyHit(g,b,a.echo.power,a.echo.name);a.echo=null}
    const trigger=!a.event&&g.t>a.rest&&follow(g,b,s,a,old);
    const busy=c&&(khYdBusy(g,b,s)||g.khDuty?.bolt||s.id==='t_yong'&&s.wave&&g.t<s.wave.at+8);
    if(c&&trigger&&!c.deferred)c.deferred=old;
    if(!a.event&&g.t>a.rest&&(c?c.deferred&&!busy&&!c.queue.length:trigger)){
      if(c){old=c.deferred;c.deferred=null;c.block=g.t+7}

      if(s.id==='t_fei')s.lastField=s.task;
      begin(g,b,s,a,old);a.next=g.t+28;a.rest=g.t+12;
    }
    if(c&&a.heavy&&(g.yd?.twin||s.wind||s.drum||s.id==='t_taowu'&&b.bc?.id==='gnaw')){
      a.heavy=null;a.swing=g.t+3;
    }
    if(a.heavy&&g.t>=a.heavy.at){
      hurt(g,b,a.heavy.u,.67+.047*a.phase+(g.heroic?.035:0),KH_LAND_BEATS[s.id][2]);
      a.stats.crush++;a.heavy=null
    }
    if(c&&(busy||c.queue.length&&g.t>=c.notBefore-4))return;
    if(a.sky&&(g.t<a.sky.cool||a.sky.queue.length&&g.t>=a.sky.notBefore-4))return;
    if(g.t<a.swing||a.heavy||b.stun>0||s.go||s.ram||s.duel||s.jump||s.drum||s.wind||s.dig||s.roar)return;
    const u=g.tanks.find(p=>valid(p)&&p.id===b.target)||g.tanks.find(valid);
    if(!u)return;
    a.heavy={u,at:g.t+2.85};a.swing=g.t+[0,25,22,18][a.phase];
    if(!a.event)khCall(g,'landHeavy',KH_LAND_BEATS[s.id][2]+khHeavySay(g,u,'护住'))
  }
  function duty(g,b,s,u,q){
    if(!q||!valid(u)||u.id===q.skip||u===g.tank||s.id==='tq_kunpeng'&&s.flying)return 0;
    if(!q.avoid){
      const p=near(u,q.points);
      if(!p||q.water&&(!u.thirst||s.carry[u.id]))return 0;
      if(dist(u,p)<=q.r*.78)return dutyStand(g,u);
      return walk(g,u,p,q.r*.63)
    }
    if(!q.points.some(p=>dist(p,u)<q.r+13))return 0;
    let to=q.jobs.get(u.id);
    if(!to){
      let best=Infinity;
      for(let i=0;i<16;i++){
        const p=point(g,pt(u,i*TAU/16,q.r+41));
        let cost=dist(p,u)+dist(b,p)*.16;
        for(const z of q.points)cost+=8*Math.max(0,q.r+18-dist(p,z));
        if(s.id==='t_fei'&&ydFeiCover(s,p,14,true))cost+=400;
        if(cost<best){best=cost;to=p}
      }
      q.jobs.set(u.id,to)
    }
    return walk(g,u,to,9)
  }
  for(const id of Object.keys(KH_LAND_BEATS)){
    const plan=KH_PLANS[id],prev={...plan};
    plan.init=function(g,b,s){
      prev.init?.(g,b,s);
      if(!g.ks&&g.raid&&(g.dgId==='youdu'||g.dgId==='tianqing'))
        s.landPlan={rest:g.t+3,next:g.t+18,swing:g.t+9,phase:1,stats:{cast:0,hit:0,crush:0,missed:0}}
      if(s.landPlan&&g.landForces&&g.heroic&&g.landPace==='bold')s.landPlan.counter={n:0,until:0};
      if(s.landPlan&&g.heroic&&g.dgId==='tianqing'&&TQ_RELAY[id]){
        s.landPlan.sky=khRaidSequence(g,[.81,.53,.24],14,26);
        Object.assign(s.landPlan.stats,{combos:0,relay:0,breach:0,covered:0,saved:0,unresolved:0,backups:0,ward:0})
      }
      if(s.landPlan&&g.heroic&&g.dgId==='youdu'&&KH_YD_CADENCE[id]){
        s.landPlan.cadence=khRaidSequence(g,[.81,.52,.24],14,26);
        Object.assign(s.landPlan.stats,{combos:0,skips:0});
      }
    };
    plan.tick=function(g,b,s,dt){
      const a=s.landPlan;
      if(!a)return prev.tick?.(g,b,s,dt);
      const {wind,drum,ram,duel,wave,song,back,belly,dive,fog,jump,dig}=s;
      const links=s.times?.length;
      prev.tick?.(g,b,s,dt);
      if(g.bp===s&&b.alive&&g.state==='play')advance(g,b,s,a,{wind,drum,ram,duel,wave,song,back,belly,dive,fog,jump,dig,links});
    };
    // 先应用原有的首领保护和场景限制；反射伤害不重复结算易伤。
    plan.damage=function(g,b,s,src,tg,v,opt){
      const n=prev.damage?.(g,b,s,src,tg,v,opt)??v;
      const c=s.landPlan?.counter;
      if(!c||c.until<=g.t||src?.team!==0||opt?.khEcho||tg?.reset||!tg?.combat)return n;
      return tg===b||s.all?.includes(tg)?n*1.30:n
    };
    plan.heal=function(g,b,s,src,tg,v,opt){
      const earned=prev.heal?.(g,b,s,src,tg,v,opt)??v;
      if(s.landPlan?.sky)return tqRelayHeal(g,s,tg,earned);
      return s.landPlan?.cadence?ydRelayHealing(g,s,tg,earned):earned
    };
    plan.task=function(g,b,s,u){return prev.task?.(g,b,s,u)||s.landPlan?.event||s.landPlan?.sky?.job};
    plan.duty=function(g,b,s,u){
      const q=s.landPlan?.event;
      if(s.landPlan?.sky?.job){
        const job=tqRelayAI(g,b,s,u);
        if(job)return job
      }
      const j=s.landPlan?.cadence?.job,f=s.landPlan?.rupture;
      const r=j?.relay||f?.r,locked=j?.tank||f?.from;
      if(f&&(r.swap||r.mode==='pair')&&!isTank(g,u)&&ydRelayValid(u)&&!s.dig&&!s.wind&&!s.drum&&!g.yd?.twin&&!g.r3.spread){
        const tanks=g.tanks.filter(ydRelayValid);
        if(tanks.length===1){
          const tank=tanks[0],drum=id==='t_tuo';
          // 单坦时叫最近的三名输出，护鼓还需一名治疗。只负责跑位，能否站稳由原碰撞与计时判断。
          if(!f.cover||f.cover.some(v=>!ydRelayValid(v))){
            const near=g.party.filter(v=>!isTank(g,v)&&ydRelayValid(v)).sort((v,w)=>dist(v,tank)-dist(w,tank));
            const healer=drum&&near.find(v=>g.heals.includes(v));
            f.cover=near.filter(v=>v!==healer).slice(0,3);
            if(healer)f.cover.push(healer);
          }
          if(f.cover.includes(u))return dist(u,tank)<59?dutyStand(g,u):walk(g,u,tank,48);
        }
      }
      if(r&&ydRelayValid(locked)&&(!j||g.t>j.strike-.5)){
        if(r.mode==='pair'&&u===r.other&&!s.wind&&!g.yd?.twin&&dist(u,locked)>76)return walk(g,u,locked,55);
        if(r.blind&&!s.dig&&!s.cast&&!s.open.eye){
          if(u===r.other)return walk(g,u,b,b.r+u.r+1);
          if(u===locked&&dist(u,b)<b.r+62)return walk(g,u,pt(b,datan2(u.y-b.y,u.x-b.x),b.r+75),8)
        }
      }
      // 避柱、避浪和水涡优先，平时的逆流站位让给集合。
      if(q&&id==='tq_gonggong'){
        if(!s.ram&&!s.wave&&(!s.eddy||dist(u,s.eddy)>s.eddy.r+8)){
          // 分工不能替代实际进圈。若有人倒地或最后两秒仍缺人，其余队员照常补位。
          if(q.shelter&&!q.shelter.includes(u)&&q.shelter.filter(valid).length>=q.need&&
            (q.at>g.t+2||g.party.filter(v=>valid(v)&&dist(v,q.points[0])<=q.r).length>=q.need))
            return prev.duty?.(g,b,s,u)||0;
          return duty(g,b,s,u,q)||prev.duty?.(g,b,s,u)
        }
      }
      return prev.duty?.(g,b,s,u)||duty(g,b,s,u,q)
    };
    plan.ground=function(c,g,b,s,t){
      prev.ground?.(c,g,b,s,t);
      tqRelayPaint(c,g,b,s,s.landPlan,true);
      const a=s.landPlan,q=a?.event;
      if(q)for(const p of q.points){
        const col=q.avoid?'#ff8568':q.water?'#82e4ec':'#ffda7a';
        circle(c,p,q.r,col,q.avoid?'#cf372334':q.water?'#28b5c32d':'#eca62734',2);
        circle(c,p,q.r*clamp((g.t-q.start)/(q.at-q.start),0,1),col,null,1.5);
      }
      const job=a?.cadence?.job;
      if(a?.rupture&&(a.rupture.r.mode==='pair'||a.rupture.r.swap)){
        const alive=g.tanks.filter(ydRelayValid);
        if(alive.length===1){
          circle(c,alive[0],65,'#ffdd91','#fed0523a',3);
          if(id==='t_tuo'){
            const now=g.party.filter(v=>!isTank(g,v)&&ydRelayValid(v)&&dist(v,alive[0])<=65);
            const t=a.rupture.hold;
            label(c,alive[0],now.length+'/4 '+(now.some(v=>g.heals.includes(v))?'稳住 '+Math.max(0,1.2-(t==null?0:g.t-t)).toFixed(1):'缺治疗'),'#ffedb8',-48)
          }
        }
      }
      if(job&&!job.struck&&valid(job.tank))bpFootRing(c,job.tank,26,'#ff7651',4,clamp((job.strike-g.t)/5,0,1));
      if(a?.heavy&&valid(a.heavy.u))bpFootRing(c,a.heavy.u,21,'#ff6045',4,clamp((a.heavy.at-g.t)/2.85,0,1))
    };
    plan.draw=function(c,g,b,s,t){
      prev.draw?.(c,g,b,s,t);
      tqRelayPaint(c,g,b,s,s.landPlan,false);
      const a=s.landPlan,q=a?.event;
      if(q)for(const p of q.points){
        const time=Math.max(0,q.at-g.t).toFixed(1),n=q.need?g.party.filter(u=>valid(u)&&u.id!==q.skip&&dist(u,p)<=q.r).length:0;
        label(c,p,q.name+' '+(q.need?n+'/'+q.need+' ':'')+time,q.avoid?'#ffbc9a':'#fff4ae',-q.r*VIEW.z*KY-3);
      }
      const job=a?.cadence?.job;
      // 机制预警优先，空档再显示剩余破势时间。
      if(a?.counter?.until>g.t&&!q&&!job&&!a.sky?.job&&!a.rupture&&!a.loose&&
          !s.wind&&!s.wingFault&&!s.dig&&!s.belly&&!s.cast&&!s.duel&&!b.fly)
        label(c,b,'破势 '+Math.ceil(a.counter.until-g.t)+'秒','#9eead8',-94);
      if(id==='t_lei'&&s.wingFault&&!s.wind&&!job&&!a?.rupture)label(c,b,'羽阵 1/2 · 再错崩塌','#ffc078',-72);
      if(a?.loose)label(c,b,'失控横扫 '+Math.max(0,a.loose.next-g.t).toFixed(1),'#ff8568',-105);
      if(a?.rupture)label(c,b,a.rupture.rescue+' '+Math.max(0,a.rupture.at-g.t).toFixed(1),'#ff967b',-83);
      if(job){
        const r=job.relay;
        if(r&&!r.done&&valid(job.tank)){
          const who=r.swap&&r.other?.alive&&b.target===r.other.id?'已接手':r.swap&&!r.other?.alive?(s.id==='t_tuo'?'四人含治疗靠坦':'三人靠坦'):r.note;
          label(c,job.tank,(g.t>=job.at-1.1&&g.t<job.strike+1.25&&!['t_fei','t_yong','t_taotie'].includes(id)?'减疗 · ':'')+who+' '+Math.max(0,r.at-g.t).toFixed(1),'#9ef1fb',29)
        }
        const cue=job.beat===0?KH_YD_CADENCE[id][0]+' '+Math.max(0,job.at-g.t).toFixed(1):'余波 '+Math.max(0,job.next-g.t).toFixed(1);
        if(job.beat<=KH_YD_CADENCE[id][4])label(c,b,cue,'#ffe4a3',-75);
        if(!job.struck&&valid(job.tank))label(c,job.tank,KH_LAND_BEATS[id][2]+' '+Math.max(0,job.strike-g.t).toFixed(1),'#ffb899',-52)
      }
      if(a?.heavy&&valid(a.heavy.u))label(c,a.heavy.u,KH_LAND_BEATS[id][2]+' '+Math.max(0,a.heavy.at-g.t).toFixed(1),'#ffb393',-49)
    };
  }
})();
