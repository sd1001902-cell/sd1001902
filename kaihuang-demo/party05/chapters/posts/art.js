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

  // 地上可捡的东西。icon：herb 草药 ore 矿石 crate 货箱 water 水囊 shell 贝壳 feather 羽毛 wood 木料 paper 信件
  const TINT={herb:'#7ed957',ore:'#7fd6ff',crate:'#e0a458',water:'#6fc8f0',shell:'#ffd9ec',feather:'#fff4d6',wood:'#c98a4b',paper:'#fff0c9'};
  function thing(c,x,y,icon,t,s=1){
    const r=8*s,u=y-r*.6;
    c.save();
    c.globalAlpha=.55+.25*Math.sin(t*4+x);c.fillStyle='#ffe98a';c.beginPath();c.ellipse(x,y,r*1.9,r*.75,0,0,6.2832);c.fill();
    c.globalAlpha=1;c.fillStyle=TINT[icon]||TINT.herb;c.strokeStyle='#2b1a0b';c.lineWidth=1.4*s;
    c.beginPath();c.ellipse(x,u,r*.8,r*.7,0,0,6.2832);c.fill();c.stroke();c.restore()
  }
  // 采集进度，f 从 0 到 1。
  function ring(c,x,y,f,s=1){
    c.save();c.lineWidth=5*s;c.strokeStyle='#1d140bcc';c.beginPath();c.arc(x,y,15*s,0,6.2832);c.stroke();
    c.lineWidth=3*s;c.strokeStyle='#ffd86b';c.beginPath();c.arc(x,y,15*s,-1.5708,-1.5708+6.2832*f);c.stroke();c.restore()
  }

  /* —— 每项事的小图标 —— 按任务编号查是打怪、采集还是探路。 */
  let index=null;
  function find(id){
    if(!index){
      index=new Map();
      for(const chap of ['south','qing','youshan','zhuolu']){
        const p=KhPosts.book(chap)?.posts;
        for(const post of p?Array.isArray(p)?p:Object.values(p).flat():[])for(const w of post.waves)for(const job of w.jobs)index.set(job.id,{job,post})
      }
    }
    return index.get(id)
  }
  const KIND={kill:'pow',boss:'skull',look:'map',dungeon:'dg'};
  const icon=job=>job.k==='pick'?job.icon||'herb':KIND[job.k];
  const badge=(c,job,x,y,h)=>drawUiTile(c,ICO.hasUi(icon(job))?icon(job):'mark',x,y,h/25,'');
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
    l.addColorStop(0,'rgba(12,9,6,0)');l.addColorStop(.3,'rgba(12,9,6,.34)');l.addColorStop(1,'rgba(12,9,6,.5)');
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
  function track(c,R,rows,top){
    const right=R-8,box=[],list=rows.slice(0,4),n=list.length;
    const roof=khTownField(G)||!HUD.buff?LH:HUD.buff.y-HUD.buff.r-4;      // 右下最上面那颗爆发键的上沿，字不压到它
    const y0=top+11,step=n<2?22:clamp((roof-7-y0)/(n-1),20,24);
    c.save();c.textBaseline='middle';
    const cells=list.map(split),F=q=>(q.head||q.on||q.mark?'700 ':'600 ')+(q.head?13:12.5)+'px '+FONT,NF='700 13px '+FONTN;
    c.font=NF;const col=Math.max(0,...cells.map(([,k])=>k?k==='✓'?14:c.measureText(k).width:0));
    const wide=list.map((q,i)=>{c.font=F(q);return Math.min(152,c.measureText(cells[i][0]).width)});
    const reach=Math.max(...list.map((q,i)=>wide[i]+(q.head?0:cells[i][1]?col+28:20)));
    sheet(c,'shade',right-reach-26,top+1,reach+26+(LW-right),step*(n-1)+21,shade,100,100);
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
      else if(job){c.globalAlpha=q.done?.55:1;badge(c,job,ix,y,q.on?17:15);c.globalAlpha=1}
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
  return {sign,pin,thing,ring,tick,tickDraw,track,find}
})());
