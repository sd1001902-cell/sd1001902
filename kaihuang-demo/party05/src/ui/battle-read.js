// 三座正式秘境。只在不透明的操作面板上接回被挡的那段预警，地面、技能命中区都不挪。
// 同名普通副本、战术地图和已退出的战场不走这层。没有预警时仍用原来的文字和按钮缓存。
function khBattleRoom(g){
  return g.ks&&g.player.alive&&!HUD.mapBig&&g.state==='play'&&
    (g.dgId==='xiong'||g.dgId==='xuangong'||g.dgId==='liubo')&&!!khAtlas(g)
}
// 天倾墟行军中只给技能盘后的守军让出图案位置。远敌不牵引镜头，首领房和过场沿用原规则。
function khCragSkillOverlap(g){
  return g.dgId==='tianqing'&&g.raid&&g.map?.cragWays&&!g.seal&&g.player.alive&&
    !HUD.mapBig&&g.state==='play'&&!bpAngle(g)&&!khRaidCut(g)
}
// 技能盘与队员共用原镜头。只检查头到胸口的短线段，擦过脚边不使整键闪烁。
// 有交集才分配表，方向表示给人让出画面后图案可以放在哪边。按下缩放仍跟随原按键。
function khBattleBodies(g){
  const crag=khCragSkillOverlap(g);
  if(!crag&&!khBattleRoom(g))return;
  const z=VIEW.z,a=Math.min(1,ACC/TICK),left=HUD.pot.x-HUD.pot.r-18*z;
  let covered;
  function test(b,x,y){
    const dx=b.x-x,dy=Math.max(0,Math.abs(b.y-y)-13*z);
    if(dx*dx+dy*dy>b.r*b.r)return;
    if(!covered)covered=new Map();
    if(!covered.has(b))covered.set(b,crag?1:dx<0?-1:1)
  }
  if(crag){
    // 固定右上角图案，守军横穿按键或多人叠在同一键时都不左右翻转。
    for(const u of g.units){
      if(u.team!==1||!u.alive||u.reset||u.def.sunk||u.kind==='boss'||u.fly||u.swal>0)continue;
      const [x,y]=W2S(lerp(u.px,u.x,a),lerp(u.py,u.y,a));
      if(x<left||x>LW+12||y>LH+62*z)continue;
      const center=y-uz(u)*z;
      for(const b of HUD.btn)test(b,x,center)
    }
    return covered
  }
  for(const u of g.party){
    if(!u.alive||u.swal>0)continue;
    const [x,y]=W2S(lerp(u.px,u.x,a),lerp(u.py,u.y,a));
    if(x<left||y<HUD.buff.y-HUD.buff.r||y>LH+62*z)continue;
    const center=y-37*z;
    for(const b of HUD.btn)test(b,x,center);
    test(HUD.buff,x,center);test(HUD.pot,x,center);test(HUD.cyc,x,center)
  }
  return covered
}
function khBattleRead(g){
  if(!khBattleRoom(g))return;
  const sea=g.dgId==='liubo'&&g.m5, marsh=g.dgId==='xiong', water=sea&&m5Water(g);
  if(!g.zones.length&&!(marsh&&(g.marks.length||g.half))&&
    !water&&!(sea&&(sea.mark||sea.tide?.ph<=1)))return;
  // 读秒和自己的生命/资源数字最后写一次，原图标、状态、冷却扇形及触控数据只画/登记一次。
  const labels=[];
  return {text(...args){labels.push(args)},paint(c){
    c.save();
    // 技能名和核心状态已经烘在底牌里，线经过字时只留细线。不能重复调用状态绘制登记点击区。
    const captions=new Path2D();
    c.beginPath();
    const disk=({x,y,r},pad)=>{c.moveTo(x+r+pad,y);c.arc(x,y,r+pad,0,TAU)};
    const {x,y,w}=HUD.vitals;
    c.rect(x-2,y-2,w+4,24);
    if(g.player.cast)c.rect(x+18,y+22.5,w-36,13);
    for(const s of HUD.stHit||[])if(s.mode==='me'&&s.y<y){
      if(s.half){
        c.rect(s.x-s.half,s.y-10,s.half*2,20);
        captions.rect(s.x-s.half,s.y-7,s.half*2,13)
      }
      else disk(s,-2)
    }
    for(const b of HUD.btn){
      disk(b,2.5);
      captions.rect(b.x-b.r,b.y+b.r*.8-10,2*b.r,12)
    }
    disk(HUD.pot,1);disk(HUD.cyc,1);
    if(SK[g.player.sk[SK_SLOTS]]?.burst)disk(HUD.buff,3);
    c.clip();
    const trim=new Path2D(captions);
    trim.rect(0,0,LW,LH);
    c.lineJoin='round';c.lineCap='butt';
    c.lineDashOffset=0;
    const edge=(color,dash=[],offset=0,base='rgba(42,13,10,.82)',width=4.8)=>{
      c.save();c.clip(trim,'evenodd');
      c.setLineDash([]);c.lineWidth=width;c.strokeStyle=base;c.stroke();
      c.setLineDash(dash);c.lineDashOffset=offset;c.lineWidth=2.5;c.strokeStyle=color;c.stroke();
      c.restore();
      c.save();c.clip(captions);
      c.globalAlpha=.46;c.setLineDash([]);c.strokeStyle=color;c.lineWidth=1.6;c.stroke();
      c.restore()
    };
    const ring=(p,r)=>{
      const [cx,cy]=W2S(p.x,p.y),rx=r*VIEW.z;
      c.beginPath();c.ellipse(cx,cy,rx,rx*KY,0,0,TAU)
    };
    if(marsh){
      if(g.half)khBattleDivide(c,g,edge);
      for(const m of g.marks){
        const u=g.byId[m.id];if(!u?.alive)continue;
        const near=g.party.some(p=>p.alive&&p!==u&&len2(p.x-u.x,p.y-u.y)<=m.r);
        ring(u,m.r);edge(near?'#ff6955':'#ffbe5a',[9,6],-NOW*30)
      }
    }
    if(sea){
      const tide=sea.tide,center={x:sea.cx,y:sea.cy};
      if(water){
        ring(center,water);edge('#ffe4a4',[14,8],-NOW*30,'rgba(170,54,29,.94)',6)
      }
      if(tide?.ph<=1){ring(center,tide.R1);edge('#99f7af',[10,7],water?-NOW*30:0)}
      if(sea.mark){
        const spots=m5MarkSpots(g,sea.mark);
        for(let i=0;i<spots.length;i++){
          ring(spots[i],sea.mark.a.r*.55);edge(i?'#6fe0d0':'#ffd666',[6,6],water?-NOW*30:0)
        }
      }
    }
    // 复用正式战斗的投影和视线裁切，不能把船舷/宫墙后面没伤害的地方涂红。
    for(const z of g.zones){
      const [cx,cy]=W2S(z.x,z.y),r=(z.kind==='line'?Math.hypot(z.len,z.w/2):z.r)*VIEW.z;
      if(cx+r<x-6||cx-r>LW+4||cy+r*KY<HUD.buff.y-HUD.buff.r-8||cy-r*KY>LH+4)continue;
      const mask=z.jadeMask&&khWaterMap(g);
      if(mask)mask.jadeWarnClip(c,g,z);
      zonePath(c,z,1);
      if(z.kind==='soak')edge('#ffe082',[10,6]);
      else{
        c.fillStyle='rgba(238,58,21,.16)';c.fill();
        edge(z.t<.28*z.dur?'#ffd246':'#ff854c')
      }
      if(mask)c.restore()
    }
    c.restore();
    for(const args of labels)txt(...args)
  }}
}
// 九婴的水火分界独立于 G.zones，沿用 drawMech2 的边界与方向。
function khBattleDivide(c,g,edge){
  const h=g.half,b=g.bounds,nx=Math.cos(h.a),ny=Math.sin(h.a),p=(a,d)=>W2S(h.x-ny*a+nx*d,h.y+nx*a+ny*d);
  c.save();c.beginPath();
  if(b.t==='c')c.ellipse(...W2S(0,0),b.r*VIEW.z,b.r*VIEW.z*KY,0,0,TAU);
  else c.rect(...W2S(-b.w/2,-b.h/2),b.w*VIEW.z,b.h*VIEW.z*KY);
  c.clip();c.beginPath();c.moveTo(...p(-1500,0));c.lineTo(...p(1500,0));
  c.lineTo(...p(1500,1500));c.lineTo(...p(-1500,1500));c.closePath();
  c.fillStyle='rgba(238,58,21,.13)';c.fill();
  edge(h.warm>0?'#ffc86e':'#ffecaa',h.warm>0?[12,8]:[]);
  c.restore()
}
