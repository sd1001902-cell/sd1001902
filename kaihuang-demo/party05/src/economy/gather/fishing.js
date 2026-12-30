  // 鱼漂与采集共用现场任务。只在玩家提竿时提交原采集事务，退出、切图不留离线作钓。
  const castTime=.72,castEnd=.29,biteTime=3,reelTime=.6;
  let reeled=null;
  const fishPhase=a=>a.elapsed<castTime?'cast':a.biting?'bite':'wait';
  function fishing(g){
    if(job?.skill!=='fish'||!ongoing(g,job))return null;
    return {id:job.id,phase:fishPhase(job)}
  }
  function fishTick(a){
    if(a.elapsed+1e-8<a.total)return;
    if(a.elapsed+1e-8>=a.total+biteTime)return stop('鱼跑了，再抛一竿吧');
    if(!a.biting){
      a.biting=true;
      clearContext();
      khEco.get('sound')?.play?.('fish')
    }
  }
  function reel(g,n){
    const a=job;
    // 同一帧可能刚开始移动、进入战斗或切换目标，不能依赖上一帧的可采状态。
    if(!ongoing(g,a)||interrupted(g,a)||!sameSite(a,n))return stop('钓鱼中断');
    if(!a.biting)return stop('提早收线了，等浮漂下沉再提竿');
    stop();
    if(harvest(a.ch,n))reeled={...a,elapsed:0}
  }
  // 沿用人物画笔的后摆、甩竿、持竿、扬竿四段。等鱼只做轻微起伏，直至咬钩才弯竿。
  function rodMotion(c,a,x,y,z,art,landed){
    const [tx,ty]=center(a),t=a.elapsed,bite=t-a.total;
    let pose;
    if(landed)pose=.71+.289*t/reelTime;
    else if(t<castTime)pose=castEnd*t/castTime;
    else if(a.biting)pose=.625+.081*Math.min(1,Math.max(0,bite)/.16);
    else pose=.3+.145*(1-Math.cos((t-castTime)*1.05));
    a.motion=art?.action?.(c,'fish',x,y-18*z,58*z,pose,{x:tx,y:ty,total:1});
    if(a.motion?.skill==='fish'){a.motion.castTime=castTime;a.motion.castEnd=castEnd}
    return [tx,ty]
  }
  function fishDraw(c,a,x,y,z,art,low){
    const [tx,ty]=rodMotion(c,a,x,y,z,art,false),t=a.elapsed,hit=a.biting;
    const phase=fishPhase(a),age=hit?t-a.total:t-castTime;
    c.save();c.translate(tx,ty);
    if(age>=0){
      // 提示以水面为中心。低画质也保留咬钩圈与文本，静音时仍可单手提竿。
      const wave=hit ? .72 : 1.8;
      for(let i=0;i<(low?1:2);i++){
        const q=(age/wave+i*.5)%1,size=(hit?13:8)+(hit?28:15)*q;
        c.beginPath();c.ellipse(0,1,size,size*.45,0,0,Math.PI*2);
        c.strokeStyle=hit?'#fff7d0':'#d1fcff';c.lineWidth=hit?2.6:1.5;
        c.globalAlpha=(1-q)*(hit?1:.65);c.stroke()
      }
      c.globalAlpha=1;
      if(hit&&!low){
        for(let i=0;i<7;i++){
          const q=(age*1.75+i*.16)%1;
          c.fillStyle=i%2?'#b7f6ff':'#fffbe5';c.globalAlpha=1-q;
          c.beginPath();c.arc((i-3)*(3+q*9),-Math.sin(q*Math.PI)*(16+i%3*8),2.6-q,0,Math.PI*2);c.fill()
        }
      }
    }
    c.restore();
    const label=hit?'鱼咬钩了！':phase==='cast'?'抛竿':t<3.4?'等漂下沉再提竿':'';
    if(!label)return;
    const width=label.length*15+24,cy=Math.max(28,y-Math.max(113,110*z));
    let cx=x;
    // drawHud 在场景之后绘制屏外导航。按最长提示为三段文字预留同一位置，避开箭头和距离。
    if(HUD.mark){
      const [X,Y]=W2S(HUD.mark[0],HUD.mark[1]);
      if(X<30||X>LW-30||Y<50||Y>LH-40){
        const dir=Math.atan2(Y-LH/2,X-LW/2);
        const mx=LW/2+Math.cos(dir)*(Math.min(LW/2-150,230)-20),my=LH/2-6+Math.sin(dir)*85;
        const gap=65+34; // 最长提示半宽 + 导航留白
        if(Math.abs(x-mx)<gap&&Math.abs(cy-my)<46)cx=mx+(x<mx?-gap:gap)
      }
    }
    cx=Math.max(width/2+5,Math.min(LW-width/2-5,cx));
    rr(c,cx-width/2,cy-14,width,28,6);c.fillStyle=hit?'#752c1cf2':'#172522df';c.fill();
    c.strokeStyle=hit?'#ffcc6a':'#76a799';c.lineWidth=1.2;c.stroke();
    txt(c,label,cx,cy,'600 15px '+FONTS,hit?'#ffedaa':'#e1ffff','center')
  }
  function reelDraw(c,a,p,z,art,low){
    const [x,y]=W2S(p.x,p.y),[tx,ty]=rodMotion(c,a,x,y,z,art,true);
    if(low)return;
    const u=a.elapsed/reelTime;
    c.save();c.translate(tx+(x-tx)*u,ty+(y-38*z-ty)*u-56*Math.sin(u*Math.PI));
    c.rotate((x>tx?1:-1)*(.4-u));c.globalAlpha=Math.min(1,3*(1-u));
    art?.icon?.(c,'fish'+a.tier,0,0,36*z);c.restore()
  }
