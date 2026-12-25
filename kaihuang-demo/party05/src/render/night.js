/* 永夜王庭。地面和首领场地用世界坐标，立面由已有深度队列排序。
   每个区域缓存一张石板，每座战场一张地花。镜头移动或缩放都不分配整屏离屏图。 */
Object.assign(KH_DUTIES,{
  nt_gargoyle:['双坦分拉，别让两只靠近共鸣','照看双坦，躲开脚下的崩石','被盯上就绕到石像背后，锁线侧闪'],
  nt_wolf:['主坦拉狼王，副坦接住幼狼','把血痕目标抬到八成血止血','先杀幼狼，被追时依次穿索跑远'],
  nt_count:['撕裂两层换坦，拉离血池','血池往外放，盛宴前抬满全团','外排血池，打断虹吸，先杀血蝠'],
  nt_witch:['稳住朝向，躲碎片，光线避开队友','留意反伤，回响前补满全团','先打化身，引光穿镜，打断回响'],
  nt_rider:['躲幽骑，冲锋点你就绕到金柱后','避开红道，照顾被冲锋点名的人','冲锋点你就绕到金柱后，落马转火头颅'],
  nt_siren:['拉住修女，打断祷词，合唱进青圈','合唱前抬过半血，进青圈群疗','打断祷词，先杀修女，合唱进青圈'],
  nt_king:['让王斩劈中影卫，锁线就侧闪','躲斩痕，影卫读条时协助打断','先杀影卫，打断或控住它也能破招'],
  nt_dragon:['拉稳龙头，借落鳞避息，打本侧翼根','借鳞避息，接光后群疗，龙心前抬满','先破颚鳞，再打本侧翼根，留爆发打龙心']
});
const ntCourt=(()=>{
  const ink='#0c111b', stone='#394761', bronze='#b68a48', gold='#ead498', red='#813148', cold='#9adbf0';
  const themes=[
    null,
    {base:[43,53,68],light:'#9fc9de',rim:'#809eba',shade:'#172536',key:'#a7d2d6',glass:'#6996c4',glow:'cyan'},
    {base:[55,44,53],light:'#efb9ad',rim:'#b07884',shade:'#301d30',key:'#e1a288',glass:'#ce4959',glow:'fire'},
    {base:[44,44,63],light:'#c2c9ec',rim:'#908fbc',shade:'#1b1c37',key:'#95cbd9',glass:'#8377ce',glow:'violet'},
    {base:[51,41,42],light:'#e3b588',rim:'#b88453',shade:'#2f191e',key:'#efc882',glass:'#e58843',glow:'gold'}
  ];
  const TA=Math.PI*2;
  // 缓存严格按图块命名，光照变化仅切换已有图，不随时间、位置或分辨率增加 key。
  function tile(w,h,ax,ay,zoom,fn){
    const cv=mkCv(w*zoom,h*zoom),c=cv.getContext('2d');
    c.setTransform(cv.width/w,0,0,cv.height/h,0,0);c.translate(ax,ay);c.lineCap='round';c.lineJoin='round';
    fn(stKit(c,mkRng(99073+Math.floor(w*2+h))));
    return {cv,ax,ay,w,h};
  }
  function brick(k,x,y,w,h,face,hi,lo){
    const c=k.c;c.fillStyle=face;c.fillRect(x,y,w,h);
    k.line([x+.6,y+h-.6,x+.6,y+.6,x+w-.6,y+.6],hi,1.4);
    k.line([x+w-.6,y+.6,x+w-.6,y+h-.6,x+.6,y+h-.6],lo,1.5);
    c.strokeStyle=ink;c.lineWidth=1;c.strokeRect(x,y,w,h);
  }
  function gem(k,x,y,w,h,f,edge){
    k.poly([x,y-h,x+w,y,x,y+h,x-w,y],f,1.6,edge||ink);
    k.poly([x-w+1,y,x,y-h+1,x,y+1],'#fff8e049');
  }
  function floor(id,bs){
    const a=themes[id],T=400;
    return tile(T,320,0,0,bs*.83,k=>{
      const c=k.c,R=k.R;
      c.fillStyle=ink;c.fillRect(0,0,T,320);
      for(let j=0;j<4;j++){
        const y=j*80,off=(id===3?0:j%2)*50;
        for(let i=-1;i<4;i++){
          const x=i*100+off,v=R()*11-5|0;
          const f='rgb('+a.base.map(n=>n+v).join(',')+')';
          brick(k,x,y,100,80,f,'rgba(214,219,237,.16)','rgba(0,0,0,.24)');
          if(id===3){
            k.poly([x+50,y+5,x+93,y+40,x+50,y+75,x+7,y+40],i%2===j%2?'#bbb7e20c':'#0c112117',1.25,'#9c9acd20');
            gem(k,x+50,y+40,5,5,'#8e8ca243','#00000026');
          }else if(id===4){
            k.line([x+8,y+34,x+8,y+8,x+34,y+8],'#e6b66d22',1.6);
            k.line([x+92,y+46,x+92,y+72,x+66,y+72],'#e6b66d22',1.6);
          }else if(id===1 && (i+j)%2===0){
            for(const u of [9,91]) k.ell(x+u,y+9,2.3,2.3,'#a1a9bc5b',1,'#0e111735');
          }
          if(R()<.33)k.line([x+23,y+1,x+30,y+14,x+26,y+20,x+43,y+34],'#0d101b58',1.35);
          for(let j2=0;j2<7;j2++){
            c.fillStyle=j2%2?'#0809161c':'#ffebce15';c.fillRect(x+R()*96,y+R()*77,1+R()*6,1.2);
          }
        }
      }
      if(id===2){
        for(let i=0;i<21;i++){
          const x=10+R()*380,y=8+R()*303;
          k.ell(x,y,2+R()*3,1.9,i%3?'#a6415975':'#d2849275',0,null,R()*TA);
        }
      }
    }).cv;
  }
  function prepare(G){
    const m=G.map,bs=Math.min(1.3,sceneBS()[0]),key='ntCourt17_'+bs;
    if(SCENE.key!==key){
      SCENE.kind='big';SCENE.key=key;SCENE.g=SCENE.tint=null;
      SCENE.lim={x0:-m.w/2,x1:m.w/2,y0:-m.h/2,y1:m.h/2};
      SCENE.props=[];SCENE.tiles={bs,fields:{},panels:new Map(),looks:{}};
    }
    const z=ntZoneAt(m,G.player.x,G.player.y);
    if(z)ntPanel(SCENE.tiles,z);
  }
  function walls(c,G,W,x0,y0,x1,y1){
    const h=W.a==='h',v=W.at;
    if(v<(h?y0:x0)-85||v>(h?y1:x1)+180)return;
    const l=Math.max(W.from,(h?x0:y0)-28),r=Math.min(W.to,(h?x1:y1)+28);
    if(l>=r)return;
    function seg(x,y){
      if(y<=x)return;
      c.fillStyle=ink;
      if(h){
        c.fillRect(x,v-59,y-x,81);
        c.fillStyle='#34384d';c.fillRect(x,v-41,y-x,58);
        c.fillStyle='#575c72';c.fillRect(x,v-57,y-x,21);
        c.fillStyle='#888496';c.fillRect(x,v-57,y-x,3);
      }else{
        c.fillRect(v-20,x,40,y-x);
        c.fillStyle='#4f5264';c.fillRect(v-17,x,31,y-x);
        c.fillStyle='#878293';c.fillRect(v-17,x,3,y-x);
      }
      c.fillStyle=ink;
      for(let t=Math.ceil(x/83)*83;t<y;t+=83)if(h)c.fillRect(t,v-57,3,75);else c.fillRect(v-18,t,38,3);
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
  function chasm(c,d,locked){
    const {x0,x1,y,half,ramp}=d;
    c.save();c.beginPath();c.rect(x0,y>0?0:-1920,x1-x0,1920);c.clip();
    for(const s of [-1,1]){
      c.save();c.translate(0,y);c.scale(1,s);
      c.beginPath();c.moveTo(x0,1120);c.lineTo(x0+ramp,half);c.lineTo(d.dome?x1:x1-ramp,half);c.lineTo(x1,1120);
      const fog=c.createLinearGradient(0,half,0,1100);
      fog.addColorStop(0,'#070c1b');fog.addColorStop(1,d.reg===4?'#6d4145':'#314b69');
      c.fillStyle=fog;c.fill();c.strokeStyle='#6e778e';c.lineWidth=11;c.stroke();c.clip();
      c.fillStyle='#141929';
      for(let i=0;i<18;i++){
        const x=x0+93+i*94,v=half+93+((i*67)%201);
        c.fillRect(x-34,v,68,850);c.beginPath();c.moveTo(x-47,v);c.lineTo(x,v-107);c.lineTo(x+47,v);c.fill();
        if(d.reg===4){c.fillStyle='#e29b60';for(let j=0;j<3;j++)c.fillRect(x-19+j*17,v+12,6,13);c.fillStyle='#141929'}
      }
      c.restore();
    }
    if(locked){
      c.fillStyle=ink;c.fillRect(x0+90,y-half,155,2*half);c.fillStyle=bronze;c.fillRect(x0+84,y-half,7,2*half);
      for(let i=-4;i<=4;i++){c.fillStyle='#8e745d';c.fillRect(x0+77,y+i*44-4,29,9)}
    }
    c.restore();
  }
  function draw(c,G,hw,hh){
    const S=SCENE.tiles,M=G.map,Z=VIEW.z;
    const x0=CAM.x-hw-3,x1=CAM.x+hw+3,y0=CAM.y-hh-4,y1=CAM.y+hh+4;
    c.save();c.translate(LW/2+CAM.sx-CAM.x*Z,LH/2+CAM.sy-CAM.y*Z*KY);c.scale(Z,Z*KY);
    for(const r of M.regions){
      if(r.x0>x1||r.x1<x0||r.y0>y1||r.y1<y0)continue;
      const f=S.fields[r.id]||(S.fields[r.id]=floor(r.id,S.bs));
      const l=Math.max(r.x0,r.x0+Math.floor((x0-r.x0)/400)*400),u=Math.max(r.y0,r.y0+Math.floor((y0-r.y0)/320)*320);
      const ri=Math.min(r.x1,x1),bo=Math.min(r.y1,y1);
      for(let x=l;x<ri;x+=400)for(let y=u;y<bo;y+=320)c.drawImage(f,x,y,400+.6/Z,320+1/Z);
      c.fillStyle='#080c1a4d';c.fillRect(l,u,ri-l,bo-u);
    }
    for(const d of M.decks)if(d.x0<=x1&&d.x1>=x0&&Math.abs(CAM.y-d.y)<960+hh){

      chasm(c,d,d.reg===4&&!ntLifeFlags(G).king);
    }
    for(const z of M.zones){
      if(z.x-z.w/2>x1+80||z.x+z.w/2<x0-80||Math.abs(z.y-CAM.y)>960+hh)continue;
      const panel=ntPanel(S,z);
      if(!panel)continue;
      const [w,h,dy]=z.id===2?NT_FRAME[2]:[z.w+96,z.h,0];
      c.drawImage(panel,z.x-w/2,z.y+dy-h/2,w,h);
    }
    const deck=M.decks[1];
    if(x0<deck.x1&&x1>deck.x0&&y0<deck.y+deck.half&&y1>deck.y-deck.half)ntDrawBridge(c,G,deck);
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
