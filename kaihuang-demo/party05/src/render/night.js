/* 永夜王庭。地面和首领场地用世界坐标，立面由已有深度队列排序。
   街道与战场原画按地区缓存。镜头移动或缩放都不分配整屏离屏图。 */
Object.assign(KH_DUTIES,{
  nt_gargoyle:['双坦分拉，别让两只靠近共鸣','照看双坦，躲开脚下的崩石','被盯上就绕到石像背后，锁线侧闪'],
  nt_wolf:['主坦拉狼王，副坦接住幼狼','把血痕目标抬到八成血止血','先杀幼狼，被追时依次穿索跑远'],
  nt_count:['撕裂两层换坦，拉离血池','血池往外放，盛宴前抬满全团','外排血池，打断虹吸，先杀血蝠'],
  nt_witch:['稳住朝向，躲碎片，光线避开队友','留意反伤，回响前补满全团','先打化身，引光穿镜，打断回响'],
  nt_rider:['躲开亮道，跟骑过桥，落马后接住亡兵','跟骑过桥，落马时照看坦克，躲开锁魂','松开摇杆跟骑，落马后清亡兵、躲锁魂'],
  nt_siren:['拉住修女，打断祷词，合唱进青圈','合唱前抬过半血，进青圈群疗','打断祷词，先杀修女，合唱进青圈'],
  nt_king:['拉开伪王和影卫，靠近会加快献星','治疗技能被偷时，及时打断献星','被偷技能就打影卫，打断或控住它也能破招'],
  nt_dragon:['引爪护柱，两层换坦，重咬前开减伤','柱后避息，焚血前开减伤，余震时群疗','破鳞折翼，打龙爪救人，留爆发打龙心']
});
const ntCourt=(()=>{
  const ink='#0c111b', stone='#394761', bronze='#b68a48', gold='#ead498', red='#813148', cold='#9adbf0';
  const TA=Math.PI*2;
  function prepare(G){
    const m=G.map,bs=Math.min(1.3,sceneBS()[0]),key='ntCourt17_'+bs;
    if(SCENE.key!==key){
      SCENE.kind='big';SCENE.key=key;SCENE.g=SCENE.tint=null;
      SCENE.lim={x0:-m.w/2-72,x1:m.w/2+85,y0:-m.h/2-355,y1:m.h/2+170};
      SCENE.props=[];SCENE.tiles={bs,streets:new Map(),panels:new Map(),looks:{}};
    }
    const z=ntZoneAt(m,G.player.x,G.player.y);
    if(z)khVistaPic(G,Math.ceil(z.id/4));
  }
  function walls(c,G,W,x0,y0,x1,y1){
    const h=W.a==='h',v=W.at;
    if(v<(h?y0:x0)-85||v>(h?y1:x1)+180)return;
    const l=Math.max(W.from,(h?x0:y0)-28),r=Math.min(W.to,(h?x1:y1)+28);
    if(l>=r)return;
    function seg(x,y){
      if(y<=x)return;
      c.save();
      if(h)c.translate(0,v);else{c.translate(v,0);c.rotate(Math.PI/2)}
      const w=y-x,t=h?-26:-18;
      c.fillStyle=ink;c.fillRect(x,t,w,20-t);
      c.fillStyle=khVistaBand(c,0,t,0,14,'#676377','#232130');c.fillRect(x,t+3,w,12-t);
      for(const a of [t+3,8]){
        c.fillStyle='#998566';c.fillRect(x,a,w,2);
        c.fillStyle='#1f1924';c.fillRect(x,a+2,w,2)
      }
      for(let i=Math.ceil(x/78);i*78<y;i++){
        const u=i*78;
        c.fillStyle=ink;c.fillRect(u,t,4,17-t);
        c.fillStyle='#b6986f';c.fillRect(u+4,t+3,1,7-t);
        if(i%3===0&&u>x+15&&u<y-15){
          c.save();c.translate(u,-3);c.rotate(Math.PI/4);
          c.fillStyle='#1b1826';c.fillRect(-16,-16,32,32);
          c.strokeStyle=bronze;c.lineWidth=2;c.strokeRect(-12,-12,24,24);
          c.fillStyle=gold;c.fillRect(-4,-4,8,8);c.restore()
        }
      }
      c.restore();
    }
    if(!W.gate){seg(l,r);return}
    const Q=W.gate,p=Q.c-Q.w/2,q=Q.c+Q.w/2;
    seg(l,Math.min(p,r));seg(Math.max(q,l),r);
    if(q<l||p>r)return;
    c.save();
    if(h)c.translate(Q.c,v);else {c.translate(v,Q.c);c.rotate(Math.PI/2)}
    const a=Q.w/2;
    if(!ntGateOpen(G,Q)){
      c.fillStyle='#221c2c';c.fillRect(-a,-17,Q.w,35);
      for(let i=-a;i<=a;i+=20){
        c.fillStyle='#895b38';c.fillRect(i-3,-55,7,78);
        c.fillStyle='#e4bd7d';c.fillRect(i-2,-55,2,78);
        c.beginPath();c.moveTo(i-7,-50);c.lineTo(i,-73);c.lineTo(i+7,-50);c.fill();
      }
      c.fillStyle=ink;c.fillRect(-a,-45,Q.w,13);
      c.fillStyle=bronze;c.fillRect(-a,-43,Q.w,6);
      c.fillStyle='#b3763d';c.beginPath();c.arc(0,-15,22,0,TA);c.fill();
      c.fillStyle='#3e2837';c.beginPath();c.arc(0,-15,16,0,TA);c.fill();
      c.fillStyle=gold;c.fillRect(-3,-19,6,14);
    }else{
      c.fillStyle='#e9c98435';c.fillRect(-a,-16,Q.w,28);
      c.fillStyle=gold;c.fillRect(-a,-16,Q.w,3);
    }
    c.restore();
  }
  // 岔口给玩家两支箭头，清掉一翼后指向下一座未清翼。
  function guide(c,G){
    if(G.ntRoute||!G.player.alive||G.seal||raidFighting(G))return;
    const r=G.region, b=G.bossU.find(e=>e.alive&&e.arena.reg===r.id);
    const P=G.player;
    const arrow=(x,y,label,col)=>{
      const a=Math.atan2(y-P.y,x-P.x);
      c.save();c.translate(P.x,P.y);c.rotate(a);c.lineCap='round';c.lineJoin='round';
      for(let j=0;j<2;j++){
        const v=(label?126:97)+j*15;
        c.beginPath();c.moveTo(v-12,-12);c.lineTo(v,0);c.lineTo(v-12,12);
        c.lineWidth=7;c.strokeStyle='#0e1420bf';c.stroke();
        c.lineWidth=3.3;c.strokeStyle=col;c.stroke();
      }
      c.restore();
      if(label){
        const [px,py]=W2S(P.x+166*Math.cos(a),P.y+179*Math.sin(a)+(Math.sin(a)>.25?18:-15));
        c.save();c.setTransform(PXS,0,0,PXS,0,0);txt(c,label,px,py,'700 12px '+FONT,col,'center',3);c.restore();
      }
    };
    if(b){if(dist(P,b)>300)arrow(b.x,b.y,'','#ffda92');return}
    if(G.gates[4]||ntShortcut(G))return;
    const wings=[2,3].filter(i=>!G.gates[i]);
    for(const id of wings){
      const wall=ntFirstGate(G,r.id,id);if(!wall)continue;
      const h=wall.a==='h',x=h?wall.gate.c:wall.at,y=h?wall.at:wall.gate.c;
      const near=len2(x-P.x,y-P.y)<114,cp=G.map.regions[id-1].cp;
      arrow(near?cp[0]:x,near?cp[1]:y,id===2?'蔷薇酒庄':'皇家军营',id===2?'#ffa9ba':'#9ddcf3');
    }
  }
  function draw(c,G,hw,hh){
    const S=SCENE.tiles,M=G.map,Z=VIEW.z;
    const x0=CAM.x-hw-3,x1=CAM.x+hw+3,y0=CAM.y-hh-4,y1=CAM.y+hh+4;
    c.save();c.translate(LW/2+CAM.sx-CAM.x*Z,LH/2+CAM.sy-CAM.y*Z*KY);c.scale(Z,Z*KY);
    if(G.crown&&(!rqHere(G)||G.rideQuest?.phase==='crypt')){
      crownGround(c,G,S,x0,y0,x1,y1);c.restore();return
    }
    if(G.rideDemo&&rqHere(G)){
      if(!G.rideQuest||G.rideQuest.phase==='yard'||x0<2940)ntSpireGround(c,G,S,x0,y0,x1,y1);
      rqLandscape(c,G,S,x0,y0,x1,y1);
      c.restore();return
    }
    ntSpireGround(c,G,S,x0,y0,x1,y1);
    for(const w of M.walls)walls(c,G,w,x0,y0,x1,y1);
    for(const b of M.barriers){
      if(b.x<x0-45||b.x>x1+45||ntLifeFlags(G)[b.boss.slice(3)])continue;
      const r=M.regions[b.reg-1];
      walls(c,G,{a:'v',at:b.x,from:r.y0,to:r.y1,gate:{r:-1,w:410,c:(r.y0+r.y1)*.5}},x0,y0,x1,y1);
    }
    if(G.door){
      const {x,y}=G.door;
      c.lineWidth=2.6;c.strokeStyle='#e2be71a8';c.beginPath();c.arc(x,y,72,0,TA);c.stroke();
      c.lineWidth=1.7;c.strokeStyle='#ffe7a766';c.beginPath();c.arc(x,y,63,0,TA);c.stroke();
    }
    ntCourtSigns(c,G,x0,y0,x1,y1);
    c.restore();
    if(G.ntMorning!=null){
      const k=clamp((G.t-G.ntMorning)*.85,0,1);
      c.save();c.globalAlpha=k;
      const light=c.createLinearGradient(LW*.7,0,LW*.45,LH);
      light.addColorStop(0,'#ffe9b485');light.addColorStop(.55,'#ffbb7a3a');light.addColorStop(1,'#ffac6a20');
      c.fillStyle=light;c.fillRect(0,0,LW,LH);c.restore();
    }
  }
  return {prepare,draw,guide};
})();
function ntScene(G){ntCourt.prepare(G)}
function ntGround(c,G,hw,hh){ntCourt.draw(c,G,hw,hh)}
