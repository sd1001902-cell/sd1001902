// 单图诊断页及未接入设备偏好的独立构建仍沿用全部可见。
function khMiniOn(key){return typeof khMapFilters==='undefined'||khMapFilters.on(key)}
// 采集地图共用各章的可走脚点。画稿偏移只负责树冠、鱼群等实景，不参与寻路。
const khResourceMap=(()=>{
  const icons={
    mine:['矿','#e0b7ff','M-8-2L-4-7H4L8-2L0 7Z','M-7-2H7M-3-2L0 6L3-2L0-6Z'],
    wood:['木','#ffd079','M0-8L-5-2H-3L-7 4H-1V7H1V4H7L3-2H5Z','M0-3V4'],
    herb:['草','#9af884','M-5 6Q-10-4 7-7Q8 8-5 6Z','M-6 7L3-3M-2 2L-2-1'],
    fish:['鱼','#76edff','M-8-5L-3-2Q3-9 9 0Q3 9-3 2L-8 5L-7 0Z','M4-1L4 0M0-3Q-3 0 0 3'],
    skin:['皮','#ff9a72','M-4-7Q0-4 4-7L7-4Q3 0 7 4L4 7Q0 4-4 7L-7 4Q-3 0-7-4Z','M0-3V3M-2-1H2M-2 2H2']
  };
  const dark='#111d24',paths={},stamps={};
  function legend(g){
    if(!wild(g)||!khEco.nodes(g).length)return '';
    return Object.values(icons).map(([label,color,d,line])=>
      '<i style="display:flex;align-items:center;gap:1px;font-style:normal"><svg aria-hidden="true" width="16" height="16" viewBox="-11 -11 22 22">'+
      '<circle r="10" fill="'+dark+'" stroke="'+color+'"/><path fill="'+color+'" d="'+d+'"/>'+
      '<path fill="none" stroke="'+dark+'" stroke-width="1.4" stroke-linecap="round" d="'+line+'"/></svg>'+label+'</i>'
    ).join('')
  }
  function badge(c,key,x,y,r,state,small){
    const [,tone,d,line]=icons[key],color=state===0?'#bcbab0':tone;
    const [body,detail]=paths[key]??=[new Path2D(d),new Path2D(line)];
    c.save();c.translate(x,y);c.scale(r/11,r/11);
    c.fillStyle=dark;c.beginPath();c.arc(0,0,11,0,TAU);c.fill();
    if(state===3){
      c.beginPath();c.arc(0,0,9.1,0,TAU);c.strokeStyle=color;c.lineWidth=small?1.45:1.2;c.stroke()
    }else c.scale(1.12,1.12);
    c.fillStyle=color;c.fill(body);
    if(!small||key==='mine'||key==='fish'||key==='herb'){
      c.strokeStyle=dark;c.lineCap='round';c.lineWidth=1.4;c.stroke(detail);
      if(!state){
        c.beginPath();c.moveTo(-6,6);c.lineTo(6,-6);c.lineWidth=2;c.stroke()
      }
    }
    c.restore()
  }
  // 常驻小地图只生成十张微型印记。底图、敌人、任务和本人的原画序不变。
  function stamp(key,ready){
    const id=key+(ready?1:0);
    if(!stamps[id]){
      const a=document.createElement('canvas');
      a.width=a.height=36;
      badge(a.getContext('2d'),key,18,18,18,ready?3:1,true);
      stamps[id]=a
    }
    return stamps[id]
  }
  function wild(g){
    return !!CH&&g===G&&g?.kind==='field'&&g.player&&!khTownField(g)&&!g.ks&&!g.raid&&!g.rideQuest&&
      !g.qlFerry&&!g.pine?.voyage&&!g.pine?.loadingHollow&&!g.ridge?.passing&&!(g.ridge&&Ridge.Flight.active)
  }
  // 采集、拜师和读档都会换掉角色生活记录，升级也会影响品阶。冷却仍按实时账本判断。
  let last=null;
  function book(){
    const data=CH.khEco?.gather;
    if(!last||last.ch!==CH||last.lv!==CH.lv||last.data!==data){
      const tier={},gather=khEco.get('gather');
      for(const k of data?.skills||[])tier[k]=gather.progress(CH,k).tier;
      last={ch:CH,lv:CH.lv,data,tier}
    }
    return last
  }
  function state(n,b,t){
    if(b.data?.ready?.[n.id]>t)return 0;
    const tier=b.tier[n.skill];
    return !tier?1:tier<n.tier?2:3
  }
  function nearby(g,b,mini){
    const list=khEco.nodes(g);
    if(!list.length||mini&&!b.tier.skin)return list;
    const corpses=khEco.get('loot')?.skinSpots?.(g);
    return corpses?.length?list.concat(corpses):list
  }
  function mini(g,c,m,h,ox,oy,kx,ky){
    if(!wild(g))return;
    khCampDots(c,g,o=>[ox+o.x*kx,oy+o.y*ky],false,(x,y)=>x>m.x+3&&x<m.x+m.w-3&&y>m.y+3&&y<m.y+h-3);
    if(!khMiniOn('resource'))return;
    const b=book(),t=Math.max(khEco.now(),b.data?.at||0);
    const px=ox+g.player.x*kx,py=oy+g.player.y*ky,points=[];
    const hasSkill=!!b.data?.skills?.length;
    for(const n of nearby(g,b,true)){
      if(hasSkill&&!b.tier[n.skill])continue;
      let x=ox+n.x*kx,y=oy+n.y*ky;
      if(x<m.x||x>m.x+m.w||y<m.y||y>m.y+h)continue;
      const status=state(n,b,t);
      if(!status)continue;
      const r=status===3?6:4.5;
      // 站在脚点上仍能看到图案，中心的方向箭头始终留给玩家。
      const dx=x-px,dy=y-py,d=Math.hypot(dx,dy);
      if(d<r+5){
        x=px+(d>.1?dx/d:0)*(r+5);
        y=py+(d>.1?dy/d:-1)*(r+5)
      }
      x=Math.max(m.x+r,Math.min(m.x+m.w-r,x));
      y=Math.max(m.y+r,Math.min(m.y+h-r,y));
      points.push({x,y,r,status,skill:n.skill})
    }
    if(!points.length)return;
    points.sort((a,b)=>b.status-a.status);
    c.save();
    const placed=[];
    for(const {x,y,r,status,skill} of points){
      // 南境的常驻图用整张地图，避开底部地名和荒原上方的安全提示。
      const top=g.pine?.zone==='waste'&&Math.abs(x-m.x-m.w/2)<23?m.y+14:m.y;
      const bottom=m.y+h-(g.pine&&Math.abs(x-m.x-m.w/2)<25?10:0);
      const clear=(u,v)=>u>=m.x+r&&u<=m.x+m.w-r&&v>=top+r&&v<=bottom-r&&
        (u-px)**2+(v-py)**2>=(r+4)**2&&placed.every(p=>(p.x-u)**2+(p.y-v)**2>=(p.r+r-1)**2);
      let u=x,v=Math.max(top+r,Math.min(bottom-r,y));
      if(!clear(u,v)){
        for(const [a,b] of rays)if(clear(x+a*r,v+b*r)){u=x+a*r;v+=b*r;break}
        if(!clear(u,v))continue
      }
      c.globalAlpha=status===3?1:status===2?.75:.62;
      c.drawImage(stamp(skill,status===3),u-r,v-r,2*r,2*r);
      placed.push({x:u,y:v,r})
    }
    c.restore()
  }
  // 区域图里先给任务、角色和地标留位。挪开的小印用细线指回脚点，点按仍走原寻路。
  const rays=Array.from({length:16},(_,i)=>{
    const a=i*TAU/16;
    return [Math.sin(a),-Math.cos(a)]
  });
  function room(v,pt,r,blocks,dots){
    const free=(x,y)=>{
      if(x<r||x>v.w-r||y<r||y>v.h-r)return false;
      for(const a of blocks)if((a.x-x)**2+(a.y-y)**2<(r+(a.r||10))**2)return false;
      for(const a of dots)if((a.x-x)**2+(a.y-y)**2<(r+a.r+1)**2)return false;
      return true
    };
    if(free(pt.x,pt.y))return pt;
    for(const len of [r+3,r+8,r+13,r+19])for(const [dx,dy] of rays){
      const x=pt.x+dx*len,y=pt.y+dy*len;
      if(free(x,y))return {x,y}
    }
  }
  function drawRegion(g,c,v,blocks=[]){
    if(!wild(g))return [];
    const b=book(),t=Math.max(khEco.now(),b.data?.at||0),dots=[],rows=[];
    for(const n of nearby(g,b,false)){
      const at=g.pine?{x:n.x/g.pine.K,y:n.y/g.pine.KY}:{x:n.x,y:n.y};
      const pt=v.pixel(at);
      if(pt.x<0||pt.y<0||pt.x>v.w||pt.y>v.h)continue;
      const status=state(n,b,t),name=khEco.catalog[n.skill+n.tier].name;
      at.n=name+[' · 恢复中',' · 未学',' · 需进阶',''][status];
      rows.push({at,pt,status,skill:n.skill})
    }
    rows.sort((a,b)=>b.status-a.status);
    c.save();c.lineWidth=1.4;
    for(const {at,pt,status,skill} of rows){
      let r=[5,6,7,9][status]+Math.min(2,v.zoom-1);
      let pos=room(v,pt,r,blocks,dots);
      if(!pos&&r>6){
        r=6;pos=room(v,pt,r,blocks,dots)
      }
      if(!pos)continue;
      const {x,y}=pos;
      dots.push({x,y,r,at,status,skill});
      if(pos!==pt){
        c.globalAlpha=status===3?.94:.52;
        c.beginPath();c.moveTo(pt.x,pt.y);c.lineTo(x,y);
        c.strokeStyle=dark;c.lineWidth=2.6;c.stroke();
        c.strokeStyle=icons[skill][1];c.lineWidth=1.1;c.stroke()
      }
    }
    for(const {x,y,r,status,skill} of dots){
      c.globalAlpha=[.57,.68,.85,1][status];
      badge(c,skill,x,y,r,status,false)
    }
    c.restore();return dots
  }
  return {mini,drawRegion,legend}
})();
