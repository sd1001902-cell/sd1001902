// 三境的战斗读图。底纹在单位下方，指示签在单位上方，都不改坐标、技能或命中。
const khSeaRead=(()=>{
  const active=(g,id)=>g.kind==='dungeon'&&g.dgId===id;
  const ink='#201411', gold='#ffda74', ice='#acdfff';
  const memory=new WeakMap();
  // 只给即将落地的角羽、潜渊，以及狐尾、鲲尾加内侧刻纹。共享原路径裁剪，
  // 不另画边界。人物、落羽、落地后的羽刺、施法进度仍由原画笔处理。
  function ground(c,g){
    const palace=active(g,'xuangong');
    if(!palace&&!active(g,'liubo'))return;
    for(const q of g.zones){
      if(q.t<=0||q.spike)continue;
      const id=g.byId[q.s]?.mob,cone=q.kind==='cone';
      if(cone){
        if(id!==(palace?'jiuweihu':'kun'))continue
      }else{
        if(!palace||q.kind!=='circle')continue;
        const falling=id==='gudiao'&&g.m4?.fall?.some(f=>f.s===q.s&&f.x===q.x&&f.y===q.y);
        if(!q.m4dive&&!falling)continue
      }
      const [x,y]=W2S(q.x,q.y),r=q.r*VIEW.z;
      if(x+r<0||x-r>LW||y+r*KY<0||y-r*KY>LH||r<10)continue;
      c.save();zonePath(c,q,1);c.clip();
      c.translate(x,y);c.scale(1,KY);
      c.beginPath();
      if(cone){
        // 扇骨两侧和弧内的短齿，露出半截也能分辨危险的一侧。
        for(const s of [-1,1]){
          c.save();c.rotate(q.a+s*q.half);
          for(let d=26;d<r-15;d+=23){c.moveTo(d,3*-s);c.lineTo(d+5,10*-s)}
          c.restore()
        }
        const n=Math.max(3,Math.floor(2*q.half*r/24));
        for(let i=0;i<n;i++){
          const a=q.a+q.half*((2*i+1)/n-1);
          c.moveTo((r-4)*Math.cos(a),(r-4)*Math.sin(a));
          c.lineTo((r-12)*Math.cos(a),(r-12)*Math.sin(a))
        }
      }else{
        const n=q.m4dive?8:4,depth=Math.min(11,r*.26);
        for(let i=0;i<n;i++){
          c.moveTo(r-depth-3,-5);c.lineTo(r-4,0);c.lineTo(r-depth-3,5);c.rotate(TAU/n)
        }
      }
      c.lineCap='round';c.lineJoin='round';
      c.lineWidth=4.7;c.strokeStyle='#531706';c.stroke();
      c.lineWidth=2.3;c.strokeStyle='#ffdb87';c.stroke();
      c.restore()
    }
  }

  // HUD 使用逻辑像素。沿实际圆键留边，死亡队友和已经离屏的血条不占位。
  function space(g,names){
    const blocks=[],circles=[];
    function rect(x,y,w,h){blocks.push({x,y,w,h})}
    function reserve(o){if(o)rect(o.x,o.y,o.w,o.h)}
    const {frames,map,basic,retreat,vitals,ctx,btn,joy,pot,cyc,buff,mount}=HUD;
    for(const f of frames)reserve(f);
    reserve(basic);reserve(retreat);
    if(HUD.ctxOn)reserve(ctx);
    rect(map.x-3,0,LW-map.x+3,map.y+map.h+61);
    rect(vitals.x,vitals.y-47,vitals.w,LH-vitals.y+47);
    for(const b of [...btn,joy,pot,cyc,buff,mount])if(b)circles.push(b);
    const top=68;
    if(FX.banner){
      const width=Math.min(LW,22*FX.banner.s.length+34);
      rect((LW-width)/2,65,width,FX.banner.s.length>14?50:32)
    }
    if(names){
      // 同帧姓名使用文字基线。包含挤到技能盘边上时向两侧移出的带框名牌。
      for(const n of names)rect(n.x-n.half,n.y-12,n.half*2,17);
      const p=g.player,z=VIEW.z,[x,y]=W2S(p.x,p.y),water=m5Water(g);
      rect(x-15,y-74*z-21,30,24);
      if(p.alive&&water){
        const map=typeof khSeaMap==='function'&&khSeaMap(g);
        const outside=map?map.seaOutside(g.m5,p,water):len2(p.x-g.m5.cx,p.y-g.m5.cy)>water;
        // drawMechTop5 的回圈文字及三角会上下浮动 3 像素，按整个摆幅避让。
        if(outside)rect(x-56,y-(uz(p)+86)*z-24,112,40)
      }
      if(FX.toast)rect(SAFE.l+145,(HUD.ctxOn?ctx.y-12:vitals.y-63)-30,LW-SAFE.l-SAFE.r-338,37)
    }
    for(const u of g.party){
      if(!u.alive)continue;
      const [x,y]=W2S(u.x,u.y),z=VIEW.z;
      rect(x-19*z,y-(u===g.player?98:87)*z,38*z,(u===g.player?99:88)*z)
    }
    for(const u of g.twins||[g.boss]){
      if(!u?.alive)continue;
      const b=khFoeLast.get(u.id);
      if(b?.u===u)rect(b.x-b.w/2,b.top-2,b.w,b.h+4)
    }
    function free(x,y,w,h){
      const l=x-w/2-3,r=x+w/2+3,t=y-h/2-3,b=y+h/2+3;
      return l>=3&&r<=LW-3&&t>=top&&b<=LH-4&&
        !blocks.some(k=>l<k.x+k.w&&r>k.x&&t<k.y+k.h&&b>k.y)&&
        !circles.some(k=>Math.max(0,l-k.x,k.x-r)**2+Math.max(0,t-k.y,k.y-b)**2<(k.r+2)**2)
    }
    // 优先沿用上一帧的空位，避免挤在一起时每帧交换左右。
    function put(u,options,w,h,preferred){
      const last=memory.get(u);
      const keep=last!=null&&options[last]&&free(...options[last],w,h);
      // 只有同等位置才求稳。拥挤消退后先回到自己的外侧，不跟着另一只鸟走。
      let i=keep?last:-1;
      if(!keep||last>=preferred){
        for(let j=0;j<(keep?preferred:options.length);j++){
          if(free(...options[j],w,h)){i=j;break}
        }
      }
      // 海墟队员挤到技能盘内时，沿最近的空隙继续找位置，不丢失颜色信息。
      if(i<0&&names){
        const [x,y]=options[0];
        let best=Infinity,at;
        for(let dy=-96;dy<=144;dy+=12)for(let dx=-168;dx<=168;dx+=12){
          const dist=dx*dx+(dy-36)**2;
          if(dist<best&&free(x+dx,y+dy,w,h)){best=dist;at=[x+dx,y+dy]}
        }
        if(at)i=options.push(at)-1
      }
      if(i<0)return null;
      const [x,y]=options[i];
      memory.set(u,i);rect(x-w/2,y-h/2,w,h);
      return [x,y]
    }
    return put
  }
  function label(c,at,w,h,s,col,px,solid=false){
    const [x,y]=at;
    rr(c,x-w/2,y-h/2,w,h,h*.42);
    c.fillStyle=solid?col:'rgba(28,19,16,.94)';c.fill();
    c.strokeStyle=solid?ink:col;c.lineWidth=1.4;c.stroke();
    txt(c,s,x,y+px*.35,'700 '+px+'px '+FONT,solid?ink:col,'center',solid?0:2)
  }
  function link(c,at,x,y,col){
    const d=Math.hypot(x-at[0],y-at[1]);
    if(d<14)return;
    c.save();c.translate(x,y);c.rotate(Math.atan2(at[1]-y,at[0]-x));
    c.beginPath();c.moveTo(5,0);c.lineTo(d,0);
    c.lineWidth=3;c.strokeStyle=ink;c.stroke();
    c.lineWidth=1.35;c.strokeStyle=col;c.stroke();
    c.beginPath();c.moveTo(0,0);c.lineTo(8,-4);c.lineTo(8,4);c.closePath();
    c.fillStyle=col;c.fill();c.strokeStyle=ink;c.lineWidth=1;c.stroke();c.restore()
  }
  function twins(c,g){
    const pair=g.twins;
    if(!active(g,'xiong')||!pair?.some(u=>u.alive&&u.combat))return false;
    const put=space(g),z=VIEW.z;
    c.save();
    // 先给可以集火的目标留位。与上方常驻双血条同层，避让本帧的头顶血条。
    const order=pair[0].guardK>0||pair[0].down>0?[pair[1],pair[0]]:pair;
    for(const u of order){
      if(!u.alive||!u.combat)continue;
      const [x,y]=W2S(u.x,u.y);
      if(x<0||x>LW||y<0||y>LH)continue;
      const other=pair[0]===u?pair[1]:pair[0],side=u.x===other.x?(u===pair[0]?-1:1):u.x<other.x?-1:1;
      const down=u.down>0,shut=!down&&u.guardK>0,col=shut?ice:gold;
      const s=down?'垂死 '+Math.ceil(u.down):shut?'护羽':'打这只',w=down?64:shut?42:54;
      const h=khBossHeight(u)*z,bw=khBossWidth(u,z),ay=y-h*.54;
      const dx=(bw*.45+w*.5)*side,dy=h*.24;
      const spots=[];
      for(const k of [1,.68,.4,0,-.36,-.65,-1]){
        for(const y0 of [ay,ay-dy,ay+dy])spots.push([x+dx*k,y0])
      }
      const at=put(u,spots,w,19,3);
      if(!at)continue; // 边角没有空位时保留脚圈、护羽和上方双血条。
      link(c,at,x+Math.sign(at[0]-x)*Math.min(Math.abs(at[0]-x)*.52,bw*.3),ay,col);
      label(c,at,w,19,s,col,12,!down&&!shut)
    }
    c.restore();return true
  }
  // 脚圈始终按原坐标绘制，文字单独排版，避免盖住人物与按键。
  function tideFeet(c,g,m){
    c.save();
    for(const u of g.party){
      const k=m.col[u.id];if(k===undefined||!u.alive)continue;
      const [x,y]=W2S(u.x,u.y),r=(u.r+9)*VIEW.z;
      c.strokeStyle=k?M5C.teal:M5C.gold;c.lineWidth=2.6;
      c.beginPath();c.ellipse(x,y,r,r*KY,0,0,TAU);c.stroke()
    }
    c.restore()
  }
  function tide(c,g,m,names=[]){
    if(!active(g,'liubo'))return false;
    const put=space(g,names),z=VIEW.z,hero=g.player,labels=[];
    c.save();
    // 队友站在技能盘后方时引线止于键缘，保留冷却数字和技能名。
    c.beginPath();c.rect(0,0,LW,LH);
    for(const b of [...HUD.btn,HUD.pot,HUD.cyc,HUD.buff])if(b){
      c.moveTo(b.x+b.r,b.y);c.arc(b.x,b.y,b.r,0,TAU)
    }
    c.clip('evenodd');
    // 自己先占位。贴近肩侧的短线避开头标，回圈与治疗数字仍留在上方。
    for(const u of [hero,...g.party.filter(p=>p!==hero)]){
      const k=m.col[u.id];if(k===undefined||!u.alive)continue;
      const [x,y]=W2S(u.x,u.y),mine=u===hero,col=k?M5C.teal:M5C.gold;
      if(x<0||x>LW||y<0||y>LH)continue;
      const w=mine?42:20,h=mine?21:19,ty=y-(mine?100:89)*z-h/2-4;
      const d=(19*z+w/2+8)*(u.id%2?-1:1);
      const shoulder=y-55*z;
      const spots=mine?[[x+d,shoulder],[x-d,shoulder],[x,ty]]:[[x,ty]];
      // 队友在鲲腹下集合时，原来的头顶与脚下都可能被占用。向两肩逐列找空位。
      for(const dx of [d,d*1.65,d*2.3]){
        for(const dy of [16,40,-8,64])spots.push([x+dx,ty+dy],[x-dx,ty+dy])
      }
      spots.push([x,ty-24],[x,y+24]);
      const at=put(u,spots,w,h,mine?11:3);
      if(!at)continue;
      if(Math.abs(at[0]-x)>1||at[1]<ty-10){
        const deep=khAtlas(g)?.depth?.(g,u,u.x,u.y)===2;
        const tipX=mine?x+Math.sign(at[0]-x)*14*z:x;
        link(c,at,tipX,y-(mine?54:deep?46:73)*z,col)
      }
      labels.push([at,w,h,(k?'青':'金')+(mine?' '+Math.ceil(m.t):''),col,mine?13:12])
    }
    c.restore();
    c.save();
    for(const args of labels)label(c,...args,true)
    c.restore();return true
  }
  return {active,ground,twins,tideFeet,tide}
})();
