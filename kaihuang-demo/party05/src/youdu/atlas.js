// 缩略图、全图、分区和附近共享场景的通路与投影，始终上北下南。
let ydAtlasGeometry;
function ydAtlasLayout(){
  const zone=(x,y)=>ydRegion(x,y);
  const groups=[0,1,2,3,4].map(id=>{
    const rooms=ydRooms.filter(h=>!id||h.reg===id);
    // 闸门不一定在分区线。风穴的入口在猎犬哨之后，前一段也要画到闸口。
    const incoming=ydLocks.find(q=>q.reg===id-1);
    const roads=ydWays.filter(w=>!id||zone(w.x,w.y)===id||zone(w.X,w.Y)===id||w.a===incoming?.a);
    let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity;
    const grow=(x,y,pad=0)=>{
      l=Math.min(l,x-pad);r=Math.max(r,x+pad);t=Math.min(t,y-pad);b=Math.max(b,y+pad)
    };
    for(const h of rooms){
      grow(h.x+h.box[0],h.y+h.box[1]);grow(h.x+h.box[2],h.y+h.box[3])
    }
    for(const w of roads){
      if(!id||zone(w.x,w.y)===id)grow(w.x,w.y,w.r);
      if(!id||zone(w.X,w.Y)===id)grow(w.X,w.Y,w.r)
    }
    for(const gate of ydLocks)if(id===gate.reg||id===gate.reg+1)grow(gate.x,gate.y,180);
    return {id,rooms,roads,x:(l+r)/2,y:(t+b)/2,w:r-l,h:b-t}
  });
  return groups
}
function ydAtlasDraw(c,g,m,big,t){
  const p=g.player,here=ydRoomName(p),current=ydRegion(p.x,p.y);
  const mode=big?(g.ydMapMode||'all'):'zone',all=mode==='all',near=mode==='near';
  const reg=all?0:big&&!near&&g.ydMapReg||current;
  const zones=ydAtlasGeometry||(ydAtlasGeometry=ydAtlasLayout()),view=zones[reg];
  const title=id=>g.map.regions[id-1].n;
  const open=id=>!id||ydUnlocked(g,id),skipped=id=>id>0&&id<(g.ydStartReg||1);
  const done=boss=>g.ydKills.includes(boss)||g.bossU.some(e=>e.mob===boss&&!e.alive);
  const progress=id=>zones[id].rooms.filter(h=>h.boss&&done(h.boss)).length;
  const frame=(x,y,w,h,bg,edge,r=4)=>{
    rr(c,x,y,w,h,r);c.fillStyle=bg;c.fill();
    if(edge){c.strokeStyle=edge;c.lineWidth=1;c.stroke()}
  };
  const word=(s,x,y,size,col='#eee2c8',a='center',bold=600,outline=0,serif=false)=>
    txt(c,s,x,y,bold+' '+size+'px '+(serif?FONTS:FONT),col,a,outline);
  const mark=(x,y,r,col,shape='dot',outline='#0a0f18',line=1)=>{
    c.beginPath();
    if(shape==='diamond'){c.moveTo(x,y-r);c.lineTo(x+r,y);c.lineTo(x,y+r);c.lineTo(x-r,y);c.closePath()}
    else c.arc(x,y,r,0,TAU);
    c.fillStyle=col;c.fill();if(outline){c.strokeStyle=outline;c.lineWidth=line;c.stroke()}
  };
  const path=g.ydPath,liveRoute=!!path?.length;
  const coral='#ff9f85',jade='#8cd6b5',amber='#ffce70',sub='#adbbc9';
  const hits=[];
  const hit=(key,x,y,w,h)=>hits.push({key,x,y,w,h});
  c.save();c.globalAlpha=1;c.textBaseline='middle';c.lineJoin='round';c.lineCap='round';
  let box;
  if(big){
    const W=Math.min(LW-SAFE.l-SAFE.r-20,838),H=Math.min(LH-22-SAFE.b*.5,438);
    const X=(LW-W+SAFE.l-SAFE.r)/2,Y=(LH-H-SAFE.b*.5)/2,R=X+W,B=Y+H;
    g.ydAtlas={X,Y,R,B,hits};
    c.fillStyle='#060812a6';c.fillRect(0,0,LW,LH);
    frame(X,Y,W,H,'#111924','#b59b6b',7);
    const center=X+W/2,mid=Y+20;
    const cap=all?'幽都狱':near?'附近':title(reg);
    word(cap,center,mid,17,'#ffe6ae','center',700,0,true);
    for(const side of [-1,1]){
      const start=center+side*(cap.length*9+12);
      const gold=c.createLinearGradient(start,0,start+side*36,0);
      gold.addColorStop(0,'#bfa578');gold.addColorStop(1,'#bfa57800');
      c.fillStyle=gold;c.fillRect(start,mid,side*36,1);
      mark(start,mid,2.5,'#ceb284','diamond',null)
    }
    for(const [i,key] of ['all','zone','near'].entries()){
      const left=X+6+48*i,on=mode===key;
      if(on){frame(left,Y+5,47,30,'#3f3930',null,4);c.fillStyle='#f2cf83';c.fillRect(left+8,Y+33,31,2)}
      word(['全图','分区','附近'][i],left+23,mid,14,on?'#ffe2a6':sub);
      hit(key,left,Y+1,47,39)
    }
    const total=all?g.map.arenas.length:2;
    const difficulty=all&&W>590?(g.heroic?'英雄':'普通')+'  ·  ':'';
    word(skipped(reg)?'已略过':open(reg)?difficulty+'首领 '+progress(reg)+'/'+total:'未开启',R-48,mid,14,jade,'right');
    c.strokeStyle='#f1d6a6';c.lineWidth=2;c.beginPath();
    for(const k of [-1,1]){c.moveTo(R-27,mid-6*k);c.lineTo(R-15,mid+6*k)}
    c.stroke();hit('close',R-41,Y+1,40,39);
    box={x:X+1,y:Y+40,w:W-2,h:H-88};
    const btn=(key,s,w,hot=false)=>{
      const left=right-w;right=left-8;
      frame(left,B-41,w,34,hot?'#623323':'#222e3b',hot?'#c69157':'#736954',4);
      word(s,left+w/2,B-24,13.5,hot?'#ffdd99':'#f2e6cb');
      hit(key,left,B-46,w,45)
    };
    let right=R-9;
    const moving=liveRoute||g.auto;
    btn(moving?'stop':'close',moving?'停止寻路':'返回战场',91,moving);
    const exit=ydLocks.find(gate=>gate.reg===reg);
    if(all)btn('zone','当前分区',95,true);
    if(!all&&!near&&open(reg)&&!skipped(reg)){
      if(exit)btn(exit.b,'前往'+title(reg+1),101,open(reg+1));
      btn(['','bypass','detour2','detour3','detour4'][reg],['','栈道绕至枯疫牢','走风眼去风巢','经镜井去舞殿','绕粮车去大宴'][reg],reg===1?126:112)
    }
    let caption=liveRoute&&ydNodes[g.ydDest]?'前往 '+ydNodes[g.ydDest][2]:all?'点首领看攻略 · 点地名看分区':near?'点首领看攻略':'点首领看攻略 · 点地名寻路';
    if(!open(reg))caption='先击败'+title(reg-1)+'两位首领';
    if(g.ydMapHint?.until>g.t)caption=g.ydMapHint.text;
    const loc='所在 · '+here;
    if(right-X>248){
      word(loc,X+14,B-24,13,'#e9dfc9','left');
      if(right-X>loc.length*13+caption.length*12.5+40)
        word(caption,X+loc.length*13+26,B-24,12.5,liveRoute?amber:sub,'left',400);
    }else word(g.ydMapHint?.until>g.t?caption:loc,X+12,B-24,12.5,'#e9dfc9','left');
  }else{
    if(!HUD.mapBig&&g.ydAtlas){g.ydAtlas=null;g.ydMapMode=g.ydMapReg=g.ydMapHint=null}
    frame(m.x-2,m.y-2,m.w+4,m.h+4,'#0b121dee','#a38b64',5);
    box={x:m.x,y:m.y,w:m.w,h:m.h-14};
    word((g.heroic?'英雄 · ':'')+here,m.x+m.w/2,m.y+m.h-6,10,g.heroic?amber:'#efe3c7');
  }
  // 手绘全景只做地貌。路线、首领、玩家和触摸目标均由本局世界坐标投影。
  const b=box,illustrated=big&&!near;
  const pad=big?14:4;
  const scale=near?Math.min(b.w/2140,b.h/(1760*KY)):Math.min((b.w-pad*2)/view.w,(b.h-pad*2)/(view.h*KY));
  const sx=illustrated?(b.w*(all?.90:.88))/view.w:scale;
  const sy=illustrated?(b.h*(all?.93:.86))/view.h:scale*KY;
  const ox=b.x+b.w/2-(near?p.x:view.x)*sx,oy=b.y+b.h/2-(near?p.y:view.y)*sy;
  const pt=(x,y)=>[ox+x*sx,oy+y*sy],at=key=>pt(...ydNodes[key]);
  const [px,py]=pt(p.x,p.y);
  c.save();c.beginPath();c.rect(b.x,b.y,b.w,b.h);c.clip();
  if(illustrated){
    const img=ydArt.scroll;
    if(img){
      const [u,v,w,h]=[[0,0,1,1],[0,.40,.54,.60],[0,0,.55,.56],[.48,0,.52,.55],[.45,.38,.55,.62]][reg];
      c.drawImage(img,u*img.width,v*img.height,w*img.width,h*img.height,b.x,b.y,b.w,b.h)
    }
    const wash=c.createLinearGradient(0,b.y,0,b.y+b.h);
    wash.addColorStop(0,'rgba(5,12,24,.44)');wash.addColorStop(.4,'rgba(7,13,25,.23)');
    wash.addColorStop(1,'rgba(4,10,20,.46)');
    c.fillStyle=wash;c.fillRect(b.x,b.y,b.w,b.h);
    const trails=(zone,ink,width)=>{
      const edges=view.roads.filter(e=>ydRegion(e.x,e.y)===zone);
      c.beginPath();
      for(const w of edges){
        c.moveTo(...pt(w.x,w.y));c.lineTo(...pt(w.X,w.Y));
      }
      c.strokeStyle=ink;c.lineWidth=width;c.stroke()
    };
    for(const zone of [1,2,3,4]){
      const muted=!open(zone)||skipped(zone);
      const bright=!muted&&(!all||zone===current);
      if(muted)c.setLineDash([2,4]);
      trails(zone,'rgba(7,14,24,.76)',bright?3.3:2.8);
      trails(zone,muted?'#acb6c499':bright?'#eed19a':'#dfd2b8c0',bright?1.55:1.05);
      c.setLineDash([])
    }
    for(const h of view.rooms)if(!h.boss){
      const [x,y]=at(h.key);
      mark(x,y,all?3.2:4.5,open(h.reg)&&!skipped(h.reg)?'#ffebc2':'#a9b8ca','dot','#231d22',1.5)
    }
  }else{
  c.save();c.translate(ox,oy);c.scale(scale,scale*KY);
  const border=(big?1.5:.88)/scale;
  // 使用场景自身的合并轮廓。未解锁区域只显示暗色地形。
  const paint=(rooms,roads,lit)=>{
    for(const extra of [border,0]){
      ydDeckPath(c,extra,0,roads,rooms);
      c.fillStyle=lit?(extra?'#819197':'#2d404d'):(extra?'#424f60':'#1a2533');c.fill()
    }
  };
  if(all||near){
    paint(ydRooms,ydWays,false);
    // 已开放区域一次描边，避免两区重叠的桥段出现断层。
    const lit=id=>open(id)&&!skipped(id);
    paint(ydRooms.filter(h=>lit(h.reg)),ydWays.filter(w=>lit(ydRegion(w.x,w.y))||lit(ydRegion(w.X,w.Y))),true)
  }else paint(view.rooms,view.roads,open(reg)&&!skipped(reg));
  c.restore();
  }
  if(liveRoute){
    c.beginPath();c.moveTo(px,py);for(const k of path)c.lineTo(...at(k));
    c.lineWidth=big?5:2.7;c.strokeStyle='#362611';c.stroke();c.lineWidth=big?2.4:1.45;c.strokeStyle=amber;c.stroke();
    mark(...at(path[path.length-1]),big?6:2.6,'#674d27','dot',amber,big?2:1);
  }
  for(const gate of ydLocks){
    if(!all&&!near&&gate.reg!==reg&&gate.reg+1!==reg)continue;
    const [x,y]=pt(gate.x,gate.y),v=gate.reg===2;
    if(illustrated){
      if(!skipped(gate.reg)){
        const on=open(gate.reg+1);
        const col=on?jade:'#ffbf85';
        frame(x-6,y-4,12,10,'#111820',col,1.8);
        c.strokeStyle=col;c.lineWidth=1.5;c.beginPath();
        if(on){c.moveTo(x-3,y);c.lineTo(x-1,y+3);c.lineTo(x+3,y-1)}
        else{c.arc(x,y-4,3.3,Math.PI,TAU);c.moveTo(x,y);c.lineTo(x,y+2)}
        c.stroke()
      }
      continue
    }
    const size=Math.max(3,205*scale);
    c.strokeStyle=open(gate.reg+1)?jade:'#ff986b';c.lineWidth=big?3:1.6;
    c.beginPath();c.moveTo(x-(v?0:size),y-(v?size*KY:0));c.lineTo(x+(v?0:size),y+(v?size*KY:0));c.stroke()
  }
  if(near)for(const u of g.party)if(u!==p&&u.alive)mark(...pt(u.x,u.y),2.8,'#8dd8c9');
  khMendBotDot(c,g,o=>pt(o.x,o.y),big);
  if(!all)for(const u of g.units){
    if(big&&!near&&u.pk?.mobs&&u!==g.units.find(v=>v.alive&&v.pk===u.pk&&!v.m7dd))continue;
    if(u.team!==1||!u.alive||u.arena||u.m7dd||(!near&&ydRegion(u.x,u.y)!==reg)||!open(ydRegion(u.x,u.y)))continue;
    const [x,y]=pt(u.x,u.y);
    mark(x,y,u.elite?(big?4.4:2):(big?2.7:1.2),u.elite?'#ffb253':'#f57767','dot','#1c1015',big?1:.45);
  }
  for(const h of view.rooms)if(h.boss&&(big||!skipped(h.reg))){
    const e=g.bossU.find(u=>u.mob===h.boss),clear=done(h.boss);
    const [x,y]=e?.alive?pt(e.x,e.y):at(h.key),r=all?7:big?8:3.4;
    const locked=!open(h.reg)||skipped(h.reg);
    mark(x,y,r,locked?'#364756':clear?'#285c51':'#b83e34','diamond',locked?'#8792a2':clear?jade:'#ffd1a4',big?1.5:.85);
    if(big&&x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h){
      const a=all?khGuideTag(c,x,y,crewBossName(h.boss),x>b.x+b.w*.8,clear,locked):{x:x-18,y:y-18,w:36,h:36};
      hit('guide:'+h.boss,Math.max(b.x,a.x),Math.max(b.y,a.y),
        Math.min(b.x+b.w,a.x+a.w)-Math.max(b.x,a.x),Math.min(b.y+b.h,a.y+a.h)-Math.max(b.y,a.y));
    }
    if(big&&!clear&&!locked){
      c.fillStyle='#ffedd2';c.beginPath();c.arc(x,y-.7,3,0,TAU);c.fill();c.fillRect(x-1.7,y,3.4,3);
      c.fillStyle='#561e17';for(const d of [-1,1])c.fillRect(x+d*1.3-.7,y-1.5,1.4,1.6)
    }
    if(big&&clear){
      c.beginPath();c.moveTo(x-3,y);c.lineTo(x-1,y+2);c.lineTo(x+3,y-2);c.lineWidth=1.5;c.strokeStyle=jade;c.stroke();
    }
  }
  if(big){
    const label=(key,s,cx,cy,col,dy=0,size=13,boss)=>{
      if(cx<b.x||cx>b.x+b.w||cy<b.y||cy>b.y+b.h)return;
      const hw=(s.length*size+8)/2,x=clamp(cx,b.x+hw,b.x+b.w-hw),y=clamp(cy+dy,b.y+11,b.y+b.h-11);
      word(s,x,y,size,col,'center',700,3.5);
      const l=Math.max(b.x,Math.min(x-hw,cx-18)),u=Math.max(b.y,Math.min(y-17,cy-16));
      if(boss){
        const w=Math.max(35,crewBossName(boss).length*size+12);
        hit('guide:'+boss,x+hw-w,y-16,w,32);
      }
      hit(key,l,u,Math.min(b.x+b.w,Math.max(x+hw,cx+18))-l,Math.min(b.y+b.h,Math.max(y+17,cy+16))-u);
    };
    if(all){
      for(const id of [1,2,3,4]){
        const [u,v]=[[0,0],[.225,.728],[.222,.247],[.728,.254],[.748,.765]][id];
        const cx=b.x+u*b.w;
        let cy=b.y+v*b.h;
        if(Math.abs(cx-px)<64&&Math.abs(cy-py)<21)cy+=py>=cy?-31:31;
        const count=progress(id),active=id===current,state=skipped(id)?'已略过':!open(id)?'未开启':count===2?'已清':count+'/2';
        const col=active?'#ffdd8a':open(id)&&!skipped(id)?'#fff2d2':'#d7dce3';
        const subcol=!open(id)||skipped(id)?'#bbc2cd':count===2?jade:'#ffdf9d';
        const w=title(id).length*17+state.length*12+28;
        const strip=c.createLinearGradient(cx-w*.67,0,cx+w*.67,0);
        for(const [x,n] of [[0,0],[.18,.86],[.5,.94],[.82,.86],[1,0]])strip.addColorStop(x,'rgba(9,15,24,'+n+')');
        c.fillStyle=strip;c.fillRect(cx-w*.67,cy-15,w*1.34,30);
        word(title(id),cx-w/2+10,cy,17,col,'left',700,2,true);
        word(state,cx+w/2-10,cy+.5,12,subcol,'right',600,2);
        hit('reg'+id,cx-w*.58,cy-20,w*1.16,40);
      }
      for(const zone of zones.slice(1)){
        const [x,y]=pt(zone.x,zone.y),w=zone.w*sx,h=zone.h*sy;
        hit('reg'+zone.id,x-w/2,y-h/2,w,h);
      }
    }else{
      const tasks={
        court:g.ydFreed?'已救囚':'救囚',winch:g.ydWinch?'已逆转':'逆转风眼',
        workshop:g.ydMask?'已取面':'取空面',store:g.ydSupply?'已断粮':'断粮索',
        pen:g.ydFreed?'已引走':'猎犬',post:g.ydWinch?'已吹散':'守卫',caravan:g.ydSupply?'已撤离':'巡逻队'
      };
      for(const h of view.rooms){
        const col=!open(h.reg)||skipped(h.reg)?sub:h.boss?(done(h.boss)?jade:'#ffe2c0'):'#fff1d7';
        const [x,y]=at(h.key);
        const dy=near?40:23;
        const desc=h.boss?crewBossName(h.boss):near||skipped(h.reg)||!open(h.reg)?'':tasks[h.key];
        label(h.key,h.n+(desc?' · '+desc:''),x,y,col,y<b.y+b.h/2?-dy:dy,14,h.boss);
      }
    }
  }
  mark(px,py,big?6:3.2,'#fff8d9','dot','#16110a',big?1.6:1.1);
  c.beginPath();c.arc(px,py,big?8.3:4.5,0,TAU);c.lineWidth=big?1.6:1;c.strokeStyle='#ffd275';c.stroke();
  c.restore();c.restore();
}
function ydAtlasHit(g,p){
  const map=g.ydAtlas;if(!map)return;
  const act=map.hits.find(h=>p.x>=h.x&&p.x<=h.x+h.w&&p.y>=h.y&&p.y<=h.y+h.h)?.key;
  if(!act&&p.x>=map.X&&p.x<=map.R&&p.y>=map.Y&&p.y<=map.B)return;
  return act||'close'
}
function ydAtlasDown(g,p){
  const act=ydAtlasHit(g,p);
  if(!act)return;
  if(act.startsWith('guide:'))return khMapGuideOpen(g,act.slice(6));
  g.ydMapHint=null;
  if(act==='all'||act==='zone'||act==='near'||act?.startsWith('reg')){
    const pick=act.startsWith('reg');
    g.ydMapReg=pick?Number(act.slice(3)):act==='near'||g.ydMapMode==='near'||!g.ydMapReg?ydRegion(g.player.x,g.player.y):g.ydMapReg;
    g.ydMapMode=pick?'zone':act;
    g.ydAtlas=null;return
  }
  const via=({bypass:['plague','bypass'],detour2:['nest','eye'],detour3:['dance','mirror'],detour4:['banquet','eastCart']})[act];
  if(act&&act!=='close'&&act!=='stop'){
    const reg=ydRegion(...ydNodes[via?via[0]:act]);
    if(!ydUnlocked(g,reg)){
      g.ydMapHint={text:'先击败'+g.map.regions[reg-2].n+'两位首领',until:g.t+2.5};return
    }
  }
  HUD.mapBig=false;g.ydAtlas=null;g.ydMapMode=g.ydMapReg=null;
  if(!act||act==='close')return;
  if(act==='stop'){
    const wasAuto=g.auto;
    if(wasAuto)khSetMode(1);
    g.ydPath=null;g.ydDest=null;g.ydStop=0;g.player.mx=g.player.my=0;g.player.chase=null;
    ydNote(g,wasAuto?'已停止寻路，切回基础自动':'已停止寻路');
    return
  }
  if(!g.player.alive||g.state!=='play')return;
  if(via)ydStartPath(g,...via);
  else ydStartPath(g,act);
}
