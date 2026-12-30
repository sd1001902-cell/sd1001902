// 区域图和小地图共用一幅地形缩图。底图按地面投影绘制，图标、点选均走 05 世界坐标。
const MailMap=(()=>{
  const X=.85,Y=.85*.62,left=-3630,top=-1030,width=4260,height=1740;
  const ids=['s10','s04','s13'];
  const field=['',left,top,width,height];
  const area=()=>QLand.yards[G.ridge.id]||field;
  function stops(){
    const gate=QL.gates();
    if(!area()[0])return gate;
    return [...gate,...G.npcs.filter(a=>a.id!=='runner'&&a.id!=='guest')]
  }
  function name(){
    if(Flight.active)return Flight.airZone(G);
    const id=QGeo.zone(G.player.x,G.player.y);
    if(id==='wharf')return G.player.x*X<1250?'晒衣坡':'回信埠';
    if(id==='s13'&&Math.abs(G.player.x*X+2962)<108)return '风轮院';
    return QPts[id].n
  }
  let chart,key;
  function background(){
    const [yard,x,y,w,h]=area();
    if(yard){
      if(key===yard)return chart;
      key=yard;chart=document.createElement('canvas');chart.width=w;chart.height=h;
      const c=chart.getContext('2d');
      c.drawImage(IMAGES[yard],0,0,w,h);
      c.fillStyle='#0c203b78';c.fillRect(0,0,w,h);
      c.save();c.translate(-x,-y);c.beginPath();
      const shape=QGeo.outlines[{street:2,forge:3,wharf:4}[yard]];
      for(const ring of [shape,...QGeo.holes.filter(([[u,v]])=>u>=x&&u<=x+w&&v>=y&&v<=y+h)]){
        c.moveTo(...ring[0]);for(const p of ring)c.lineTo(...p);c.closePath()
      }
      c.strokeStyle='#f5d399';c.lineWidth=2;c.stroke();
      c.clip('evenodd');c.drawImage(IMAGES[yard],x,y,w,h);c.restore();
      return chart
    }
    const seen=CloudRun.visits>0;
    const ready=im=>!!(im&&im.complete!==false&&(im.naturalWidth||im.width));
    const images=[IMAGES.ice,IMAGES.pass,IMAGES.base];
    const stamp=[seen,...images.map(ready)].join();
    if(key===stamp)return chart;
    key=stamp;
    if(!chart||chart.width!==width/2){
      chart=document.createElement('canvas');
      chart.width=width/2;chart.height=height/2;
    }
    const c=chart.getContext('2d');
    c.save();c.scale(.5,.5);c.translate(-left,-top);
    const sea=c.createLinearGradient(0,top,0,top+height);
    sea.addColorStop(0,'#263c4b');sea.addColorStop(.55,'#435965');sea.addColorStop(1,'#1b3340');
    c.fillStyle=sea;c.fillRect(left,top,width,height);
    c.lineJoin='round';c.lineCap='round';
    function trace(points,closed=false){
      c.moveTo(...points[0]);
      for(let i=1;i<points.length;i++)c.lineTo(...points[i]);
      if(closed)c.closePath();
    }
    function ink(color,size){c.strokeStyle=color;c.lineWidth=size;c.stroke()}
    // 云带只作地形背景。索道和可走岸路分别用虚线和实线，避免误认步行桥。
    for(let j=0;j<20;j++){
      c.beginPath();
      for(let x=left-30;x<=left+width+45;x+=35){
        const y=top+j*96+48*Math.sin(x*.004+j*.33)+13*Math.cos(x*.011-j*.2);
        c.lineTo(x,y);
      }
      ink('#c3d8e316',4);
    }
    const draw=(i,u,v,w,h)=>{
      if(ready(images[i]))c.drawImage(images[i],u,v,w,h);
    };
    for(const [index,shape] of QGeo.outlines.slice(0,2).entries()){
      const locked=index===1&&!seen;
      c.beginPath();trace(shape,true);
      ink('#0f283e31',134);ink('#bbd5dd24',86);ink('#10263499',43);ink('#b3c8ca',10);
      c.save();c.clip();
      c.fillStyle=index?'#998a79':'#7b999f';c.fillRect(left,top,width,height);
      c.globalAlpha=locked?.22:.78;
      if(index)draw(2,-3462,-661,864,402);
      else {draw(1,-1252,-133,864,486);draw(0,-432,-243,864,486)}
      c.globalAlpha=1;
      if(locked){c.fillStyle='#47596799';c.fillRect(left,top,width,height)}
      c.restore();
    }
    for(const shape of QGeo.holes.filter(r=>r[0][1]<top+height)){
      c.beginPath();trace(shape,true);
      c.fillStyle='#243942';c.fill();ink('#d2c9ab',3);
    }
    const lane=[[0,42],[-412,70],[-830,164],[-1010,186]];
    c.beginPath();trace(lane);ink('#3b3429b3',23);ink('#f6d9a0',10);
    c.beginPath();trace([[-1010,186],[-1160,-65],[-3180,-430]]);
    c.setLineDash([38,28]);ink('#182b39da',24);ink('#f6dfad',11);c.setLineDash([]);
    c.beginPath();c.arc(-1160,-65,34,0,Math.PI*2);
    c.fillStyle='#305663';c.fill();ink('#c3efe9',9);
    c.beginPath();trace([[-1176,-58],[-1160,-76],[-1144,-58]]);ink('#defcf6',9);
    c.restore();
    return chart
  }
  function mini(c,m){
    const on=typeof khMiniOn==='function'?khMiniOn:()=>true;
    const [yard,left,top,width,height]=area();
    const p=G.player,q=G.ridge,air=Flight.active,f=Flight.data;
    // 靠近图边时停止平移底图，保留玩家、目标和索道的实际相对位置。
    const h=m.h-17,scale=Math.max(air?.042:.12,(m.w+2)/width,(h+2)/height);
    const offset=(v,w,len)=>Math.max(1,Math.min(len*scale-w-1,v*scale-w/2));
    const ox=m.x-offset(p.x*X-left,m.w,width),oy=m.y-offset(p.y*Y-top,h,height);
    const px=x=>ox+(x*X-left)*scale,py=y=>oy+(y*Y-top)*scale;
    const cx=px(p.x),cy=py(p.y);
    c.save();rr(c,m.x,m.y,m.w,m.h,5);c.clip();
    c.fillStyle='#0f2835';c.fillRect(m.x,m.y,m.w,m.h);
    c.save();c.beginPath();c.rect(m.x,m.y,m.w,h);c.clip();
    c.fillStyle='#304854';c.fillRect(m.x,m.y,m.w,h);
    c.drawImage(background(),ox,oy,width*scale,height*scale);
    if(!air&&q.road?.length&&on('quest')){
      c.beginPath();c.moveTo(cx,cy);
      for(const a of q.road)c.lineTo(px(a.x),py(a.y));
      c.strokeStyle='#493718';c.lineWidth=2.6;c.stroke();
      c.strokeStyle='#ffdf94';c.lineWidth=1.3;c.stroke();
    }
    if(!air&&typeof khResourceMap!=='undefined')khResourceMap.mini(G,c,m,h,px(0),py(0),X*scale,Y*scale);
    function dot(x,y,r,fill){
      c.beginPath();c.arc(x,y,r,0,Math.PI*2);
      c.fillStyle=fill;c.fill();c.lineWidth=1;c.strokeStyle='#0e202a';c.stroke();
    }
    if(on('place'))for(const id of yard?[]:ids){
      const a=QPts[id];
      if(id!=='s13'||CloudRun.visits>0)dot(px(a.x),py(a.y),2.3,'#f7e8c1');
    }
    if(!air&&on('place'))for(const a of G.npcs||[])dot(px(a.x),py(a.y),1.9,'#b4ebae');
    if(!air&&on('place'))for(const a of QL.gates())dot(px(a.x),py(a.y),2.8,'#ffce65');
    if(!air)for(const e of G.units)if(e.team===1&&e.alive)dot(px(e.x),py(e.y),e.elite?3:2.1,'#ff7f62');
    const aim=air?f?.aim:q.dest||(HUD.mark&&{x:HUD.mark[0],y:HUD.mark[1]});
    if(aim&&on('quest')){
      const dx=px(aim.x)-cx,dy=py(aim.y)-cy;
      const sx=dx<0?cx-m.x-5:m.x+m.w-5-cx,sy=dy<0?cy-m.y-5:m.y+h-5-cy;
      const s=Math.max(1,Math.abs(dx)/Math.max(1,sx),Math.abs(dy)/Math.max(1,sy));
      c.save();c.translate(cx+dx/s,cy+dy/s);c.rotate(Math.PI/4);
      c.fillStyle='#ffd467';c.fillRect(-3,-3,6,6);
      c.strokeStyle='#462b0e';c.lineWidth=1;c.strokeRect(-3,-3,6,6);c.restore();
    }
    if(on('me')){dot(cx,cy,4.2,'#4aefdb');dot(cx,cy,1.5,'#fff')}
    c.restore();
    txt(c,name(),m.x+m.w/2,m.y+m.h-8,'600 12px '+FONT,'#fff0cd','center',1.4);
    c.restore();c.save();rr(c,m.x,m.y,m.w,m.h,5);
    c.strokeStyle='#d2b982';c.lineWidth=1.1;c.stroke();c.restore();
  }
  function region(g){
    const [yard,left,top,width,height]=area();
    const p=g.player,q=g.ridge,air=Flight.active,seen=CloudRun.visits>0;
    const here=QGeo.zone(p.x,p.y);
    function move(to,label){
      if(Flight.active)return toast('飞行中可点「跟风」续飞，或用摇杆转向');
      if(QGeo.district(to.x,to.y)!==yard)return toast('请先走到街口');
      if((QGeo.zone(to.x,to.y)==='s13')!==(here==='s13'))return toast('隔着云海，点「起飞」或按 F 跟风过索');
      QL.nav(to,label,14);
    }
    const sites=yard?[]:ids.map(id=>{
      const a=QPts[id],current=!air&&here===id;
      return {...a,id,current,seen:id==='s13'?seen:id==='s10'||current||seen||!!QL.state.visits?.[id],
        caption:id==='s13'&&!seen?'未抵达':'',go:()=>move(a,a.n)}
    });
    if(!air&&here==='s13'){
      const hub=G.npcs.find(a=>a.id==='wright');
      if(hub)sites.push({...hub,n:'风轮院 · 木匠',seen:true,go:()=>QL.walkTo(hub)})
    }
    if(!air)for(const a of stops())sites.push({...a,current:false,seen:true,caption:a.to?'路口':'',
      go:()=>QL.walkTo(a)});
    const to=air?null:QL.quest?.aim(),goal=to&&QGeo.district(to.x,to.y)===yard?to:null;
    return {
      goal,goalName:goal?.title,
      title:'幽都山 · '+name(),me:p,sites,bg:background(),ratio:width/height,
      lim:{x0:left/X,y0:top/Y,x1:(left+width)/X,y1:(top+height)/Y},
      route:q.road,dest:q.dest,locked:()=>!Flight.active&&QL.locked(),
      snap(a){
        const b=QGeo.snap(a.x,a.y);
        return QGeo.district(b.x,b.y)===yard&&Math.hypot(b.x-a.x,b.y-a.y)<=64?b:null
      },
      move
    }
  }
  return {mini,region}
})();
