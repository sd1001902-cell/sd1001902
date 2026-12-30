/* 据点任务的画：头顶「！」「？」、地上可捡的东西、采集时的圈、小地图下面的任务栏、打怪计数。坐标都是屏幕像素，s 是镜头缩放。
   各章只调 sign pin thing ring tick 这五个函数，不自己画记号。画法都先烤成小图再贴，不逐帧重算渐变。 */
Object.assign(KhPosts,(()=>{
  // 按实际像素烤一张小图存着。w h 是没缩放时的大小，画的时候原点在图中间。
  const baked=new Map();
  function stamp(c,key,w,h,s,paint){
    const m=c.getTransform?.(),q=clamp(Math.ceil((m?Math.hypot(m.a,m.b):PXS)*s*4)/4,.5,8),id=key+'@'+q;
    let v=baked.get(id);
    if(!v){
      if(baked.size>120)baked.clear();
      v=layer(w,h,q,paint);baked.set(id,v)
    }
    return v
  }
  function layer(w,h,q,paint){
    const v=mkCv(w*q,h*q),g=v.getContext('2d');
    g.setTransform(q,0,0,q,v.width/2,v.height/2);g.lineCap='round';g.lineJoin='round';
    paint(g,q);return v
  }
  const put=(c,key,x,y,w,h,s,paint)=>c.drawImage(stamp(c,key,w,h,s,paint),x-w*s/2,y-h*s/2,w*s,h*s);

  /* —— 头顶的记号 —— 字形自己描，不靠手机字体。先铺深色边，再在字形里填渐变，左上受光、右下背光。 */
  const HOOK='M-7.6 -8.8C-7.6 -13.6 -4 -16.4 .4 -16.4C5 -16.4 8.2 -13.6 8.2 -9.6C8.2 -4 .7 -3.4 .7 4.2',BANG='M-6.6 -14.6C-6.6 -18.6 -3.6 -20 0 -20C3.6 -20 6.6 -18.6 6.6 -14.6L3.7 3.6C3.4 6 2 6.9 0 6.9C-2 6.9 -3.4 6 -3.7 3.6Z';
  const METAL={gold:['#fffbd0','#ffe14a','#ffb912','#e57f08','#a94a06','#ffffe8','#7d3203','#2a1303'],dim:['#ffffff','#dcdcd6','#b3b2ab','#8a8882','#5f5c57','#ffffff','#3f3b36','#1b1815']};
  function glyph(g,k,grow,tone){
    const q=k==='?';
    if(q){g.lineWidth=7.4+grow*2;g.strokeStyle=tone;g.stroke(new Path2D(HOOK))}
    else{const p=new Path2D(BANG);g.fillStyle=tone;g.fill(p);if(grow){g.lineWidth=grow*2;g.strokeStyle=tone;g.stroke(p)}}
    g.beginPath();g.arc(q?.7:0,14.2,4.5+grow,0,TAU);g.fillStyle=tone;g.fill()
  }
  function mint(g,k,metal,edge,q){
    const M=METAL[metal],W=34,H=54;
    glyph(g,k,edge+1.1,'rgba(12,6,2,.34)');
    glyph(g,k,edge,M[7]);
    const body=layer(W,H,q,b=>{
      glyph(b,k,0,'#fff');b.globalCompositeOperation='source-in';
      const l=b.createLinearGradient(0,-20,0,19);
      [0,.24,.5,.78,1].forEach((p,i)=>l.addColorStop(p,M[i]));
      b.fillStyle=l;b.fillRect(-W,-H,W*2,H*2);
      b.globalCompositeOperation='source-atop';
      // 受光边和背光边：字形减去错开一点的自己
      const rim=(dx,dy,tone,al)=>{
        const r=layer(W,H,q,z=>{glyph(z,k,0,tone);z.globalCompositeOperation='destination-out';z.translate(dx,dy);glyph(z,k,0,'#000')});
        b.globalAlpha=al;b.drawImage(r,-W/2,-H/2,W,H);b.globalAlpha=1
      };
      rim(-1.5,-1.9,M[6],.62);rim(1.2,1.5,M[5],.95);
      // 上半截一抹高光，圆点上一颗
      b.fillStyle='#fff';b.globalAlpha=.5;b.beginPath();
      if(k==='?')b.ellipse(-3.6,-15.4,3.6,1.5,-.5,0,TAU);else b.ellipse(-2.6,-11,1.3,5.4,.1,0,TAU);
      b.fill();b.globalAlpha=.85;b.beginPath();b.ellipse(k==='?'?-.8:-1.5,12.6,1.5,1.1,-.5,0,TAU);b.fill()
    });
    g.drawImage(body,-W/2,-H/2,W,H)
  }
  const halo=g=>{const r=g.createRadialGradient(0,0,2,0,0,30);r.addColorStop(0,'rgba(255,226,120,.75)');r.addColorStop(.45,'rgba(255,190,60,.28)');r.addColorStop(1,'rgba(255,170,40,0)');g.fillStyle=r;g.fillRect(-30,-30,60,60)};
  const drop=g=>{const r=g.createRadialGradient(0,0,1,0,0,12);r.addColorStop(0,'rgba(10,6,2,.55)');r.addColorStop(1,'rgba(10,6,2,0)');g.scale(1,.34);g.fillStyle=r;g.beginPath();g.arc(0,0,12,0,TAU);g.fill()};
  // (x,y) 是头顶。头顶上有名字的，y 传名字的上沿。k：'!' 可接，'?' 可交，'…' 正在做，空的不画。
  function sign(c,x,y,k,t,s=1){
    if(!k)return;
    const dim=k==='…',z=Math.max(.95,s)*(dim?.8:1),lift=dim?0:(1+Math.sin(t*2.7))*2.1*z,u=y-25*z-lift;
    c.save();
    c.globalAlpha=(dim?.5:.9)-lift*.05;put(c,'drop',x,y-1.5*z,26,10,z*(1-lift*.03),drop);
    if(!dim){c.globalAlpha=.62+.26*Math.sin(t*2.7+1);put(c,'halo',x,u,60,60,z*1.08,halo)}
    c.globalAlpha=dim?.94:1;
    put(c,'sign'+k,x,u,34,54,z,(g,q)=>mint(g,dim?'?':k,dim?'dim':'gold',2.7,q));
    c.restore()
  }
  // 小地图和文字行里用的小号，(x,y) 是正中。k 同上，h 是高度。
  function pin(c,x,y,k,h=17){
    if(!k)return;
    const dim=k==='…';
    put(c,'pin'+k,x,y,34,54,h/46,(g,q)=>mint(g,dim?'?':k,dim?'dim':'gold',4.2,q))
  }

  /* —— 地上可捡的东西 —— 十二样画在 art/posts/goods.webp 里，四列三行，一格 160。用到才下载，断网下次再试。
     窗口和任务栏里的小图也从这里取，所以给图标库补上这几个名字。 */
  const GOODS=['herb','ore','crate','water','shell','feather','wood','paper','reed','sack','peach','bamboo'],CELL=160,late=new Set();
  let goods=null;
  const good=k=>GOODS.indexOf(k==='leaf'?'herb':k);
  function ready(){
    if(!goods){
      goods=new Image();
      goods.addEventListener?.('load',()=>{
        for(const v of late)if(v.isConnected){const g=v.getContext('2d');g.clearRect(0,0,v.width,v.height);drawUiIcon(g,v.dataset.ui,v.width/2,v.height/2,v.width/30,v.dataset.col)}
        late.clear()
      })
    }
    return !!ChapterArt.background(goods,'art/posts/goods.webp').naturalWidth
  }
  const cut=(g,i,x,y,w)=>{g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(goods,i%4*CELL,(i>>2)*CELL,CELL,CELL,x,y,w,w)};
  // 自己补的两个记号，每笔 [路径, 填色, 线宽, 线色]。map 一张摊开的旧图，红线走到叉上；hunt 两把交叉的剑，小到十几像素也认得出
  const BLADE='M-10.6 -11.4L-7 -10.6L4.6 2.2L2.2 4.6L-10 -7.4Z',HILT='M-.8 6.6L6.6 -.8L8.4 1L4.9 4.6L10.8 9.4L9.4 10.8L4.6 4.9L1 8.4Z',INK='#17110d';
  const MARKS={
    map:[['M-12 -7.4L-4.4 -10.4L4.4 -7.4L12 -10.4V7.4L4.4 10.4L-4.4 7.4L-12 10.4Z','#ecd9a8'],['M-4.4 -10.4L4.4 -7.4V10.4L-4.4 7.4Z','#d2b77d'],['M-10 3.4Q-7 -1 -5.4 -3.6L-2 -5.4L1 -2L.4 3L4.4 4.6','',2,'#b5341f'],['M6.2 -.4L10 3.8M10 -.6L6 3.6','',2.4,'#b5341f'],['M-12 -7.4L-4.4 -10.4L4.4 -7.4L12 -10.4V7.4L4.4 10.4L-4.4 7.4L-12 10.4ZM-4.4 -10.4V7.4M4.4 -7.4V10.4','',1.4,INK]],
    hunt:[-1,1].flatMap(q=>[[BLADE,'#eef2f6',3.4,INK,q],[BLADE,'#eef2f6',0,'',q],['M-10.6 -11.4L4.6 2.2L3.4 3.4L-10 -8.4Z','#9fb0c2',0,'',q],[HILT,'#f2bd45',3,INK,q],[HILT,'#f2bd45',0,'',q]])
  };
  const {ui,hasUi}=ICO;
  ICO.hasUi=k=>good(k)>=0||k in MARKS||hasUi(k);
  ICO.ui=(g,k,col,dim)=>{
    const i=good(k);
    if(i>=0){if(ready())cut(g,i,-14.4,-14.4,28.8);else if(g.canvas?.dataset?.ui)late.add(g.canvas);return true}
    if(!MARKS[k])return ui(g,k,col,dim);
    g.save();g.lineJoin=g.lineCap='round';
    for(const [d,fill,w,line,side] of MARKS[k]){
      const q=new Path2D(d);g.save();if(side===1)g.scale(-1,1);
      if(w){g.lineWidth=w;g.strokeStyle=line;g.stroke(q)}
      if(fill&&!w||fill&&side===undefined){g.fillStyle=fill;g.fill(q)}
      g.restore()
    }
    g.restore();return true
  };
  const pool=g=>{const r=g.createRadialGradient(0,0,2,0,0,30);r.addColorStop(0,'rgba(255,240,176,.95)');r.addColorStop(.5,'rgba(255,208,96,.5)');r.addColorStop(1,'rgba(255,190,70,0)');g.scale(1,.46);g.fillStyle=r;g.beginPath();g.arc(0,0,30,0,TAU);g.fill()};
  const spark=g=>{
    const r=g.createRadialGradient(0,0,0,0,0,8);r.addColorStop(0,'rgba(255,240,190,.8)');r.addColorStop(1,'rgba(255,220,130,0)');g.fillStyle=r;g.beginPath();g.arc(0,0,8,0,TAU);g.fill();
    g.fillStyle='#fffdf0';g.fill(new Path2D('M0 -8Q.9 -.9 8 0Q.9 .9 0 8Q-.9 .9 -8 0Q-.9 -.9 0 -8Z'))
  };
  /* (x,y) 是它贴地的那一点。icon：herb 草药 ore 矿石 crate 货箱 water 水囊 shell 贝壳 feather 羽毛 wood 木料 paper 信件 reed 禾草芦根 sack 布袋 peach 桃花 bamboo 青竹。
     脚下和周身一圈暖光慢慢呼吸，隔一会儿亮一颗星，说明能捡。 */
  const floor=g=>{const r=g.createRadialGradient(0,0,2,0,0,20);r.addColorStop(0,'rgba(12,8,4,.62)');r.addColorStop(1,'rgba(12,8,4,0)');g.scale(1,.38);g.fillStyle=r;g.beginPath();g.arc(0,0,20,0,TAU);g.fill()};
  function thing(c,x,y,icon,t,s=1){
    const i=Math.max(0,good(icon)),H=37,beat=t*.55+i*.37,turn=beat|0,u=beat-turn;
    c.save();
    c.globalAlpha=.74+.26*Math.sin(t*2.6+i);put(c,'pool',x,y,64,32,s*1.18,pool);
    c.globalAlpha=.8;put(c,'floor',x,y+s,44,18,s,floor);
    c.globalAlpha=1;
    if(ready()){
      c.globalAlpha=.6+.4*Math.sin(t*2.6+i);put(c,'aura'+i,x,y-H*.4*s,56,56,s,(g,q)=>{g.shadowColor='#ffc93c';g.shadowBlur=7*q;cut(g,i,-H/2,-H/2,H);cut(g,i,-H/2,-H/2,H)});
      c.globalAlpha=1;put(c,'good'+i,x,y-H*.4*s,H,H,s,g=>cut(g,i,-H/2,-H/2,H))
    }
    if(u<.42){
      const k=Math.sin(u/.42*Math.PI);
      c.globalAlpha=k;put(c,'spark',x+H*s*(turn%2?.2:-.24),y-H*s*(turn%3?.62:.4),20,20,(.55+.55*k)*s,spark)
    }
    c.restore()
  }
  /* 采集进度，f 从 0 到 1。(x,y) 是圆心：深铜盘，外圈十二道刻，金弧往前推，头上一粒亮点。 */
  const dial=g=>{
    g.lineWidth=7;g.strokeStyle='rgba(20,12,6,.82)';g.beginPath();g.arc(0,0,19,0,TAU);g.stroke();
    g.lineWidth=1.3;g.strokeStyle='#a87a3c';g.beginPath();g.arc(0,0,22.8,0,TAU);g.stroke();
    g.lineWidth=1;g.strokeStyle='#6d4d28';g.beginPath();g.arc(0,0,15.4,0,TAU);g.stroke();
    for(let i=0;i<12;i++){const a=i*TAU/12,big=i%3===0;g.lineWidth=big?1.8:1;g.strokeStyle=big?'#e4bd73':'#8b6635';g.beginPath();g.moveTo(Math.cos(a)*(big?16.4:17.6),Math.sin(a)*(big?16.4:17.6));g.lineTo(Math.cos(a)*21,Math.sin(a)*21);g.stroke()}
  };
  function ring(c,x,y,f,s=1){
    const a=-Math.PI/2,b=a+TAU*clamp(f,0,1),r=19*s;
    c.save();c.lineCap='round';
    put(c,'dial',x,y,54,54,s,dial);
    if(f>0){
      c.lineWidth=6*s;c.strokeStyle='rgba(255,170,40,.35)';c.beginPath();c.arc(x,y,r,a,b);c.stroke();
      c.lineWidth=3.4*s;c.strokeStyle='#ffc94a';c.beginPath();c.arc(x,y,r,a,b);c.stroke();
      c.lineWidth=1.2*s;c.strokeStyle='#fff6cf';c.beginPath();c.arc(x,y,r-.6*s,a,b);c.stroke();
      put(c,'spark',x+Math.cos(b)*r,y+Math.sin(b)*r,20,20,s*.9,spark)
    }
    c.restore()
  }

  /* —— 场景 —— 每个据点一张竖幅，从游戏里那块地实拍裁的，在 art/posts/。
     先认名册 bg 写的名字，没有这张图就按「章-据点编号」找，再没有才用 plate.css 里的通用底图。 */
  const CHAPS=['south','qing','youshan','zhuolu'],shots=new Map();
  function scene(chap,post){
    for(const n of [post.bg,chap+'-'+post.id]){const f='art/posts/'+n+'.webp',u=ChapterArt.url(f);if(n&&u!==f)return u}
    return ''
  }
  const chart=chap=>ChapterArt.url('art/posts/map-'+chap+'.webp');      // 任务页上半那张行军图
  function warm(chap,post){
    const u=post&&scene(chap,post);
    if(u&&!shots.has(u)){const m=new Image();m.src=u;shots.set(u,m)}
  }
  // 元素上铺场景：返回能直接写进标签里的 class 和 style
  function backdrop(chap,post,cls=''){
    const u=scene(chap,post);
    return ' class="'+(cls+(u?'':' plPic pl-'+KhPlate.side(!post.bg||post.bg==='crate'?'camp':post.bg))).trim()+'"'+(u?' style="background-image:url('+u+')"':'')
  }
  // 窗口左边那幅画：换上据点实景，人画大一点站在前面
  function dress(el,chap,post){
    const f=el?.querySelector?.('.ktPic'),u=scene(chap,post),v=f?.querySelector('canvas[data-look]');
    if(f&&u)f.style.backgroundImage='url('+u+')';
    if(v?.getContext){v.width=420;v.height=520;v.style.width=v.style.height='';const [k,r,q]=v.dataset.look.split('|');paintLook(v,mkLook(k,r,q),false)}
  }

  /* —— 每项事的小图标 —— 按任务编号查是打怪、采集还是探路。 */
  let index=null;
  function find(id){
    if(!index){
      index=new Map();
      for(const chap of CHAPS){
        const p=KhPosts.book(chap)?.posts;
        for(const post of p?Array.isArray(p)?p:Object.values(p).flat():[])for(const w of post.waves)for(const job of w.jobs)index.set(job.id,{chap,job,post})
      }
    }
    return index.get(id)
  }
  const KIND={kill:'hunt',boss:'skull',look:'map',dungeon:'dg'};
  const icon=job=>job.k==='pick'?job.icon||'herb':KIND[job.k];
  function badge(c,job,x,y,h){
    const i=job.k==='pick'?good(icon(job)):-1;
    if(i<0)drawUiTile(c,icon(job)||'mark',x,y,h/25,'');
    else if(ready())put(c,'icon'+i,x,y,28,28,h/26,g=>cut(g,i,-14,-14,28))
  }
  const tickMark=(c,x,y,h)=>put(c,'done',x,y,30,30,h/26,g=>{
    const p=new Path2D('M-9.5 .5L-3 7.6L10 -8.6');
    g.lineWidth=9.4;g.strokeStyle='#10240f';g.stroke(p);g.lineWidth=5.4;g.strokeStyle='#5fcf62';g.stroke(p);
    g.lineWidth=1.6;g.strokeStyle='#d9ffd0';g.stroke(new Path2D('M-9.2 -.4L-3 5.8L9.4 -9.2'))
  });

  /* —— 任务栏 —— khTrackDraw 每帧调。rows 带编号的行：据点名一行，下面最多三项事。
     右边一列是数字，名目对齐在它左边。字下面垫一片往左化开的薄影，雪地和亮草地上也看得清。
     记下每行能点的范围：高 26，挨得近的按离谁近算谁。 */
  const shade=g=>{
    const l=g.createLinearGradient(-50,0,50,0);
    l.addColorStop(0,'rgba(12,9,6,0)');l.addColorStop(.3,'rgba(12,9,6,.4)');l.addColorStop(1,'rgba(12,9,6,.56)');
    g.fillStyle=l;g.fillRect(-50,-50,100,100);
    const v=g.createLinearGradient(0,-50,0,50);
    v.addColorStop(0,'#0000');v.addColorStop(.12,'#000');v.addColorStop(.88,'#000');v.addColorStop(1,'#0000');
    g.globalCompositeOperation='destination-in';g.fillStyle=v;g.fillRect(-50,-50,100,100)
  };
  const lit=g=>{const l=g.createLinearGradient(-50,0,50,0);l.addColorStop(0,'rgba(255,205,96,0)');l.addColorStop(.55,'rgba(255,205,96,.55)');l.addColorStop(1,'rgba(255,205,96,1)');g.fillStyle=l;g.fillRect(-50,-10,100,20);
    const v=g.createLinearGradient(0,-10,0,10);v.addColorStop(0,'#0000');v.addColorStop(.5,'#000');v.addColorStop(1,'#0000');g.globalCompositeOperation='destination-in';g.fillStyle=v;g.fillRect(-50,-10,100,20)};
  const sheet=(c,key,x,y,w,h,paint,pw,ph)=>c.drawImage(stamp(c,key,pw,ph,.5,paint),x,y,w,h);
  const seen=new Map();
  function split(q){
    let s=q.txt,n='';
    if(q.mark)s=s.replace(/^[！？]/,'');
    const at=q.head?-1:s.lastIndexOf('　');
    if(at>0){n=s.slice(at+1).replace(/\s+/g,'');s=s.slice(0,at)}
    if(q.done&&!q.mark)n='✓';
    return [s,n]
  }
  let near='';
  function track(c,R,rows,top){
    if(rows[0].txt!==near){near=rows[0].txt;const h=KhPosts.here?.()?.chap,v=h&&CH&&KhPosts.view(h,CH);if(v?.post)warm(h,v.post)}
    const right=R-8,box=[],list=rows.slice(0,4),n=list.length;
    const roof=khTownField(G)||!HUD.buff?LH:HUD.buff.y-HUD.buff.r-8;      // 右下最上面那颗爆发键的上沿，字不压到它
    const y0=top+10,step=n<2?22:clamp((roof-6-y0)/(n-1),19,24);
    c.save();c.textBaseline='middle';
    const cells=list.map(split),F=q=>(q.head||q.on||q.mark?'700 ':'600 ')+(q.head?13:12.5)+'px '+FONT,NF='700 13px '+FONTN;
    c.font=NF;const col=Math.max(0,...cells.map(([,k])=>k?k==='✓'?14:c.measureText(k).width:0));
    const wide=list.map((q,i)=>{c.font=F(q);return Math.min(152,c.measureText(cells[i][0]).width)});
    const reach=Math.max(...list.map((q,i)=>wide[i]+(q.head?0:cells[i][1]?col+28:20)));
    sheet(c,'shade',right-reach-26,top,reach+26+(LW-right),step*(n-1)+21,shade,100,100);
    list.forEach((q,i)=>{
      const y=y0+i*step,[s,num]=cells[i],old=seen.get(q.id);
      // 数字刚变的那一行亮一下
      if(!old||old.txt!==q.txt){if(seen.size>40)seen.clear();seen.set(q.id,{txt:q.txt,at:old&&!q.head&&!q.mark?NOW:-9})}
      const hot=clamp(1-(NOW-seen.get(q.id).at)/1.1,0,1),x=right-(num?col+8:0);
      if(q.on||hot){c.globalAlpha=(q.on?.34:0)+hot*.6;sheet(c,'lit',right-reach-22,y-step/2,reach+22+(LW-right),step,lit,100,20);c.globalAlpha=1}
      const tone=q.done&&!q.mark?'#93e58b':q.head||q.mark?'#ffda7c':q.dim?'#cfc6ae':q.on?'#fffaf0':'#ece2c6';
      const say=(t,X,font,al)=>{c.font=font;c.textAlign=al;c.lineWidth=3;c.strokeStyle='rgba(0,0,0,.82)';c.strokeText(t,X,y+.5,152);c.fillStyle=tone;c.fillText(t,X,y+.5,152)};
      say(s,x,F(q),'right');
      const ix=x-wide[i]-11,job=!q.head&&!q.mark&&find(q.id)?.job;
      if(q.mark)pin(c,ix+1,y,q.mark,19);
      else if(job){c.globalAlpha=q.done?.55:1;badge(c,job,ix,y,q.on?18:16);c.globalAlpha=1}
      if(num==='✓')tickMark(c,right-6,y,14);
      else if(num){const k=1+hot*hot*.3;c.save();c.translate(right,y);c.scale(k,k);c.translate(-right,-y);say(num,right,NF,'right');c.restore()}
      box.push({y0:y-13,y1:y+13,x:right-Math.max(reach+22,150),row:q})
    });
    c.restore();
    return box
  }

  /* —— 打怪计数 —— 各章在 KhPosts.hit / kill 返回不为空时调 KhPosts.tick(r)，画在屏幕中间偏上，人物头顶以上、升级横幅以下。
     r 原样传进来就行。name 可不写，写了就用它当名目（比如刚打死的那只叫什么）。只画不出声。 */
  let now=null;
  function tick(r,name){
    if(!r?.job)return;
    const j=r.job,mob=j.k==='kill'&&j.mobs?.length===1&&MOB[j.mobs[0]]?.n;
    const same=now?.id===j.id&&now.g===G;
    now={g:G,id:j.id,job:j,s:name||(j.k==='pick'?j.thing:j.k==='boss'?j.name:mob)||j.t,have:r.have,need:r.need,from:same?now.have:Math.max(0,r.have-1),full:r.full,
      who:r.all?find(j.id)?.post.npc.name||'发任务的人':'',t:same?Math.min(now.t,.12):0,pop:0,life:r.all?3.4:r.full?2.2:1.7}
  }
  const band=g=>{
    const l=g.createLinearGradient(-100,0,100,0);
    for(const [p,a] of [[0,0],[.22,.62],[.78,.62],[1,0]])l.addColorStop(p,'rgba(14,10,6,'+a+')');
    g.fillStyle=l;g.fillRect(-100,-15,200,30);
    const e=g.createLinearGradient(-100,0,100,0);
    for(const [p,a] of [[0,0],[.3,.75],[.5,1],[.7,.75],[1,0]])e.addColorStop(p,'rgba(226,178,92,'+a+')');
    g.fillStyle=e;g.fillRect(-100,-15,200,1);g.fillRect(-100,14,200,1)
  };
  // khTrackDraw 每帧调
  function tickDraw(c){
    const T=now;if(!T)return;
    T.t+=FDT;T.pop+=FDT;
    if(T.g!==G||T.t>=T.life||HUD.mapBig){now=null;return}
    const al=Math.min(1,T.t/.12,(T.life-T.t)/.35),x=LW/2,top=FX.banner?FX.banner.tall?118:100:88,y=(typeof MateCard==='undefined'?top:MateCard.below(top,6))+16+(1-Math.min(1,T.t/.12))*8;
    const F='700 15px '+FONT,NF='700 19px '+FONTN,num=T.need>1?T.have+' / '+T.need:'';
    c.save();c.globalAlpha=al;c.textBaseline='middle';
    c.font=F;const a=c.measureText(T.s).width;c.font=NF;const b=num?c.measureText(num).width+10:0,e=T.full?22:0,w=26+a+b+e,l=x-w/2;
    c.drawImage(stamp(c,'band',200,30,1,band),x-(w+110)/2,y-15,w+110,30);
    badge(c,T.job,l+10,y,21);
    const say=(s,X,Y,f,tone,al='left')=>{c.font=f;c.textAlign=al;c.lineWidth=3.4;c.strokeStyle='rgba(0,0,0,.85)';c.strokeText(s,X,Y+.5);c.fillStyle=tone;c.fillText(s,X,Y+.5)};
    say(T.s,l+26,y,F,T.full?'#b8f0a8':'#fff4d8');
    const k=1+.45*Math.max(0,1-T.pop/.22)**2;
    if(num){c.save();c.translate(l+26+a+10+(b-10)/2,y);c.scale(k,k);say(num,0,0,NF,T.full?'#8fe887':'#ffd564','center');c.restore()}
    if(T.full)tickMark(c,l+w-7,y,19*k);
    // 细进度条，跟着数字往前走一格
    if(T.need>1){
      const f=lerp(T.from,T.have,Math.min(1,T.pop/.25))/T.need,W=Math.min(150,w+20);
      c.fillStyle='rgba(10,7,4,.8)';c.fillRect(x-W/2-1,y+14,W+2,5);
      c.fillStyle=T.full?'#6fd36a':'#f0b63c';c.fillRect(x-W/2,y+15,W*f,3);c.fillStyle='rgba(255,255,255,.45)';c.fillRect(x-W/2,y+15,W*f,1)
    }
    if(T.who){
      const s='回去找'+T.who,F2='700 17px '+FONTS,Y=y+37;
      c.globalAlpha=al*Math.min(1,Math.max(0,T.t-.18)/.2);
      c.font=F2;const m=c.measureText(s).width;
      c.drawImage(stamp(c,'band',200,30,1,band),x-(m+140)/2,Y-15,m+140,30);
      pin(c,x-m/2-9,Y-.5,'?',27);say(s,x+7,Y,F2,'#ffdf8a','center')
    }
    c.restore()
  }
  return {sign,pin,thing,ring,tick,tickDraw,track,find,backdrop,dress,chart,CHAPS}
})());
