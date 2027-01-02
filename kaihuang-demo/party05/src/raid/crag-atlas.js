// 绘卷仅负责全图构图。分区、附近、HUD 缩略图直接投影战斗里的房间和桥，避免误导走位。
const KH_CRAG_SHEET={
  size:[1843,853],
  locks:{'4:5':[251,589],'8:9':[453,123],'12:13':[1555,214]},
  loc:[[1650,693],[1108,750],[557,727],[198,660],[121,508],[302,355],[176,238],[182,104],[542,135],[955,88],[1306,112],[1655,106],[1190,280],[1321,491],[755,264],[758,492]],
  // 相邻节点间的弯折点沿原画石阶、索道布置。跨区只有实际存在的三处门。
  paths:[
    [1,2,1560,711,1518,748,1343,728,1184,769],[2,3,976,700,878,703,781,741],[3,4,446,679,377,729,290,750],
    [4,5,266,599,210,569],[5,6,182,458,169,393],[6,7,207,325,117,305],[7,8,245,196],
    [8,9,352,110],[9,10,721,149,768,121],[10,11,1094,148,1178,117],[11,12,1486,105],
    [12,13,1583,203,1536,222,1424,307,1342,278],[13,14,1369,274,1430,311,1541,464,1476,552,1363,569],
    [14,16,1194,588,1043,507],[16,15,521,439,545,305,614,242],[15,13,866,245,929,293,1041,292]
  ]
};
function khAtlasSheet(g){
  return g.dgId==='tianqing'?KH_CRAG_SHEET:g.dgId==='night'?KH_SPIRE_SHEET:null
}
function khAtlasSwitch(g,r){
  const [cmd,v]=r.hit.split(':'),z=g.map.zones[r.view.id-1];
  const reg=cmd==='region'?+v:z.reg,mode=cmd==='region'?'region':v;
  const here=ntAtlasHere(g);
  const target=mode==='near'?here:mode!=='region'||z.reg===reg?z:here?.reg===reg?here:g.map.zones.find(p=>p.reg===reg);
  HUD.ntAtlas={id:target?.id||z.id,mode}
}
function khAtlasProject(g,b,reg,mini=false){
  const r=g.map.regions[reg-1],p=g.player;
  // 分区全貌可适当加宽狭长河谷。附近视角跟随玩家，贴边时为队伍留出可见余量。
  let sx=b.w/(mini?3220:4280),sy=sx*KY;
  const ex=Math.max(0,g.map.w/2-b.w*.43/sx),ey=Math.max(0,g.map.h/2-b.h*.43/sy);
  const x=r?(r.x0+r.x1)/2:clamp(p.x,-ex,ex),y=r?(r.y0+r.y1)/2:clamp(p.y,-ey,ey);
  if(r){
    sx=(b.w-14)/(r.x1-r.x0);sy=(b.h-4)/(r.y1-r.y0);
    sx=Math.min(sx,sy*2.6);sy=Math.min(sy,sx*1.13)
  }
  return {sx,sy,X:q=>b.x+b.w*.5+(q-x)*sx,Y:q=>b.y+b.h*.5+(q-y)*sy}
}
function khAtlasViewport(g){
  const sheet=khAtlasSheet(g),v=HUD.ntAtlas||{},mode=v.mode||'all';
  const h=Math.min(486,LH-SAFE.b-14),w=Math.min(992,LW-SAFE.l-SAFE.r-16,(h-98)*2.67);
  const x=SAFE.l+(LW-SAFE.l-SAFE.r-w)/2,y=(LH-SAFE.b-h)/2,top=y+40,bottom=y+h-58;
  const reg=mode==='region'?(g.map.zones[(v.id||1)-1]?.reg||1):0,all=mode==='all';
  const tabs=['all','region','near'].map((key,i)=>({x:x+4+i*49,y,w:49,h:40,key:'view:'+key,name:['全图','分区','附近'][i],on:mode===key}));
  if(reg)for(const r of g.map.regions)tabs.push({x:x+(r.id-1)*w/4,y:top,w:w/4,h:36,key:'region:'+r.id,name:r.n,on:r.id===reg});
  const b={x:x+1,y:top+(reg?36:0),w:w-2,h:bottom-top-(reg?36:0)};
  const proj=all?null:khAtlasProject(g,b,reg),points=[];
  for(const z of g.map.zones){
    if(reg&&reg!==z.reg)continue;
    const xy=sheet.loc[z.id-1];
    const cx=all?b.x+b.w*xy[0]/sheet.size[0]:proj.X(z.x);
    let cy=all?b.y+b.h*xy[1]/sheet.size[1]:proj.Y(z.y);
    if(!all&&(cx<b.x+12||cx>b.x+b.w-12||cy<b.y+11||cy>b.y+b.h-11))continue;
    // 附近模式把地名放到场地上沿，避开中心的队伍和敌群。
    if((mode==='near'||reg&&g.dgId==='night')&&cy>b.y+64)cy-=Math.min(61,(z.box?.[3]||z.h*.4)*proj.sy);
    const name=z.boss?crewBossName(z.boss):'';
    const side=cx+name.length*14+25>b.x+b.w||all&&xy[4]===-1?-1:1;
    const lw=z.n.length*13+15,bw=name.length*13+15;
    const short=reg&&g.map.regions[reg-1].cols===1;
    const lx=clamp(short?cx-proj.sx*z.w/2-lw/2:cx+(all&&xy[3]||0),b.x+lw/2+2,b.x+b.w-lw/2-2);
    const above=cy+37>b.y+b.h||all&&xy[2]===-1;
    const ly=short?cy:cy+(above?-25:all&&xy[5]||25);
    const label={x:lx-lw/2,y:ly-11,w:lw,h:22};
    const tag=name?{x:side===1?cx+11:cx-11-bw,y:cy-11,w:bw,h:22}:null;
    points.push({z,cx,cy,label,tag,name,x:cx-17,y:cy-16,w:34,h:32})
  }
  return {sheet,b,proj,reg,mode,x,y,w,h,top,bottom,tabs,points,
    close:{x:x+w-44,y,w:44,h:40},action:{x:x+w-132,y:bottom+7,w:121,h:44}}
}
function khAtlasTarget(m,hit){
  const tab=m.tabs.find(hit);if(tab)return tab.key;
  if(!hit(m.b))return;
  // 两个目标紧邻时优先点到可见文字。往外扩展的热区不覆盖另一个目标。
  for(const q of m.points)if(hit(q.label))return q.z.id;
  const expand=a=>({x:a.x-5,y:a.y-5,w:a.w+10,h:a.h+10});
  for(const q of m.points)if(hit(q)||q.tag&&hit(expand(q.tag)))return q.name?'guide:'+q.z.id:q.z.id;
  for(const q of m.points)if(hit(expand(q.label)))return q.z.id
}
function khAtlasTerrain(c,g,b,pr,reg,mini,dot){
  if(g.dgId==='night')khSpireTerrain(c,g,b,pr,reg,mini,dot);
  else khCragTerrain(c,g,b,pr,reg,mini,dot);
  const {X,Y}=pr,M=g.map,p=g.player;
  for(const e of g.units)if(e.alive&&e.team&&e.kind!=='boss'&&!e.reset&&(!reg||e.pk?.reg===reg)){
    if(g.ntLife&&e.pk?.after&&!g.ntLife.flags[e.pk.after])continue;
    const x=X(e.x),y=Y(e.y);
    if(x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h)dot(x,y,mini?1.4:3.7,'#ff8a76','#341921',mini?.6:1)
  }
  if(!reg||g.dgId==='night')for(const e of g.bossU)
    if(e.alive&&(!reg||e.arena.reg===reg))dot(X(e.x),Y(e.y),mini?3:5,'#ffb76f','#32171c');
  for(const u of g.party)if(u.alive&&u!==p&&(!reg||regionAt(M,u.x,u.y)?.id===reg))dot(X(u.x),Y(u.y),mini?1.1:2.6,'#7ae3df','#193448',mini?.5:1);
  khMendBotDot(c,g,o=>[X(o.x),Y(o.y)],!mini,()=>!reg||regionAt(M,p.x,p.y)?.id===reg);
  if(g.ntRoute&&(!reg||g.ntRoute.zone.reg===reg))dot(X(g.ntRoute.x),Y(g.ntRoute.y),mini?3:7,'#765227','#ffe598',1.5);
  if(mini){
    dot(X(p.x),Y(p.y),4,'#172b36','#ffd98a',1.5);
    dot(X(p.x),Y(p.y),2,'#fff9df')
  }
}
function khCragTerrain(c,g,b,pr,reg,mini,dot){
  const {X,Y,sx,sy}=pr,flags=khLandFlags(g),M=g.map;
  const pad=mini?.65:1.3;
  const poly=(p,fill,edge,z)=>{
    c.beginPath();for(const [x,y] of p)c.lineTo(X(x),Y(y));c.closePath();
    c.fillStyle=fill;c.fill();
    const art=z?.box&&(mini?pr.ground?.(z):khCragSource(g,z,true));
    if(art){
      const [l,t,r,d]=z.box,{img,sx:left,sy:top,sw,sh,cut}=art;
      c.save();c.clip();c.globalAlpha=ntAtlasLock(g,z)?.27:mini?.92:.63;
      c.drawImage(img,left,top+cut,sw,sh-cut,X(z.x+l),Y(z.y+t),(r-l)*sx,(d-t)*sy);c.restore()
    }
    c.lineWidth=pad;c.strokeStyle=edge;c.stroke()
  };
  const visible=a=>!reg||M.zones[a.a-1].reg===reg||M.zones[a.b-1].reg===reg;
  for(const a of M.cragWays||[]){
    if(!visible(a))continue;
    const t=a.dx?0:a.r,d=t?0:a.r;
    if(X(Math.max(a.x,a.X)+t)<b.x||X(Math.min(a.x,a.X)-t)>b.x+b.w||
       Y(Math.max(a.y,a.Y)+d)<b.y||Y(Math.min(a.y,a.Y)-d)>b.y+b.h)continue;
    poly([[a.x-t,a.y-d],[a.X-t,a.Y-d],[a.X+t,a.Y+d],[a.x+t,a.y+d]],'#464940','#aa8c57')
  }
  for(const z of M.zones){
    if(reg&&reg!==z.reg)continue;
    const q=X(z.x),s=Y(z.y),a=z.w*sx/2,d=z.h*sy/2;
    if(q+a<b.x||q-a>b.x+b.w||s+d<b.y||s-d>b.y+b.h)continue;
    const locked=ntAtlasLock(g,z);
    const rim=z.rim||[[-z.w*.45,-z.h*.45],[z.w*.45,-z.h*.45],[z.w*.45,z.h*.45],[-z.w*.45,z.h*.45]];
    poly(rim.map(([u,v])=>[u+z.x,v+z.y]),locked?'#232739ef':['','#22403cfa','#1e3e50fa','#472b29fa','#2e314bfa'][z.reg],
      locked?'#687480':z.boss?'#ceac80':'#89b9aa',z);
    if(z.spot&&!flags[z.spot.key])dot(X(z.spot.x),Y(z.spot.y),mini?2.1:4.2,'#ffc867','#1a1812')
  }
  for(const a of M.cragWays||[])if(a.gate&&!g.gates[a.gate]&&visible(a)){
    // 两端崖沿到门的距离不同，锁门线与战斗场景共用墙体坐标。
    const wall=M.walls.find(d=>d.gate?.r===a.gate),horizontal=wall.a==='h';
    const x=X(horizontal?wall.gate.c:wall.at),y=Y(horizontal?wall.at:wall.gate.c);
    const u=horizontal?a.r*sx:0,v=horizontal?0:a.r*sy;
    c.beginPath();c.moveTo(x-u,y-v);c.lineTo(x+u,y+v);c.strokeStyle='#df856b';c.lineWidth=mini?2:3;c.stroke()
  }
}
function khAtlasRoads(c,g,m){
  const {b,sheet}=m,px=x=>b.x+b.w*x/sheet.size[0],py=y=>b.y+b.h*y/sheet.size[1];
  const art=khVistaPic(g,'atlas');
  if(art)c.drawImage(art,b.x,b.y,b.w,b.h);
  c.fillStyle=art?'#07152330':'#152839';c.fillRect(b.x,b.y,b.w,b.h);
  for(const [a,z,...coords] of sheet.paths){
    const p=m.points[a-1],q=m.points[z-1];
    const gate=sheet.locks[a+':'+z],locked=!!(ntAtlasLock(g,p.z)||ntAtlasLock(g,q.z));
    const goal=g.ntRoute?.zone===q.z||g.ntRoute?.zone===p.z;
    c.beginPath();c.moveTo(p.cx,p.cy);
    for(let i=0;i<coords.length;i+=2)c.lineTo(px(coords[i]),py(coords[i+1]));
    c.lineTo(q.cx,q.cy);c.strokeStyle='#07111cce';c.lineWidth=3.8;c.stroke();
    c.setLineDash(locked?[3,5]:[6,3]);c.strokeStyle=goal?'#86ffee':locked?'#ccc6bb':'#ffe3a1';c.lineWidth=locked?1.45:1.9;c.stroke();c.setLineDash([]);
    if(gate&&locked){
      const [u,v]=gate,x=px(u),y=py(v);
      c.beginPath();c.arc(x,y,8,0,TAU);c.fillStyle='#172031';c.fill();
      c.beginPath();c.arc(x,y-1.5,2.8,PI,TAU);c.strokeStyle='#efc180';c.lineWidth=1.5;c.stroke();
      rr(c,x-4.5,y-1,9,6,1);c.fillStyle='#efc180';c.fill()
    }
  }
}
function khAtlasPaint(c,g,mini,big,here,box,dot,text){
  const gold='#f7d291',cream='#f7ebd3',teal='#96ecdf',soft='#c1cfda',ink='#121b29';
  if(!big){
    const {x,y,w,h}=mini,b={x,y,w,h:h-15};
    box(x-2,y-2,w+4,h+4,6,ink,'#ae9468');
    c.save();c.beginPath();c.rect(x,y,w,b.h);c.clip();
    khAtlasTerrain(c,g,b,khAtlasProject(g,b,0,true),0,true,dot);c.restore();
    text((g.ntRoute?'→ ':'')+(g.ntRoute?.zone.n||here?.n||g.region.n),x+w/2,y+h-6,10.5,g.ntRoute?gold:cream,'center',w-2);
    return
  }
  const m=khAtlasViewport(g),{x,y,w,h,b,tabs,reg,mode,bottom,action:A}=m;
  const M=g.map,night=g.dgId==='night',flags=night?ntLifeFlags(g):khLandFlags(g);
  const focus=M.zones[(HUD.ntAtlas?.id||here?.id||1)-1],target=g.ntRoute?.zone===focus;
  const {lock,near,available}=ntAtlasGoal(g,focus);
  const side=z=>night?NT_ATLAS_SIDE[z.id]:z.spot;
  const done=z=>z.boss?flags[night?z.boss.slice(3):z.boss]:side(z)&&flags[night?side(z)[0]:z.spot.key];
  const count=M.zones.filter(z=>z.boss&&done(z)).length;
  c.fillStyle='#030815bc';c.fillRect(0,0,LW,LH);
  box(x,y,w,h,8,ink,'#ad935f',1.5);
  for(const a of tabs){
    if(a.on){
      box(a.x+1,a.y+5,a.w-2,a.h-7,3,'#3a3934');
      c.fillStyle=gold;c.fillRect(a.x+8,a.y+a.h-3,a.w-16,2)
    }
    text(a.name,a.x+a.w/2,a.y+a.h*.5,14,a.on?gold:soft,'center',a.w-5)
  }
  text(g.dg.n,x+w/2,y+20,17,gold);
  if(w>544)text('◇ 支线',x+168,y+20,12,teal,'left');
  text((w>585?(g.heroic?'英雄':'普通')+'  ·  ':'')+'首领 '+count+'/8',x+w-45,y+20,13.5,teal,'right');
  c.beginPath();
  for(const k of [-1,1]){c.moveTo(x+w-27,y+20-6*k);c.lineTo(x+w-15,y+20+6*k)}
  c.strokeStyle=cream;c.lineWidth=1.8;c.stroke();
  c.save();c.beginPath();c.rect(b.x,b.y,b.w,b.h);c.clip();
  if(mode==='all')khAtlasRoads(c,g,m);
  else{
    const mist=khVistaPic(g,'void');
    if(mist)c.drawImage(mist,b.x,b.y,b.w,b.h);
    box(b.x,b.y,b.w,b.h,0,mist?'#081423bf':'#0b1520');
    khAtlasTerrain(c,g,b,m.proj,reg,false,dot)
  }
  for(const q of m.points){
    const {z,cx,cy,label:L,tag,name}=q,ok=done(z),me=here===z,off=!!ntAtlasLock(g,z),on=focus===z;
    const col=ok?teal:off?'#c6c5c5':name?'#ffda99':side(z)?teal:cream;
    const edge=on?gold:me?teal:'#0000';
    if(on||me)dot(cx,cy,14,'#101824cc',me?teal:gold,1.6);
    if(side(z)&&!ok){
      c.beginPath();c.moveTo(cx,cy-10);c.lineTo(cx+10,cy);c.lineTo(cx,cy+10);c.lineTo(cx-10,cy);c.closePath();
      c.fillStyle='#0f3d43';c.fill();c.strokeStyle=col;c.lineWidth=1.5;c.stroke();dot(cx,cy,2.4,col)
    }else{
      dot(cx,cy,name?10.5:9,ok?'#164437':name?(off?'#4d3532':'#78351e'):ink,col,1.4);
      if(name&&!ok){
        c.beginPath();c.moveTo(cx-5,cy+4);c.lineTo(cx-7,cy-4);c.lineTo(cx-2,cy-1);
        c.lineTo(cx,cy-5);c.lineTo(cx+2,cy-1);c.lineTo(cx+7,cy-4);c.lineTo(cx+5,cy+4);c.closePath();
        c.fillStyle=off?'#e2c9ab':gold;c.fill()
      }else text(ok?'✓':String(z.id),cx,cy+.5,ok?13:11,col)
    }
    if(tag){
      box(tag.x,tag.y,tag.w,tag.h,4,ok?'#122f2af0':'#2e1a13ec',off?'#807570':'#b68861');
      text(name,tag.x+tag.w/2,tag.y+11,13,ok?teal:off?'#e8cebc':gold)
    }
    box(L.x,L.y,L.w,L.h,4,me?'#183e3cec':on?'#372b20f0':'#08131ee0',edge);
    text(z.n,L.x+L.w/2,L.y+11,13,me?teal:on?gold:off?soft:cream)
  }
  if(m.proj&&(!reg||here?.reg===reg)){
    const x=m.proj.X(g.player.x),y=m.proj.Y(g.player.y);
    dot(x,y,7,'#172b36','#ffd98a',1.5);dot(x,y,4,'#fff9df')
  }
  c.restore();
  const label=focus.boss?crewBossName(focus.boss):night&&side(focus)?NT_ATLAS_INFO[focus.id]:focus.spot?.label||M.regions[focus.reg-1].n;
  const title=focus.n+(label===focus.n?'':'  ·  '+label)+(done(focus)?(focus.boss?'  已击败':'  已完成'):'');
  const tip=night?khSpireTip(g,focus,here):focus.spot&&done(focus)&&focus.spot.done||focus.tip;
  const hint=lock||(target?'接近敌人时自动停下，推摇杆接管。':tip);
  const info=mode==='all'?'点首领看攻略 · 点地名选路':mode==='near'?'金点是你 · 红点是敌人':'点上方地名切换分区';
  text(title,x+14,bottom+16,14.5,cream,'left',w-335);
  text(info,A.x-15,bottom+16,12,teal,'right',182);
  text(hint,x+14,bottom+40,13,lock?'#f1b398':soft,'left',w-164);
  box(A.x,A.y,A.w,A.h,5,target?'#73382c':available?'#22514c':'#202938',target?'#f3ae73':available?'#79baa9':'#59626f');
  text(target?'停止寻路':lock?'尚未解锁':near?'已抵达':available?'带队前往':'暂不可用',A.x+A.w*.5,A.y+A.h*.5,15,available||target?cream:soft)
}
