// 实景固定在场景坐标，摄影机只追随战斗。相邻场景叠边只烘焙一次。
const CROWN_PLATE={2:'span01',3:'hunt01',4:'market01',6:'banquet01',9:'mirror01',13:'crypt',14:'choir01',16:'royal01'};
const crownSheets=new WeakMap();
function crownTile(img,id){
  if(crownSheets.has(img))return crownSheets.get(img);
  const w=img.naturalWidth,srcH=img.naturalHeight;
  const h=id===4?Math.round(srcH*2062/1920):id===13?Math.round(srcH*1920/1540):srcH;
  const cv=mkCv(w,h),c=cv.getContext('2d');
  if(id===4){
    // 喷泉和街灯相对地标上移了 142。只将南侧屋檐和石路延到区界。
    const t=Math.round(srcH*.8);
    c.drawImage(img,0,0,w,t,0,0,w,t);
    c.drawImage(img,0,t,w,srcH-t,0,t,w,h-t)
  }else if(id===13){
    // 落地与返回共用同一块安息堂。上、下两端沿用坠落时的暗色倒影，东西与邻区渐隐。
    const t=Math.round(srcH*150/1540),bottom=t+srcH;
    c.drawImage(img,0,t);
    c.save();c.scale(1,-1);c.drawImage(img,0,-t);c.drawImage(img,0,-bottom-srcH);c.restore();
    c.fillStyle='#090c2299';c.fillRect(0,0,w,t);c.fillRect(0,bottom,w,h-bottom);
    c.fillStyle='#14133345';c.fillRect(0,t,w,srcH)
  }else{
    c.drawImage(img,0,0);
    if(id===2||id===16){
      c.fillStyle=id===2?'#12193024':'#15112624';c.fillRect(0,0,w,h)
    }
  }
  c.globalCompositeOperation='destination-in';
  const gr=c.createLinearGradient(0,0,w,0);
  for(const [p,a] of [[0,0],[.035,.4],[.082,1],[.918,1],[.965,.4],[1,0]])gr.addColorStop(p,'rgba(0,0,0,'+a+')');
  c.fillStyle=gr;c.fillRect(0,0,w,h);crownSheets.set(img,cv);return cv
}
function crownCustom(g,u){
  if(u.mob==='nt_witch')return crownWitchHidden(g,u);
  if(u.pk?.life==='bridge'&&!crownBridgeOpen(g))return true;
  return (u.mob==='nt_dragon'||u.mob==='nt_jaw_scale'||u.mob==='nt_wing_joint'||u.mob==='nt_clutch')&&!!khVistaPic(g,'wyrm');
}
// 整幅原画左右各有 8.2% 的渐隐边，中段不透明，再往西画到 -7000 为止。
// 返回下面那一层街区还露得出来的一条 [左, 右]。null 是整屏都要画，左不小于右就是完全看不见。
function crownGap(g,x0,y0,x1,y1){
  for(const z of g.map.zones){
    const key=z.id!==13&&CROWN_PLATE[z.id];
    if(!key||y0<z.y-960||y1>z.y+960)continue;
    const half=(z.w+(z.id<=4?200:330))*.417,l=Math.max(z.x-half,-7000),r=Math.min(z.x+half,7000);
    if(x0>=r||x1<=l||x0<l&&x1>r||!khVistaPic(g,key))continue;
    return x0<l?[x0,l+1]:[r-1,x1]
  }
  return null
}
function crownGround(c,g,S,x0,y0,x1,y1){
  // 黑龙平台上方的不透明天幕能完全覆盖王庭远景时，只绘制上层。保留震屏与边界余量。
  const hiddenSky=x0>=3500&&y1<=-32&&khSampleMode(g)==='dragon'&&
    Math.abs(CAM.x-4940)*.106+32<(x1-x0)*.12&&Math.abs(CAM.y+960)*.15+32<(y1-y0)*.11&&
    KH_VISTA_MATERIALS.night.sky==='maps/3838282610319bb3a8d8.webp'&&khVistaPic(g,'sky');
  const gap=hiddenSky?[1,0]:crownGap(g,x0,y0,x1,y1);
  if(!gap)ntSpireGround(c,g,S,x0,y0,x1,y1);
  else if(gap[0]<gap[1]){
    // 只露出一窄条，就只画这一条
    c.save();c.beginPath();c.rect(gap[0],y0-9,gap[1]-gap[0],y1-y0+18);c.clip();
    ntSpireGround(c,g,S,gap[0],y0,gap[1],y1);c.restore()
  }
  if(x1>3400&&y0<0)crownHorizon(c,g,x0,y0,x1,y1);
  for(const z of g.map.zones){
    const key=CROWN_PLATE[z.id];
    if(!key||z.y-960>=y1||z.y+960<=y0||z.x+z.w/2+200<x0||z.x-z.w/2-200>x1)continue;
    const img=khVistaPic(g,key);
    c.save();c.beginPath();c.rect(-7000,z.y-960,14000,1920);c.clip();
    if(z.id===13){
      // 跨出追骑任务范围只结束事件，不切换底图和光照。
      if(img&&(g.rideQuest?.phase==='crypt'||ntLifeFlags(g).rider)){
        c.drawImage(crownTile(img,z.id),3770,0,1900,1920);
        rqCryptLights(c,g)
      }
    }else{
      let w=z.w+(z.id<=4?200:330),h=z.id===2?2640:z.id===4?2062:1920;
      let top=z.y+(z.id===2?-1240:z.id===4?-1102:-960);
      if(img&&z.id===16){
        // 上半部包含栏杆、墙体与三道台阶。把台阶底部以下的实心地坪铺到桥头。
        const tex=crownTile(img,z.id),cut=Math.round(tex.height*.58),line=CROWN_HALL.line-z.y;
        c.drawImage(tex,0,0,tex.width,cut,z.x-w/2,z.y-960,w,960+line+.6);
        c.drawImage(tex,0,cut,tex.width,tex.height-cut,z.x-w/2,z.y+line,w,960-line);
      }else if(img){
        const tex=crownTile(img,z.id),x=z.x-w/2;
        // 邻区重叠时沿用分区裁切。仅复用视口中心的静态图，前景与事件始终实时绘制。
        const centered=Math.abs(CAM.x-z.x)<z.w/2&&Math.abs(CAM.y-z.y)<960;
        if(!centered||khSampleMode(g)==='dragon'||!khPilotPan(c,0,tex,x,top,w,h))c.drawImage(tex,x,top,w,h)
      }
      if(z.id<=4)crownOuter(c,g,z,x0,y0,x1,y1);
      else crownPalace(c,g,z,x0,y0,x1,y1)
    }
    c.restore();
  }
  // 南排门楼最后画，否则北排实景会透过城墙。过门仍按原门洞让出通路。
  if(y0<0&&CAM.y>-60)for(const z of g.map.zones){
    if(z.y<0||z.x-z.w/2>=x1||z.x+z.w/2<=x0)continue;
    if(NT_SPIRE_PANELS[z.id])ntSpireFacade(c,g,z,ntSpirePanel(g,z));
    if(z.id===2){
      // 长桥靠关卡一侧的云层延展到门楼高度，挡住北排工坊的木地板。
      const bridge=khVistaPic(g,'span01');
      if(!bridge)continue;
      c.save();c.globalAlpha=clamp((CAM.y+60)/60,0,1);
      c.drawImage(bridge,0,0,bridge.naturalWidth,bridge.naturalHeight*280/2640,z.x-z.w/2,-470,z.w,471);
      c.fillStyle=khVistaBand(c,0,-470,0,0,'#0d1229eb','#12193024');c.fillRect(z.x-z.w/2,-470,z.w,471);
      c.restore()
    }
  }
}
function crownZoom(g,x,y,z,near){
  if(rqHere(g)&&g.rideQuest?.phase!=='crypt')return z;
  const bridge=y>0?rqSoft((1050-Math.abs(x+4375))/530):0;
  const top=y<0?rqSoft((x-3230)/1000):0;
  const cross=g.ntLower!=null&&g.t-g.ntLower<2.3&&x>1600&&x<3700&&y<0;
  const hall=y<0&&Math.abs(x-2625)<920;
  const scale=hall?(g.crownKing?.phase==='ready'||!g.crownKing ? .463 : .425):(near?.515:.49);
  if(crownAerie.active(g))return crownAerie.camera(g,x,y)[2];
  if(y<0&&x>4250&&crownSiege.active(g)){
    // 板面和前爪在相同投影下，要留出血条、团队框和摇杆的空间。
    const p=rqSoft((x-4250)/950),q=g.crownClimb;
    const wide=q.phase==='waiting'?0:rqSoft((q.time-2.1)/2);
    return lerp(Math.min(z,.438),Math.min(.373+.025*wide,LW/1900,LH/995),p);
  }
  return Math.min(z,lerp(scale,cross?.39:.438,Math.max(bridge,top,cross?1:0)),LW/1360)
}
function crownFocus(g,x,y,fx,fy,z){
  if(rqHere(g)&&g.rideQuest?.phase!=='crypt')return [fx,fy];
  const west=y<0&&x<0,sky=y<0&&x>4800;
  const a=g.map.arenas.find(a=>a.reg===regionAt(g.map,x,y)?.id&&Math.abs(a.x-x)<a.w+220);
  if(a){
    const k=rqSoft((a.w+210-Math.abs(x-a.x))/400);
    const off=a.zone===2?136:a.zone===3?95:a.zone===17?124:115;
    fx=lerp(fx,lerp(x,a.x,sky?.82:.58),k);
    fy=lerp(fy,a.y-off+(y-a.y)*.27,k);
    if(a.zone===16){
      const q=g.crownKing;
      const hold=q&&q.phase!=='ready';
      // 入场把梯顶和队伍同框。开战后重心下移到大厅。
      const step=hold?rqSoft(((g.byId[q.id]?.y??q.from)-q.from)/(q.to-q.from)):1;
      const mid=lerp(-1190,-909,step);
      fx=lerp(fx,a.x,.32*k);
      fy=lerp(fy,mid+(y-a.y)*(hold?.11:.37),k);
      if(hold)fy=Math.max(fy,y-110/(z*KY));
    }
  }else if(!g.boss)fx+=west?-50:50;
  fx=clamp(fx,x-LW*.19/z,x+LW*.215/z);
  const holding=a?.zone===16&&g.crownKing&&g.crownKing.phase!=='ready';
  fy=clamp(fy,y-(holding?110:92)/(z*KY),y+95/(z*KY));
  if(g.ntLower!=null&&x>1700&&x<3700&&y<0&&g.t-g.ntLower<2.85){
    const age=g.t-g.ntLower;
    fx=lerp(fx,Math.min(x+LW*.39/z,3620),rqSoft(age/.52)*rqSoft((2.85-age)/.72));
  }
  if(crownAerie.active(g))return crownAerie.camera(g,x,y);
  if(y<0&&x>4300&&crownSiege.active(g)){
    const p=rqSoft((x-4300)/1090),q=g.crownClimb;
    const rise=q.phase==='waiting'?0:rqSoft((q.time-.68)/2.86);
    fx=lerp(fx,clamp(5850+(x-5850)*.21,x-LW*.193/z,x+LW*.21/z),p);
    const mid=-1025-rise*115+(y+925)*.12;
    fy=lerp(fy,Math.max(mid,y-(LH*.265)/(z*KY)),p)
  }
  return [clamp(fx,-6890,6100),clamp(fy,-1470,1450)]
}
