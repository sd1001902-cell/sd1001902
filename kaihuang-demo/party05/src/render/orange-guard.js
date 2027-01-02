/* 战士、圣骑士、牧师的橙装画面：血刃横扫、圣光锤弹跳、免死光盾、灵体与青莲、圣击回光、魂灯。 */
{
  const ink='#2a1a14',deep='#2b0a12';
  KH_OR_ART.waveEdge=[176,352,(c,P)=>{
    c.translate(-124,0);
    P('M96 -163C226 -82 223 98 67 167C192 93 217 -52 96 -163Z','#ffcf68','#ffe398',2);
    P('M119 -146C220 -64 217 87 74 164C209 80 215 -67 119 -146Z','#fffce7',null);
  }];
  // 蚩尤血环。贴图以扇面中心轴前方 124 码为原点，最亮的钢刃在 188 码处。
  KH_OR_ART.wave=[176,352,(c,P)=>{
    c.translate(-124,0);
    const g=c.createLinearGradient(85,60,189,-10);
    g.addColorStop(0,'#5a0d25');g.addColorStop(.56,'#a61130');g.addColorStop(.86,'#f8392b');g.addColorStop(1,'#ffb156');
    P('M96 -163Q177 -106 165 -33L153 -55Q161 -24 153 -6L142 -20Q157 19 125 76L132 50Q104 136 69 165C196 130 243 -62 96 -163Z',g,deep,4);
    P('M103 -147Q168 -109 178 -36L168 -55Q181 -14 165 34L162 12Q162 50 130 91L142 84Q119 126 77 160Q128 108 142 39L132 59Q171 -26 103 -147Z','#fa3340');
    P('M94 -164C226 -82 223 98 67 167C192 93 217 -52 94 -164Z','#ffb574');
    P('M119 -146C220 -64 217 87 74 164C209 80 215 -67 119 -146Z','#fffbdf');
    P('M172 -49Q190 7 145 89L162 51L151 64Q181 2 172 -49ZM104 85L117 60L112 80L139 31Q130 84 87 125Z','#ff7750');
    P('M102 -121Q147 -75 144 -19L126 -55L132 -35ZM84 74L114 17L111 49Z','#b11132','#5a0d25',1.6);
    P('M115 -156Q160 -121 179 -73M183 49Q164 100 118 136M124 -73Q139 -50 140 -22M111 110L136 73',null,'#fff5ba',2.3);
    // 金色嵌纹沿刃线环绕
    for(let i=-2;i<=2;i++){
      c.save();c.rotate(i*.24);c.translate(164,0);
      P('M0 -15L5 1L0 13L-5 1Z','#671025','#ffb460',1.8);P('M0 -7L2 1L0 6L-2 1Z','#fff4b2');c.restore()
    }
  }];
  KH_OR_ART.rift=[180,340,(c,P)=>{
    c.translate(-114,0);
    const d='M53 -151L98 -119L103 -125L130 -84L148 -48L173 -35L158 -34L162 -6L151 28L166 60L152 49L136 82L113 90L76 146L92 106L61 128L104 82L128 76L144 39L114 22L143 29L154 -9L149 -41L93 -70L135 -56L119 -84L102 -110Z';
    P(d,'#290716','#54101e',2.3);
    P('M83 -130L98 -117L106 -117L136 -63L144 -50L153 -43L154 -34M147 26L140 48L132 77L110 85L87 116M155 -10L146 19',null,'#fd7236',2.1);
    P('M160 -33L185 -16L163 -23ZM107 -99L87 -109L77 -124ZM130 90L113 122L116 99Z','#70172c')
  }];
  KH_OR_ART.blood=[44,18,(c,P)=>{P('M21 0L-10 6L-19 2L-14 -5Z','#ff4736',deep,2.4);P('M19 0L-12 1L-15 -4Z','#ffdc8f')}];
  // 圣光锤，锤头居中，转起来不偏
  KH_OR_ART.hammer=[100,100,(c,P)=>{
    c.rotate(-.42);
    P('M-5 8L-6 40L0 44L6 40L5 8Z','#8a5a2c',ink,3);P('M-5 18L5 23M-5 27L5 32',null,'#e7bb67',2.4);
    P('M-31 -22L31 -22L31 8L-31 8Z','#64758f',ink,3.6);P('M-31 -22L31 -22L31 -13L-31 -13Z','#b9cbdb');P('M-31 1L31 1L31 8L-31 8Z','#43526b');
    P('M-41 -27L-27 -27L-27 13L-41 13Z','#d9a040',ink,3.2);P('M27 -27L41 -27L41 13L27 13Z','#d9a040',ink,3.2);
    P('M-39 -25L-29 -25L-29 -15L-39 -15ZM29 -25L39 -25L39 -15L29 -15Z','#ffe7a4');
    for(const k of [-1,1]){
      c.save();c.scale(k,1);
      P('M8 -7L28 -21L24 -9L10 -3Z','#ffca57',ink,1.8);
      P('M31 -16H38V3H31Z','#9b4b25');P('M35 -15L39 -6L35 1L30 -6Z','#fff9c4');
      c.restore()
    }
    P('M0 -24L13 -7L0 10L-13 -7Z','#fff3c4',ink,2.2);
    P('M0 -18L8 -7L0 4L-8 -7Z','#f6a532','#aa5020',2);
    P('M0 -17L-5 -8L0 -4L7 -8Z','#ffffe9')

  }];
  // 曙光行者。先亮日轮，左右各一扇羽翼循披风的肩扣向外张开。
  KH_OR_ART.sunWing=[182,170,(c,P)=>{
    c.translate(-81,41);
    const edge='#5a290f',g=c.createLinearGradient(30,10,120,-105);
    for(const [p,col] of [[0,'#a34e1b'],[.36,'#ef9b28'],[.61,'#ffdf75'],[.85,'#fff3ba'],[1,'#fffef5']])g.addColorStop(p,col);
    P('M-2 5C34 -67 78 -22 156 -117Q151 -68 132 -51Q134 -12 84 8L37 30L11 26Z','#9f4815',edge,4);
    for(let i=0;i<7;i++){
      c.save();c.translate(17-i*1.2,-2+i*3.4);c.rotate(-.48+i*.15);c.scale(1-i*.094,1-i*.038);
      P('M-2 -12Q44 -9 77 -29Q119 -35 178 -37Q109 9 48 11Q28 9 -2 14Z',g,edge,2.8);
      P('M13 7Q49 -11 80 -12L162 -33Q95 -6 70 -2L85 -1Q61 6 13 7Z','#e39029');
      P('M60 -17Q100 -29 175 -36Q124 -30 77 -15Z','#fffce0');
      c.restore()
    }
    P('M-2 5Q18 -45 59 -46L92 -73Q85 -54 66 -43L80 -46L57 -29L76 -35Q58 -15 35 -14L44 -9L24 3L8 15Z',g,edge,2.7);
    P('M5 3Q19 -32 50 -39Q20 -26 12 -7M26 -13L50 -31L45 -21L56 -23L39 -15Z','#fffde7');
    P('M15 -2L27 -21L31 -11L17 4Z','#d37315','#fff1a4',1.8)
  }];
  KH_OR_ART.sunHalo=[214,214,(c,P)=>{
    const halo=c.createRadialGradient(0,0,30,0,0,104);
    halo.addColorStop(0,'#ffbf4833');halo.addColorStop(.5,'#ffad3644');halo.addColorStop(1,'#ffae3100');
    c.fillStyle=halo;c.fillRect(-106,-106,212,212);
    for(const r of [68,73,85]){
      c.beginPath();c.arc(0,0,r,0,TAU);c.lineWidth=r===73?3:1;c.strokeStyle=r===73?'#e59224':'#ffef9d';c.stroke()
    }
    for(let i=0;i<16;i++){
      c.rotate(TAU/16);
      if(i%2)P('M0 -78L2 -74L0 -71L-2 -74Z','#fffbd8');
      else P('M0 -102L5 -80L0 -71L-5 -80Z','#ffda63','#9c4c1c',1.4)
    }
  }];
  KH_OR_ART.sunshaft=[168,324,(c,P)=>{
    const g=c.createLinearGradient(0,-160,0,160);
    g.addColorStop(0,'#ffc35200');g.addColorStop(.46,'#ffce6244');g.addColorStop(.9,'#ffe18fbb');g.addColorStop(1,'#fff6c500');
    for(let i=-3;i<=3;i++){c.save();c.translate(i*13,0);P('M-20 -160H20L3 160H-3Z',g);c.restore()}
  }];
  // 半轮朝阳浮出盾心
  KH_OR_ART.aegis=[140,168,(c,P)=>{
    const rim='M0 -76Q30 -60 60 -62Q64 8 0 76Q-64 8 -60 -62Q-30 -60 0 -76Z';
    P(rim,'#c98a2c',ink,5);
    P('M0 -66Q28 -52 51 -53Q53 6 0 64Q-53 6 -51 -53Q-28 -52 0 -66Z','#fff0b0');
    P('M0 -60Q26 -47 46 -47Q48 4 0 57Q-48 4 -46 -47Q-26 -47 0 -60Z','#e8a83c');
    c.save();c.clip(new Path2D('M0 -60Q26 -47 46 -47Q48 4 0 57Q-48 4 -46 -47Q-26 -47 0 -60Z'));
    for(let i=0;i<9;i++){const a=Math.PI+(i+.5)*Math.PI/9;c.beginPath();c.moveTo(0,8);c.lineTo(Math.cos(a-.09)*90,8+Math.sin(a-.09)*90);c.lineTo(Math.cos(a+.09)*90,8+Math.sin(a+.09)*90);c.closePath();c.fillStyle='#fff0b0';c.fill()}
    P('M-60 8H60V70H-60Z','#a8651f');P('M-44 16H44M-34 27H34M-22 38H22',null,'#ffd77a',3);
    c.beginPath();c.arc(0,8,23,Math.PI,0);c.closePath();c.fillStyle='#fffdf0';c.fill();c.strokeStyle=ink;c.lineWidth=2.6;c.stroke();
    c.beginPath();c.arc(0,8,15,Math.PI,0);c.closePath();c.fillStyle='#ffc552';c.fill();c.restore();
    P('M-52 -52Q-28 -51 -6 -63',null,'#fffef4',4);
    P('M0 -76L9 -64L0 -52L-9 -64Z','#fffef4',ink,2.6)
  }];
  KH_OR_ART.shard=[44,40,(c,P)=>{P('M-18 8L-4 -17L19 -6L6 16Z','#e8a83c',ink,2.8);P('M-18 8L-4 -17L19 -6L-2 -1Z','#fff0b0');P('M-2 -1L19 -6L6 16Z','#c07c26')}];
  KH_OR_ART.rays=[300,300,(c)=>{
    for(let i=0;i<14;i++){
      const a=i*TAU/14,l=i%2?104:146,w=i%2?.05:.075;c.beginPath();c.moveTo(Math.cos(a-w*2.2)*18,Math.sin(a-w*2.2)*18);c.lineTo(Math.cos(a)*l,Math.sin(a)*l);c.lineTo(Math.cos(a+w*2.2)*18,Math.sin(a+w*2.2)*18);
      c.closePath();c.fillStyle=i%2?'#ffe08a':'#fff6d4';c.fill()
    }
  }];
  // 头顶暗莲与亮莲共用轮廓，只在完全攒够时亮起金色莲心。
  const lotus=(c,P,dim)=>{
    const edge=dim?'#0c2029':'#102f3b',shine=dim?'#536b71':'#fffbd9';
    const petal=c.createLinearGradient(0,-48,0,21);
    for(const [n,b,d] of [[0,'#ffffde','#678587'],[.48,'#88ffdd','#456561'],[1,'#017474','#16333e']])petal.addColorStop(n,dim?d:b);
    c.save();c.translate(0,22);
    for(const i of [-3,3,-2,2,-1,1,0]){
      c.save();c.rotate(i*.45);c.scale(1-.07*Math.abs(i),1-.05*Math.abs(i));
      P('M0 5Q-35 -17 -2 -66C2 -55 30 -23 0 5Z',petal,edge,3.4);
      P('M0 3Q-12 -18 -2 -65Q18 -25 0 3Z',dim?'#4b646b':'#74ddcc');
      P('M0 -1Q9 -22 -2 -64Q15 -28 0 -1Z',shine);
      P('M-1 -62Q-16 -42 -14 -28',null,shine,2.3);c.restore()
    }
    for(const side of [-1,1]){
      c.save();c.scale(side,1);
      P('M0 8L-2 -8Q36 -24 62 -10Q21 26 0 8Z',dim?'#25454c':'#17958d',edge,2.6);
      P('M0 5Q18 -13 58 -10Q26 -8 0 5Z',shine);c.restore()
    }
    P('M-19 12L0 18L19 12',null,dim?'#768887':'#f2d896',3);c.restore()
  };
  KH_OR_ART.lotus=[132,104,(c,P)=>lotus(c,P,0)];
  KH_OR_ART.bud=[132,104,(c,P)=>lotus(c,P,1)];
  KH_OR_ART.petal=[32,21,(c,P)=>{
    P('M-14 3Q-5 -13 14 -4Q4 10 -14 3Z','#55cea4','#123239',1.8);
    P('M-12 2Q0 -8 12 -4Q3 -4 -12 2Z','#fff9cf')
  }];
  KH_OR_ART.jadeLeaf=[66,104,(c,P)=>{
    const g=c.createLinearGradient(0,-46,0,47);
    g.addColorStop(0,'#fffbdb');g.addColorStop(.24,'#a2ffe6');g.addColorStop(.65,'#19cba5');g.addColorStop(1,'#125470');
    P('M0 47C-48 15 -16 -16 0 -49C10 -17 46 12 0 47Z',g,'#085052',3);
    P('M0 44Q-22 14 0 -43Q-7 -8 0 44Z','#179197');
    P('M0 45Q-2 10 0 -44Q20 8 0 45Z','#a0ffdd');
    P('M0 22C8 5 18 3 1 -40M-1 -43L-18 -8',null,'#fff7ce',2.3);
    P('M0 32L-6 14L0 -4L5 14Z','#ffe18c','#fffad4',1.5)
  }];
  // 一圈浮在水面上的莲纹，绘制时仅对缓存的贴图作地面投影
  KH_OR_ART.jadeSeal=[236,236,(c,P)=>{
    const h=c.createRadialGradient(0,0,16,0,0,115);
    h.addColorStop(0,'#12907e00');h.addColorStop(.6,'#27c5aa88');h.addColorStop(1,'#50fad100');
    c.fillStyle=h;c.fillRect(-116,-116,232,232);
    for(let i=0;i<12;i++){
      c.rotate(TAU/12);
      P('M0 -28Q-30 -58 0 -99Q30 -58 0 -28Z',null,'#91f6cd',2);
      P('M0 -76L4 -62L0 -53L-4 -62Z','#ffeeb6');
      P('M-7 -97L0 -111L7 -97',null,'#ffebbb',1.8)
    }
  }];
  // 光柱：左右往里亮，往上淡掉
  KH_OR_ART.pillar=[96,300,(c)=>{
    const g=c.createLinearGradient(-48,0,48,0);
    for(const [k,a] of [[0,0],[.2,.16],[.36,.62],[.5,.95],[.64,.62],[.8,.16],[1,0]])g.addColorStop(k,'rgba(214,255,232,'+a+')');
    c.fillStyle=g;c.fillRect(-48,-150,96,300);
    c.globalCompositeOperation='destination-out';
    const v=c.createLinearGradient(0,-150,0,150);v.addColorStop(0,'rgba(0,0,0,1)');v.addColorStop(.55,'rgba(0,0,0,.12)');v.addColorStop(.94,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.8)');
    c.fillStyle=v;c.fillRect(-48,-150,96,300)
  }];
  KH_OR_ART.bellEcho=[54,58,(c,P)=>{
    P('M-2 -26L4 -26L6 -17Q18 -13 17 9L23 15L21 19H-20L-23 14L-17 7Q-19 -13 -6 -16Z','#ca7434','#44212c',3);
    P('M-14 8L-8 -11L4 -16L12 -9L16 11Z','#ffcf4c');P('M-10 6L-7 -9L0 -13L-4 6Z','#fff8b6');
    P('M-18 13H17M3 -11L0 -3L7 2L2 11',null,'#632a27',2.8);
    P('M-5 19H5L2 25H-3Z','#ffde81','#44212c',2)
  }];
  KH_OR_ART.lamp=[94,140,(c,P)=>{
    const glass=c.createRadialGradient(0,8,3,0,4,36);
    glass.addColorStop(0,'#fff8fe');glass.addColorStop(.35,'#da8dff');glass.addColorStop(1,'#372463');
    P('M-31 -23L0 -44L31 -23L24 24L0 36L-24 24Z',glass,'#190e2a',4);
    P('M-29 -21L-23 24L-10 26L-15 -20ZM29 -21L23 24L10 26L15 -20Z','#342449','#f3bf79',2.8);
    P('M-40 -22Q-16 -23 0 -56Q16 -23 40 -22L30 -14Q0 -23 -30 -14ZM-29 32L-20 22H20L29 32L0 40Z','#452851','#f2be70',2.6);
    P('M-21 -26L0 -45L21 -26L0 -31Z M-15 30L0 26L15 30L0 34Z','#c28a48');
    P('M0 -64L6 -54L0 -47L-6 -54Z M-21 37V49M21 37V49M0 38V63L6 51L0 43L-6 51L0 63','#ffe59f','#ffdb84',2.4);
    P('M0 18Q-19 9 -8 -2L-6 4Q1 0 0 -13Q19 11 0 18Z','#fff6fd','#fce6ff',1.7);
  }];
  KH_OR_ART.soul=[52,90,(c,P)=>{
    P('M-1 39Q-36 19 -12 -7L-10 3Q4 -16 -2 -42Q34 -11 11 8L21 4Q23 32 -1 39Z','#8349ce','#2d163f',3);
    P('M0 35Q-24 18 -5 2L-5 16Q7 -6 8 -18Q15 -1 6 15L15 12Q14 27 0 35Z','#d595ff');
    P('M0 31Q-6 19 5 13L2 24Z','#fffadd')
  }];
}
// 花瓣分内外两层。外层先平放，内层稍晚张开，留出人物正面。
function khOrBloom(c,x,y,Z,t,f,low,revive){
  const k=khOrOut(t/.38),size=Z*(revive?1.08:.88);
  y+=Z*6;
  if(!low){c.save();c.translate(x,y);c.scale(1,KY);khOrStamp(c,'jadeSeal',0,0,size*(.36+.64*k),.81*f,.68*t);c.restore()}
  const petals=low?2:3;
  for(let i=petals;i>=1;i--){
    const open=khOrOut((t-.047*(petals-i))/.33),tilt=.29+(1.19*i/petals)*open;
    const a=size*(.7+.42*i/petals)*(.42+.58*k);
    for(const s of [-1,1]){
      const X=x+s*a*(42*Math.sin(tilt)+20*k),Y=y-a*30*Math.cos(tilt);
      khOrStamp(c,'jadeLeaf',X,Y,a,f*.92,tilt*s,s,.96);
      if(!low&&revive)khOrGlint(c,X+s*a*40*Math.sin(tilt),Y-a*39*Math.cos(tilt),Z*.6,(t-.16+.04*i)/.48,tilt)
    }
  }
  khOrStamp(c,'lotus',x,y+5*size,size*(.32+.55*k),f,0,1,.52)
}
KH_OR_DRAW.wave=[.64,(c,g,q,Z,t,low,glow)=>{
  const [x,y]=W2S(q.fx,q.fy),a=len2(q.x-q.fx,q.y-q.fy)>6?Math.atan2(q.y-q.fy,q.x-q.fx):q.face||0;
  const k=khOrOut(t/.24),fade=khOr01((.45-t)*5)*khOr01(t*40),R=.47+.53*k,turn=-.80*(1-k);
  khOrBeat(q,t-.055,3,8,'red',150,60);
  if(q.under){
    c.save();c.translate(x,y-(40-21*k)*Z);c.scale(Z,Z*KY);c.rotate(a+turn);
    khOrStamp(c,'waveEdge',124*R,0,R,fade);
    c.restore();return
  }
  c.save();c.translate(x,y);c.scale(Z,Z*KY);c.rotate(a);
  if(t>.055)khOrStamp(c,'rift',114,0,1,khOr01((.64-t)*3.5)*khOr01((t-.055)*12));
  c.restore();
  c.save();c.translate(x,y-(40-21*k)*Z);c.scale(Z,Z*KY);c.rotate(a+turn);
  if(!low&&t<.28){c.save();c.rotate(-.22);khOrStamp(c,'wave',110*R,0,.88*R,.35*fade);c.restore()}
  khOrStamp(c,'wave',124*R,0,R,fade);
  for(let i=0,n=low?4:10;i<n;i++){
    const b=-1.05+2.1*(i+.5)/n,v=khOr01((t-.045-.009*i)/.42);if(!v)continue;
    const d=178*R+(28+i*29%46)*khOrOut(v);khOrStamp(c,'blood',Math.cos(b)*d,Math.sin(b)*d+38*v*v,1.05-.56*v,1-v*v,b+.28+v,1.15-v,.86)
  }
  c.restore();
  const [tx,ty]=W2S(q.x,q.y);
  khOrGlint(c,tx,ty-Math.min(khOrHigh(g,q),46)*Z,Z*1.3,t/.24,.5);
  glow(x+Math.cos(a)*138*Z,y-22*Z+Math.sin(a)*86*Z,96*Z,'red',.52*fade)
}];
// 鼓血：血刃砍完，血环绕着自己再转一整圈。跟着人走
KH_OR_DRAW.whirl=[.62,(c,g,q,Z,t,low,glow)=>{
  const [x,y0]=khOrSelf(g,q),y=y0-24*Z,k=khOrOut(t/.44),fade=khOr01((.6-t)*6)*khOr01(t*30);
  const a=(q.face||0)-.6+TAU*k,S=Z*.92;
  khOrRing(c,x,y0,(150+16*k)*Z,(7-5*k)*Z,'#ff5a3c',.75*fade,a-TAU*k,a);
  c.save();c.translate(x,y);c.scale(S,S*KY);
  for(let i=low?1:3;i>=0;i--){
    const b=a-i*(.34+.5*(1-k));if(i&&b<(q.face||0)-.6)continue;
    c.save();c.rotate(b);khOrStamp(c,q.under?'waveEdge':'wave',118,0,1-.05*i,fade*(i?.42-.1*i:1));c.restore()
  }
  if(!q.under)for(let i=0,n=low?3:10;i<n;i++){
    const v=khOr01((t-.05-.03*i)/.34);if(!v||v===1)continue;
    const b=(q.face||0)-.6+TAU*(i+.5)/n,d=150+52*khOrOut(v);
    khOrStamp(c,'blood',Math.cos(b)*d,Math.sin(b)*d+34*v*v,1.15-.5*v,1-v*v,b+.9,1.2-v,.9)
  }
  c.restore();
  khOrBeat(q,t-.05,2,low?3:8,'red',140,50);
  glow(x,y,120*Z,'red',.5*fade)
}];
// 舞戚：断岳落下以后，一道斧影从高处再劈一次
KH_OR_ART.axeShade=[210,230,(c,P)=>{
  const g=c.createLinearGradient(-90,-60,60,-20);
  g.addColorStop(0,'#fff3c8');g.addColorStop(.3,'#ffb04e');g.addColorStop(.7,'#e2532a');g.addColorStop(1,'#7a2413');
  P('M-6 -84L8 -84L13 104L1 112L-11 104Z','#8a3a1e','#33110c',4);
  P('M-3 -80L3 -80L5 100L-2 104Z','#ffb469');
  P('M-8 -88Q-50 -112 -92 -66Q-106 -30 -84 14Q-62 -14 -8 -28Z',g,'#33110c',4.5);
  P('M-88 -60Q-100 -28 -82 6Q-92 -28 -80 -62Z','#fffbe2');
  P('M12 -86Q42 -102 66 -74Q74 -50 60 -24Q44 -38 13 -34Z','#c9482a','#33110c',4);
  P('M62 -72Q69 -50 58 -31Q62 -52 54 -72Z','#ffd493');
  P('M-16 -72L-52 -70L-36 -56L-62 -42L-30 -44L-18 -34M22 -74L44 -66L26 -56L46 -46',null,'#ffe3a0',3);
  P('M0 -104L12 -88L0 -72L-12 -88Z','#fff0b8','#5a1f10',2.6)
}];
KH_OR_DRAW.axe=[.58,(c,g,q,Z,t,low,glow)=>{
  const u=g.byId?.[q.t],[x,y0]=u?W2S(lerp(u.px??u.x,u.x,khOrAl),lerp(u.py??u.y,u.y,khOrAl)):W2S(q.x,q.y),dir=q.x>=q.fx?1:-1;
  const k=khOr01(t/.16)**2,fade=khOr01((.56-t)*5)*khOr01(t*40),y=y0-34*Z;
  khOrBeat(q,t-.15,low?1.2:3,low?4:12,'fire',170,80);
  // 握柄在人这一侧，斧头从头顶抡下来，正好落在敌人身上。半透明，不挡数字
  c.save();c.translate(x-dir*92*Z,y0-14*Z);c.scale(dir*Z,Z);
  for(let i=low?0:3;i>=0;i--){
    const r=-.75+2.05*Math.max(0,k-i*.16);
    c.save();c.rotate(r);khOrStamp(c,'axeShade',0,-44,.66,fade*(i?.28-.06*i:.78),0,-1,1);c.restore()
  }
  c.restore();
  if(t>.13){
    const v=khOr01((t-.13)/.4),w=khOrOut(v);
    khOrRing(c,x,y0,(20+74*w)*Z,(6-5*w)*Z,'#ff9a4c',1-v);
    khOrGlint(c,x,y,Z*2.4,v,.5);
    if(!q.under)for(let i=0;i<(low?3:9);i++){const b=i*2.4;khOrStamp(c,'ember',x+Math.cos(b)*(12+64*w)*Z,y+(Math.sin(b)*(9+40*w)+46*v*v)*Z,Z*.7,1-v,b+w*3)}
    glow(x,y,100*Z,'fire',.6*(1-v))
  }
}];
// 圣光锤一跳一跳地砸过去。path 每一站记着几时出发、几时到（见 khOrCanvas.pulse）
KH_OR_DRAW.bounce=[1.5,(c,g,q,Z,t,low,glow)=>{
  const P=q.path,pos=P.map(p=>{const [x,y]=W2S(p.x,p.y);return [x,y-p.h*Z]});
  const spot=(i,f)=>{const [x,y]=pos[i-1],[X,Y]=pos[i],l=Math.hypot(X-x,Y-y);return [x+(X-x)*f,y+(Y-y)*f-Math.sin(f*Math.PI)*Math.min(46*Z,l*.3)]};
  let head=null;
  const alpha=c.globalAlpha;
  c.save();c.lineJoin=c.lineCap='round';
  // 走过的折线慢慢淡掉
  for(let i=1;i<P.length;i++){
    const f=khOr01((t-P[i].s)/(P[i].e-P[i].s)),a=khOr01(1-(t-P[i].e)/.42);
    if(f>0&&(t<P[i].e||i===P.length-1))head=[...spot(i,f),f,pos[i][0]>=pos[i-1][0]?1:-1];
    if(!f||!a)continue;
    for(const [col,w] of [['#7a4a16',6],['#ffd25e',3.4],['#fffbe2',1.3]]){
      c.globalAlpha=alpha*a*.9;c.strokeStyle=col;c.lineWidth=w*Z;c.beginPath();c.moveTo(...spot(i,0));
      for(let j=1;j<=8;j++)c.lineTo(...spot(i,f*j/8));c.stroke();if(low&&w<5)break
    }
  }
  c.restore();
  for(let i=1;i<P.length;i++){
    const v=(t-P[i].e)/.34;if(v<0||v>1)continue;const [x,y]=pos[i],w=khOrOut(v);
    khOrGlint(c,x,y,Z*1.9,v,.4);khOrRing(c,x,y+P[i].h*Z,(16+46*w)*Z,3*(1-w)+.6,'#ffdf8a',1-w);glow(x,y,80*Z,'gold',.7*(1-v));
    if(!low)for(let j=0;j<4;j++){const b=j*1.57+i;khOrStamp(c,'shard',x+Math.cos(b)*(12+38*w)*Z,y+Math.sin(b)*(9+28*w)*Z,Z*.42,1-w,b+w*4)}
  }
  if(head&&t<q.end+.16)khOrStamp(c,'hammer',head[0],head[1],Z*(.72+.12*Math.sin(head[2]*Math.PI)),khOr01((q.end+.16-t)*9),head[3]*t*21,head[3])
}];
KH_OR_DRAW.dawn=[1.12,(c,g,q,Z,t,low,glow)=>{
  const pop=.26,v=t-pop;
  if(v<0){q.x=g.player.x;q.y=g.player.y}      // 炸开之前护着人走，炸开后留在原地
  const [x,y]=v<0?khOrSelf(g,q):W2S(q.x,q.y),Y=y-40*Z;
  const sail=khOrOut((t-.03)/.29),shine=khOr01(t*16)*khOr01((.92-t)*2.3);
  khOrStamp(c,'sunshaft',x,y-138*Z,Z,.74*shine,0,.55+.45*sail,1);
  khOrStamp(c,'sunHalo',x,Y-14*Z,Z*(.46+.44*sail),.86*shine,.39*t);
  if(!low)khOrStamp(c,'rays',x,Y,Z*(.45+.64*khOrOut(t/.5)),.44*shine,t*.5);
  for(const s of [-1,1]){
    const hinge=.5*(1-sail)-.16*khOr01(v/.28)+.48*khOr01((v-.29)/.48);
    const spread=.52+.48*sail;
    const X=x+s*Z*(15+82*spread),H=Y-(22+16*sail)*Z;
    khOrStamp(c,'sunWing',X,H,Z*.91,shine,hinge*s,s*spread,.83+.17*sail);
    if(!low)khOrGlint(c,X+s*54*Z,H-40*Z,Z*.82,(t-.19)/.35,.4)
  }
  glow(x,Y,150*Z,'gold',.55*khOr01((.72-t)*2.4));
  if(v<.13){
    const k=khOrOut(t/.13),w=khOr01(v/.13);
    const scale=Z*((1.2-.5*k)+.36*w);
    khOrStamp(c,'aegis',x,Y,scale,khOr01(t*16)*(1-w));
    if(t>.12&&t<pop+.08){
      // 盾上裂开几道光，裂缝随盾面一起放大
      c.save();c.translate(x,Y);c.scale(scale,scale);c.globalAlpha*=khOr01((t-.12)*12)*(1-w);c.strokeStyle='#fffef0';c.lineWidth=3.2;c.lineJoin='miter';
      c.beginPath();c.moveTo(-4,-60);c.lineTo(8,-32);c.lineTo(-7,-10);c.lineTo(10,16);c.lineTo(-2,56);c.moveTo(8,-32);c.lineTo(38,-40);c.moveTo(-7,-10);c.lineTo(-42,-2);c.moveTo(10,16);c.lineTo(34,24);c.stroke();c.restore()
    }
  }
  if(v<0)return;
  khOrBeat(q,v,4.6,18,'gold',210,90,40);
  const k=khOrOut(v/.6),f=1-khOr01(v/.8);
  khOrRing(c,x,y,(24+138*k)*Z,(9-7*k)*Z,'#ffd66e',f);khOrRing(c,x,y,(16+96*k)*Z,(4-3*k)*Z,'#fff8d8',f);
  khOrGlint(c,x,Y,Z*2.6,v/.32);khOrGlint(c,x,Y,Z*1.9,v/.32,.785);
  for(let i=0,n=low?6:14;i<n;i++){
    const a=i*2.39996,d=(18+(92+i%4*17)*k),s=.56+.095*(i%4);
    khOrStamp(c,'shard',x+Math.cos(a)*d*Z,Y+(Math.sin(a)*d*.78+74*v*v)*Z,Z*s*(1-.35*k),f*1.5,a+v*(i%2?7:-6))
  }
}];
// 化成灵体那一下：脚下青莲绽开，几瓣往上飘。之后的样子见 khOrGhost
KH_OR_DRAW.spirit=[.95,(c,g,q,Z,t,low,glow)=>{
  const [x,y]=khOrSelf(g,q),k=khOrOut(t/.4),f=khOr01((.92-t)*2.6);
  khOrRing(c,x,y,(12+92*k)*Z,(6-4*k)*Z,'#8ff0cc',1-k*.9);
  khOrStamp(c,'pillar',x,y-104*Z,Z*.72,.54*khOr01(t*10)*khOr01((.55-t)*3),0,.9);
  khOrBloom(c,x,y,Z,t,f,low,false);
  glow(x,y-34*Z,110*Z,'green',.6*khOr01((.7-t)*2));
  for(let i=0,n=low?3:8;i<n;i++){const a=i*TAU/n+t*1.6,d=(30+34*k)*Z;khOrStamp(c,'petal',x+Math.cos(a)*d,y-(14+70*t+i%3*9)*Z+Math.sin(a)*d*.5,Z*.95,f,a+t*3)}
}];
// 站起来：一道光柱从脚下冲上去
KH_OR_DRAW.rise=[1.25,(c,g,q,Z,t,low,glow)=>{
  const [x,y]=W2S(q.x,q.y),k=khOrOut(t/.22),f=khOr01((1.2-t)*1.7),w=.55+.75*k-.35*khOr01((t-.5)/.7);
  khOrBeat(q,t-.04,2.4,14,'green',110,150);
  khOrRing(c,x,y,(14+120*khOrOut(t/.6))*Z,(8-6*khOrOut(t/.6))*Z,'#a8f7d8',1-khOr01(t/.7));
  khOrStamp(c,'pillar',x,y-(150*k-6)*Z*1.1,Z*1.1,.54*f,0,w*1.25,k);if(!low)khOrStamp(c,'pillar',x,y-(150*k-6)*Z*1.1,Z*1.1,.23*f,0,w*.5,k);
  khOrBloom(c,x,y,Z,t,f,low,true);
  glow(x,y-60*Z,150*Z,'green',.55*f);glow(x,y-30*Z,90*Z,'white',.5*khOr01((.5-t)*2.4));
  const alpha=c.globalAlpha;
  c.save();c.strokeStyle='#f4fff6';c.lineCap='round';
  for(let i=0;i<(low?3:7);i++){const u=(t*1.5+i*.37)%1,X=x+Math.sin(i*2.4)*26*Z*w,Y=y-(10+240*u)*Z;c.globalAlpha=alpha*f*Math.sin(u*Math.PI);c.lineWidth=(1.4+i%3*.7)*Z;c.beginPath();c.moveTo(X,Y);c.lineTo(X,Y-(22+i%3*12)*Z);c.stroke()}
  c.restore();
  for(let i=0,n=low?4:10;i<n;i++){const a=i*2.4+t*2,u=khOr01(t/1.1);khOrStamp(c,'petal',x+Math.cos(a)*(20+46*u)*Z,y-(8+(90+i%4*30)*u)*Z+Math.sin(a)*12*Z,Z*1.05,f,a+t*4)}
}];
// 圣击打中，几道细光飞回队友身上
KH_OR_DRAW.atone=[.74,(c,g,q,Z,t,low,glow)=>{
  const [a,b0]=W2S(q.path[0].x,q.path[0].y),b=b0-q.path[0].h*Z,f=khOr01(t/.44),tail=khOr01((t-.16)/.44);
  const alpha=c.globalAlpha;
  c.save();c.lineCap='round';
  if(!low)khOrStamp(c,'bellEcho',a,b-12*Z,Z*.82,khOr01((.47-t)*6),.17*Math.sin(t*24));
  for(let i=1;i<q.path.length;i++){
    const p=q.path[i],u=g.byId?.[p.t],[x,y0]=W2S(u?.alive?u.x:p.x,u?.alive?u.y:p.y),y=y0-38*Z,mx=(a+x)/2,my=Math.min(b,y)-(46+i%3*20)*Z;
    const at=k=>[(1-k)**2*a+2*k*(1-k)*mx+k*k*x,(1-k)**2*b+2*k*(1-k)*my+k*k*y];
    if(tail<1)for(const [col,w] of [['#a8741f',3.6],['#ffe9a6',1.7]]){
      c.strokeStyle=col;c.lineWidth=w*Z;c.globalAlpha=alpha*.9;c.beginPath();c.moveTo(...at(tail));for(let j=1;j<=9;j++)c.lineTo(...at(tail+(f-tail)*j/9));c.stroke();if(low)break
    }
    c.globalAlpha=alpha;
    if(f<1)khOrStamp(c,'star',...at(f),Z*.41,1,t*9);
    const v=(t-.42)/.3;if(v>=0&&v<1){khOrGlint(c,x,y,Z*.8,v,.785*v);khOrRing(c,x,y0,(10+18*v)*Z,1.8*Z,'#ffe08a',1-v);glow(x,y,34*Z,'gold',.6*(1-v))}
  }
  c.restore()
}];
KH_OR_DRAW.lamp=[1.08,(c,g,q,Z,t,low,glow)=>{
  const [x,y0]=W2S(q.x,q.y),y=y0-(khOrHigh(g,q)+22)*Z,beat=t-KH_OR_CONTACT.lamp,k=khOr01(beat/.78);
  if(t<.62)khOrStamp(c,'lamp',x,y-12*khOrOut(t/.3)*Z,Z*(.72+.3*khOrOut(t/.45)),khOr01((.62-t)*4)*khOr01(t*14),.18*Math.sin(t*20));
  glow(x,y,96*Z,'violet',.7*khOr01((.6-t)*2.4));
  if(beat<0)return;
  khOrBeat(q,beat,2.6,10,'violet',150,50,(khOrHigh(g,q)+22));khOrGlint(c,x,y,Z*1.45,k*1.9,.3);
  for(let i=0,n=low?3:7;i<n;i++){const a=TAU*i/n+k*.5;khOrStamp(c,'soul',x+Math.cos(a)*(40+79*k)*Z,y+(Math.sin(a)*(34+50*k)-14*k)*Z,Z*(.48-.12*k),(1-k)*1.8,a+1.57)}
}];
/* 牧师的灵体：人变淡、头顶一朵青莲、脚下一圈光，直到站起来或时间到。青莲由下往上亮，亮满就能站起来，脚下的圈是剩余时间。
   剩几秒、攒了几成读 u.khOr 和那件的 hud，读不到就按事件报来的那一刻算。队友化成灵体只把人画淡。 */
function khOrGhost(g,u){
  const s=u?.khOr;
  if(!u?.alive||s?.key!=='priest0')return null;
  const me=u===g.player,left=(Number.isFinite(s.until)?s.until:me?khOrCanvas.spirit():0)-g.t;
  if(!(left>0))return null;
  return {left,got:me?khOr01(+KH_ORX.priest0?.hud?.(g,u,s)?.fraction||0):0}
}
const khOrGhostA=q=>q.left<3?.62+.38*Math.cos(q.left*9):1;
function khOrGhostRing(c,g,p,Z,low){
  const q=khOrGhost(g,p);if(!q)return;
  const [x,y]=W2S(lerp(p.px??p.x,p.x,khOrAl),lerp(p.py??p.y,p.y,khOrAl)),a=khOrGhostA(q),t=g.t;
  c.save();c.globalAlpha*=.3*a;c.fillStyle='#4fc9a0';c.beginPath();c.ellipse(x,y,38*Z,38*Z*KY,0,0,TAU);c.fill();c.restore();
  khOrRing(c,x,y,38*Z,5.4*Z,'#17403a',.85*a);khOrRing(c,x,y,38*Z,2.8*Z,'#a6f7d6',a,-PI/2,-PI/2+TAU*khOr01(q.left/10));
  if(!low)for(let i=0;i<6;i++){const r=i*TAU/6+t*.9;khOrStamp(c,'petal',x+Math.cos(r)*47*Z,y+Math.sin(r)*47*Z*KY,Z*.62,.9*a,r+1.57)}
}
function khOrGhostLotus(c,g,p,Z,low){
  const q=khOrGhost(g,p);if(!q)return;
  const t=g.t,[x,y0]=W2S(lerp(p.px??p.x,p.x,khOrAl),lerp(p.py??p.y,p.y,khOrAl)),y=y0-(107+3*Math.sin(t*2.6))*Z,S=Z*.52,a=khOrGhostA(q),h=90*S*q.got;
  khOrStamp(c,'bud',x,y,S,.95*a);
  if(h>0){c.save();c.beginPath();c.rect(x-68*S,y+44*S-h,136*S,h);c.clip();khOrStamp(c,'lotus',x,y,S,a);c.restore()}
  if(q.got>=1)khOrStamp(c,'star',x,y-2*S,S*.62,a,.36*t);
  if(low)return;
  LIGHTS.push({x,y,r:44*Z,c:'green',a:.3*a});
  for(let i=0;i<3;i++){const u=(t*.55+i/3)%1;khOrStamp(c,'petal',x+Math.sin(u*5+i*2)*17*Z,y0-(12+64*u)*Z,Z*.55,Math.sin(u*Math.PI)*.8*a,u*6+i)}
}
