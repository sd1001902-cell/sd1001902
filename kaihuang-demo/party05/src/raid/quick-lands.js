// 幽都狱、天倾墟只读当前场上对象。倒计时以游戏时钟为准，不取下一轮随机结果。
// 返回 true 仅表示当前站位已由机制分组，普通队形令不可把几个小队重新拉到一处。
function khQuickLands(g,b,id,offer){
  const s=g.bp,a=s?.landPlan;
  if(!s||!a||s.id!==id||!b)return false;
  const t=g.t,p=g.player,me=s.boss||b;
  const outside=u=>u.alive&&!u.belly&&!(u.swal>0);
  const focus=(key,label,hint,target,end,token=target,urgent=true)=>{
    if(target?.alive&&target.combat&&!target.reset&&!target.m7down&&(!end||end>t))
      offer({key,kind:'focus',label,hint,target,end,token,priority:urgent?87:53,urgent})
  };
  const guard=(hint,end,token)=>{
    if(end>t&&end<=t+3.2)offer({key:'landGuard',kind:'guard',label:'开启团减',hint,end,token,priority:72})
  };
  const burst=(hint,end,token)=>{
    if(end>t+.6)offer({key:'landBurst',kind:'burst',label:'全力爆发',hint,end,token,priority:51})
  };
  const expose=(hint,token=s.rounds)=>{
    if(me.vulnK>1&&me.vulnT>0)burst(hint,t+me.vulnT,token)
  };
  // 已补齐也保留同一事件，供执行中的队员守到判定。不能跨内外场、拉坦或挤占其他分队的名额。
  function fill(key,label,hint,token,end,z,r,need,have,pool,heal=false,stayUntil=end){
    if(!z||p.belly||!(end>t)||!(need>0))return;
    const valid=u=>u!==p&&u.kind==='bot'&&outside(u)&&!isTank(g,u)&&pool.includes(u);
    const players=pool.filter(u=>valid(u)&&dist(u,z)>r);
    offer({key,kind:'fill',label,hint,end,stayUntil,token,priority:91,
      fill:{x:z.x,y:z.y,anchor:z,r,need,have,players,heal,valid}})
  }
  if(p.belly){
    if(id==='t_taotie'&&p.belly===s.belly)focus('gut','集火胃结','入腹',s.belly.mob,s.belly.end);
    return true
  }
  const q=a.sky?.job||a.cadence?.job;
  if(q)guard(q.name||KH_YD_CADENCE[id]?.[0],a.sky?q.strike-.21:q.at,q);
  if(a.loose)guard('失控横扫',a.loose.next,a.loose);
  const f=a.rupture,drum=id==='t_tuo';
  const rescue=a.sky&&q?.broken&&q.mode!=='stay'?q:f&&(drum||f.r.mode==='pair')?f:null;
  if(rescue){
    const front=g.tanks.filter(outside);
    if(front.length===1){
      const tank=front[0],r=f?65:76,need=drum?4:3;
      const near=g.party.filter(u=>outside(u)&&!isTank(g,u)&&dist(u,tank)<=r);
      const heal=drum&&!near.some(u=>g.heals.includes(u));
      // 三震已经开始时以本次承伤时刻为限。第一震前须先站满 1 秒。
      const end=f?f.at:q.cover?.waves?q.cover.next:q.until;
      fill('landCover','紧急补位',heal?'缺一治疗':drum?'护鼓':'靠坦替挡',rescue,end,tank,r,need,
        heal?Math.min(need-1,near.length):near.length,g.party,heal,
        !f&&q.cover?.waves?end+(2-q.cover.waves)*1.05:end);
      return true
    }
  }
  const e=a.event;
  if(e?.need&&!e.avoid&&!s.wave&&!s.ram&&e.skip!==p.id){
    const z=e.points[0],team=g.party.filter(u=>outside(u)&&u.id!==e.skip);
    const have=team.filter(u=>dist(u,z)<=e.r).length;
    // 旗位、倒灌和外场空腹震都按真实圈内人数判定。给原分工先走一段，不在亮圈第一帧催促。
    if(t-e.start>=1.1)fill('landRing','紧急补位',e.name,e,e.at,z,e.r,e.need,have,team)
  }
  if(!g.heroic&&e?.avoid&&a.phase>=2)guard(e.name,e.at,e);
  switch(id){
    case 't_fei':
      if(s.purge){
        if(!s.clean?.length||g.party.filter(u=>outside(u)&&u!==g.tank&&!s.clean.some(z=>dist(z,u)<=z.r)).length>=3)
          guard('瘟风',s.purge.at,s.purge);
        return true
      }
      expose('疫云易伤',a.phase);break;
    case 't_taowu':
      if(s.link)focus('chain','击碎铁链',s.post?.ward==='bones'?'蓝链护坦':s.post?.ward==='roar'?'金链护团':'绷紧',s.link,
        s.post?.left!=null?t+s.post.left:undefined,s.post);
      else expose('断链易伤');
      return !!g.r3?.spread;
    case 't_tuo':{
      if(s.brood){
        let first,at=Infinity;
        for(const v of s.brood.team)if(v.alive){
          const eta=Math.max(0,(dist(v,me)-me.r-v.r-10)/v.spd)+(v.stun||0);
          if(eta<at){first=v;at=eta}
        }
        if(first)focus('brood','截住小鼍','回巢',first,t+Math.max(.1,at),s.brood)
      }else expose('鼓腹易伤');
      return !!s.drum
    }
    case 't_qiongqi':{
      const w=s.wave;
      const v=s.chase?.team.filter(v=>v.alive).sort((u,v)=>u.huntAt-v.huntAt)[0];
      if(v)focus('hunt','集火狡',s.chase.fly?'腾空':'追兵',v,v.huntAt);
      // 以真实判定区分换边者和吃肉者。不能把另一圈的人抽走。
      if(w?.parties&&!w.relayAt&&w.end-t<=2.15){
        for(const ring of w.parties){
          const team=g.party.filter(u=>outside(u)&&!(s.fed[u.id]>t));
          const have=team.filter(u=>ydMeatInside(g,w,ring,u)).length;
          // 有队员正在回圈且按当前速度来得及，保留原有分工，不催第二次。
          const pool=team.filter(u=>ring.group.includes(u)&&u!==ring.mark);
          const key='meat'+ring.mark.id;
          if(g.khOrder?.move?.job!==key&&have<ring.need&&pool.every(u=>{
            const z=ring.mark,d=dist(z,u);
            if(d<=95)return true;
            const closing=((z.x-u.x)*u.mx+(z.y-u.y)*u.my)*u.spd/d;
            return closing*(w.end-t-.25)>=d-95
          }))continue;
          fill(key,'分摊补位','噬义',ring,w.end,ring.mark,95,ring.need,have,pool)
        }
      }
      return !!w
    }
    case 't_lei':
      // 风起前的站位才是输入点，绝不直接集合到预计落点。原来的三岛名额不跨组。
      if(s.wind){
        const w=s.wind;
        if(!w.flying&&w.at-t<=2.1){
          for(const u of g.party){
            const seat=w.seats[u.id];
            if(!seat||u===p||!outside(u)||isTank(g,u))continue;
            const expected=ydWindLand(g,{x:seat.x,y:seat.y,r:u.r},w);
            const island=w.islands.find(z=>dist(z,expected)<=34);
            if(!island)continue;
            const have=g.party.some(v=>outside(v)&&dist(ydWindLand(g,v,w),island)<=34)?1:0;
            fill('wing'+u.id,'守住金羽','振翅',w,w.at,seat,13,1,have,[u])
          }
        }
        return true
      }
      break;
    case 't_hundun':
      if(s.resonance)guard('连窍追击',s.resonance.at,s.resonance);
      if(!s.dig){
        if(g.heroic)expose('凿窍易伤');
        else if(me.vulnT>1)burst('开窍眩晕',t+me.vulnT,s.rounds)
      }
      return !!(s.dig||s.cast);
    case 't_yong':
      if(s.arid)guard('蒸干',s.arid.next,s.arid);
      if(s.steam>t)burst('泼水增伤',s.steam,s.steam);
      return !!(g.yd?.gaze||g.yd?.scream||s.scorch);
    case 't_taotie':
      if(s.go)offer({key:'taoHold',kind:'hold',label:'保留爆发',hint:'出腹再开',end:s.go.until,token:s.go,priority:42});
      else if(!s.belly&&me.vulnK>=1.4)expose('饕餮倒地',s.depthStats?.broken||s.rounds);
      return !!(s.go||s.belly||s.drum||s.wind);
    case 'tq_xiqu':
      if(!s.ram)expose('撞树易伤');
      return !!(s.ram||s.fall);
    case 'tq_kunpeng':{
      if(s.beach){
        const until=Math.max(0,...g.party.filter(u=>u.alive&&roleOf(u)==='dps').map(u=>s.ride[u.id]||0));
        if(until>t)burst('乘浪增伤',until,s.beach)
      }
      if(s.shake)guard('抖翅',t+s.shake.t,s.shake);
      return !!(s.dive||s.shake||s.chain)
    }
    case 'tq_xiangliu':
      if(s.song?.lead?.alive)focus('goldHead','集火金头','九首齐啸',s.song.lead,t+s.song.t,s.song);
      else expose('斩首易伤');
      return !!s.necks?.length;
    case 'tq_chen':{
      const order=['tq_chao','tq_xing','tq_chen'];
      const v=order.map(k=>s.all.find(x=>x.mob===k&&m7Live(x))).find(Boolean);
      if(v&&v!==me&&t-s.start>1&&s.all.some(x=>x!==v&&m7Live(x))&&(p.target!==v.id||g.khOrder?.focus?.id===v.id))
        focus('council'+v.id,v.mob==='tq_chao'?'集火潮祝':'集火腥祝','三祝',v,undefined,v,false);
      return !!(s.back||s.deep)
    }
    case 'tq_zhurong':{
      const core=g.m7?.cores?.filter(x=>x.s===me.id).sort((x,y)=>x.t-y.t)[0];
      if(core)guard('熔核爆裂',t+core.t,core);
      expose('铸矛易伤',s.used);
      return g.party.some(u=>u.alive&&u.m7kin?.s===me.id)
    }
    case 'tq_ge':
      if(s.armor>0||me.m7arm){
        const token=s.rounds;
        offer({key:'geHold',kind:'hold',label:'保留爆发',hint:'破甲再开',end:t+(me.m7arm?.t||s.armor),token,priority:42})
      }else if(!s.duel)expose('弩车破甲');
      return !!s.duel;
    case 'tq_chiyou':
      if(s.fog){
        const v=s.fog,team=g.party.filter(outside),here=team.filter(u=>dist(u,v)<=140).length;
        if(v.t<15&&!v.punished)fill('fog','跟紧车队',!s.taken.has('yue')?'优先夺钺':'雾中掉队',v,t+v.t,v,140,team.length-2,here,team.filter(u=>u!==v.by));
        return true
      }
      if(!s.cart&&s.taken.has('yue')&&me.hp<me.hpMax*.30)
        offer({key:'axeFinish',kind:'burst',label:'全力爆发',hint:'夺钺增伤',token:s,priority:50});
      return !!s.cart;
    case 'tq_gonggong':
      if(s.roar>0)guard('怒潮',t+s.roar,me.bc||s.ph);
      if(!s.wave&&!s.jump&&!s.ram)expose('断柱易伤');
      return !!(s.ram||s.jump||s.wave)
  }
  return false
}
