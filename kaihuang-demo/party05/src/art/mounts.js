/* 山海异骑。与本作人物同为侧视，背光侧压暗两层，左上打亮。
   图内坐标以蹄尖为地面，朝右，鞍心为骑手髋关节；只读位置、步幅和施法状态。
   大图按原画笔绘制。实战复用头、躯干等部位，近景四肢解两节骨骼，队友复用小步态图。 */
const khSteeds=(()=>{
  const K='#221922', V='#fff2cc', G='#eabd5c', D='#784030', H='#382125',
    B='#162231', C='#a5eff6', low='#51434a', lit='rgba(255,249,226,.43)', dark='rgba(19,14,27,.35)';
  const info={
    // 鬃背中间色、阴影、亮面、饰物、垫毯、瞳光、身高、肩距、蹄宽、鞍心、图幅宽和中心
    horse:['#8eaba9','#526176','#d5e1cf','#f4cd78','#a33231','#ffe19d',53,33,5, -4,212,0,63],
    wolf:['#ae452e','#612c2c','#e88845','#ffc175','#3b5860','#f5e455',44,34,7, -4,213,-3,49],
    boar:['#605965','#33303d','#968588','#e4bc7c','#8c2721','#ffb03f',39,31,7, -7,192,9,43],
    starstag:['#406c86','#242d50','#90c6cc','#efd899','#23435a','#97fff5',56,30,4.1,-4,212,11,74],
    deer:['#b9763a','#6e3e32','#edb866','#ffe3a0','#236557','#83fff1',56,30,4.1, -4,212,11,74],
    baize:['#ddd6c0','#888787','#fff7d8','#f7c95d','#17817a','#80ffe5',45,33,8.1, -7,218,0,55],
    fox:['#864969','#452742','#d3798a','#fed292','#b62839','#80f8ff',42,31,6, -6,227,-12,47],
    kui:['#405674','#1e3143','#79a0bc','#edbd56','#4f3346','#97efff',45,30,10, -7,203,6,51],
    nightwolf:['#434668','#212237','#767da2','#c9bd8f','#354a69','#82ffe5',47,35,7.4, -5,236,-8,53],
    qiongqi:['#a6522f','#52242a','#efa947','#f8c660','#7c2434','#fcdc60',44,34,8, -6,229,-10,62],
    jukun:['#204d7a','#112441','#31c9c5','#f3c577','#186367','#aafdf2',62,46,7,-4,342,-17,74],
    kunpeng:['#356484','#182b48','#76aac5','#e2b765','#1e424f','#baf9ff',43,33,6, -8,250,-9,60],
    emberwing:['#3b3653','#1d1d33','#796580','#e8b277','#902f33','#ffac43',46,35,6,-9,243,-7,59],
    dragon:['#1b515c','#151f33','#379b9b','#eba954','#7b2930','#ffe998',47,34,6, -10,263,-14,58],
    taotie:['#496e61','#213635','#92b699','#e9b657','#82262c','#ff743a',38,32,8, -12,201,11,48]
  };
  for(const [id,s] of Object.entries(info)){
    const [b,d,l,g,r,e,h,w,f,x,box,dx,dy]=s;
    // 给长颈和角冠预留的前方距离，鞍毯仍在背部的承重点。
    const clearance=(id==='deer'||id==='starstag')?1:id==='horse'?.85:
      ['taotie','dragon','emberwing','baize'].includes(id)?.65:id==='boar'?.25:.4;
    info[id]={id,b,d,l,g,r,e,h,w,f,x,box,dx,dy,clearance,hoof:['horse','starstag','deer','kui','boar','taotie'].includes(id),wing:id==='emberwing'||id==='kunpeng'||id==='qiongqi',fly:id==='jukun'||id==='emberwing'||id==='dragon'||id==='kunpeng'};
  }
  const traces=new Map(), parts=new Map(), strideTiles=new Map();
  function trace(d){
    let p=traces.get(d); if(!p){p=new Path2D(d);traces.set(d,p)}return p
  }
  function path(c,d,f,w=2.7,k=K){
    const p=trace(d);
    if(f){c.fillStyle=f;c.fill(p)}
    if(w){c.lineWidth=w>2&&k===K?w*.84:w;c.strokeStyle=k;c.stroke(p)}
  }
  function line(c,d,s,w=2){path(c,d,null,w,s)}
  function oval(c,x,y,rx,ry,f,w=0,k=K){
    c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);
    if(f){c.fillStyle=f;c.fill()}
    if(w){c.strokeStyle=k;c.lineWidth=w;c.stroke()}
  }
  function at(c,x,y,a=0,s=1,sy=s){c.save();c.translate(x,y);if(a)c.rotate(a);if(s!==1||sy!==1)c.scale(s,sy)}
  function gem(c,x,y,r,f){
    at(c,x,y,0,r/6);path(c,'M0 -8L6 0 0 8 -6 0Z',f,2);path(c,'M0 -5L3 0 0 -1 -3 0Z',V,0);path(c,'M-4 0L0 5 3 1 0 2Z',dark,0);c.restore();
  }
  function band(c,p,w,s){line(c,p,K,w+2.7);line(c,p,s,w)}
  function eye(c,x,y,s,col,wide=false){
    at(c,x,y,0,s);
    if(wide){
      path(c,'M-9 -3Q-4 -6 5 -4L9 -2 5 3Q-6 7 -9 -3Z',K,1.5);
      oval(c,0,0,4.6,4.2,col);oval(c,1,.1,2.4,3.9,K)
    }else{
      path(c,'M-10 -5L8 -1 5 4 -3 4Z',K,1.6);
      path(c,'M-6 -2.6L5 -.4 3.4 2.8 -1.7 2.5Z',col,0);
      path(c,'M0 -1L2 -.8 1 2Z',K,0)
    }
    oval(c,2.4,-1.6,1.2,1.2,'#fff');c.restore()
  }
  function hide(c,m,x,y,r=1){
    at(c,x,y,0,r);path(c,'M-10 -3L-4 -8 9 -7 4 -1 2 -4 -7 3 -6 -2Z',m.l,0);c.restore()
  }
  // 缓存只包含静态笔触；肘、膝、蹄、云尾、翅膀和颈椎使用各自的落点与旋转轴。
  function piece(c,m,name,draw,box,quality){
    if(!quality||typeof document==='undefined')return draw(c,m);
    const key=m.id+name;
    let tile=parts.get(key);
    if(!tile){
      const [x,y,w,h]=box,s=1.55,im=document.createElement('canvas');im.width=Math.ceil(w*s);im.height=Math.ceil(h*s);
      const g=im.getContext('2d');if(!g)return draw(c,m);
      g.scale(s,s);g.translate(-x,-y);g.lineJoin=g.lineCap='round';
      draw(g,m);tile={im,x,y,w:im.width/s,h:im.height/s};parts.set(key,tile)
    }
    c.drawImage(tile.im,tile.x,tile.y,tile.w,tile.h)
  }
  // 披鞍。双层鞍毯压在肩胛和鬃毛之间，铜钉下垂的结绳独立摆动。
  function saddle(c,m){
    const {x,g,r,id}=m;
    at(c,x,-17);
    path(c,'M-27 -3Q-18 1 18 -4L22 4 18 20 7 27 1 23 -12 30 -25 23Z',H);
    path(c,'M-27 -3Q-13 1 15 -5L20 14 8 22 1 20 -13 27 -24 21Z',r,1.6);
    path(c,'M-23 3Q-9 3 13 0L16 12 4 17 -13 21 -21 17Z',dark,0);
    line(c,'M-24 4L-21 19 -13 23 1 16 7 19 17 13',g,2);
    line(c,'M-22 5L-19 17 -13 20 -2 14M5 15L8 16 14 12',lit,1.25);
    path(c,'M-22 20L-13 24 -9 22 -13 30Z',g,1.35);
    path(c,'M10 23L16 13 20 11 18 20Z',g,1.3);
    line(c,'M-20 5L-18 13 -13 15 -9 12 -12 9 -15 11',g,1.8);
    path(c,'M-21 2L-26 -10 -21 -12Q-15 -5 9 -8L17 -14 22 -10 17 0Q1 7 -21 2Z','#673531',2.6);
    path(c,'M-23 -9Q-9 -3 10 -6L17 -12 20 -9 13 -2Q-2 3 -18 -1Z','#a65a38',0);
    line(c,'M-23 -10L-16 -7M11 -7L17 -12',g,2.5);
    path(c,'M7 0L15 -1 13 19 6 22Z',D,1.5);
    oval(c,11,5,3.5,3.5,g,1.5);gem(c,-14,5,4,id==='horse'?G:m.e);
    line(c,'M9 4L11 3M-22 5L-21 8M-21 10L-20 13',V,1.1);
    c.restore()
  }
  function back(c,m) {
    const {id,b,d,l,g}=m;
    if(id==='emberwing'){
      path(c,'M-56 -6L-38 -12 -43 -26 -26 -15 Q-11 -23 18 -16L39 -28 59 -1 37 13Q7 31 -38 6Z',b,3.7);
      path(c,'M-31 2Q-1 9 42 -4L36 11Q7 28 -31 2Z','#b44833',2.3);
      for(let i=0;i<4;i++)line(c,'M'+(i*10-9)+' 5l6 9',g,1.8);
      path(c,'M-16 5Q-24 27 -4 28L-8 21 7 27 -2 18 6 10ZM25 2Q19 29 44 24L39 18 53 21 40 6Z',d,2.7);
      line(c,'M25 15L34 15M-17 15L-8 17',g,2.8);
      return;
    }
    if(id==='kunpeng'||id==='dragon')return fishBack(c,m);
    if(id==='kui'){
      path(c,'M-48 -5L-63 -30 -39 -18 -49 -33 -20 -20 6 -18 32 -26 27 -9 44 5Q33 27 5 25L-26 22 -44 13 -55 18Z',b,3.6);
      path(c,'M-48 -4L-54 -22 -34 -11 -38 -22 -12 -14 21 -13 -3 19 -34 15Z',d,0);
      path(c,'M-44 -27L-25 -21 -30 -19 -15 -15 -35 -18Z',l,0);
      oval(c,-17,3,30,25,K);oval(c,-17,3,27,22,g,1.7);oval(c,-17,3,24,19,d,1.5);
      path(c,'M-43 1Q-42 -22 -15 -18L-26 -14 -31 -10 -34 -4Z',l,0);
      path(c,'M-8 -14L-29 3 -19 3 -27 20 -3 -2 -13 -2Z',m.e,2.3);
      path(c,'M-13 -8L-23 2 -16 0 -21 12 -9 0 -16 0Z',V,0);
      for(let i=0;i<10;i++)oval(c,-17+Math.cos(i*.6283)*25.2,3+Math.sin(i*.6283)*20.3,1.4,1.4,K);
      return
    }
    if(id==='boar'||id==='taotie'){
      path(c,'M-51 5Q-49 -12 -34 -18L-22 -25 16 -24Q40 -28 50 -6L44 12 34 19 8 21 -23 23 -46 17Z',b,3.8);
      path(c,'M-48 3Q-28 13 11 8L44 -2 39 13 6 19 -22 21 -44 15Z',d,0);
      path(c,'M-47 -2L-38 -14 -26 -19 -15 -17 -29 -12Z',l,0);
      if(id==='boar'){
        path(c,'M-52 -1L-44 -21 -28 -27 -10 -24 -2 -12 -23 8 -47 11Z','#596576');
        path(c,'M-41 -19L-28 -25 -17 -23 -30 -18 -42 -7 -49 -4Z','#bcc3c7',0);
        path(c,'M-34 -23L-46 1 -29 -4 -15 -19Z','#88959d',1.6);
        line(c,'M-49 6L-22 2 -11 -12',g,2.6);oval(c,-43,1,2.1,2.1,g,1.3)
      }
      return
    }
    const fine=id==='horse'||(id==='deer'||id==='starstag');
    path(c,fine?'M-50 -3Q-45 -24 -27 -22Q-6 -15 26 -22Q42 -26 48 -8Q48 13 32 17Q14 24 -10 14L-24 10 -35 19 -48 12Z':'M-50 0Q-47 -19 -29 -20L-12 -17Q8 -16 28 -24L48 -18 51 3 43 19 27 24 11 17Q-5 10 -29 11L-39 17Z',b,3.4);
    path(c,'M-43 2L-31 -4Q-16 11 16 7L43 -5 40 10 29 17Q13 19 -11 11L-35 8 -40 14Z',d,0);
    path(c,'M-47 -3Q-43 -21 -28 -20L-20 -17 -33 -15Z',l,0);
    if((id==='deer'||id==='starstag')||id==='fox'||id==='qiongqi')path(c,'M-19 7Q0 16 19 10L37 4 32 16 22 18 1 13Z',V,0);
    if(id==='starstag'){
      path(c,'M-11 2Q-32 21 -62 19L-53 13Q-64 14 -73 10Q-48 6 -39 -6Z','#23435a',1.5);
      line(c,'M-56 15Q-31 15 -14 2','#eac278',1.8);
      gem(c,-44,3,5,'#a9eae3');
    }
    if((id==='deer'||id==='starstag'))for(const [x,y] of [[-41,-7],[-35,-3],[-32,-10],[-24,-5],[-39,1],[-26,-12]])oval(c,x,y,1.8,1.2,V);
    if(id==='qiongqi'||id==='nightwolf')path(c,'M-47 -4L-37 -15 -41 -5 -45 1M-33 -17L-31 -3 -28 -8 -26 -17M-25 -11L-19 3 -17 -12Z',K,0);
    if(id==='horse'){
      band(c,'M-22 -11Q-30 4 -46 8',4,'#643929');
      line(c,'M-24 -10Q-31 2 -45 6',g,1.2)
    }
  }
  function foot(c,m,near,scale){
    const {id,b,d,l,g}=m,hoof=m.hoof;
    at(c,0,0,0,scale);
    if(hoof){
      path(c,'M-5 -8L3 -10 8 -4 9 -1 7 0 -6 0Z',near?'#48424a':K,2.2);
      line(c,'M-4 -7L4 -8',near?g:d,2.4);if(near)line(c,'M4 -6L7 -3',l,1.6)
    } else {
      path(c,'M-5 -10L2 -9 3 -6Q11 -7 12 -1L6 0 -6 0Z',near?(id==='fox'||id==='baize'?V:b):d,2.4);
      if(near){
        path(c,'M-5 -5L2 -6 11 -2 9 0 -5 0Z',id==='wolf'?'#ebc6a2':l,0);
        line(c,'M4 0L3 -3M8 0L7 -3',K,1.6)
      }
    }
    c.restore()
  }
  function bone(c,x,y,a,b,r,s,v,h){
    const len=Math.hypot(a-x,b-y);
    at(c,x,y,Math.atan2(b-y,a-x));
    c.beginPath();c.moveTo(0,-r);c.quadraticCurveTo(len*.42,-r-.8,len,-s);c.arc(len,0,s,-Math.PI/2,Math.PI/2);
    c.lineTo(0,r);c.arc(0,0,r,Math.PI/2,Math.PI*1.5);c.closePath();c.fillStyle=v;c.fill();c.lineWidth=2.7;c.strokeStyle=K;c.stroke();
    if(h){c.fillStyle=h;c.beginPath();c.moveTo(0,r*.72);c.lineTo(-r*.6,0);c.lineTo(len*.77,s*.86);c.fill()}
    c.restore()
  }
  function gait(c,m,near,front,ph,v,run,rise,dead,tiny){
    const {id,b,d,l,f,w,h}=m,s=front?1:-1;
    const a=ph/(Math.PI*2)+(near?0:.5-run*.36)+(front?.5+run*.04:0);
    // 一周期跨 157 个画笔单位；落地段按水平位移反推足端，腾空段折膝前收。
    const z=a-Math.floor(a),hold=.43-run*.126,p=(z-hold)/(1-hold),air=z>hold?Math.sin(p*Math.PI):0;
    const step=(air>0?Math.sin((p-.5)*Math.PI):1-2*z/hold)*hold*78.5*v;
    const hip=s*w+(near?0:2),X=hip+step*.19, Y=rise-h+(front?1:-2)+Math.abs(step)*.12;
    const fx=hip+(near?s*3:-s*4)+(front?0:-4)+step;
    const fy=(near?-1:-4)-(11+run*7)*air*v, toe=fx+s*dead*5;
    const ax=toe-(front?3:8)*f/6,ay=fy-f*1.8;
    const dx=ax-X,dy=ay-Y,dist=Math.max(.01,Math.hypot(dx,dy)),limb=h*.47;
    const knee=Math.min(h*.355,Math.sqrt(Math.max(4,limb*limb-dist*dist*.25)));
    const kx=X+dx*.49+s*dy/dist*knee*(-.83),ky=Y+dy*.49+s*dx/dist*knee*.83;
    const wide=(front?1.28:1.48)*f,cl=near?b:d;
    bone(c,X,Y,kx,ky,wide,f*.86,cl,near&&!tiny?l:0);
    bone(c,kx,ky,ax,ay,f*.8,f*.52,near&&id!=='fox'?b:d,near&&!tiny?l:0);
    if(near){
      oval(c,kx,ky,f*.83,f*.84,cl);
      oval(c,X,Y,wide*1.14,wide*1.34,cl);
      if(!tiny) {
        at(c,X,Y,0,f/6);
        path(c,'M-8 -3L-7 -8 1 -10 6 -5 -3 -6Z',l,0);
        if(id==='qiongqi'||id==='nightwolf')path(c,'M-7 -2L5 -1 -7 1M-6 4L3 4 -4 7Z',K,0);
        c.restore();
        if(id==='horse'||id==='nightwolf'||id==='baize'||id==='qiongqi'){
          at(c,ax,ay,Math.atan2(ax-kx,ay-ky)*-1,f/6);
          path(c,'M-5 -12L5 -12 4 0 -4 0Z',m.r,1.7);
          line(c,'M-5 -10L5 -10M-4 -2L4 -2',m.g,1.9);c.restore()
        }
      }
    }
    at(c,toe,fy,air*-.38*v+(front?-.1:.16)*dead);
    foot(c,m,near,f/6);c.restore()
  }
  function horn(c,d,col,glint,w=2.8){
    path(c,d,col,w);
    if(glint)line(c,glint,V,1.6)
  }
  function rein(c,m,a){
    band(c,a,3.6,'#944639');line(c,a,m.g,1.3)
  }
  // 青骢、灵鹿的长颈采用分离头骨，吻和鹿角跟随落蹄轻点。
  function grazer(c,m){
    const {id,b,d,l,g,r}=m,stag=(id==='deer'||id==='starstag');
    path(c,'M-23 -8Q-12 -35 0 -45L12 -47 17 -37 9 -28 15 0Q8 13 -7 9L-19 -1Z',b,3.6);
    path(c,'M-3 -31L12 -43 13 -36 5 -25 12 -3 6 6 -2 -5Z',stag?V:d,0);
    path(c,'M-16 -12Q-8 -37 1 -41L-3 -28 -5 -18 -12 -8Z',l,0);
    if(!stag){
      path(c,'M-1 -46L-12 -45 -9 -41 -24 -34 -17 -34 -25 -20 -16 -24 -21 -9 -11 -17 -6 -31 7 -39Z','#243444',2.8);
      path(c,'M-18 -32L-8 -39 -4 -39 -12 -29 -11 -33Z',d,0)
    }
    band(c,'M-19 -14Q-14 2 10 6',6,r);gem(c,5,5,5,g);
    at(c,6,-42,stag?-.2:0);
    if(stag) {
      for(let i=1;i>=0;i--){
        at(c,i?7:-3,-3,i?.42:.045,i?.83:1);
        path(c,'M-3 1L-9 -16 -22 -26 -22 -32 -16 -26 -17 -39 -13 -34 -13 -24 -7 -20 -8 -30 -4 -44 -2 -40 -4 -29 2 -34 7 -34 -3 -23 -2 -16 6 -21 11 -21 5 -14 -1 -10 3 2Z',i?'#a57643':g,2.5);
        if(!i){line(c,'M-4 -11L-5 -25 -3 -36M-10 -19L-17 -24',V,1.6);gem(c,-4,-21,3,m.e)}
        c.restore()
      }
    }
    path(c,'M6 -2L14 -17Q19 -9 15 1Z',d,2.8);
    path(c,stag?'M-7 3L-4 -8Q10 -14 17 -5L21 4 36 8 35 13 29 17 15 13Q4 21 -4 10Z':'M-8 5L-5 -8Q4 -14 16 -8L22 1 34 12 33 20 26 23 13 15Q-1 17 -5 9Z',b,3.3);
    path(c,stag?'M0 5L20 8 34 10 32 15 15 12 6 16Z':'M-2 6L10 10 17 8 30 19 27 21 14 14 5 14Z',stag?V:d,0);
    path(c,'M-3 -3L-11 -21Q3 -17 5 -6Z',b,2.4);
    path(c,'M-3 -6L-8 -17 2 -8Z',stag?'#ffe9cd':'#de957b',0);
    path(c,'M3 -6L11 -8 17 -4 12 -2 9 -4Z',l,0);
    if(!stag){
      path(c,'M5 -7L12 -17 11 -13 19 -12 15 -10 23 -7 14 -5Z',d,2.3);
      path(c,'M27 6L34 12 33 20 26 22 21 18Z','#3c4152',2);
      path(c,'M14 -5L18 -3 28 9 23 10Z',V,0);
      band(c,'M2 -7L-1 8 12 13 22 13',3.8,r);
      band(c,'M24 5L18 18',3.7,r);
      oval(c,19,15,3,3,g,1.7);line(c,'M25 18L30 18','#bab7a8',1)
    } else {
      path(c,'M4 0L11 -4 19 0 25 6 20 7 16 4 5 5Z',V,0);
      path(c,'M27 8L34 6 38 9 35 13 30 12Z',K,1);
      line(c,'M16 10Q22 13 31 13',K,1.6);gem(c,15,-6,4,m.e)
    }
    if(id==='starstag'){
      path(c,'M-16 -49C-38 -37 -23 -11 -1 -26C-15 -24 -25 -37 -16 -49Z','#ffedb3',1.3,'#7b5540');
      path(c,'M-5 -47L-4 -40 2 -38 -4 -36 -5 -29 -7 -36 -12 -38 -7 -40Z','#b0ffff',0);
      line(c,'M-5 -15Q-19 3 -12 20M-5 -12Q-22 5 -18 14','#88e5df',2);
    }
    eye(c,10,2,stag?.84:.75,stag?m.e:'#f6d981',true);
    if(!stag)oval(c,30,13,1.9,2,K);
    c.restore()
  }
  function canine(c,m){
    const {id,b,d,l,g,r,e}=m,spirit=id==='nightwolf',fox=id==='fox',tiger=id==='qiongqi';
    const bib=fox?'#fff2cc':tiger?'#ffda9d':spirit?'#7b9cba':'#ffaa62';
    path(c,'M-24 -8L-10 -26 -15 -32 -5 -31 -8 -40 4 -32 20 -30 24 -3 19 12 14 8 5 24 -4 9 -10 15 -17 -3Z',b,3.4);
    path(c,'M-12 -5L-4 -14 11 -14 23 -6 17 6 14 2 7 16 1 6 -3 11Z',bib,0);
    path(c,'M-14 -5L-4 -12 -9 -17 -4 -16 -6 -25 11 -24 3 -18 -2 -8 1 2Z',d,0);
    if(spirit){
      path(c,'M-22 -6L-26 -25 -18 -21 -25 -44 -11 -32 -8 -49 5 -30 -4 -15Z',d,2.6);
      path(c,'M-20 -13L-20 -24 -15 -20 -18 -35 -6 -24 -9 -14Z','#4db3bd',0);
      path(c,'M-14 -26L-5 -19 -11 -17Z',e,0)
    }
    band(c,'M-17 -20Q-12 -7 7 7L17 2',6,r);
    line(c,'M-13 -18L-7 -11 -3 -9',g,1.6);gem(c,5,6,5,e);
    at(c,12,-20,tiger?-.05:fox?-.08:0);
    path(c,'M6 -11L17 -29 19 -11Z',d,2.6);
    if(tiger){
      path(c,'M-14 -11Q-20 -26 -10 -25Q-4 -25 -2 -18L17 -15 24 -5 35 0 34 6 28 10 28 18 14 20 9 16 -4 18 -9 11 -17 12 -14 4 -25 1 -17 -4 -23 -9Z',b,3.1);
      path(c,'M-18 -7L-3 -8 -10 -16 -3 -15 8 -7 6 -4 -4 -3 2 2 -5 6 -1 2 -12 -1 -8 -4Z',K,0);
      path(c,'M10 -15L6 -10 15 -8 18 -13Z',K,0);
      path(c,'M-8 8L9 0 17 -3 22 -2 30 3 25 11 9 16Z',bib,1.6);
      path(c,'M7 5L30 7 28 15 14 16Z','#491824',1.5);
      path(c,'M11 6L17 7 15 16Z',V,1.2);
      line(c,'M-12 -18Q-12 -23 -7 -20',l,2.6)
    } else {
      path(c,fox?'M-14 -8L-25 -33Q-10 -31 0 -18L14 -16 21 -7 36 -4 29 2 15 6 2 14 -4 7 -16 9 -12 4 -21 -1Z':'M-21 -6L-12 -12 -20 -29 -11 -27 -2 -19 13 -14 20 -5 36 -2 34 4 30 8 24 6 21 14 7 13 -3 8 -11 14 -11 5 -22 8 -16 1 -26 0Z',b,3.1);
      path(c,fox?'M-16 -12L-21 -28 -3 -16Z':'M-13 -13L-16 -24 -5 -17Z',fox?'#f8a1a8':l,0);
      path(c,fox?'M-16 0L-5 -4 17 -8 24 -4 34 -3 26 2 9 6 2 12Z':'M-18 1L1 -3 16 -8 25 0 31 3 23 6 20 12 7 11 -1 6 -7 6 1 3Z',bib,0);
      path(c,'M-2 -15L10 -13 16 -8 10 -10 2 -7Z',spirit?e:l,0);
      if(!fox){
        path(c,'M8 3L27 5 20 11 13 10Z',K,1);
        path(c,'M14 4L20 4 16 11Z',V,1);
        line(c,'M-14 -7L-6 -9 -3 -6',d,2.5)
      }else{
        path(c,'M-9 -1L-4 -7 0 -5 -6 0 -1 1 -4 4Z','#ad3541',0);
        line(c,'M11 2L27 1','#84404c',1.4)
      }
    }
    if(spirit){
      path(c,'M-16 -8L-7 -15 6 -19 20 -9 8 -10 4 -4 -3 -10Z','#495771',2.5);
      line(c,'M-7 -13L5 -16 13 -12',g,1.7);gem(c,6,-13,4,e)
    }
    if(fox){gem(c,9,-12,3.6,g);line(c,'M-8 -2L-13 10',g,1.5);oval(c,-13,10,2.5,2.5,e,1.2)}
    eye(c,10,-4,fox?.9:1,e);
    path(c,fox?'M28 -5L35 -6 38 -4 34 -1Z':'M27 -2L34 -3 37 0 32 4Z',K,1.4);
    c.restore()
  }
  function boar(c,m){
    const {b,d,l,g,r,e}=m;
    path(c,'M-28 -12L-31 -29 -18 -26 -22 -36 -10 -33 2 -40 21 -31 25 -13 38 -7 47 -8 47 9 41 16 21 17 11 24 0 19 -5 26 -12 15 -26 12Z',b,3.5);
    path(c,'M-27 -14L-12 -24 -10 -17 9 -25 25 -12 36 -6 39 5 20 7 9 14 -11 13Z',d,0);
    path(c,'M28 2Q43 -4 48 3L47 11 42 15 30 13Z','#8a5355',2.5);
    oval(c,43,7,1.9,3.1,K);oval(c,37,6.5,1.5,2.8,K);
    path(c,'M7 8Q18 13 33 11L26 18 14 19Z',K,1);
    path(c,'M-22 -18L-33 -25 -34 -34 -18 -31 -15 -23 -14 -37 -5 -32 1 -43 8 -34 20 -37 10 -21Z',d,2.5);
    path(c,'M-25 -14L-15 -30 3 -35 16 -31 27 -15 18 -16 4 -11 -9 -3Z','#415575',3.1);
    path(c,'M-20 -16L-14 -28 3 -32 13 -29 4 -25 -2 -26Z','#a4b7c4',0);
    line(c,'M-19 -11L6 -19 23 -17',g,2.6);gem(c,7,-23,5,'#df713c');
    eye(c,16,-9,1,e);
    horn(c,'M13 9Q29 8 28 -12Q38 12 19 17Z',V,'M21 10L26 7');
    path(c,'M-31 -10L-12 -17 -2 -8 -7 8 -15 18 -32 13Z','#526788',2.6);
    path(c,'M-28 -9L-13 -15 -6 -9 -19 -7 -24 1Z','#9bb0bf',0);
    path(c,'M-17 -3L-5 -5 -10 5 -18 13 -27 9Z',B,0);
    line(c,'M-27 11L-20 14 -10 9',g,2.3);oval(c,-15,-7,2.2,2.2,g,1.3)
  }
  function white(c,m){
    const {b,d,l,g,r,e}=m;
    path(c,'M-27 3L-20 -5 -30 -24 -17 -20 -22 -31 -9 -30 -7 -36 4 -29 16 -37 15 -26 29 -23 36 -9 46 -5 42 7 33 10 28 18 17 23 8 18 4 25 -2 14 -12 20 -9 10Z',b,3.4);
    path(c,'M-21 1L-16 -11 -23 -19 -12 -15 -18 -28 -4 -21 8 -25 3 -13 -1 2 3 11 -4 7 -7 15 -8 6Z',d,0);
    path(c,'M-11 2L-6 -12 4 -19 21 -18 30 -8 37 -5 29 5 17 6 10 18Z',l,0);
    path(c,'M30 -6L43 -7 47 -5 42 0 36 -1Z',K,1);
    path(c,'M6 -8Q6 -24 13 -31L29 -24 32 -16 26 -17 18 -10Z',r,2.6);
    path(c,'M-8 -16Q-20 -45 7 -49Q19 -51 27 -36L19 -34Q5 -43 -1 -33L10 -21Z','#c4a471',2.7);
    path(c,'M-6 -25Q-9 -46 9 -46L16 -42Q0 -44 -1 -26Z',g,0);
    line(c,'M-8 -25L-2 -26M-7 -33L-2 -32M-4 -41L1 -38',D,1.7);
    horn(c,'M21 -25L39 -55 36 -34 29 -19Z',g,'M25 -26L35 -46');
    gem(c,20,-20,5,e);eye(c,21,-8,.98,e);
    path(c,'M-15 -16L-21 -26 -3 -22 1 -12Z',V,2.1);
    path(c,'M-27 4L-17 -3 0 -8 -8 3 4 0 -2 9 -18 16Z',l,1.9);
    line(c,'M19 -1Q12 7 -3 6Q-13 5 -15 -1',g,2.1);
    path(c,'M12 2Q25 -2 38 2L33 4 43 5Q33 12 19 8L12 13 15 7 7 6Z','#fff7e6',1.7);
    path(c,'M31 5L20 7 13 6 21 3Z',d,0);
    path(c,'M-6 -3Q5 10 10 17L4 20 -2 11Z',r,1.8);
    oval(c,2,11,5.6,5.6,g,1.7);oval(c,3,11,2.6,2.6,r);oval(c,0,9,1.6,1.6,V)
  }
  function fishBack(c,m){
    const {b,d,l,g,e}=m;
    path(c,'M-65 -8Q-32 -31 19 -18L52 -16 60 9Q25 29 -12 18L-56 4Z',b,4);
    path(c,'M-55 -5Q-19 3 6 4L50 -1 41 16Q11 27 -25 13Z',d,0);
    path(c,'M-37 6Q15 17 52 0L46 14Q8 32 -37 6Z',e,2);
    path(c,'M-49 -2L-41 -22 -26 -15 -35 -30 -17 -17Z',l,2.3);
    for(let i=0;i<4;i++){at(c,30-i*13,7-i*1.6);line(c,'M-8 -4L0 0 -5 5',g,1.7);c.restore()}
    path(c,'M22 6Q-4 6 -24 27L-6 25 -11 31Q16 27 25 9Z',l,2.8);
    line(c,'M-6 21L16 10',e,1.8)
  }
  function divine(c,m){
    const {id,b,d,l,g,e}=m;
    if(id==='kunpeng'){
      path(c,'M-38 -2Q-21 -25 3 -22L-8 -36 16 -29 25 -18 27 -5 46 2 19 13Q-12 24 -35 13Z',b,3.4);
      path(c,'M-18 -4L-5 0 -12 4 21 0 30 9Q-4 24 -25 13L-11 8Z',V,1.6);
      path(c,'M12 -4L21 -7Q42 -5 43 10L35 6 19 7Z',g,2.4);
      path(c,'M-34 -28L-17 -8 -25 -7 1 -6 -5 -11 20 -15 12 -24 6 -18 -5 -26 0 -16Z',l,2.4);
      line(c,'M-8 -10L17 -14',g,2);
      eye(c,6,-6,.87,e);
      gem(c,17,-20,5,g)
    }else if(id==='emberwing'){
      path(c,'M-21 16L-37 12 -23 3 -39 -8 -29 -16 -36 -30 -18 -24Q-1 -40 19 -25L29 -15 43 -12 48 -4 44 8 31 9 17 18 5 19 -1 26Z',b,3.6);
      path(c,'M-21 -18L-41 -37 -11 -28 1 -15 19 -21 11 -8 -7 -4 -21 -9 -11 3 -29 0Z',l,2.6);
      horn(c,'M-9 -21Q-29 -28 -38 -53L-18 -41 3 -36 8 -24Z',g,'M-24 -40L-5 -32');
      horn(c,'M6 -26L-6 -53 12 -43 19 -24Z',g,'M9 -41L14 -32');
      path(c,'M6 4Q25 1 44 2L42 8 28 13 7 16 -4 10Z','#ae4435',2.4);
      path(c,'M7 1L25 1 40 -3 32 6 16 7Z',K,1.8);
      path(c,'M15 1L22 1 18 8ZM31 -1L36 -2 32 5Z',V,1.2);
      line(c,'M-13 -24L3 -14 21 -20M-12 -8L0 -2',g,2.3);
      eye(c,11,-9,1.35,e);gem(c,5,-24,4,e);oval(c,38,-8,3,1.8,K);
    }else if(id==='dragon'){
      path(c,'M-23 13Q-28 -6 -12 -25L-29 -37 -5 -35 18 -25 24 -8 42 -8 52 -14 51 2 42 9 19 12 9 21 -5 14 -15 18Z',b,3.6);
      path(c,'M-6 10L2 6 26 1 42 -1 51 -6 47 5 24 14 13 13 3 21Z','#d9e1ba',2.5);
      path(c,'M-13 3L-30 -1 -25 -6 -42 -9 -31 -13 -41 -20 -15 -16 -25 -30 -9 -26 3 -10 -8 -14Z',l,2.6);
      horn(c,'M-1 -19L-21 -42 -13 -44 -21 -61 -5 -47 -2 -60 3 -36 8 -25Z',g,'M0 -33L-10 -43');
      horn(c,'M11 -24L11 -44 16 -40 26 -50 23 -35 17 -26Z',g,'M17 -31L20 -38');
      line(c,'M-5 -17L10 -11 19 -15',l,5);
      path(c,'M5 0L23 3 37 -1 32 7 13 9Z',K);
      path(c,'M20 1L24 1 20 8ZM30 1L35 0 31 5Z',V,1.4);
      eye(c,12,-9,1.18,e);gem(c,17,-22,5,g);
      band(c,'M40 -6Q25 -2 33 14Q35 25 12 29',2.25,g);oval(c,45,-5,2,2,K)
    }else if(id==='kui'){
      path(c,'M-16 -12L-35 -37 -19 -34 -9 -28 -11 -40 4 -30 11 -42 23 -21 30 -17 24 -9 39 2 36 15 22 21 7 15 -11 20 -6 9 -22 8 -18 -2Z',b,3.5);
      path(c,'M-14 -3L-31 -18 -17 -20 -9 -14 -12 -26 3 -14 21 -17 27 -11 13 -5 3 -6Z',d,2.7);
      path(c,'M-16 -28L8 -16 -1 -14 14 0 -13 -13 -5 -14Z',e,1.6);
      path(c,'M14 2L31 -3 41 3 38 14 23 17 13 10Z',l,2.6);
      eye(c,15,-8,1.22,e);oval(c,34,5,2,2,K);oval(c,26,7,2,2,K);
      line(c,'M29 11C42 25 17 27 22 11',g,3.6)
    }else{
      path(c,'M-29 -25L-14 -39 2 -31 18 -40 32 -20 39 3 36 26 10 32 -18 29 -35 16 -40 -1Z',d,3.6);
      for(const side of [1,-1]){
        at(c,3,-8,0,side,1);
        path(c,'M9 -3Q2 -34 25 -40Q52 -41 50 -13L38 -2 24 -2 21 -11 28 -20 37 -18 34 -14 30 -15 32 -9 40 -14 38 -25 30 -29 20 -20 24 -13Z',b,3.6);
        line(c,'M15 -14Q9 -39 34 -34L44 -26 45 -13 37 -7 29 -8',g,2.3);
        path(c,'M-1 6L10 -7 30 -10 34 5 23 11 8 8Z',b,2.6);
        eye(c,17,1,1.2,e,true);
        line(c,'M13 -7L31 -11 38 1',g,2.8);
        c.restore()
      }
      path(c,'M-29 6Q-2 0 38 6L32 25 7 29 -22 24Z','#491c1b',3.2);
      for(let i=0;i<6;i++){at(c,-22+i*10,6);path(c,'M-4 0L5 0 0 11ZM-5 17L0 11 4 18Z',V,1.7);c.restore()}
      gem(c,3,-22,8,g);path(c,'M-3 -3L10 -3 16 6 4 9 -10 6Z',g,2.5);oval(c,0,4,2,2,K);oval(c,8,4,2,2,K)
    }
  }
  function wing(c,m){
    const {id,b,d,l,g,e}=m;
    if(id==='emberwing'){
      path(c,'M6 2L-10 -43 -7 -60 -22 -49Q-55 -58 -91 -34Q-65 -31 -73 -8Q-43 -21 -41 5Q-26 -9 -10 7Z','#a03735',3.4);
      path(c,'M-18 -43L-76 -34 -35 -31 -62 -16 -26 -29 -40 -3 -14 -22 -6 -5Z','#ef6736',1.9);
      line(c,'M-2 2L-18 -43 -90 -34M-18 -43L-70 -12M-18 -43L-41 3',b,5);
      line(c,'M-3 -2L-18 -43 -76 -39',g,2.4);
      gem(c,-16,-44,4.8,e);
      return;
    }
    path(c,'M7 3Q-9 -37 -61 -59L-58 -47 -83 -55 -73 -34 -89 -39 -67 -11 -72 -10 -44 5 -23 12 -8 8Z',d,3.8);
    path(c,'M0 3L-15 -26 -55 -51 -41 -30 -72 -46 -56 -22 -73 -29 -56 -10 -24 5Z',l,2.2);
    path(c,'M4 0Q-4 -21 -42 -36L-29 -17 -48 -23 -32 -7 -47 -11Q-25 13 -9 9Z',b,2.6);
    line(c,'M-7 0L-20 -15 -32 -23M-9 3L-27 -6',g,2);
    line(c,'M-60 -39L-40 -22M-58 -18L-45 -12',id==='kunpeng'?e:V,2.6);
    gem(c,-5,1,5,g)
  }
  function tail(c,m){
    const {id,b,d,l,e}=m;
    if(id==='emberwing'){
      path(c,'M9 0Q-16 36 -55 5L-51 20 -82 -6 -46 -8 -52 0Q-29 16 -16 -1L-24 -8 -8 -9 4 -15Z',b,3.3);
      path(c,'M-58 4L-75 -4 -55 -3Z',e,1.5);
      line(c,'M-52 5Q-26 20 -7 10',e,2.4)
    }else if(m.fly){
      path(c,'M4 -10Q-25 7 -41 -12L-58 -35 -53 -20 -76 -27 -59 -4 -73 17 -52 13 -50 21Q-42 5 -34 6L5 5Z',b,3.3);
      path(c,'M-3 -2Q-19 8 -44 -6L-64 -16 -51 -4 -60 10 -42 0 -31 5Z',l,0);
      line(c,'M-17 4L-40 1 -61 7',e,1.8)
    }else if(id==='fox'){
      path(c,'M0 5Q-39 3 -71 -20Q-29 -26 0 -4Z',b,2.8);
      path(c,'M-22 -9L-43 -6 -40 -12 -68 -20 -37 -20 -24 -15 -38 -15Z',V,0)
    }else if(id==='qiongqi'||id==='kui'||id==='boar'||id==='taotie'){
      band(c,'M1 -3Q-23 -4 -24 -25Q-25 -36 -33 -34',5,d);
      path(c,'M-28 -27L-41 -32 -49 -48 -29 -40Z',b,2.5);line(c,'M-34 -33L-42 -40',l,2.1)
    }else if(id==='horse'){
      path(c,'M8 0Q-12 -18 -30 -3L-51 19 -41 19 -54 37 -33 29 -35 34 -19 26 -15 12 0 3Z','#243444',3);
      path(c,'M0 -3L-18 -3 -39 18 -27 12 -39 24 -25 19 -14 4Z',d,0);
      line(c,'M-23 -4L-34 5',l,1.9)
    }else if((id==='deer'||id==='starstag')){
      path(c,'M3 0Q-8 -13 -23 -14Q-19 5 3 6Z',V,2.8)
    }else{
      path(c,'M6 -3C-13 -21 -29 -13 -47 3L-66 5 -56 14 -63 17Q-41 23 -28 14L-33 25 -12 17 1 3Z',b,3.4);
      path(c,'M-5 0L-19 -7 -37 -3 -27 0 -47 8 -57 8 -45 15 -33 8 -34 13Z',id==='nightwolf'?e:l,0);
      line(c,'M-45 4L-52 7',V,2.5)
    }
  }
  function head(c,m){
    switch(m.id){
      case 'horse':case 'deer':case 'starstag':return grazer(c,m);
      case 'baize':return white(c,m);
      case 'boar':return boar(c,m);
      case 'fox':case 'wolf':case 'nightwolf':case 'qiongqi':return canine(c,m);
      default:return divine(c,m)
    }
  }
  function body(c,m){back(c,m);saddle(c,m)}
  const bodyBox=[-69,-43,136,80], tailBox=[-85,-55,98,99], wingBox=[-98,-65,118,85], headBox=[-53,-97,116,140];
/* @include art/jukun.js */
  function draw(c,m,t,ph,v,run,rise,cache,tiny,trim){
    if(m.id==='jukun')return kunSwim(c,m,t,v,rise,cache,tiny);
    const {id,h}=m, wave=Math.sin(t*2.35),sway=Math.sin(t*2.75+ph*.5);
    c.save();c.lineCap=c.lineJoin='round';
    if(!m.fly&&id!=='kui'){
      gait(c,m,false,true,ph,v,run,rise,0,tiny);
      gait(c,m,false,false,ph,v,run,rise,0,tiny)
    }
    const fan=id==='fox'?(tiny?5:9):1;
    for(let i=0;i<fan;i++){
      const angle=(fan>1?1.21-i*1.78/(fan-1):0)+.11*sway+.18*v;
      at(c,-41,rise-h-9,angle,1-.12*Math.cos(i*1.44));
      piece(c,m,'tail',tail,tailBox,cache);c.restore()
    }
    if(m.wing){
      at(c,-12,rise-h-9,.43*sway+.22*v*Math.cos(ph)-.09);
      piece(c,m,'wing',wing,wingBox,cache);c.restore()
    }
    at(c,0,rise-h);
    piece(c,m,'body',body,bodyBox,cache);
    c.restore();
    if(!m.fly){
      if(id==='kui'){
        const x=Math.sin(ph)*v*10, y=-1-Math.max(0,-Math.cos(ph))*v*12;
        bone(c,1,rise-h+11,x,y-13,13,8,m.b,m.l);
        at(c,x,y);foot(c,m,true,1.93);c.restore()
      }else{
        gait(c,m,true,true,ph,v,run,rise,0,tiny);
        gait(c,m,true,false,ph,v,run,rise,0,tiny)
      }
    }
    const grazes=id==='horse'||(id==='deer'||id==='starstag'),snout=id==='taotie';
    const turn=((id==='deer'||id==='starstag')?.155:grazes?.082:0)+wave*.037+v*Math.sin(ph)*.078;
    at(c,grazes?42:snout?43:48,rise-h-(grazes?5:id==='kui'||id==='baize'?11:3),turn);
    if(trim==='nt_rider'){
      for(let i=0;i<3;i++){
        const x=6*i-4;
        c.beginPath();c.moveTo(x-6,3);c.quadraticCurveTo(x-10,-14,x-4,-25+5*dsin(t*4+i));c.lineTo(x+6,-2);
        c.fillStyle=i===1?'#c9fff3':'#4bc5cd';c.fill()
      }
    }else piece(c,m,'head',head,headBox,cache);
    c.restore();
    if(grazes&&trim!=='nt_rider'){
      // 缰绳系在口衔或鹿颈佩环上，随坐骑点头，不跨过骑手的靴子。
      const co=Math.cos(turn),si=Math.sin(turn);
      const u=id==='horse'?25:5,b=id==='horse'?-27:5;
      c.beginPath();c.moveTo(42+u*co-b*si,rise-h-5+u*si+b*co);
      c.quadraticCurveTo(30,rise-h-(id==='horse'?10:-2),m.x+13,rise-h-25);
      c.strokeStyle=K;c.lineWidth=3.45;c.stroke();c.strokeStyle=m.g;c.lineWidth=1.3;c.stroke()
    }
    c.restore()
  }
  function lift(m,t,ph,v){
    if(m.id==='jukun')return Math.sin(t*2.55+.8)*4.7-1;
    return m.fly?Math.sin(t*3)*4-2:m.id==='kui'?-Math.max(0,-Math.cos(ph))*10*v:Math.sin(t*2.35)*(1-v)*1.06-Math.abs(Math.sin(ph))*v*4
  }
  // 小队只用八个步态和一个待机帧；朝向翻转在合成时处理，画布总量有界。
  function sprite(c,m,ph,v){
    const slot=v>.12?Math.round(ph*4/Math.PI)&7:8;
    const k=m.id+slot;
    let tile=strideTiles.get(k);
    if(!tile){
      const im=document.createElement('canvas');im.width=212;im.height=130;
      const g=im.getContext('2d');
      if(!g)return false;
      g.scale(.8,.8);g.translate(140,153);
      const a=slot*Math.PI*.25,b=slot===8?0:1,rise=lift(m,0,a,b);
      draw(g,m,0,a,b,.65,rise,true,true);
      strideTiles.set(k,tile={im,rise})
    }
    c.drawImage(tile.im,-140,-153,265,162.5);return tile
  }
  // 近景只缓存当前正在骑的这一种，切换坐骑时复用画布。最多 16 × 320 × 196 × 4 字节。
  // 逐帧按需暖机。小幅加减速、原画、图鉴、主城和大图不经过此缓存。
  const closeTiles=[];
  function closeSprite(c,m,t,ph,v,run){
    if(v>.045&&v<.86)return null;
    const moving=v>=.86, tau=Math.PI*2;
    const slot=moving?((Math.round(ph*12/tau)%12)+12)%12:12+Math.round((Math.sin(t*2.35)+1)*1.5);
    let tile=closeTiles[slot];
    if(!tile){
      const im=document.createElement('canvas');im.width=320;im.height=196;
      const g=im.getContext('2d');if(!g)return null;
      g.scale(1.2,1.2);g.translate(141,153);
      tile=closeTiles[slot]={im,g}
    }
    const mode=moving&&!!run;
    if(tile.id!==m.id||tile.run!==mode){
      const a=moving?slot*tau/12:0, b=moving?1:0, time=moving?a/4.7:Math.asin((slot-12)/1.5-1)/2.35;
      const y=lift(m,time,a,b);
      tile.g.clearRect(-141,-153,267,164);
      draw(tile.g,m,time,a,b,mode?1:0,y,true,false);
      tile.id=m.id;tile.run=mode;tile.rise=y
    }
    c.drawImage(tile.im,-141,-153,320/1.2,196/1.2);
    return tile
  }
  function portrait(c,id,x,y,w,t=0,o={}){
    const m=info[id];if(!m)return;
    const sc=w/((id==='deer'||id==='starstag')?276:id==='horse'?230:m.box);
    at(c,x,y,0,sc*(o.dir||1),sc);c.translate(-m.dx,m.dy);
    const ph=o.walk||0,v=o.mv||0;
    draw(c,m,t,ph,v,0,lift(m,t,ph,v),false,false);c.restore()
  }
  function rider(c,x,y,L,o,id){
    if(o.bpWear==='nt_rider')id='horse';
    const m=info[id];if(!m)return drawHuman(c,x,y,L,o);
    const hero=!o.passive, base=o.s||1, dir=o.dir||(Math.cos(o.a||0)>=0?1:-1);
    const giant=L.race==='kuafu';
    const kun=id==='jukun';
    // 地图上主角和队友沿用各自的步行比例。无论由哪种画笔绘制，同一坐骑都要托住同样大的骑手。
    // 非战斗立绘沿用原取景，巨鲲只单独调整坐骑本身。
    const compact=!o.world&&!hero;
    const z=base*(kun?(o.plaza?.55:compact?.298:.394):(compact?.397:.524))*(giant?1.09:1);
    const v=o.mv||0,ph=(o.walk||0)*Math.PI*2/(.11*157*z/base),t=o.t||0;
    let rise=lift(m,t,ph,v);
    const mix=o.board?.seated??1,arc=Math.sin(Math.PI*mix);
    at(c,x-dir*(1-mix)*18*base,y,0,z*dir,z);
    if(o.board)c.globalAlpha*=Math.min(1,Math.max(0,(mix-.05)/.82));
    oval(c,0,1,kun?104:72,10,dark);
    // 队友沿用步态图。放大时使用部件原画，避免小尺寸位图拉伸后比骑手模糊。
    const tile=!o.bpWear&&!kun&&typeof document!=='undefined'&&(hero?(o.world&&(z<=1.2||FX.low)&&closeSprite(c,m,t,ph,v,o.run)):sprite(c,m,ph,v));
    if(tile)rise=tile.rise;
    else draw(c,m,t,ph,v,o.run?1:0,rise,!!o.world||kun,!hero&&kun,o.bpWear);
    if(o.bpWear)bpSaddle(c,o.bpWear,m.h,rise,t);
    c.restore();
    const riderScale=o.world?(o.riderScale||1):(giant?.773:.837)*(hero?1:.79);
    const s=base*riderScale;
    const high=(m.h+25-rise)*z, leg=FIG.mountLeg(L)*FIG_K*s;
    const seat=m.x-5-4*m.clearance-(giant?1.5:0);
    const up=(high-leg)*mix+(o.board?arc*5*s:0),off=dir*(seat*z*mix+(o.board?arc*6*s:0));
    if(o.anchor){o.anchor.seatX=off;o.anchor.seatScale=riderScale}
    const riding={id,mix,x:-seat*z/(FIG_K*s),y:(high-leg)/(FIG_K*s),clearance:m.clearance,trim:m.g};
    const vault=o.board&&L.dress!==4&&khEco.get('art')?.vault;
    if(vault)vault(c,x+off,y-up,L,s,t,dir,mix);
    else drawHuman(c,x+off,y-up,L,{...o,dir,noShadow:true,riding,s,mv:v*.3});
    return up
  }
  return {portrait,rider}
})();
function khMountPortrait(c,id,x,y,w,t,o){khSteeds.portrait(c,id,x,y,w,t,o)}
function khDrawRider(c,x,y,L,o,id){return khSteeds.rider(c,x,y,L,o,id)}

