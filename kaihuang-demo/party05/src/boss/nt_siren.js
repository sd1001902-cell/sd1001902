/* 唱诗女妖。三次发声按角色分别计数，静音区按实际施法者所在的位置扣次数。 */
(()=>{
  // 只剩三声可用，一声要顶平时近两声，瞬发多的人停手才不亏。
  const LOUD=1.9;
  const active=(n,t)=>n.cast?.kind==='hush'&&t>=n.cast.go&&t<n.cast.until;
  const zone=(n,u)=>n.quiet.find(q=>q.left>0&&dist(u,q)<=q.r);
  function voice(g,u,n){
    const j=n.cast,p=j.parts[u.id]??={num:0,spoken:0};
    const q=zone(n,u);
    p.spoken++;
    if(q){q.left--;return LOUD}
    if(++p.num<=3)return LOUD;
    if(u.kind==='bot')j.blunders++;
    j.over++;u.ntMuteUntil=g.t+2.5;
    ntPulse(g,g.byId[n.b],.08,'破音');
    if(j.over===3)ntPlanBrand(g,g.byId[n.b],'hush');
    if(u===g.player)ntPlanFail(g,'hush','破音 · 禁声 2.5 秒');
    return 1
  }
  function start(g,b,n){
    NT_CHAPEL.start(g,b,n);
    n.next=g.t+1.5;n.quiet=[];n.silence=(g.bp?.start??g.t)+16;n.pending={};
  }
  function tick(g,b,n,dt){
    if(n.cast?.kind==='hush'){
      const j=n.cast;
      if(g.t>=j.until){
        if(j.parts[g.player.id]?.spoken!==1)g.bp.hard=false;
        if(!j.over){
          n.weakK=1.25;n.weak=g.t+6;
          n.next=n.silence+15.5;
          ntNote(g,true,'女妖失声 · 易伤');
        }else n.next=g.t+6.5;
        const calm=!j.over;
        n.quiet=[];ntDrop(g);
        if(calm&&g.heroic){
          // 停手会把合唱往后推，少吃一次合唱反噬。把这份补回来，再留一圈给下轮安魂用。
          const L=liveP(g);let x=0,y=0;for(const u of L){x+=u.x/L.length;y+=u.y/L.length}
          n.quiet=[{...ntNear(b,x,y,125),r:115,left:10}];
          ntBacklash(g,b,.055)
        }
      }else if(g.t>=j.go&&n.goal!=='每人三声 · 青圈免计'){
        n.goal='每人三声 · 青圈免计';n.until=j.until;
      }
      return
    }
    if(!n.cast&&g.t>=n.silence){
      const j=ntJob(g,b,'hush',9);
      j.go=g.t+3;j.parts={};j.over=j.blunders=0;
      n.silence=g.t+30;
      ntSay(g,'安魂将至 · 留好三声',j.go);bpRound(g);
      for(const u of liveP(g))ntReacts(g,u,j);
      return
    }
    if(!n.cast&&g.t>=n.next&&n.silence-g.t<14)return;
    NT_CHAPEL.tick(g,b,n,dt)
  }
  function duty(g,b,n,u){
    const j=n.cast;
    if(j?.kind!=='hush')return NT_CHAPEL.duty(g,b,n,u);
    // 先用自己的额度，留青圈给真人，避免九人同时把两圈用尽。
    if((j.parts[u.id]?.num||0)>=3&&u!==g.player)return dutyStand(g,u);
    return 0
  }
  function ground(c,g,n,b,t){
    if(n.cast?.kind!=='hush')NT_CHAPEL.ground(c,g,n,b,t);
    for(const q of n.quiet)if(q.left){
      ntDisk(c,q,q.r,'#6df5e5','#20b8ac42');
      ntDisk(c,q,q.r-8,'#57baa7',null,1);
      const [x,y]=W2S(q.x,q.y);
      for(let i=0;i<q.left;i++){c.fillStyle='#abfff6';c.fillRect(x-17+i*3.6,y-q.r*VIEW.z*KY-4,2.5,4)}
    }
  }
  function top(c,g,n,b){
    if(n.cast?.kind!=='hush')return;
    const j=n.cast,p=g.player,amount=j.parts[p.id]?.num||0;
    if(g===G&&typeof AC!=='undefined'&&AC&&KHS.music)khDuck(.24);
    c.fillStyle='rgba(8,7,28,.18)';c.fillRect(0,0,LW,LH);
    const [x,y]=W2S(p.x,p.y);c.translate(x,Math.max(74,y-85*VIEW.z));
    c.lineCap='round';c.lineWidth=2.2;
    for(let i=0;i<3;i++){
      c.save();c.translate((i-1)*15,0);
      c.fillStyle=c.strokeStyle=i<amount?'#5c5c72':zone(n,p)?'#75ffeb':'#ffe69f';
      c.shadowColor='#140923';c.shadowBlur=3;
      c.beginPath();c.ellipse(-2,2,4,3,-.55,0,TAU);c.fill();
      c.beginPath();c.moveTo(1,2);c.lineTo(1,-11);c.lineTo(6,-7);c.stroke();c.restore()
    }
  }
  ntPlan('nt_siren',{
    name:'安魂',title:'哑者',hardTip:'每次安魂，自己只出一声',remove:['失声回音'],
    notes:['断祷词，三声留一次减伤','提前铺恢复，青圈施法免计','先杀修女，安魂只出三声'],
    fault:['安魂时出第四声','安魂六秒只放三招，进静音区免计'],
    area:{...NT_CHAPEL,start,tick,duty,ground,top,status(g,b,n){
      return n.cast?.kind==='hush'?'安魂 · '+Math.max(0,3-(n.cast.parts[g.player.id]?.num||0))+' 声':NT_CHAPEL.status(g,b,n)
    }},
    task:g=>g.night?.cast,
    afterChoir(g,n){n.quiet=n.hush.map(h=>({...h,left:10}));n.next=n.silence+15.5},
    block(g,u,id,loud,basic,n){
      if(!ntCanCount(id))return;
      if(u.ntMuteUntil>g.t)return 'mute';
      if(!active(n,g.t))return;
      if(basic)return 'mute';
      const j=n.cast;
      if(u.kind==='bot'&&(j.parts[u.id]?.num||0)>=3){
        // 一人只会误奏一次。失误上限按安魂轮次计，免得连累整队。
        const d=ntReacts(g,u,j);
        if(j.blunders>=2||!(d.forgot||d.late>1.1)||j.parts[u.id].num>3||zone(n,u))return 'mute'
      }
    },
    // 瞬发在 releaseSkill 里结算，读条在成功起手时扣声，完成时再使用该次倍率。
    used(g,u,id,basic,n){
      const cast=u.cast;
      if(cast&&cast.id===id){
        delete n.pending[u.id];
        if(!basic&&ntCanCount(id)&&active(n,g.t)){
          // 第四声会立刻造成团伤，可能让施法者倒地或中断，不能把倍率留给下次读条。
          const k=voice(g,u,n);
          if(u.alive&&u.cast===cast&&g.night===n)n.pending[u.id]={id,k,end:g.t+cast.dur+.1}
        }
      }
    },
    power(g,u,id,basic,n){
      if(basic||!ntCanCount(id))return 1;
      const a=n.pending[u.id];delete n.pending[u.id];
      if(a?.id===id&&g.t<=a.end)return a.k;
      return active(n,g.t)?voice(g,u,n):1
    },
    damage:ntSpokenPower,heal:ntSpokenPower
  })
})();
