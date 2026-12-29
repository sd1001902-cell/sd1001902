// 王庭英雄前七王。在威胁、动作和治疗层结算；所有计时器只属于本次拉怪。
// 每行依次为后手名、职责、团伤、破甲和持续伤。伤害比例仍经过职业减伤和护盾。
const NT_BREAKER={
  nt_gargoyle:['石翼夹击','split',.76,.52,.52],
  nt_wolf:['嗜血反扑','swap',.83,.67,.64],
  nt_count:['猩红追刺','swap',.77,.58,.51],
  nt_witch:['倒影反刺','pair',.86,.71,.69],
  nt_rider:['亡骑回斩','swap',.83,.68,.66],
  nt_siren:['断音','heal',.71,.54,.51],
  nt_king:['篡位','swap',.84,.71,.66]
};
function ntCourtTrialCall(g,s,key,text){
  s.stats[key]=(s.stats[key]||0)+1;
  ev(g,{k:'courtPressure',u:g.night.b,n:text});
  khCall(g,'court'+key,text,key==='saved'?1:-1)
}
function ntCourtAide(g,b,n,s,u){
  const q=s?.trial;if(!q||!u.alive||u.stun>0||u.dash||u.kb||u.swal>0)return 0;
  const t=g.t;
  if(q.failed&&q.mode!=='heal'&&!isTank(g,u)&&!n.cast&&!s.support){
    const tanks=g.tanks.filter(v=>v.alive);
    if(tanks.length===1){
      const tank=tanks[0];
      q.relief??={t,ids:g.party.filter(v=>v.alive&&roleOf(v)==='dps').sort((a,b)=>dist(a,tank)-dist(b,tank)).slice(0,3).map(v=>v.id)};
      if(q.relief.ids.includes(u.id)){
        const r=ntReacts(g,u,q.relief);
        if(t>=q.relief.t+r.late&&!r.forgot)return dist(u,tank)<62?dutyStand(g,u):ntWalkTo(g,u,tank,52)
      }
    }
  }
  if(u===q.u&&t>=q.at-1.5&&t<q.at+.35&&!q.wall){
    const prev=u.ftarget;u.ftarget=u.id;
    q.wall=castSk(g,u,u.cls==='warrior'?'w_wall':'pl_ward')==='ok';u.ftarget=prev
  }
  if(u!==q.off||t<q.at-1.25)return 0;
  if(q.mode==='swap'&&b.target!==u.id){
    const k=TANK_TAUNT[u.cls];
    if(k&&!(u.cds[k]>0)&&dist(u,b)-b.r<=SK[k].range){
      const old=u.target;u.target=b.id;
      const ok=castSk(g,u,k)==='ok';u.target=old;
      if(ok)ev(g,{k:'taunt3',u:u.id})
    }
  }
  if(q.mode==='pair'&&q.u.alive&&u.id!==n.cast?.owner&&dist(u,q.u)>82)return ntWalkTo(g,u,q.u,55);
  return 0
}
function ntCourtHeal(g,b,v,amt){
  const s=g.night?.court,q=s?.trial;
  if(!s?.clock)return amt;
  if(q?.u===v&&g.t>=q.at-1.6&&g.t<q.at+1.15){
    const protectedNow=q.mode==='split'&&g.night.broken?.horn||q.mode==='pair'&&g.night.weak>g.t;
    // 双坦确实提前站开、合接或成功换嘲时，给原坦留出回治疗的窗口。失守仍按原规则。
    const ready=q.mode!=='heal'&&ntCourtCheck(g,b,g.night,q);
    return amt*(protectedNow?.70:q.mode==='heal'?.52:ready?.45:.27)
  }
  return amt
}
function ntCourtSetup(g,b,n,s){
  const z=s.clock;
  const due=khRaidSequenceDue(g,z,b.hp/b.hpMax);
  if(!due||n.tr?.list?.length||b.mob==='nt_king'&&n.next-g.t<7.6||s.crush||s.event||s.echo||s.support||n.cast||n.chase||n.head||b.stun>0||g.khDuty?.wave||n.manor?.drops?.length)return;
  const u=g.tanks.find(v=>v.alive&&b.target===v.id)||g.tanks.find(v=>v.alive);
  if(!u)return;
  const off=g.tanks.find(v=>v!==u&&v.alive);
  // 伯爵两层撕裂的正常交接可能刚用掉嘲讽。保留原有阶段任务，短暂让出换手技能的冷却。
  if(b.mob==='nt_count'&&off&&off.cds[TANK_TAUNT[off.cls]]>4.7&&g.t<(z.swapWait??=g.t+3))return;
  z.swapWait=null;
  const [name,mode,pulse,open,cut]=NT_BREAKER[b.mob];
  const hint=!off&&mode!=='heal'?'三人靠坦':{split:'双坦拉开',swap:'重击换坦',pair:'双坦合接',heal:'原坦抬过半血'}[mode];
  const stage=z.queue.shift();
  s.trial={u,off,name,mode,pulse,open,cut,stage,at:g.t+4.7,hint};
  // 同一波追刺的震荡和换坦期间不再新点鲜血沸腾，已点名者照常排池。
  if(b.mob==='nt_count')n.manor.boil=Math.max(n.manor.boil,g.t+7.5);
  z.notBefore=g.t+27;s.next=Math.max(s.next,g.t+14);
  ntCourtTrialCall(g,s,'trials',name+' · '+hint+'，先盾原坦');
}
function ntCourtCheck(g,b,n,q){
  const v=q.u,w=q.off;
  if(q.mode==='heal')return v.alive&&v.hp>=v.hpMax*(q.failed?.70:.50);
  if(q.mode==='swap')return !!w?.alive&&b.target===w.id;
  return v.alive&&w?.alive&&(q.mode==='pair'?dist(v,w)<=112:dist(v,w)>=110)
}
function ntCourtFinish(g,s){
  s.trial=null;s.clock.cool=g.t+5;s.next=Math.max(s.next,g.t+5.5)
}
function ntCourtPressure(g,b,n,s,hit){
  const t=g.t;
  if(g.tanks.length===2&&!g.tanks.some(u=>u.alive)){
    if(!s.ramp){
      s.ramp={at:t+4.2,step:0};
      ntCourtTrialCall(g,s,'lost','双坦倒下 · 失控横扫，开团减')
    }
    if(t>=s.ramp.at){
      s.ramp.at+=1.6;
      const k=Math.min(1.58,.42+.19*++s.ramp.step);
      for(const u of g.party)hit(g,b,u,k,'失控横扫');
      if(g.state!=='play')return
    }
  }else s.ramp=null;
  if(!s.trial)ntCourtSetup(g,b,n,s);
  const q=s.trial;
  if(!q)return;
  const d=t-q.at,v=q.u,w=q.off,full=n.weak>t;
  if(q.mode!=='heal'&&!w?.alive)q.hint='三人靠坦';
  const wave=(k,name)=>{for(const u of g.party)hit(g,b,u,k*(isTank(g,u)?(u===v?.53:.32):1),name)};
  if(!q.pre&&d>=-1.75){
    q.pre=true;
    if(!full)wave(.18,q.name+'前震')
  }
  if(!q.wide&&d>=-.92){q.wide=true;wave(q.pulse+.018*q.stage,q.name+'震荡')}
  if(!q.stripped&&d>=-.55){q.stripped=true;hit(g,b,v,q.open,q.name+'破甲')}
  if(!q.slam&&d>=0){q.slam=true;s.stats.crush++;hit(g,b,v,.95,q.name+'重击')}
  if(!q.echo&&d>=.58){q.echo=true;wave(q.mode==='heal'?.23:.34,q.name+'余波')}
  if(!q.bled&&d>=.9){q.bled=true;hit(g,b,v,q.cut,q.name+'裂伤')}
  if(!q.torn&&d>=1.75){
    q.torn=true;
    const safe=full||q.mode==='split'&&n.broken?.wing||q.mode==='heal'&&v.hp>v.hpMax*.5;
    hit(g,b,v,safe?.31:.67,q.name+'迸裂')
  }
  if(!q.after&&d>=2.12){q.after=true;wave(.28,q.name+'回响')}
  if(g.state!=='play'||d<2.8)return;
  if(q.mode==='heal'&&!v.alive)q.mode='pair';
  if(q.failed&&q.mode!=='heal'&&q.rescue!=='三人靠坦'&&g.tanks.filter(x=>x.alive).length===1){
    q.rescue='三人靠坦';khCall(g,'ntReserve',q.name+' · 三人靠坦',-1)
  }
  if(!q.failed){
    if(ntCourtCheck(g,b,n,q)){
      s.stats.covered=(s.stats.covered||0)+1;
      if(q.mode==='swap')hit(g,b,w,.79,q.name+'接手');
      if(q.mode==='pair'||q.mode==='split')for(const p of [v,w])hit(g,b,p,.41,q.name+'分担');
      ntCourtFinish(g,s);return
    }
    q.failed=t;q.next=t+1.3;q.strikes=0;
    const solo=g.tanks.filter(p=>p.alive).length===1&&q.mode!=='heal';
    q.rescue=solo?'三人靠坦':q.mode==='heal'?'原坦抬至七成':q.hint;
    ntCourtTrialCall(g,s,'breach',q.name+'失守 · '+q.rescue+'，拦下三震');
    hit(g,b,v.alive?v:w,.91,q.name+'失守');return
  }
  const alive=g.tanks.filter(p=>p.alive);
  const help=alive.length===1&&q.mode!=='heal'?g.party.filter(u=>u.alive&&!isTank(g,u)&&dist(u,alive[0])<=72):[];
  const ok=ntCourtCheck(g,b,n,q);
  const cover=!ok&&alive.length===1&&q.mode!=='heal'?khLastTankCover(g,q,alive[0],help,(p,k,n)=>hit(g,b,p,k,n)):0;
  if(cover===1||g.state!=='play')return;
  if(cover===-1){q.strikes=2;q.next=t}
  if(ok||cover===2){
    if(cover===2)s.stats.backups=(s.stats.backups||0)+1;
    ntCourtTrialCall(g,s,'saved',q.name+' · 补位成功');
    ntCourtFinish(g,s);return
  }
  if(t<q.next)return;
  q.next=t+1.65;q.strikes++;
  for(const u of alive)hit(g,b,u,.58+.12*q.strikes,q.name+'追击');
  wave(.49+.075*q.strikes,q.name+'失守连震');
  if(q.strikes>=3){
    ntCourtFinish(g,s);
    s.stats.unresolved=(s.stats.unresolved||0)+1;
    if(g.state==='play')ntFaultWave(g,'terror',q.name+'未补位')
  }
}
function ntCourtDrawTrial(c,g,s){
  const q=s.trial;
  if(!q)return;
  const alive=g.tanks.filter(u=>u.alive),target=q.u.alive?q.u:alive[0];
  if(!target)return;
  if(q.failed&&alive.length===1&&q.mode!=='heal')ntDisk(c,target,72,'#ffcf72','#f7af432c',3);
  else if(['pair','split'].includes(q.mode))ntDisk(c,target,q.mode==='pair'?112:110,q.mode==='pair'?'#ffda83':'#ff7775',null,2);
  ntDisk(c,target,31,'#ff8474','#db281528',3);
  const [x,y]=W2S(target.x,target.y),sec=Math.max(0,(q.failed?q.next:q.slam?q.at+2.8:q.at)-g.t);
  txt(c,khLastTankHint(q,g.t)||(q.rescue||q.hint)+' '+sec.toFixed(1),x,y-58,'bold 12px '+FONT,'#ffe6ac','center',3)
}
// 首领专属的第二步。以队员实际所在位置和治疗落地为准，不能用瞬时路过提前清掉。
function ntCourtSupport(g,b,n,s,hit){
  const q=s.support;
  if(!q||g.state!=="play")return;
  if(q.kind==="mirror")q.owner=q.j.owner;
  if(g.t<q.at)return;
  s.support=null;
  if(q.kind==='blood'){
    const open=q.ids.map(id=>g.byId[id]).filter(u=>u&&(!u.alive||u.hp<.80*u.hpMax));
    for(const u of open){NT_MANOR.feed(b,n.manor,12);hit(g,b,u,.56,'失血')}
    if(open.length>=2&&g.state==='play')ntFaultWave(g,'coffin','逆流未止')
  }else if(q.kind==='seal'){
    const list=liveP(g).filter(v=>dist(v,q.z)<=q.r);
    const pass=list.some(v=>isTank(g,v))||list.length>=3;
    if(pass){for(const v of list)hit(g,b,v,1.03/list.length,'星火替挡')}
    else ntFaultWave(g,'king','星火归座')
  }else if(q.kind==='mirror'){
    const list=liveP(g).filter(v=>v.id!==q.owner&&!isTank(g,v)&&dist(v,q.z)<=q.r);
    if(list.length<2){
      for(const u of g.party)hit(g,b,u,.46,'镜心失守');
      // 守镜失误只受团伤，拾片失败另由主机制记一次烙印。
    }else for(const u of list)hit(g,b,u,.82/list.length,'守镜')
  }
}
function ntCourtAssistStep(g,b,n,s,u){
  const a=s.support;
  if(!a?.z||isTank(g,u)||u.id===a.owner||a.kind==='mirror'&&!a.ids.includes(u.id))return 0;
  const r=ntReacts(g,u,a);
  if(g.t<a.t+r.late||r.forgot)return 0;
  if(dist(u,a.z)<=a.r*.76)return dutyStand(g,u);
  return ntWalkTo(g,u,a.z,a.r*.63)
}
function ntCourtDrawStep(c,g,s){
  const q=s.support;
  if(!q)return;
  if(q.kind==='blood'){
    for(const id of q.ids){
      const u=g.byId[id];
      if(u?.alive&&u.hp<.80*u.hpMax)ntDisk(c,u,41,'#ff5479','#fa356533',3)
    }
    return
  }
  ntDisk(c,q.z,q.r,'#ffdb7f','#e4c43830',3);
  const [x,y]=W2S(q.z.x,q.z.y);
  txt(c,q.text+' '+Math.max(0,q.at-g.t).toFixed(1),x,y-28,'bold 12px '+FONT,'#ffebad','center',3)
}
