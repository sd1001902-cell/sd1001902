  const reach=88,seconds={mine:1.8,herb:1.3,wood:1.8};
  const radius=k=>reach*(k==='fish'&&craft.toolBonus('鱼竿')?1.25:
    (k==='wood'||k==='herb')&&craft.toolBonus('护腕')?1.2:1);
  const speed=k=>k==='mine'&&craft.toolBonus('采矿') ? 0.7:k==='fish'&&craft.toolBonus('钓具') ? 0.8:1;
  const ink={mine:'#e2b284',herb:'#9ed48d',skin:'#e0b684',wood:'#d7c18a',fish:'#99dbe7'};
  const wild=g=>!!g&&g===G&&!!CH&&g.kind==='field'&&!g.ks&&!g.raid&&!g.qlFerry&&!khTownField(g)&&!!g.player;
  const spot=n=>!!n&&Number.isFinite(n.x)&&Number.isFinite(n.y)&&whole(n.tier,1,4);
  const point=n=>spot(n)&&nodeID(n.id)&&skills.includes(n.skill)&&n.skill!=='skin'&&
    Number.isFinite(n.dx??0)&&Number.isFinite(n.dy??0);
  const range=(p,n)=>Math.hypot(p.x-n.x,p.y-n.y);
  const center=n=>W2S(n.x+(n.dx??0),n.y+(n.dy??0));
  const size=()=>clamp(43*VIEW.z,30,52);
  let job=null,context=null,skinFX=null,stopNotice=null;
  function blocked(g){
    const p=g.player;
    if(!p.alive||!Number.isFinite(p.x)||!Number.isFinite(p.y)||g.pdead>0||g.state!=='play')return '现在无法采集';
    if(g.pine?.voyage||g.pine?.loadingHollow||g.ridge?.passing||g.ridge&&Ridge.Flight.active)return '回到地面后再采集';
    // 南境模拟路人也会自行打怪，只看与主角有关的交战。
    if(p.combat||(g.pine?g.pine.fight?.battle?.():g.ridge?Ridge.QL.locked():g.ql?QL.locked():
      g.calm<4||g.units.some(u=>u.team===1&&u.alive&&u.combat&&!u.reset)))return '脱离战斗后再采集';
    if(p.stun>0||p.cast||p.dash||p.kb||p.swal>0)return '现在无法采集';
    return ''
  }
  function moving(g){
    const i=g.input;
    return g.player.moving||i?.mx||i?.my||g.pine?.trip||g.ql?.road||g.ridge?.road
  }
  function usable(g){
    return wild(g)&&live()&&!HUD.mapBig&&!khSuspended&&!document.hidden
  }
  function clearContext(){
    if(context&&HUD.ctxOn===context)HUD.ctxOn=null;
    context=null
  }
  function stop(msg){
    job=null;
    clearContext();
    if(msg){toast(msg);stopNotice=FX.toast}
  }
  // 只借用空闲的场景动作位，不改摇杆、活怪、任务或原有对话的事件。
  function suggest(g,n,line=null){
    if(context&&context===HUD.ctxOn&&context.node===n&&context.line===line&&context.bite===!!line?.biting&&ongoing(g,context))return;
    clearContext();
    if(!n||HUD.ctxOn)return;
    const s=line&&!line.biting?'等漂 · 点此收线':(line?'提竿':names[n.skill])+' · '+itemOf(n).name;
    const a={g,ch:CH,ui:UI_T,suspend:khSuspendedAt,node:n,line,bite:!!line?.biting,s,
      // 刷新时只核对上次画出的点，不抢占地面，也不把旧按钮移交给另一棵树。
      keepGather(scene){
        if(scene!==g||context!==a||!ongoing(g,a)||!khEco.nodes(g).includes(n))return null;
        if(line)return job===line&&ongoing(g,line)&&!interrupted(g,line)&&a.bite===!!line.biting?a:null;
        if(job||moving(g)||blocked(g)||range(g.player,n)>radius(n.skill))return null;
        const b=khEco.read(CH).gather;
        return reason(b,n,now(b))?null:a
      },
      fn(){
        if(a===HUD.ctxOn&&ongoing(g,a)&&khEco.nodes(g).includes(n)&&(!line||job===line))begin(g,n)
      }
    };
    HUD.ctxOn=context=a
  }
  function begin(g,n){
    if(job?.g===g&&job.ch===CH&&job.id===n.id){
      if(job.skill==='fish')return reel(g,n);
      return stop('已取消'+names[n.skill])
    }
    const b=khEco.read(CH).gather,p=g.player;
    const why=blocked(g)||reason(b,n,now(b))||(range(p,n)>radius(n.skill)?'靠近'+itemOf(n).name+'再试':'')||
      (moving(g)?'停下脚步再采集':'');
    if(why){toast(why);return}
    // 确认新一轮可以开始后，只收起上次采集停止时发出的那一条提示。
    if(stopNotice&&FX.toast===stopNotice)FX.toast=null;
    stopNotice=null;
    clearContext();
    skinFX=reeled=null;
    const duration=n.skill==='fish'?6+Math.random()*8:seconds[n.skill];
    job={g,ch:CH,id:n.id,x:n.x,y:n.y,tier:n.tier,skill:n.skill,px:p.x,py:p.y,dx:n.dx??0,dy:n.dy??0,
      ui:UI_T,suspend:khSuspendedAt,elapsed:0,total:duration*speed(n.skill)*(1-craft.bonus(g,p,'speed'))}
  }
  function skin(ch,corpse){
    if(!ch||ch!==CH||!wild(G)||!spot(corpse))return false;
    const id=whole(corpse.id,1,Number.MAX_SAFE_INTEGER)?String(corpse.id):corpse.id;
    if(!identifier(id))return false;
    const why=blocked(G)||(range(G.player,corpse)>reach?'靠近野兽再剥皮':'')||(moving(G)?'停下脚步再剥皮':'');
    if(why){toast(why);return false}
    const ok=harvest(ch,{skill:'skin',id,tier:corpse.tier});
    if(ok){
      stop();
      reeled=null;skinFX={g:G,ch,x:corpse.x,y:corpse.y,start:G.t}
    }
    return ok
  }
  function tap(g,sx,sy){
    if(!usable(g)||!Number.isFinite(sx)||!Number.isFinite(sy))return false;
    let hit=null,best=Math.max(25,size()*.67);
    if(job?.skill==='fish'&&ongoing(g,job)){
      const [x,y]=center(job);
      if(Math.hypot(sx-x,sy-y)<=Math.max(32,best)){
        reel(g,khEco.nodes(g).find(n=>n?.id===job.id));
        return true
      }
    }
    const b=khEco.read(CH).gather,t=now(b);
    for(const n of khEco.nodes(g)){
      if(!point(n)||b.ready?.[n.id]>t)continue;
      const [x,y]=center(n),d=Math.hypot(sx-x,sy-y);
      if(d<best){hit=n;best=d}
    }
    if(!hit)return false;
    begin(g,hit);
    return true
  }
  function ongoing(g,a){
    return a.g===g&&a.ch===CH&&a.ui===UI_T&&a.suspend===khSuspendedAt&&usable(g)
  }
  function interrupted(g,a){
    const p=g.player,i=g.input;
    return blocked(g)||moving(g)||i?.press?.length||i?.target||i?.cycle||i?.pot||
      Math.hypot(p.x-a.px,p.y-a.py)>.5||range(p,a)>radius(a.skill)
  }
  const sameSite=(a,n)=>point(n)&&n.id===a.id&&n.x===a.x&&n.y===a.y&&n.skill===a.skill&&n.tier===a.tier;
  function tick(g,dt){
    if(reeled){
      if(Number.isFinite(dt)&&dt>0)reeled.elapsed+=dt;
      if(!ongoing(g,reeled)||interrupted(g,reeled)||reeled.elapsed>=reelTime)reeled=null
    }
    const a=job;
    if(!a)return;
    if(!ongoing(g,a))return stop();
    if(interrupted(g,a))return stop(names[a.skill]+'中断');
    const n=khEco.nodes(g).find(n=>n?.id===a.id);
    if(!sameSite(a,n))return stop();
    if(!Number.isFinite(dt)||dt<=0)return;
    a.elapsed+=dt;
    if(a.skill==='fish')return fishTick(a);
    if(a.elapsed+1e-8<a.total)return;
    stop();
    harvest(a.ch,n)
  }
  function motion(g){
    const a=job||skinFX||reeled;
    return a&&a.g===g&&a.ch===CH?a.motion:null
  }
  // 交战或有地面预警时维持原画序，避免文字浮在预警之上。
  function paintNote(c,g,skill,paint){
    const a=g.pine?.nativeArt;
    if(skill==='wood'&&a?.woodNotes&&a.ready&&!a.battle&&!g.player.combat&&!g.zones?.length)
      a.woodNotes.push(paint);
    else paint(c)
  }
  function draw(c,g){
    if(job&&!ongoing(g,job))stop();
    if(reeled&&!ongoing(g,reeled))reeled=null;
    if(skinFX&&(skinFX.g!==g||skinFX.ch!==CH||g.t-skinFX.start>=.94||!g.player?.alive||g.player.combat||moving(g)))skinFX=null;
    if(!wild(g)){if(context)clearContext();return}
    const list=khEco.nodes(g);
    if(!list.length&&!skinFX){if(context)clearContext();return}
    const b=khEco.read(CH).gather,t=now(b),p=g.player,z=VIEW.z,s=size(),art=khEco.get('art');
    const low=FX.low||khSamplePerf.step>=2,phase=low?0:g.t;
    let nearest=null,best=Infinity,tree=null,closest=Infinity,line=null;
    const trees=craft.toolBonus('探林'),herbs=craft.toolBonus('寻草'),ores=craft.toolBonus('探矿');
    c.save();
    c.textBaseline='middle';
    if(skinFX&&art?.action&&(!low||art.activity)){
      const [x,y]=W2S(skinFX.x,skinFX.y);
      skinFX.motion=art.action(c,'skin',x,y,s,g.t-skinFX.start,{x,y,total:.94})
    }
    for(const n of list){
      if(!n)continue;
      const wx=n.x+(n.dx??0),wy=n.y+(n.dy??0);
      if(trees&&n.skill==='wood'&&point(n)&&!(b.ready?.[n.id]>t)&&known(b,'wood')&&rank(b,'wood')>=n.tier){
        const d=range(p,n);
        if(d<closest){tree=n;closest=d}
      }
      if(Math.abs((wx-CAM.x)*z)>LW/2+64||Math.abs((wy-CAM.y)*z*KY)>LH/2+64||!point(n))continue;
      const [x,y]=W2S(wx,wy),d=range(p,n),have=known(b,n.skill),near=d<=radius(n.skill);
      if(b.ready?.[n.id]>t){
        if(have&&near&&!job&&!low)txt(c,khEco.clockHint(b.at)?'时间回拨 · 暂停':Math.ceil((b.ready[n.id]-t)/1000)+' 秒',x,y,'12px '+FONT,'#c9bea5','center',3);
        continue
      }
      const ready=have&&rank(b,n.skill)>=n.tier;
      if(near&&ready&&d<=best){nearest=n;best=d}
      if(job?.skill==='fish'&&sameSite(job,n)){line=n;continue}
      c.globalAlpha=have?1:.72;
      if((herbs&&n.skill==='herb')||(ores&&n.skill==='mine')){
        c.beginPath();c.arc(x,y,s*.63,0,Math.PI*2);c.strokeStyle=ink[n.skill];c.lineWidth=2;c.stroke()
      }
      if(art?.node)art.node(c,n.skill,n.tier,x,y,s,phase);
      else seal(c,n.skill,x,y,s*.73);
      c.globalAlpha=1;
      if(near&&!job&&(!low||have)){
        const label=ready?itemOf(n).name:have?'需'+grades[n.tier-1]+names[n.skill]:'未学'+names[n.skill];
        paintNote(c,g,n.skill,ctx=>txt(ctx,label,x,y-s*.57-6,'600 12px '+FONT,ready?ink[n.skill]:'#c8bca9','center',3))
      }
    }
    if(tree&&!job){
      const [x,y]=W2S(p.x,p.y),[a,b]=center(tree),dir=Math.atan2(b-y,a-x);
      c.save();c.translate(x,y);c.rotate(dir);c.fillStyle=ink.wood;c.beginPath();
      c.moveTo(54,0);c.lineTo(40,7);c.lineTo(40,-7);c.closePath();c.fill();c.restore()
    }
    if(reeled)reelDraw(c,reeled,p,z,art,low);
    if(line&&!interrupted(g,job))suggest(g,line,job);
    else suggest(g,nearest&&!job&&usable(g)&&!moving(g)&&!blocked(g)?nearest:null);
    if(job?.skill==='fish'){
      const [x,y]=W2S(p.x,p.y);
      fishDraw(c,job,x,y,z,art,low)
    }else if(job){
      const [x,y]=W2S(p.x,p.y),col=ink[job.skill],top=Math.max(22,y-Math.max(105,92*z)-22);
      if(!low||art?.activity){
        const [tx,ty]=W2S(job.x+job.dx,job.y+job.dy);
        job.motion=art?.action?.(c,job.skill,x,y-18*z,58*z,job.elapsed,{x:tx,y:ty,total:job.total})
      }
      const label=names[job.skill]+' · '+itemOf(job).name,progress=job.elapsed/job.total;
      paintNote(c,g,job.skill,ctx=>{
        rr(ctx,x-58,top-12,116,26,5);ctx.fillStyle='#181411ea';ctx.fill();
        txt(ctx,label,x,top-2,'600 13px '+FONTS,'#f8dfae','center');
        ctx.fillStyle='#574937';ctx.fillRect(x-52,top+7,104,3);
        ctx.fillStyle=col;ctx.fillRect(x-52,top+7,104*progress,3)
      })
    }
    c.restore()
  }
  // 美术尚未装配时用同色小印，仍可识别和点击。
  function seal(c,key,x,y,s){
    c.save();c.textBaseline='middle';
    c.beginPath();c.arc(x,y,s/2,0,2*Math.PI);c.fillStyle='#292219';c.fill();
    c.lineWidth=1.5;c.strokeStyle=ink[key];c.stroke();
    txt(c,names[key].slice(-1),x,y,'bold '+Math.round(s*.55)+'px '+FONTS,ink[key],'center');
    c.restore()
  }
