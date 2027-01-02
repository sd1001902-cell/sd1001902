/* @include raid/youdu-relay.js */
// 首领有自己的动作和转场。这里仅调度附加动作，按当前战斗中的真实状态排队。
// 下限是两个预警间隔。就算一轮跨过两个血量段，也要等上个动作完成并留出恢复期。
const KH_YD_CADENCE={
  // 名字、第一波团伤、锁坦、余波、后续段数、第二波间隔。比例在减伤、护盾、技能结算前。
  t_fei:    ['疫潮溃发',.75,.94,.29,1,1.25],
  t_taowu:  ['崩链震地',.81,.95,.38,2,1.45],
  t_tuo:    ['沉鼓三叠',.80,.95,.28,2,1.4],
  t_qiongqi:['猎群长啸',.84,.95,.38,2,1.3],
  t_lei:    ['双翼风切',.85,.95,.37,2,1.3],
  t_hundun: ['四窍交鸣',.83,.95,.34,2,1.4],
  t_yong:   ['旱魃热浪',.85,.95,.33,2,1.4],
  t_taotie: ['饥渴撕裂',.85,.95,.32,2,1.45]
};
function khRaidSequence(g,marks,delay,gap){
  return {marks,gap,index:0,notBefore:g.t+delay,queue:[],cool:0,block:0}
}
function khRaidSequenceDue(g,c,fraction){
  while(c.index<c.marks.length&&fraction<=c.marks[c.index]){
    c.queue.push(c.index++);
  }
  return c.queue.length>0&&g.t>=c.notBefore&&g.t>=c.cool;
}
function khYdBusy(g,b,s) {
  if(!s||!b)return false;
  return !!(g.yd?.twin||g.yd?.sludge||g.yd?.gaze||s.drum||s.wind||s.dig||s.go||s.belly?.hold||s.scorch||s.purge||s.resonance||s.belly?.acid||
    s.id==='t_qiongqi'&&(s.wave||s.chase||s.rest>g.t)||g.r3?.spread||g.r3?.splits?.length||g.r3?.inhale||
    g.khDuty?.wave||b.fly||b.bc?.id==='gnaw'||s.post&&s.id==='t_taowu'&&!s.link);
}
function khYdOrderBlock(g){
  const s=g.bp,a=s?.landPlan;
  return !!(g.heroic&&a?.cadence&&(a.event||a.heavy||a.rupture||a.cadence.job||a.echo||
    khYdBusy(g,s.boss,s)||a.cadence.cool>g.t));
}
function khYdComboTick(g,b,s,a,fraction,hurt){
  ydUnguarded(g,b,s,a,hurt);
  if(g.state!=='play')return;
  ydRelayFallout(g,b,s,a,hurt);
  if(g.state!=='play')return;
  const c=a.cadence, spec=KH_YD_CADENCE[s.id];
  const [name,pulse,smash,echo,reps,gap]=spec;
  const valid=u=>u?.alive&&!u.belly&&!(u.swal>0);
  const due=khRaidSequenceDue(g,c,fraction);
  const now=g.t;
  if(!a.rupture&&!c.job&&due&&!a.event&&!a.heavy&&!a.echo&&!g.khDuty?.bolt&&now>=c.block&&!khYdBusy(g,b,s)&&!b.bc&&!s.cast&&!(b.stun>0)){
    // 先锁人，之后改仇恨不转移这次伤害。坦克能把接下来的普攻击交给搭档。
    const tank=g.tanks.find(u=>valid(u)&&u.id===b.target)||g.tanks.find(valid);
    if(tank){
      const phase=c.queue.shift();
      const wind=3.8;
      c.job={phase,tank,at:now+wind,strike:now+wind+(s.id==='t_taowu'?1.4:.9),beat:0,next:now+wind};
      ydRelayArm(g,b,s,a,c.job);
      c.notBefore=now+c.gap;
      a.stats.combos++;
      khCall(g,'ydCombo',name+' · '+(c.job.relay?.note||'先团伤，再护'+tank.name));
      ev(g,{k:'ydWarning',n:name,t:tank.id,phase:phase+1});
    }
  }
  const q=c.job;
  if(!q)return;
  // 双首齐啄在连段预警以后才起手时，把穿云喙顺延，给双坦留出交接空档。
  if(!q.struck&&g.yd?.twin&&s.id==='t_lei')q.strike=Math.max(q.strike,g.yd.twin.end+1.65);
  // 断链、拦截和落岛会改变后续治疗难度。前震先消耗护盾，减伤应覆盖主震与重击。
  // 不给刚进腹、刚出腹或正在处理胃结的队员补算外场伤害。
  if(!q.pre&&now>=q.at-1.1){
    q.pre=true;
    const wide={t_taowu:.25,t_qiongqi:.27,t_lei:.30,t_hundun:.17,t_yong:.17}[s.id];
    if(wide)for(const u of g.party){
      if(!valid(u))continue;
      let k=wide;
      if(s.id==='t_taowu'&&(isTank(g,u)?s.bones:s.roar)>now)k*=.45;
      if(s.id==='t_qiongqi'&&s.fed?.[u.id]>now)k*=.55;
      if(s.id==='t_lei'&&s.feather?.[u.id]>now)continue;
      if(s.id==='t_hundun'&&s.burstEnd>now)continue;
      if(s.id==='t_yong'&&!(u.thirst>1))continue;
      hurt(g,b,u,k,name+'前震');
      if(g.state!=='play')return;
    }
  }
  // 不能借换阶段把重击转给无预警的玩家。梼杌碎骨与断脊不在同一拍。
  if(!q.struck&&now>=q.strike){
    if(s.id==='t_taowu'&&b.bc?.id==='gnaw'&&now<q.at+4.2){q.strike=now+.8}
    else {
      q.struck=true;
      if(valid(q.tank)){
        hurt(g,b,q.tank,Math.min(.95,smash+.01*q.phase),KH_LAND_BEATS[s.id][2]);
        a.stats.crush++;
      }
    }
  }
  ydRelayTick(g,b,s,a,q,hurt);
  if(q.beat<=reps&&now>=q.next&&g.state==='play'){
    for(const u of g.party){
      if(!valid(u))continue;
      let k=q.beat?echo:pulse+.025*q.phase;
      if(isTank(g,u)){
        // 红环锁定的坦克会吃到更重的前段，及时交接普攻能为治疗多争取一拍。
        const mark=u===q.tank&&s.id!=='t_fei'&&s.id!=='t_tuo';
        k*=mark?(q.beat?.66:.57):(q.beat?.47:.31);
      }
      // 金羽可掩护一名队友。解渴后的第一波有更宽裕的救治窗口。
      if(s.id==='t_lei'&&s.feather?.[u.id]>now)k*=.78;
      if(s.id==='t_yong'&&!(u.thirst>1))k*=.82;
      if(s.id==='t_taotie'&&(s.full?.[u.id]>now||s.jawWard>now))k*=.8;
      hurt(g,b,u,k,q.beat?name+'余波':name);
      if(g.state!=='play')break;
    }
    q.beat++;q.next=q.at+gap*q.beat;
  }
  if(q.beat>reps&&q.struck&&(!q.relay||q.relay.done)){
    c.job=null;c.cool=now+4.5;a.swing=Math.max(a.swing,now+8);
  }
}
