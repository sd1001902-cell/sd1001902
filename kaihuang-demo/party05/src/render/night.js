/* 永夜王庭。地面和首领场地用世界坐标，立面由已有深度队列排序。
   街道与战场原画按地区缓存。镜头移动或缩放都不分配整屏离屏图。 */
Object.assign(KH_DUTIES,{
  nt_gargoyle:['双坦分拉，别让两只靠近共鸣','照看双坦，躲开脚下的崩石','被盯上就绕到石像背后，锁线侧闪'],
  nt_wolf:['主坦拉狼王，副坦接住幼狼','把血痕目标抬到八成血止血','先杀幼狼，被追时依次穿索跑远'],
  nt_count:['撕裂两层换坦，拉离血池','血池往外放，盛宴前抬满全团','外排血池，打断虹吸，先杀血蝠'],
<<<<<<< HEAD
  nt_witch:['镜子一出就把女巫拖出紫圈','盯住拾镜的人，镜裂前补满全团','拾镜别走回头路，没影子的才是真身'],
  nt_rider:['躲开亮道，跟骑过桥，落马后接住亡兵','跟骑过桥，落马时照看坦克，躲开锁魂','松开摇杆跟骑，落马后清亡兵、躲锁魂'],
=======
  nt_witch:['稳住朝向，躲碎片，光线避开队友','留意反伤，回响前补满全团','先打化身，引光穿镜，打断回响'],
  nt_rider:['一坦拖身子绕场，一坦嘲讽断首往外拽','看好拖身子的坦克，挡魂线的人先抬','断首一飞出就先打碎它，魂线连上去挡'],
>>>>>>> kh-rider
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
    if(z)ntSpirePanel(G,z);
  }
  // 双翼四道大门。按世界的上下方向画立柱，东西向只改变路面走向。
  // 原画城门的雉堞、酒庄的葡萄花柱和军营的旗帜分别取景，门锁单独按当前进度画。
  function courtPass(c,G,W,x0,y0,x1,y1){
    const h=W.a==='h',Q=W.gate,a=Q.w/2,x=h?Q.c:W.at,y=h?W.at:Q.c;
    if(h?(y<y0-285||y>y1+427):(x<x0-208||x>x1+208))return;
    const lo=Math.max(W.from,(h?x0:y0)-68),hi=Math.min(W.to,(h?x1:y1)+68);
    if(hi<=lo)return;
    const wine=Q.c<0,royal=Q.r===4,open=ntGateOpen(G,Q);
    const stone=khVistaPic(G,'gateWall');
    const near=hi>Q.c-1010&&lo<Q.c+1010;
    const trim=near&&khVistaPic(G,royal?'sentinel':wine?'cellar':'barracks');
    // 以图内的比例索引原始像素，不把区域缩略底图放大成门廊。
    function tile(p,img,s,t,w,b,X,Y,u,v){
      if(!img)return;
      const k=img.naturalWidth/(img===stone?640:540),j=img.naturalHeight/360;
      p.drawImage(img,s*k,t*j,w*k,b*j,X,Y,u,v)
    }
    function slab(p,l,t,w,b,color){p.fillStyle=color;p.fillRect(l,t,w,b)}
    function facet(p,pts){
      p.beginPath();
      for(const [x,y] of pts)p.lineTo(x,y);
      p.closePath()
    }
    const side=wine?'#604544':'#464d64',pale=wine?'#e8c591':'#bbbcd1';
    function curtain(from,to){
      if(h&&W.at===0&&royal&&CAM.y>0&&x+to>3840){
        if(khVistaPic(G,'choir01'))to=Math.min(to,5600-x);
        if((G.rideQuest?.phase==='crypt'||ntLifeFlags(G).rider)&&khVistaPic(G,'crypt'))
          to=Math.min(to,3840-x)
      }
      if(to<=from)return;
      c.save();c.beginPath();
      if(h)c.rect(from,-112,to-from,154);
      else c.rect(-64,from,128,to-from);
      c.clip();
      // 北向只抬起矮墙本身。拱门近侧原有的房屋立面仍由地景队列处理。
      if(h){
        slab(c,from,-34,to-from,76,khVistaBand(c,0,14,0,42,'#080719d8','#08091b00'));
        slab(c,from,-26,to-from,41,side);
        for(let i=Math.floor(from/234);i*234<to;i++){
          const X=i*234;
          if(royal&&trim&&Math.abs(X)<748){
            tile(c,trim,12,24,77,60,X,-83,235,103);
            if(i%2)tile(c,trim,315,16,36,64,X+59,-95,82,108)
          }else if(trim&&Math.abs(X)<748){
            tile(c,trim,439,55,69,29,X,-61,235,82);
            if(i%2)tile(c,trim,498,44,40,48,X+155,-83,82,114)
          }else if(stone){
            tile(c,stone,186,77,119,20,X,-22,235,44);
            tile(c,stone,195,24,34,9,X,-39,118,17);
            tile(c,stone,195,24,34,9,X+117,-39,118,17);
            if(i%2){
              c.save();
              facet(c,[[X+77,-69],[X+90,-96],[X+103,-69],[X+103,23],[X+77,23]]);
              c.clip();tile(c,stone,228,5,12,82,X+77,-96,26,119);c.restore()
            }
          }else slab(c,X,-26,230,4,pale)
        }
      }else{
        slab(c,-64,from,61,to-from,khVistaBand(c,-64,0,-3,0,'#08081900','#080819a2'));
        slab(c,-3,from,67,to-from,khVistaBand(c,-3,0,64,0,'#080819ce','#08081900'));
        slab(c,-28,from,55,to-from,side);
        for(let i=Math.floor(from/176);i*176<to;i++){
          const Y=i*176;
          tile(c,stone,159,75,16,76,-27,Y,54,178);
          if(i%2===0){
            tile(c,stone,271,6,16,87,-34,Y,68,141);
            if(!stone)slab(c,-28,Y,55,4,pale)
          }
        }
      }
      c.restore()
    }
    c.save();c.translate(x,y);
    const L=lo-Q.c,R=hi-Q.c;
    curtain(L,Math.min(-a,R));curtain(Math.max(L,a),R);
    if(R<-a-240||L>a+240){c.restore();return}
    // 两座侧门的门洞在 x=0，石狮和火盆仍按门宽落脚；这层只做脚下的踏面及承台。
    function pave(p){
      const rng=mkRng(royal?510:410);
      function stroke(points,col,w){
        p.beginPath();for(const [x,y] of points)p.lineTo(x,y);
        p.strokeStyle=col;p.lineWidth=w;p.stroke()
      }
      function pin(x,y){
        p.beginPath();p.arc(x,y,4.1,0,TA);p.fillStyle='#0b0b15';p.fill();
        p.beginPath();p.arc(x,y-.8,2.9,0,TA);p.fillStyle=royal?'#74563d':'#53596a';p.fill();
        slab(p,x-1.6,y-3,2.6,1.9,royal?'#e2bd79':'#c2c9d4')
      }
      // 两条弧之间按同一组高度取样。用石缝的亮面和背光面表现踏步进深。
      function strip(l,r,top,base,tone,depth){
        const A=[],B=[];
        for(let y=top;y<base;y+=6){A.push([l(y),y]);B.push([r(y),y])}
        A.push([l(base),base]);B.push([r(base),base]);
        const cuts=[...A,...B.slice().reverse()];
        const x=Math.min(...A.map(v=>v[0])),w=Math.max(...B.map(v=>v[0]))-x,h=base-top;
        p.save();p.translate(0,depth);facet(p,cuts);p.fillStyle='#090d19bd';p.fill();p.restore();
        p.save();facet(p,cuts);p.clip();
        slab(p,x,top,w,h,royal?'#473738':'#303950');
        if(royal){
          // 禁卫区铆板源图中不带王徽的一整面，不从门楼取蓝色碎砖。
          if(trim)tile(p,trim,101,138,46,72,x,top,w,h);
        }else if(trim){
          tile(p,trim,120+rng()*210,143+rng()*96,Math.max(14,w*.38),h*.29,x,top,w,h)
        }else if(stone)tile(p,stone,285,247,51,28,x,top,w,h);
        slab(p,x,top,w,h,tone);
        slab(p,x,top,w,h,khVistaBand(p,x,top,x+w,top,'#c0ac8e1e','#0b0a1b32'));
        slab(p,x,base-depth,w,depth,'#080b1788');slab(p,x,top,w,2,'#ede2cd45');
        for(let k=0;k<24;k++)slab(p,x+rng()*w,top+rng()*h,rng()*3+.6,rng()*2+.6,k%2?'#f2e9cb35':'#09071563');
        stroke(A,'#131420a8',3);stroke(A.map(([x,y])=>[x+2,y]),'#d8cab042',2);
        stroke(B,'#101323ab',3);p.restore()
      }
      p.save();p.lineJoin='round';
      if(royal){
        // 葡萄章外箍以外的两瓣抱石沿花瓣反弯到火盆脚下，外侧就止于铁地板第一条铆缝。
        const seam=(1750+148)/15-74;
        const rim=y=>-149+Math.sqrt(Math.max(0,98*98-y*y));
        const bow=y=>{
          const t=Math.abs(y);
          if(t<90)return rim(y);
          const s=(t-90)/(a-90);
          return rim(90)+(rim(90)*-1-32)*s*s*(3-2*s)
        };
        const cheek=y=>-26-21*Math.sin(Math.min(Math.PI,Math.abs(y)*Math.PI/a))**2+Math.max(0,Math.abs(y)-140)*.26;
        const rows=[-a,-120,0,120,a];
        for(let j=0;j<4;j++){
          const top=rows[j],base=rows[j+1];
          strip(bow,cheek,top,base,'#6a422e45',3);
          strip(cheek,()=>seam,top,base,'#4b30211c',2);
          for(const Y of [top+12,base-11])pin(seam-10,Y)
        }
        const arc=[];
        for(let Y=-90;Y<=90;Y+=3)arc.push([rim(Y)+5,Y]);
        stroke(arc,'#211714',5);stroke(arc,'#ac804e',2.3)
      }else{
        // 沿用军营原图同一块石板及其反向接续，补足两区交叠处的透明度，东边不再另起弧面。
        if(trim){
          p.save();p.beginPath();p.rect(-42,-a,119,2*a);p.clip();
          p.translate(-74,-960);
          ntSpireFloor(p,trim,10,1400+148,1920,0,220,trim.naturalWidth,trim.naturalHeight-220);
          slab(p,32,960-a,119,2*a,'#070a1918');p.restore()
        }
        // 西侧随市集砖行错缝。内沿在狮座正下方，外阶斜切收回柱脚，不向军营石板上出挑。
        const lip=y=>-142+.08*Math.abs(y)+Math.max(0,Math.abs(y)-97)*.68;
        const step=y=>-77+Math.max(0,Math.abs(y)-82)*.36;
        const heel=y=>-8+Math.sin(y*.033)*1.7;
        for(const [l,r,rows,tone,d] of [
          [lip,step,[-180,-119,-59,30,90,150,180],'#3f517b42',4],
          [step,heel,[-a,-152,-99,-10,72,136,a],'#303f6049',3]
        ]){
          for(let k=1;k<rows.length;k++)strip(l,r,rows[k-1],rows[k],tone,d)
        }
      }
      // 北端托住实物底座。南端接墙背，火盆和狮鹫的脚在墙南；门内不留悬空闸窝。
      const y=-a;
      const lip=[[-53,y-4],[53,y-4],[49,y+13],[32,y+20],[-34,y+20],[-50,y+12]];
      p.save();facet(p,lip);p.clip();
      slab(p,-54,y-5,108,27,royal?'#624934':'#555a6b');
      if(stone)tile(p,stone,186,77,48,18,-54,y-5,108,26);
      slab(p,-54,y+9,108,14,khVistaBand(p,0,y+9,0,y+23,'#bdab8f56','#161521ba'));
      stroke(lip.slice(1).map(([X,Y])=>[X,Y-5]),royal?'#d69146':'#a59c83',2);
      p.restore();
      for(const d of [-1,1]){
        p.save();p.translate(0,d*(a+14));p.scale(1,.67);
        const light=p.createRadialGradient(0,0,9,0,0,141);
        light.addColorStop(0,royal?'#ed953688':'#15162a44');light.addColorStop(1,royal?'#e7973600':'#15162a00');
        slab(p,-142,-142,284,284,light);p.restore()
      }
      p.restore()
    }
    // 门廊地坪沿真实通道中线嵌入两侧路面。由地上的纹章决定宽度，不把门楼的立面切块铺到脚下。
    const carpet=h&&royal&&khVistaPic(G,'royal01');
    function entry(p){
      const rng=mkRng(royal?412:815);
      function shadow(X,Y,w,b,ink){
        p.save();p.translate(X,Y);p.scale(w,b);
        const g=p.createRadialGradient(0,0,0,0,0,1);
        g.addColorStop(0,ink);g.addColorStop(1,ink.slice(0,7)+'00');
        slab(p,-1,-1,2,2,g);p.restore()
      }
      if(royal){
        // 王宫旧毯沿织边展开，消去原画的远近收束。门外留出接地投影及磨损的流苏。
        const width=141,top=-339,base=166;
        for(const d of [-1,1]){
          p.save();p.scale(d,1);
          slab(p,width-4,top,18,base-top+7,khVistaBand(p,width-4,0,width+14,0,'#08070ec4','#08070e00'));
          p.restore()
        }
        slab(p,-width-4,base,width*2+8,18,khVistaBand(p,0,base,0,base+18,'#040412dd','#04041200'));
        for(const y of [top,base]){
          const d=y===top?-1:1;
          for(let i=-width+1;i<width;i+=2+rng()){
            const h=(7+rng()*14)*d;
            slab(p,i+1,y+3,2.1,h,'#130f1cbf');
            slab(p,i,y,1.9,h,rng()<.4?'#bd864c':'#714530');
          }
        }
        slab(p,-width,top,width*2,base-top,'#491226');
        if(carpet){
          const u=carpet.naturalWidth/640,v=carpet.naturalHeight/320;
          for(let j=0;j<140;j++){
            const y=175+j*.68,r=27.9+(y-153)*.192;
            p.drawImage(carpet,(320-r)*u,y*v,r*2*u,1.02*v,-width,top+(base-top)*j/140,width*2,(base-top)/140+1);
          }
        }
        for(const y of [top,base-20]){
          slab(p,-width,y,width*2,20,'#430f1a');
          for(const k of [1,5,13,16])slab(p,-width,y+k,width*2,2,'#b48945');
        }
        slab(p,-width,top,width*2,base-top,khVistaBand(p,0,top,0,base,'#1a1a2f44','#1b12244a'))
      }else{
        const r=222;
        p.save();p.scale(1,1.04);
        p.fillStyle='#15121c';p.beginPath();p.arc(0,0,r+1.7,0,TA);p.fill();
        p.beginPath();p.arc(0,0,r,0,TA);p.clip();
        if(trim)tile(p,trim,186,117,166,166,-r,-r,r*2,r*2);
        slab(p,-r,-r,r*2,r*2,khVistaBand(p,0,-r,0,r,'#27172389','#56352b3d'));p.restore()
      }
      for(const d of [-1,1]){
        const xx=d*(a+86);
        shadow(xx,23,192,74,'#0b0719cb');
        shadow(xx,35,129,39,'#090716ef');
        if(!royal){
          shadow(d*(a+19),52,126,175,'#eb83293a');
          for(let i=0;i<27;i++){
            const X=xx+d*(rng()-.72)*173,Y=24+rng()*114;
            p.fillStyle=i%3?'#5b522f':'#983245';
            p.beginPath();p.ellipse(X,Y,2+rng()*5,1+rng()*3,rng()*TA,0,TA);p.fill()
          }
        }
      }
    }
    const cache=SCENE.tiles.passApron||(SCENE.tiles.passApron=new Map());
    const w=h?906:396,b=h?royal?619:548:682,offset=h&&royal?371:b/2,draw=h?entry:pave;
    let hit=cache.get(Q.c);
    if(!hit||hit.stone!==stone||hit.trim!==trim||hit.carpet!==carpet||hit.ctx.isContextLost?.()){
      if(hit){khPilotFree(hit.cv);cache.delete(Q.c)}
      const layer=khTryLayer(w,Math.ceil(b*.7));
      if(layer){
        layer.ctx.scale(1,layer.cv.height/b);layer.ctx.translate(w/2,offset);
        draw(layer.ctx);hit={...layer,stone,trim,carpet};cache.set(Q.c,hit)
      }else hit=null
    }
    if(hit)c.drawImage(hit.cv,-w/2,-offset,w,b);else draw(c);
    // 侧门只取完整的狮鹫或火盆轮廓。门柱的阴影与火光留在地坪上。
    function post(X,Y,d){
      const props=khVistaPic(G,'props');
      c.save();c.translate(X,Y);
      const shade=c.createRadialGradient(4,6,3,4,6,97);
      shade.addColorStop(0,'#070810e0');shade.addColorStop(1,'#08071900');
      c.save();c.scale(1,.56);slab(c,-96,-96,192,192,shade);c.restore();
      if(royal&&trim){
        const light=c.createRadialGradient(0,-79,6,0,-79,160);
        light.addColorStop(0,'#ffb12a94');light.addColorStop(1,'#f58f1900');
        slab(c,-162,-239,324,320,light);
        c.scale(.94,1.36);c.translate(-80,-151);
        facet(c,[[20,54],[29,65],[38,54],[43,68],[54,68],[52,60],[63,59],[68,48],[63,50],[74,55],[71,44],[79,48],[83,37],[88,46],[93,49],[97,59],[104,48],[108,61],[123,65],[139,52],[136,73],[142,80],[135,97],[113,111],[122,132],[137,143],[106,152],[61,154],[25,146],[29,138],[39,134],[48,106],[23,97],[18,77],[23,72]]);
        c.clip();c.drawImage(trim,304,90,160,161,0,0,160,161)
      }else if(props){
        c.scale(d,1/KY);c.drawImage(ntStreetTile(props,1),-79,-150,158,158)
      }else{
        slab(c,-38,-52,76,52,side);
        slab(c,-41,-56,82,5,pale)
      }
      c.restore()
    }
    if(!open){
      // 未开启的铁门。南北向为完整铁闸，东西向沿墙安装包铜的铁闸。
      if(h){
        // 铁闸透出本地石板和织毯，不能把城门参考图里的蓝地砖一同带进来。
        slab(c,-a,1,2*a,25,khVistaBand(c,0,1,0,26,'#090614b8','#05071700'));
        for(let j=0;j<13;j++){
          const X=(j-6)*a/6;
          facet(c,[[X-7,-130],[X-2,-147],[X+7,-130],[X+6,-9],[X+11,-7],[X,10],[X-10,-7],[X-6,-9]]);
          c.fillStyle='#211c26';c.fill();c.lineWidth=3;c.strokeStyle='#100d16';c.stroke();
          slab(c,X-4,-129,3,119,'#776054');slab(c,X-6,-129,2,119,'#ae9168');
          slab(c,X+2,-128,3,119,'#312b35')
        }
        for(const yy of [-118,-69,-25]){
          slab(c,-a-11,yy,2*a+22,17,'#120c1c');
          slab(c,-a-10,yy+2,2*a+20,10,'#443642');slab(c,-a-10,yy+2,2*a+20,2,'#a58b66');
          for(let j=-6;j<=6;j++){
            const X=j*a/6;slab(c,X-4,yy+5,8,8,'#17131a');slab(c,X-3,yy+5,6,5,bronze);
            slab(c,X-3,yy+5,3,2,gold)
          }
        }
      }else{
        slab(c,-26,-a,52,2*a,'#201b2a');
        for(let j=-a;j<a;j+=47){
          slab(c,-22,j,44,41,side);slab(c,-22,j,44,5,bronze);
        }
        for(const d of [-1,1]){
          const X=d*25;
          slab(c,X-5,-a,11,2*a,ink);slab(c,X-4,-a,3,2*a,bronze);
          for(let j=-a;j<a-10;j+=54){
            slab(c,X-9,j,18,13,ink);slab(c,X-7,j+1,14,7,bronze);
            slab(c,X-6,j+1,6,3,gold)
          }
        }
      }
      c.save();c.translate(0,h?-57:0);c.scale(1,1.5);
      facet(c,[[0,-25],[22,-15],[19,11],[0,26],[-19,11],[-22,-15]]);
      c.fillStyle=red;c.fill();c.lineWidth=3;c.strokeStyle=bronze;c.stroke();
      slab(c,-3,0,6,12,gold);c.beginPath();c.arc(0,-4,6,0,TA);c.fill();c.restore()
    }
    if(h){
      const props=khVistaPic(G,'props');
      if(props){
        if(royal){
          for(const d of [-1,1]){
            const foot=d*(a+91);
            c.save();c.translate(foot,26);c.scale(d,1/KY);
            c.globalAlpha*=ntStreetAlpha(G,{x:x+foot,y:y+26},89,184);
            c.drawImage(ntStreetTile(props,11),-106,-201,212,212);c.restore()
          }
        }else{
          const tex=ntStreetTile(props,6);
          for(const d of [-1,1]){
            const foot=d*(a+52);
            c.save();c.translate(foot,17);c.scale(-d,1/KY);
            c.globalAlpha*=ntStreetAlpha(G,{x:x+foot,y:y+17},58,228);
            // 原拱中央是实体门楣。过人时只留两根侧柱，用原图上的枝叶搭成柱冠。
            c.save();facet(c,[[-99,10],[-99,-208],[-47,-208],[21,-219],[39,-202],[46,-196],[42,-180],[55,-165],[65,-146],[65,12]]);
            c.clip();c.drawImage(tex,0,53,158,302,-92,-249,144,266);c.restore();
            c.save();c.translate(-15,-193);c.rotate(.37);
            facet(c,[[-72,17],[-70,-21],[-52,-41],[-31,-44],[-14,-56],[9,-52],[29,-60],[41,-52],[55,-58],[58,-44],[78,-42],[78,-23],[65,-16],[56,-17],[54,-9],[44,-11],[40,-5],[25,0],[16,8],[-7,8],[-12,18],[-28,16],[-43,33],[-56,24]]);
            c.clip();c.drawImage(tex,24,31,147,112,-75,-60,151,114);c.restore();
            if(trim){
              c.save();c.translate(3,-103);
              const glow=c.createRadialGradient(0,0,1,0,0,78);
              glow.addColorStop(0,'#ffa333bb');glow.addColorStop(1,'#ff861500');
              slab(c,-78,-78,156,156,glow);
              facet(c,[[0,-34],[5,-27],[9,-23],[24,-15],[21,-11],[15,18],[10,19],[0,32],[-8,20],[-14,19],[-20,-11],[-24,-15],[-12,-22],[-5,-26]]);
              c.clip();tile(c,trim,219.6,31.3,14.9,19.6,-24,-33,48,65);c.restore()
            }
            c.restore()
          }
        }
      }else{post(-a-69,25,-1);post(a+69,25,1)}
    }
    else{
      post(0,-a-1,-1);
      // 前景火盆立在南墙的内凹处，火焰顶端也不伸到门内。
      c.save();c.translate(0,a+193);c.scale(.85,.81);post(0,0,1);c.restore()
    }
    c.restore()
  }
  function walls(c,G,W,x0,y0,x1,y1){
    if(G.crown&&W.gate?.link)return courtPass(c,G,W,x0,y0,x1,y1);
    const h=W.a==='h',v=W.at;
    if(v<(h?y0:x0)-193||v>(h?y1:x1)+193)return;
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
      if(G.crown){c.restore();return}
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
    if(G.crown&&(!G.rideQuest||G.rideQuest.phase==='yard'||G.rideQuest.phase==='crypt')){
      crownGround(c,G,S,x0,y0,x1,y1);
      if(G.rideDemo&&G.rideQuest?.phase!=='crypt'&&rqHere(G))rqLandscape(c,G,S,x0,y0,x1,y1);
      // 新场景也要画实际可通过的四道门。门洞、封路和小地图读同一份状态。
      for(const w of M.walls)walls(c,G,w,x0,y0,x1,y1);
      for(const b of M.barriers){
        if(b.x<x0-50||b.x>x1+50||!G.bossU.some(u=>u.mob===b.boss&&u.alive))continue;
        if(b.boss==='nt_rider'&&G.rideQuest?.gateAt)continue;
        const r=M.regions[b.reg-1];
        walls(c,G,{a:'v',at:b.x,from:r.y0,to:r.y1,gate:{r:-1,w:410,c:(r.y0+r.y1)*.5}},x0,y0,x1,y1)
      }
      c.restore();return
    }
    if(G.rideDemo&&rqHere(G)){
      // 初遇骑士、资源重试和远视角露出追骑画幅边界时仍要有地面。
      const under=!G.rideQuest||G.rideQuest.phase==='yard'||x0<2940||y0<-100||y1>2160||x1>5905;
      if(under||!S.rqBank)ntSpireGround(c,G,S,x0,y0,x1,y1);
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
