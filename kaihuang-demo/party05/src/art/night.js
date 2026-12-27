// 永夜王庭。每幅画的零点在脚下。图鉴和战斗共用笔画，只有各个关节随动作变化。
// 缓存刚性部件，不缓存整帧，也不从战斗取随机数。
const ntInk = (()=>{
  const sizes={
    nt_gargoyle:[177,124,.57,.61], nt_twin:[177,124,.57,.61], nt_wolf:[213,128,.85,.54],
    nt_count:[168,145,.53,.73], nt_witch:[169,145,.53,.73], nt_rider:[216,150,.70,.49],
    nt_siren:[199,143,.5,.69], nt_king:[196,165,.5,.66], nt_dragon:[310,167,.51,.43],
    nt_bat:[60,43], nt_coffin:[37,49], nt_head:[49,45], nt_husk:[80,51],
    nt_whelp:[90,54], nt_choir:[52,58], nt_guard:[72,62]
  };
  const boxes=Object.create(null);
  for(const [id,[w,h,mx,my]] of Object.entries(sizes)){
    boxes[id]=[-w/2,-h,w,h];
    if(typeof khPins4!=='undefined')khPins4[id]=boxes[id];
    if(typeof khFrame4!=='undefined')khFrame4[id]=[w,h];
    if(typeof AN_HEAD!=='undefined' && mx) AN_HEAD[id]=[mx,my];
  }
  const ink='#171421', coal='#252034', black='#0e101e', lilac='#9585bd', steel='#54516d', iron='#323349', edge='#a0afcf';
  const gold='#e2ac55', yellow='#fff0a1', bronze='#995331', rust='#652735', red='#bf3347', amber='#ff7e40';
  const ivory='#ffedc2', bone='#b89376', white='#fffaf0', cyan='#7bf7f6', mint='#84ffcc', ice='#a6d7eb';
  const {sin,cos,PI,max,min,abs}=Math, pairs=[-1,1];
  const path=new Map(), tiles=new Map(); let pixels=0, c;
  function p(s,f,l=0,b=ink){
    let a=path.get(s);
    if(!a){a=new Path2D(s);path.set(s,a)}
    if(f){c.fillStyle=f;c.fill(a)}
    if(l){c.strokeStyle=b;c.lineWidth=l;c.stroke(a)}
  }
  function oval(x,y,w,h,f,l=0,b=ink){
    c.beginPath();c.ellipse(x,y,w,h,0,0,2*PI);
    if(f){c.fillStyle=f;c.fill()}
    if(l){c.lineWidth=l;c.strokeStyle=b;c.stroke()}
  }
  function at(x,y,a=0,w=1,h=w){
    c.save();c.translate(x,y);if(a)c.rotate(a);if(w!==1||h!==1)c.scale(w,h)
  }
  function end(){c.restore()}
  function tile(id,x,y,w,h,paint){
    if(typeof document==='undefined')return paint();
    let e=tiles.get(id);
    if(!e){
      const k=2.5,cv=document.createElement('canvas');
      cv.width=Math.ceil(w*k);cv.height=Math.ceil(h*k);
      const g=cv.getContext('2d');if(!g)return paint();
      const sz=cv.width*cv.height;
      while(pixels+sz>3200000 && tiles.size){
        const key=tiles.keys().next().value; pixels-=tiles.get(key).sz;tiles.delete(key)
      }
      g.scale(k,k);g.translate(-x,-y);g.lineJoin=g.lineCap='round';
      const main=c;c=g;try{paint()}finally{c=main}
      e={cv,sz};tiles.set(id,e);pixels+=sz;
    }
    c.drawImage(e.cv,x,y,w,h)
  }
  function star(x,y,r,col=yellow){
    at(x,y,0,r);
    p('M0 -1L.21 -.18L.86 0L.21 .19L0 1L-.21 .19L-.86 0L-.21 -.18Z',col);end()
  }
  function gem(x,y,r,col,glint=white){
    at(x,y,0,r);
    p('M0 -1.42L1 0L0 1.42L-1 0Z',gold,.24);
    p('M0 -.91L.62 0L0 .91L-.62 0Z',col,.13);
    p('M0 -.74L-.03 -.06L-.52 0Z',glint); end()
  }
  function halo(x,y,r,col,k=.5){
    if(typeof FX!=='undefined'&&FX.low)return;
    const g=c.createRadialGradient(x,y,1,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col+'00');
    c.save();c.globalAlpha*=k;oval(x,y,r,r,g);c.restore()
  }
  function fire(x,y,k,t,col=amber,light=yellow){
    at(x,y,.15*sin(5*t),k,k*(1+.14*sin(8*t)));
    p('M-7 1Q-13 -9 -8 -15L-5 -10Q-7 -20 2 -27Q-1 -19 5 -13L8 -17Q13 -9 7 -2Q1 4 -7 1Z',col,1.45);
    p('M-4 0Q-7 -3 -5 -9L-2 -6L1 -17Q2 -9 6 -6Q7 1 -4 0Z',light);end()
  }
  function talons(x,y,k,shade=bone){
    at(x,y,0,k);
    for(let j=-1;j<2;j++){
      at(j*7,1-abs(j)*2,j*.16);
      p('M-4 -4L2 -5Q7 2 4 10Q1 4 -5 3Z',shade,1.6);
      p('M-2 -2L2 -3L4 5L1 1Z',ivory);end()
    }end()
  }
  function bat(t){
    for(const i of pairs){
      at(4*i,-20,i*sin(t*12)*.17,i,1);
      p('M-2 3L7 -11L15 -17L14 -12Q21 -13 25 -6Q15 -7 15 3Q9 0 5 8L1 5Z',rust,1.7);
      p('M0 1L11 -12L9 -7L16 -10L11 -6L14 0L9 -4L4 2Z',red);
      p('M-1 2L9 -6L12 -12M9 -6L14 1',null,1.2);end()
    }
    p('M0 -10L-7 -16L-8 -29L-2 -25H2L8 -30L7 -17Z',coal,1.6);
    p('M-5 -23L-1 -22L-2 -20L-4 -20ZM5 -23L1 -22L2 -20L4 -20Z',yellow);
    p('M-4 -18L-2 -15L-1 -18ZM1 -18L2 -15L4 -18Z',ivory)
  }
  function coffin(){
    tile('coffin',-18,-49,36,50,()=>{
      p('M-10 -1L-16 -34L-8 -47H8L16 -34L10 -1Z',iron,1.8);
      p('M-8 -5L-13 -34L-7 -43H7L13 -34L8 -5Z',coal,1.3,gold);
      p('M-6 -7L-11 -33L-6 -40H6L11 -33L6 -7Z',rust);
      p('M-6 -7L-11 -33L-6 -40H6L8 -36H-4L-7 -30Z','#a34450');
      p('M-2 -36H2V-30H8V-26H2V-12L0 -8L-2 -12V-26H-8V-30H-2Z',gold,1.2);
      gem(0,-28,3.3,red);
      p('M-9 -4H9M-13 -36L-8 -42M13 -36L8 -42',null,1.1,ivory)
    })
  }

  // 蚀月狼。前爪蓄力、后腿蹬地、尾焰沿脊线翻卷。
  function wolf(t,m,bite,leap,pup){
    const step=m*sin(t*11), bob=sin(3*t)*1.4-abs(step)*3;
    const mid=pup?'#826b71':'#596891',hi=pup?'#cab3a6':'#b1d7ec',snow=pup?'#ffdfb6':'#e2f8ff';
    at(-49,-57+bob,.14*sin(3*t)+.2*leap);
    tile('wolfTail'+pup,-57,-41,65,68,()=>{
      p('M5 -6Q-22 -1 -30 -18L-27 -14L-33 -36L-41 -23L-50 -29Q-55 -14 -47 1L-53 -2Q-50 15 -31 18L-38 22Q-10 25 6 9Z',mid,2.8);
      p('M-6 1Q-28 0 -31 -17L-34 -30L-40 -16L-46 -24Q-51 -6 -37 4L-45 3Q-34 14 -20 9L-26 5Z',hi);
      p('M-47 -21L-41 -10L-35 -22L-33 -9L-39 -3Z',snow);
      p('M-48 5L-36 14L-27 16L-34 19L-8 15L-1 9L-17 12L-11 7L-28 12Z',iron)
    });end();
    function leg(x,y,rear,j){
      at(x,y,rear?.05*step*j:.09*step*j);
      const v=step*j;
      at(0,-max(0,v)*7,v*.16+(rear?.19:-.29)*leap);
      tile('wolfLeg'+pup+rear+j,-22,-10,52,63,()=>{
        p(rear?'M-16 -6L9 -8L18 8L5 21L-6 27L-2 37L11 40L15 48H-10L-19 25L-10 16L-17 12Z':'M-12 -9L11 -7L7 10L12 7L6 21L7 36L22 40L25 47L1 48L-4 26L-11 19L-8 11L-13 14Z',j<0?iron:mid,2.6);
        p(rear?'M-11 -3L8 0L8 11L-7 21L-4 12L-10 12Z M-16 25L-8 24L-4 39L-10 38Z':'M-8 -5L8 -3L1 14L7 13L1 22L3 39L-1 35L-5 16L-8 14L-4 10Z',j<0?steel:hi);
        at(rear?2:13,43);p('M-10 -3L-3 -6L7 -3L11 3H-7Z',hi,1.4);
        p('M-5 3V-1M1 3V-2M7 2L6 -1',null,1.6);end()
      });end();end()
    }
    leg(-25,-54,true,-1);leg(44,-53,false,-1);
    at(0,bob+leap*3);
    tile('wolfChest'+pup,-72,-119,135,94,()=>{
      p('M-69 -60L-50 -78L-33 -81L-12 -80L13 -96L5 -96L27 -110L48 -112L58 -75L54 -49L44 -31L37 -41L27 -30L15 -41L16 -34L0 -43L-25 -46L-46 -31L-57 -42L-63 -37L-62 -55Z',mid,3);
      p('M-59 -59L-42 -66L-36 -65L-47 -57L-25 -63L-12 -62L27 -84L19 -60L12 -61L25 -42L-1 -50L-21 -50L-35 -43L-50 -38L-45 -49L-56 -45Z',iron);
      p('M-62 -63L-45 -76L-12 -75L14 -91L16 -84L5 -73L-5 -69L-1 -65L-17 -69L-35 -70L-28 -74Z',hi);
      p('M31 -109L17 -95L27 -98L-2 -79L15 -82L-11 -64L10 -67L-1 -54L16 -59L11 -50L21 -52L28 -37L37 -50L45 -39L54 -56L60 -83L46 -106Z',hi,2.3);
      p('M26 -98L13 -87L26 -91L7 -75L29 -78L10 -66L25 -68L21 -58L34 -68L34 -56L48 -70L44 -98Z',snow);
      p('M13 -72L26 -80L33 -79L21 -73L36 -75L21 -64L27 -72Z M28 -53L38 -67L40 -58L56 -73L49 -52L43 -46L39 -54L30 -44Z',mid);
      p('M19 -88L29 -79L38 -64L55 -61L54 -53L34 -59L25 -73L14 -85Z',bronze,2);
      p('M17 -86L28 -76L36 -62L53 -57',null,2.2,gold);gem(42,-59,7,cyan)
    });
    at(55+leap*7,-88+leap*4,.04*sin(2*t)+bite*.13);
    at(8,15,.48*bite);
    p('M-1 5L35 1L32 15L16 17L-1 11Z',iron,2.5);
    p('M10 7L17 -1L19 6L27 -1L29 6L34 5L27 12Z',ivory,1.4);end();
    tile('wolfHead'+pup,-32,-40,84,74,()=>{
      p('M7 -18L20 -35L24 -14L36 -7L34 1L46 7L43 19L29 25L10 21L9 29L-5 23L-15 20L-27 8L-16 9L-25 -4L-12 -6L-21 -35L1 -24Z',mid,2.7);
      p('M-16 -29L-5 -19L-1 -7L-11 -11Z M12 -18L18 -29L19 -17Z',iron);
      p('M-19 -1L-3 -7L7 -20L16 -12L24 -11L29 -5L18 -5L30 5L39 8L40 16L18 16L6 8L8 20L-8 14L-2 11L-18 6L-9 4Z',hi);
      p('M-13 -1L-4 -3L-9 1L3 1L0 5L-10 2ZM9 -16L16 -10L11 -8L18 -2L6 -6Z M20 9L33 8L39 15L24 15Z',snow);
      p('M-1 -9L21 -1L24 5L14 9L0 2L9 2Z M23 -5L29 -10L33 -6L30 1Z M32 8L43 5L48 10L45 16L39 15Z',ink);
      p('M7 -4L20 0L18 5L13 4ZM27 -5L32 -7L31 -3Z',yellow);oval(16,1,.9,3,ink);
      p('M37 8L44 7L41 10Z',edge);
      p('M8 13L20 14L30 18L42 17L38 23L34 22L30 31L26 22L20 22L17 26L13 19Z',ivory,1.7);
      p('M-12 -3L-3 -4L-8 2L0 4L-10 7L-14 1Z',cyan,1.5)
    });end();end();
    leg(-48,-48,true,1);leg(22,-49,false,1);
    if(!pup){at(-21,-89+bob,.2*sin(t*2));
      p('M3 -19A17 17 0 1 0 12 10A16 16 0 0 1 3 -19Z',yellow,1.9);
      star(6,-4,5+1.4*sin(t*3)+1.5*bite,cyan);
      at(-6,12,.27*sin(3*t)+.26*step+.24*leap);
      p('M0 0L0 14M-5 5L0 9L5 5',null,1.8,gold);
      gem(0,16,4.7,cyan);end();end()}
  }

  function wing(type){
    const skin=['#2d504e','#544978','#682a43','#35466e','#95293b'][type],shine=['#739d8f',lilac,red,'#5676ad','#ef6b4f'][type];
    tile('wing'+type,-11,-81,109,119,()=>{
      p('M-6 14L4 -26L38 -62L46 -77L47 -64L75 -65L89 -56L78 -56L94 -25Q59 -39 59 2Q33 -19 21 20Q6 16 -2 33Z',skin,3.2);
      p('M13 -25L41 -52L18 0L17 -13L8 0ZM44 -48L53 -12L42 -24L39 -14L32 -11Z M51 -52L72 -49L85 -34L67 -41L62 -35Z',shine);
      p('M-3 8L8 -30L36 -58L45 -74L44 -58L67 -62L86 -56L54 -54L66 -45L84 -35L56 -42L58 -5L46 -37L45 -46L23 12L35 -34L37 -44L16 -25Z',iron,2.1);
      p('M2 -8L9 -27L35 -51L15 -26Z M45 -68L44 -59L39 -56Z M51 -56L69 -60L80 -57Z M40 -51L34 -25L44 -47ZM49 -47L55 -42L55 -26Z',type===4?gold:edge);
      p('M31 -54L41 -61L51 -57L49 -46L41 -42L33 -46Z',steel,1.8);
      gem(41,-53,4,type<=1?mint:amber)
    })
  }
  function gargoyle(t,m,bite,pose,twin,broken){
    const stone=pose==='stone',fly=pose==='dive',bob=stone?0:sin(t*2.7)*2,tilt=fly?.14:0;
    const dark=stone?'#464553':twin?'#493c5e':'#28484b',mid=stone?'#7d7c85':twin?'#796392':'#4c7572',hi=stone?'#bbb3ad':twin?'#b09abc':'#86b5a2',clr=stone?yellow:twin?'#e4abff':mint;
    at(0,bob-5*tilt,tilt);
    for(const j of pairs){
      if(broken?.wing&&j===1)continue;
      at(j*15,-62,j*(stone?.46:.16+.07*sin(3*t)-tilt),j*(stone?.54:.77),.82);
      wing(twin?1:0);end()
    }
    tile('perch'+mid+(broken?.leg?'broken':''),-56,-81,113,85,()=>{
      for(const j of pairs){
        if(broken?.leg&&j===1)continue;
        at(0,0,0,j,1);
        p('M1 -12L16 -29L15 -40L33 -48L44 -40L44 -30L31 -17L45 -18L52 -7L44 -1L22 -4L6 -2Z',mid,2.8);
        p('M18 -36L30 -43L40 -38L31 -31L23 -19Z M29 -11L40 -16L47 -9L35 -9Z',hi);
        p('M15 -19L39 -33L30 -20L28 -12L12 -6Z',dark);talons(35,-8, .81,hi);end()
      }
      p('M-30 -51L-21 -74L25 -72L34 -57L24 -36L17 -12L0 -6L-18 -15L-21 -35Z',dark,2.7);
      for(const j of pairs){
        at(0,0,0,j,1);
        p('M0 -53L20 -62L27 -44L17 -37L0 -39Z M2 -35L18 -32L14 -24L1 -25Z M1 -23L13 -20L8 -14L2 -13Z',mid,1.8);
        p('M3 -45L20 -50L16 -43Z M4 -32L12 -29L4 -29Z',hi);end()
      }
      gem(0,-43,6,clr)
    });
    for(const j of pairs){
      at(j*23,-58,j*(stone?.67:.19-bite*.43+.06*sin(t*3+j)),j,1);
      tile('garm'+mid,-19,-26,47,84,()=>{
        p('M-10 5L4 -8L16 -3L13 12L21 34L19 42L3 42L1 25L-7 20Z',mid,2.6);
        p('M-1 14L6 2L11 16L19 34L10 30L6 37L4 18Z',hi);
        p('M-11 7L-16 -5L-6 -14L3 -11L16 -20L15 -5L25 -7L16 4L7 12Z',dark,2.6);
        p('M-11 -5L-4 -10L4 -7L12 -13L10 -5L17 -3L10 4L0 0L-4 4Z',hi);
        p('M1 30L19 27L23 33L4 37Z',bronze,1.6);
        p('M2 31L17 29L15 32L5 34Z',gold);talons(10,43,1,hi)
      });end()
    }
    at(4+bite*6,-79+bob+bite*7,stone?.18:0);
    tile('ghead'+mid+(broken?.horn?'broken':''),-48,-45,98,82,()=>{
      for(const j of pairs){if(broken?.horn&&j===1)continue;at(0,0,0,j,1);
        p('M10 -11L19 -28L36 -40L31 -23L26 -9L44 -17L39 -2L30 5L34 11L18 21L0 24V-14Z',mid,2.5);
        p('M13 -12L21 -24L32 -34L26 -20L20 -12Z M25 -2L40 -13L33 -1L20 6Z',hi);
        p('M10 -21L14 -14L5 -9L7 8L19 15L3 22L0 0Z',dark);end()}
      p('M-21 -13L-7 -24L10 -22L24 -11L21 9L25 21L11 29L-6 28L-19 19L-16 8L-24 3Z',mid,2.6);
      p('M-17 -9L-5 -20L8 -19L-1 -13L2 -6L-6 -3L-10 -9ZM9 -11L15 -16L21 -11L17 -6L12 -5Z',hi);
      p('M-19 -4L0 1L6 -4L18 -5L24 -9L18 6L10 9L0 6L-8 9L-14 6Z',ink);
      p('M-13 0L-3 3L-9 6ZM12 3L21 -2L17 5Z',clr);
      p('M0 9L6 -3L10 5L15 10L10 14L3 12Z',hi,1.6);
      p('M-11 12L-1 15L16 14L20 11L17 23L-3 24L-10 19Z',ink);
      p('M-9 13L-4 15L-7 20ZM12 15L17 13L16 20ZM-5 22L0 18L2 22ZM5 22L7 19L10 22Z',ivory);
      p('M-13 17L-7 22L6 25L18 22L12 27L-4 26Z',hi)
    });
    if(stone)p('M-10 -17L-2 -11L-5 -7L1 -3M24 2L14 9L17 13L10 18',null,1.8,yellow);
    else {
      p('M-12 -14L-5 -10L2 -13L9 -11L14 -15M-5 -10L1 -6L9 -11',null,1.5,dark);
      gem(2,-13,4.6,clr);star(2,-14,2.6+sin(4*t)+2*bite,white)
    }
    if(bite>.22)halo(4,18,10,clr,bite*.75);
    end();end()
  }

  // 宫廷衣甲。立领、袖子和头部各自有支点。
  function mantle(type,t,v){
    const dark=type===0?'#5b1b30':type===1?'#212e53':'#371e48',mid=type===0?red:type===1?'#495d99':'#713485',hi=type===0?'#f3634d':type===1?ice:lilac;
    for(const j of pairs){
      at(0,-87,j*(.035*sin(t*2+j)+.08*v),j,1);
      tile('mantle'+type,-5,-37,88,124,()=>{
        p('M0 1Q33 -29 72 -31L42 -3Q52 40 79 66Q58 62 56 77L44 68L36 81L14 70L0 80Z',dark,3.1);
        p('M1 1L50 -20L26 -2L34 7Q43 41 65 60L55 57L57 68L43 60L28 31L33 63L40 73L25 65L20 42L14 54Z',mid);
        p('M32 9L39 10L45 30L61 54L48 42Z M30 -15L56 -24L69 -29L46 -17L20 -6Z',hi);
        p('M2 1L50 -18L35 -3L40 15L27 -2L37 -11L13 4L9 23Z',ink);
        p('M39 68L44 63L54 70L61 63L72 63',null,2,type===1?ice:gold)
      });end()
    }
  }
  function claw(x,y,a,k,vamp=false){
    at(x,y,a,k,abs(k));
    p('M-8 -5L-6 -13L-2 -14L-2 -6L2 -7L5 -18L8 -19L8 -6L13 -16L16 -15L13 -3L18 -8L20 -5L14 6L4 10L-7 7Z',vamp?'#e9ccb2':'#a1bed6',1.9);
    p('M-6 -4L1 -2L6 -5L12 0L6 5L-4 3Z',vamp?'#a27279':steel); end()
  }
  function count(t,bite,cast){
    const bob=1.5*sin(t*2.8);
    mantle(0,t,cast);
    for(const j of pairs){
      at(j*10,-44,0,j,1);
      tile('countBoot',-13,-7,35,54,()=>{
        p('M-11 -3L9 0L6 30L19 36L20 42L-5 42L-8 27Z',coal,2.5);
        p('M-6 11L5 13L4 28L14 35L4 34L-2 28Z',steel);p('M-8 15L6 14L6 19L-7 18Z',gold,1.4)
      });end()
    }
    at(0,bob);
    tile('vampire',-49,-117,94,91,()=>{
      p('M-40 -109L-11 -100L4 -88L20 -100L41 -111L32 -85L25 -78L15 -49L31 -30L7 -41L1 -32L-9 -41L-33 -32L-17 -52L-35 -79Z',coal,2.7);
      p('M-35 -105L-12 -91L-21 -85L-21 -81L-30 -91Z M22 -87L36 -103L32 -93L26 -83Z',red);
      p('M-29 -80L-14 -80L-3 -66L-8 -53L-17 -55L-15 -60Z M11 -55L13 -69L28 -79L19 -62L15 -55Z',steel);
      p('M-10 -83H20L5 -50Z',ivory,1.8);
      p('M-7 -74L2 -68L-4 -65L8 -61L14 -69L9 -68L17 -75L5 -73Z',bone);
      p('M-18 -51L11 -47L18 -52L21 -46L10 -40L-18 -44Z',rust,2);
      p('M-28 -78L-14 -65L-17 -62L0 -49L18 -60L16 -64L30 -80M-17 -46L4 -43L18 -47',null,1.7,gold);
      gem(4,-78,6,red)
    });
    // 猩红胸针与两条垂链，随手臂蓄力拉起。
    for(const j of pairs){
      at(4,-76,0,j,1);
      at(0,0,-cast*.31+.052*sin(t*3+j));
      p('M0 0Q9 17 24 -2M1 3Q11 24 21 2',null,1.3,gold);end();end();
      at(j*24,-78,j*(cast*.73+bite*.38+.10*sin(t*3+j)),j,1);
      p('M-8 0L2 -6L13 1L17 12L27 6L31 10L26 28L13 31L1 24Z',iron,2.7);
      p('M5 -2L12 11L8 20L20 15L12 27L7 22L1 6Z',steel);
      p('M15 13L27 4L34 13L29 25L22 25Z',red,2);
      p('M22 9L33 23',null,1.8,gold);
      claw(31,9,.33,.92,true);end()
    }
    gem(4,-76,6.6,'#da223d');star(3,-78,2+4*cast,white);
    at(3+bite*5,-104+bob+bite*5,.055*sin(t*2)+bite*.15);
    tile('countHead',-42,-35,83,67,()=>{
      p('M-24 -11L-36 -20L-29 -23L-37 -30L-16 -27L-4 -32L16 -29L25 -19L25 1L33 -6L29 7L18 13L-8 17L-24 10L-36 -8L-25 -5Z',ink,2.4);
      p('M-28 -26L-9 -25L-15 -22L8 -27L18 -25L8 -23L-2 -14L-18 -20L-11 -14L-23 -13Z',steel);
      p('M-13 -12L-6 -21L7 -12L17 -21L22 -12L19 6L14 19L8 25L-5 20L-17 11L-25 10L-34 -4L-20 2Z','#eff0db',2.2);
      p('M-14 -10L-4 -9L-7 6L-2 13L-13 10L-24 7L-28 1L-18 6Z M14 0L20 -3L16 7L11 6Z M1 6L7 1L9 6Z','#a9818c');
      p('M-18 -10L3 -5L6 0L-6 3L-12 -2L-4 -4Z M9 -4L23 -10L17 0L10 1Z',ink);
      p('M-8 -3L1 -2L-4 1ZM12 -2L19 -6L15 -1Z','#ff4f46');
      p('M-6 9L3 10L14 8L11 16L3 17L-2 15Z',rust,1.3);
      p('M-3 10L2 11L0 18ZM8 10L13 9L10 16Z',white);
      p('M-6 18L5 21L12 19L6 28Z',ink);
      gem(-21,10,2.6,red)
    });end();
    if(cast||bite>.1){
      for(const j of pairs)star(7+j*10,-106+bob+5*bite,2.3+1.1*sin(7*t),'#ff614e')
    }
    for(const j of pairs){
      const lift=t*3+1.7*j;
      at(j*(56+5*sin(lift)),-91+12*cos(lift),sin(lift)*.28,-j*.56,.56);
      bat(t+j);end()
    }end()
  }
  
  // 女巫靠镜片折光，三位歌者错开半拍吸气。
  function voices(t,id,cast,bite){
    const witch=id==='nt_witch',solo=id==='nt_choir';
    const body=(j,size)=>{
      const key=witch?'mirror':j===0?'song':'chorus';
      const dark=witch?'#392755':j===0?'#213462':'#1c4c64',mid=witch?'#85479d':j===0?'#4267a3':'#457f8f',light=witch?'#f0bfff':j===0?'#87eeed':'#81cdde';
      const bob=sin(t*2.4+j)*2.4, note=cast*(.5+.5*cos(t*6-j*2));
      at(j*57,-abs(j)*22+bob-3*note,-j*.15,size);
      tile(key+'shroud',-49,-132,98,127,()=>{
        p('M0 -128L18 -115L24 -103L23 -82L35 -57L26 -61L31 -40L46 -21L30 -29L32 -9L10 -19L-3 -8L-19 -14L-28 -7L-27 -25L-44 -12L-34 -40L-37 -35L-24 -77L-24 -106L-13 -120Z',dark,2.7);
        for(const i of pairs){at(0,0,0,i,1);
          p('M2 -122L14 -114L20 -102L19 -84L27 -66L18 -71L20 -52L14 -61L9 -80L7 -99L0 -107Z M15 -54L27 -33L22 -36L25 -21L17 -26L13 -37Z',mid);
          p('M3 -118L18 -102L12 -104L17 -91L9 -101ZM22 -40L33 -29L24 -35L30 -20Z',light);
          end()}
        p('M-9 -89L9 -89L21 -72L12 -57L26 -19L17 -24L0 -8L-15 -20L-22 -13L-14 -37L-9 -57L-22 -72Z',mid,2.1);
        p('M-14 -78L0 -73L17 -79L9 -60L4 -64L13 -27L6 -32L-1 -13L-9 -26L-2 -55L-13 -38L-8 -61Z',dark);
        p('M-14 -76L-6 -64L4 -67L1 -57L6 -53L-5 -54L-10 -64ZM15 -72L9 -64L10 -58L6 -66Z M-4 -47L-10 -24L-5 -30L-3 -17L0 -30L-3 -27Z',light);
        p('M-16 -81L0 -72L16 -81M-10 -58L0 -53L10 -58',null,2,witch?gold:ice);
        gem(0,-72,5,witch?'#c53776':cyan)
      });
      for(const i of pairs){
        at(i*15,-76,i*(-.19+note*.42+.14*bite),i,1);
        p('M-4 0L7 -6L20 6L28 -5L39 2L34 19L38 33L25 28L21 42L7 23L3 9Z',mid,2.4);
        p('M1 0L8 -2L20 11L27 1L36 1L28 17L31 25L18 18L17 25L10 17Z',dark);
        p('M8 4L21 16L24 9L22 19L17 17L20 29L14 18Z M29 2L35 4L28 10Z',light);
        claw(32,0,.74,.73);
        if(witch||cast){at(34,-18+bob,t*.36+i);
          p('M0 -13L6 0L0 13L-6 0Z',light,1.7);p('M0 -10L4 0L0 5Z',white);end()}
        end()
      }
      at(witch?4:0,-100+1.4*sin(t*3+j)+3*bite,-.09*j-.14*cast);
      tile(key+'mask',-39,-41,78,69,()=>{
        p('M-20 -9L-12 -19H9L21 -9L13 9L2 23L-3 23L-14 13Z',witch?'#f3d1ca':'#d5f7fa',2.4);
        p('M-16 -5L-10 -10L-1 -5L-6 5L1 11L-1 18L-12 10ZM10 -9L15 -3L11 10L7 8Z',witch?'#b880a5':'#819cd4');
        p('M-19 -5L-4 0L-3 4L-12 3L-13 0L-17 1ZM3 0L19 -6L15 1L11 3L4 5Z',ink);
        p('M-11 0L-6 1L-7 3ZM6 1L14 -1L10 2Z',witch?'#ffe35a':mid);
        for(const i of pairs){
          at(0,0,0,i,1);
          p('M0 -9L8 -17L17 -12L19 -5L17 4L13 7L24 15L17 18L27 23L21 12L26 12L21 4L26 -6L18 -19L0 -27Z',dark,1.9);
          p('M4 -14L14 -14L19 -9L16 -7L21 -3L20 6L24 10L19 8L20 11L15 6L17 1L13 3L16 -8Z',light);end()
        }
        if(witch){
          p('M-32 -36L-14 -25L-12 -34L0 -22L13 -35L15 -26L31 -36L26 -20L18 -16L1 -7L-20 -15L-28 -22Z',mid,2.4);
          p('M-28 -30L-15 -19L-12 -25L0 -14L13 -27L17 -21L27 -31L21 -18L0 -9L-22 -17Z',gold);
          p('M-6 11L7 9L3 13L0 14Z',rust);gem(0,-15,6,red)
        }else{
          p('M-29 -21L-16 -17L-9 -28L0 -34L13 -26L17 -16L29 -22L18 -8L0 -13L-16 -9Z',mid,2.2);
          p('M-21 -16L-14 -14L0 -27L14 -14L20 -16L14 -11L0 -18L-14 -11Z',light);
          gem(0,-17,5,cyan)
        }
      });
      if(!witch)oval(0,12,3.2,2.3+note*4,ink,1,light);
      end();end()
    };
    if(witch){
      at(0,-72,0,1,.9);
      oval(0,0,65,72,'#302346',3);
      oval(0,0,61,68,'#486398',2,gold);
      oval(0,0,55,61,'#292e59',1.7,ice);
      for(const j of pairs){
        at(0,0,0,j,1);
        p('M23 -52L37 -42L48 -27L31 -21L37 -34L17 -22L24 -41Z M32 2L54 -21L57 -2L41 16L49 5L26 21Z','#526bb0');
        p('M18 -6L47 -23L43 -39L56 -46M42 -20L55 -14M21 30L40 43L53 26',null,1.3,ice);
        end()
      }
      for(let j=0;j<8;j++){at(0,0,t*.21+j*PI*.25);gem(0,-65,4,lilac);end()}
      end();
      for(let j=0;j<6;j++){
        const a=t*.28+j*PI/3;
        at(76*cos(a),-74+54*sin(a),a+.2);
        p('M-6 -6L5 -12L8 4L-4 13Z','#7986ba',1.7);
        p('M-4 -3L4 -9L5 -5L-2 6Z',ice);
        const glint=sin(t*3+j*PI/3);
        if(glint>.35)star(1,-4,glint*(5+2*cast),white);
        end()
      }
    }
    if(!solo&&!witch){
      body(-1,.71);body(1,.71);
      for(const j of pairs){
        const v=(t*.46+(j+1)*.25)%1;
        at(j*(46+9*sin(v*PI)),-111-25*v,.28*j,.78+.18*cast);
        c.globalAlpha*=sin(v*PI)*(.76+.24*cast);
        p('M-2 2V-11L7 -8L9 -2L1 -6V4Z',ice,1.4);oval(-4,3,5,3.4,cyan,1.5);end()
      }
    }
    body(0,solo?.41:1)
  }

  
  function helm(t,head,king=false){
    if(head)fire(0,-6,1.23,t,'#44ced7','#e1ffdd');
    tile(king?'kingmask':'helm',-39,-30,80,61,()=>{
      for(const j of pairs){at(0,0,0,j,1);
        p('M14 -8L34 -24L30 -8L35 -11L33 0L23 12L13 17Z',king?bronze:steel,2.4);
        p('M18 -5L30 -17L23 -2L31 -6L20 6Z',king?yellow:edge);end()
      }
      p('M-21 -12L-11 -21L0 -24L12 -20L21 -11L18 10L9 21L-1 27L-11 19L-19 10Z',iron,2.5);
      p('M-16 -12L-6 -17L-3 -9L0 -20L7 -9L11 -15L16 -6L6 -4L4 9L-1 16L-8 7L-13 7Z',steel);
      p('M-18 -8L0 -2L20 -9L17 0L8 7L-1 4L-9 7L-16 0Z',black,1.6);
      p('M-14 -4L-4 0L-6 4L-11 2ZM5 0L15 -5L12 2L7 4Z',king?amber:mint);
      p('M-18 1L-8 7L0 5L7 8L17 0L12 13L1 23L-13 13Z',king?bronze:steel,1.6);
      p('M-14 6L-8 10L-8 13ZM-5 9L-1 8V19L-4 16ZM4 9L9 10L3 15Z',ink);
      p('M-5 -12L1 -15L5 -10L0 6Z',king?gold:edge,1.5)
    })
  }
  function blade(x,y,a,k,col){
    at(x,y,a,k);
    tile('blade'+col,-22,-94,45,118,()=>{
      p('M-3 21L-3 -19H4V19Z',bronze,2);
      p('M-8 -18L-11 -61L-6 -58L0 -91L7 -61L12 -66L8 -16L0 -9Z',steel,2.7);
      p('M-6 -19L-8 -55L-3 -50L0 -80L1 -26L7 -51L6 -24L0 -17Z',col);
      p('M-3 -39L1 -53L4 -44L2 -30Z',white);
      p('M-19 -28L-10 -20L-1 -23L11 -20L20 -29L16 -15L4 -10L0 -6L-4 -10L-16 -15Z',gold,2.2);
      p('M-13 -17L-3 -16L-8 -12L-14 -14ZM5 -15L13 -18L10 -13Z',bronze);
      gem(0,-15,6,red);gem(0,18,4,gold)
    });end()
  }
  function king(t,bite,cast,guard,stride=0){
    if(guard){c.scale(.36,.415)}
    const bob=sin(t*2.6)*1.7;
    if(!guard)mantle(2,t,cast);
    const swing=sin(stride);
    for(const j of pairs){
      const lift=max(0,j*swing);
      at(-j*lift*3,-lift*11,j*lift*.05,j,1);
      tile('regalBoot',-1,-64,53,67,()=>{
        p('M7 -49L26 -59L30 -29L35 -14L47 -8L47 -2L13 -2L5 -18Z',iron,2.5);
        p('M12 -29L29 -28L30 -20L17 -19L21 -14L16 -9Z M19 -7L35 -11L43 -5Z',steel);
        p('M10 -40L22 -45L32 -33L18 -20L7 -30Z',gold,2.4);
        p('M12 -36L21 -40L27 -33L18 -24Z',bronze)
      });end()
    }
    c.translate(2.9*swing,-2.6*swing*swing);
    tile('regalia',-51,-103,102,106,()=>{
      p('M-24 -94L23 -95L38 -83L25 -55L35 -36L19 -41L0 -21L-18 -42L-33 -35L-23 -54L-33 -84Z',coal,2.9);
      for(const j of pairs){
        at(0,0,0,j,1);
        p('M1 -89L29 -86L19 -58L0 -55Z',steel,2);
        p('M0 -89L30 -95L17 -80L26 -83L18 -71L0 -58Z',bronze,2);
        p('M0 -79L23 -88L12 -76L19 -78L1 -63Z M0 -62L21 -68L21 -63L1 -56Z M2 -49L14 -46L2 -32Z',gold);
        p('M5 -78L18 -84L6 -74ZM12 -54L25 -58L24 -51L12 -50Z',yellow);
        end()
      }
      gem(0,-67,11,'#c24ac7');gem(0,-48,5,red)
    });
    at(0,bob);
    for(const j of pairs){
      at(30*j,-85,j*(.04*sin(t*2+j)-.19+.46*bite+.47*cast),j,1);
      if(j===-1)blade(27,30,.61+.28*bite,.96,guard?edge:'#e0a1ff');
      tile('regalPlate',-20,-29,62,74,()=>{
        p('M-2 4L16 -8L25 13L35 16L35 32L22 42L6 33L4 23Z',steel,2.7);
        p('M-15 -2L-12 -21L-3 -16L17 -19L26 -25L25 -12L36 0L27 0L30 12L14 17L-6 12Z',bronze,2.6);
        p('M-12 -14L-5 -12L15 -16L22 -19L19 -10L26 -5L11 -9L0 -4L8 1L16 0L11 6L23 6L14 12L-3 7Z',gold);
        p('M-9 -10L4 -10L-5 -4Z M13 -10L18 -15L21 -9Z',yellow);gem(8,-4,5,red);
        p('M9 22L31 15L37 23L30 36L14 35L8 30Z',iron,1.9);
        p('M14 28L18 34M20 26L24 34M26 24L30 31',null,2.3,edge)
      });
      if(j===1){
        if(guard){
          p('M-23 13L1 -2L32 9L32 43L6 72L-20 47Z',steel,3.3);
          p('M-18 16L0 6L26 14V41L6 61L-14 43Z',iron,2.2,gold);gem(4,31,12,cyan)
        }else{
          at(34,13,bob*.2);oval(0,0,11,11,'#782591',2.8);star(0,0,9,white);halo(0,0,cast?35:18,'#fa78ef',.6);end()
        }
      }end()
    }
    at(0,-105+bite*4,-.08,1.09);helm(t,false,!guard);end();
    if(!guard){
      at(0,-123+2*bob-4*cast,.08*sin(t*2.6));
      tile('crown',-40,-37,82,53,()=>{
        p('M-36 -23L-20 -11L-18 -27L-9 -17L0 -35L10 -17L19 -25L20 -10L37 -21L25 7L0 14L-26 7Z',bronze,3);
        p('M-31 -17L-17 -5L-17 -19L-8 -7L0 -29L7 -9L17 -20L18 -5L30 -14L22 1L0 10L-23 3Z',gold);
        p('M-26 -11L-16 -3L-16 -1L-21 -2ZM0 -25L2 -18L-6 -5Z M21 -1L29 -11L24 -1Z',yellow);gem(0,-3,8,'#d0487b')
      });
      for(const j of pairs){
        at(j*(42+4*cast),-9+5*sin(2.7*t+j),.33*j);
        p('M-4 -3L0 -15L4 -3L0 8Z',gold,1.7);p('M0 -10L2 -3L0 4L-2 -3Z','#cd3793');end()
      }
      star(-1,-6,3+1.25*sin(3*t)+3*cast,ivory);
      end()
    }end()
  }

  
  // 永夜黑龙。左右翼分别从肩胛发力，额角与鼻梁形成完整的正面轮廓。
  // 龙心一直钉在胸口，张颌与收放前爪都不影响它的瞄准点。
  function dragon(t,bite,pose,husk){
    if(husk)c.scale(.238,.286);
    const high=pose==='fly', fireUp=pose==='rage'||pose==='heart', breath=pose==='breath',open=pose==='heart';
    const b=sin(t*2.15),thrust=breath?.84+.12*b:max(.04+.04*b,bite),flap=sin(t*(high?5.8:1.95)),rise=high?12+6*flap:0;
    if(husk)c.translate(0,-3);
    // 胸甲、大翼与颈刺。两侧的翼尖服从当前镜头，不叠在脚下。
    for(const j of pairs){
      at(40*j,-60-rise,j*((high?-.03:.09)+flap*(high?.19:.052)),j*(high?1.15:1.1),1.13);
      wing(fireUp?4:3);end();
    }
    at(0,-rise);
    tile('nightSpine'+fireUp,-107,-118,214,123,()=>{
      p('M-47 -115L47 -115L62 -90L79 -61L90 -44L80 -18L45 -10L21 -9L4 -2L-16 -6L-46 -12L-87 -17L-90 -54L-61 -88Z',iron,3.4);
      for(const j of pairs){
        at(0,0,0,j,1);
        p('M9 -59L39 -85L82 -113L74 -86L99 -94L83 -66L101 -66L88 -37L70 -17L34 -8L11 -26Z',coal,3);
        p('M19 -52L43 -76L75 -103L61 -80L92 -90L70 -62L89 -64L77 -40L47 -24L24 -22L39 -35L31 -31L50 -51L38 -48Z',steel);
        p('M44 -64L69 -96L57 -74L77 -82L58 -66L65 -68L51 -53L73 -57L48 -41L55 -49L36 -44Z',edge);
        p('M33 -38L61 -61L59 -49L88 -60L73 -44L60 -38L69 -39L39 -21L28 -21L43 -32Z',fireUp?red:'#40528c');
        p('M40 -30L61 -49L57 -42L75 -51L58 -37L59 -35Z',fireUp?amber:'#94aeed');
        p('M12 -41L33 -26L29 -17L39 -16L26 -10L0 -3L4 -21Z',steel,2.2);
        p('M8 -38L28 -28L22 -18L27 -15L9 -7L16 -14L10 -21L19 -27Z',iron);
        end()
      }
      p('M-23 -47L0 -53L24 -46L25 -27L14 -11L0 -5L-15 -11L-26 -24Z',black,2.8);
      p('M-24 -40L-18 -16L0 -6L21 -16L25 -36L14 -23L4 -21L0 -13L-8 -20L-17 -23Z',bronze);
      p('M-19 -25L-15 -17L0 -9L18 -18L21 -29L13 -18L0 -14L-8 -18Z',gold)
    });
    for(const j of pairs){
      const move=sin(t*2.1+j);
      at(j*68,-41+move*1.5-rise*.08,-j*.13,j,1);
      tile('dragonFoot',-30,-28,78,78,()=>{
        p('M-21 -4L-12 -16L11 -23L27 -4L42 19L38 31L13 36L-22 25L-27 12Z',iron,3.4);
        p('M-21 -5L-8 -13L9 -21L21 -6L14 -4L31 6L21 8L37 17L23 24L0 20L-16 24L-19 13L-10 5Z',steel);
        p('M-12 -4L7 -15L-1 -4L10 -5L20 5L12 5L23 12L1 12L-7 17L-6 7L-12 7Z',edge);
        p('M-19 12L-3 5L9 8L24 5L35 13L17 10L10 15L-3 11L-20 17Z',coal);
        for(let i=-1;i<2;i++){
          at(4+i*19,17+abs(i)*3,-i*.12,1,1);
          p('M-12 -3L-1 -9L9 -4L12 6L3 10L-9 6Z',iron,2.1);
          p('M-8 -1L-2 -6L6 -3L8 4L2 2Z',steel);end()
        }
      });
      at(3,25,0,2.65,1.87+thrust*.24);talons(0,0,1);end();end()
    }
    if(open){
      const pulse=1+.08*sin(t*7);
      at(0,-25,0,pulse);
      p('M0 -13Q-13 -27 -18 -9Q-23 2 0 19Q22 1 19 -10Q13 -27 0 -13Z',red,2.5,gold);
      p('M0 -7L10 -13L14 -8L0 13L-14 -5L-11 -14Z',amber);
      star(0,-1,12,white);halo(0,0,39,'#ff793d',.84);end()
    }else gem(0,-24,10,fireUp?red:'#5383d1');
    // 头颈俯冲，开口喷息。第三阶段喉咙变成熔金，最后一击时抬高头露出龙心。
    at(0,-91+b*2+thrust*8-(open?11:0),.027*b);
    for(const j of pairs){
      at(0,0,0,j,1);
      tile('nightHorn',7,-76,81,90,()=>{
        p('M19 -19Q45 -36 51 -47L47 -52L74 -67L64 -47L77 -54L67 -32L53 -23L32 -8Z',bronze,3.1);
        p('M20 -21L53 -44L51 -52L70 -62L60 -45L71 -49L63 -36L38 -17Z',gold);
        p('M65 -57L56 -48L52 -52ZM68 -46L57 -33L49 -34ZM44 -33L29 -19L37 -30Z',ivory);
        p('M31 -15L52 -24L84 -27L70 -12L77 -11L58 1L36 8Z',iron,2.9);
        p('M39 -11L60 -21L76 -24L61 -15L64 -11L51 -8L44 2Z',steel);
        p('M47 -5L63 -18L56 -10Z',gold)
      });end()
    }
    at(0,12,0,1,.71+thrust*.42);
    p('M-39 -4L38 -5L30 25L16 38L0 46L-21 35L-31 24Z',steel,3);
    p('M-34 4L0 9L34 4L24 23L8 34L-11 34L-25 23Z',rust,2.6);
    p('M-23 22L-11 17L-3 19L5 17L23 22L9 33L-10 32Z',red);
    p('M-26 22L-17 26L-9 32L0 35L21 26L8 38L-3 40Z',iron);
    for(const j of pairs){at(0,0,0,j,1);
      p('M5 31L10 20L14 29L21 13L25 23L14 32Z',ivory,1.5);end()}
    if(breath||thrust>.42){fire(0,30,.91,t,amber,ivory);halo(0,14,29,'#ffad4e',.62)}end();
    tile('dragonSkull'+fireUp,-74,-69,149,119,()=>{
      for(const j of pairs){
        at(0,0,0,j,1);
        p('M-1 -35L13 -58L21 -42L37 -55L32 -28L57 -39L50 -17L61 -8L54 -2L70 0L54 14L61 19L39 29L48 36L22 39L-2 27Z',iron,3.1);
        p('M4 -25L12 -51L17 -32L32 -47L26 -23L46 -33L41 -11L56 -7L37 -3L60 4L42 12L51 16L34 20L37 28L21 21L10 12Z',steel);
        p('M15 -14L33 -29L27 -17L49 -28L39 -12L30 -11L30 -6L44 0L31 5L52 10L36 16L29 13L18 21L19 8Z',fireUp?'#ad4651':'#687993');
        p('M8 -22L14 -44L16 -32L22 -36L17 -25L29 -29L18 -18Z M20 -13L35 -24L33 -18L47 -26L31 -12Z M39 6L48 9L35 11M40 19L25 21L34 26Z',fireUp?amber:edge);
        // 遮光骨嵴与金色竖瞳
        p('M6 -2L32 -18L52 -23L41 -8L50 -10L37 4L20 9L11 6Z',ink,1.7);
        p('M12 0L42 -13L32 1L19 5Z',amber,1.4);
        p('M16 0L38 -9L31 -2L23 2Z',yellow);
        p('M24 -4L29 -8L26 1L24 3Z',black);oval(30,-4,1.4,1.4,white);
        p('M11 -7L26 -15L30 -14L45 -20L32 -12L26 -11L14 -5Z',gold);
        p('M30 6L46 -4L33 9L20 12Z',ink);
        p('M11 20L28 14L35 17L25 27L21 22L19 36L12 21Z',ivory,2);
        p('M14 18L21 23L25 18L33 15L36 22L31 30L21 42L24 27L17 32Z',bone,2.1);
        p('M27 20L34 19L30 27L23 36Z',ivory);
        end()
      }
      p('M0 -64L9 -44L8 -35L16 -38L12 -17L21 -19L13 -5L8 7L-9 7L-15 -8L-20 -19L-11 -17L-16 -36L-9 -35L-8 -44Z',iron,2.9);
      p('M0 -56L6 -42L0 -29L-5 -42ZM-11 -29L0 -24L11 -29L5 -17L0 -14L-6 -18ZM-11 -12L0 -7L9 -12L0 4Z',fireUp?red:steel);
      p('M0 -53L0 -34L-3 -43Z M-9 -27L0 -22L9 -26L0 -19Z M-9 -10L0 -4L8 -9L0 0Z',fireUp?yellow:edge);
      p('M-20 10L-11 3L0 5L9 3L21 10L24 18L18 25L0 28L-18 24L-25 18Z',steel,2.7);
      p('M-17 10L-7 7L0 10L9 6L18 10L0 15Z',edge);
      p('M-21 12L-8 15L-5 20L-11 21L-16 18ZM5 20L8 15L22 12L14 20Z',black);
      p('M-14 25L-8 27L-9 34L-2 28L3 28L7 35L10 27L16 25L12 33L-1 31L-10 33Z',ivory,1.3)
    });
    for(const j of pairs){
      at(0,0,0,j,1);
      if(breath||fireUp)halo(24,-2,15,'#ff9645',.38+.16*b);
      p('M12 14L20 12L15 16L11 17Z',fireUp?yellow:'#ec7f32');
      star(30,-4,2.6+1.1*b+2.2*thrust,yellow);
      if(breath||fireUp){
        const s=(t*1.65+(j+1)*.25)%1;
        at(16+s*17,15+9*s-23*s*s,.2,1-s*.78);
        p('M-3 1Q-4 -3 3 -6L1 -1L5 -1L-1 4Z',amber,1.1);end()
      }
      end()
    }
    end();end()
  }

  
  // 无首骑士。奔跑时四蹄的落点独立，离鞍后撤下坐骑。
  function rider(t,m,bite,fallen){
    const f=t*(3.1+7*m),bob=sin(t*2.4)*1.6-abs(sin(f))*m*4;
    if(!fallen){
      at(-53,-61+bob,.15*cos(f));
      tile('nightTail',-51,-18,62,67,()=>{
        p('M5 3L-11 5Q-24 35 -44 35L-34 26L-49 26Q-32 18 -31 5Q-24 -18 -4 -8L10 -5Z',iron,2.7);
        p('M-37 22Q-26 17 -25 1L-10 -6L-17 2L-9 0L-29 20L-26 12Z','#42b2b5');
        p('M-29 2L-20 -6L-7 -7L-15 -4L-20 5L-23 6L-20 -1Z',mint)
      });
      for(let i=0;i<2;i++){
        const z=(t*.97+i*.5)%1;
        at(-26-19*z,17+8*i-13*z,-.5-.14*sin(t*5),.46-.26*z);
        c.globalAlpha*=sin(PI*z);
        fire(0,0,1,t+i,'#41aeba',mint);end()
      }
      end();
      function hoof(x,v,front){
        at(x,-45,v*.28+(front?-.12:.11),front?1:-1,1);
        tile('nightHoof',-22,-13,45,62,()=>{
          p('M-14 -5L6 -10L13 7L5 20L11 33L17 40L-3 43L-9 28L-12 17L-9 9Z',steel,2.7);
          p('M-8 -2L2 -6L5 7L-4 18L-6 12L-3 14Z M-7 23L3 17L7 29L0 31Z',iron);
          p('M-11 28L7 21L8 30L18 40L17 45L-4 45Z',coal,2.2);
          p('M-6 30L5 25V29L-3 34Z M-2 40L12 38L14 42H-2Z',mint)
        });end()
      }
      hoof(-29,m*sin(f),false);hoof(47,m*cos(f),true);
      at(0,bob);
      tile('nightHorse',-70,-101,136,79,()=>{
        p('M-64 -49Q-56 -83 -30 -74L7 -71L42 -95L61 -80L55 -55L39 -31L-7 -29L-26 -36L-49 -30Z',steel,3);
        p('M-60 -46L-44 -59L-15 -48L22 -53L45 -85L54 -69L37 -35L4 -31L-32 -42Z',iron);
        p('M-56 -67L-29 -78L10 -70L36 -83L25 -42L8 -25L-13 -36L-32 -27L-49 -40Z',rust,2.8);
        p('M-48 -63L-39 -45L-31 -35L-16 -50L-12 -61L-25 -53L-28 -59L-33 -48Z M3 -68L26 -75L19 -49L11 -44L13 -57Z',red);
        p('M-51 -56L-46 -42L-32 -30L-10 -42L7 -30L24 -43L34 -79',null,2.3,gold);
        gem(-32,-49,6,cyan)
      });
      at(49,-72,bite*.17+.04*sin(t*3));
      for(let j=0;j<3;j++)fire(-16+j*11,1-j*11,.8,t+j,'#3b969c',mint);
      tile('horseFace',-33,-54,90,78,()=>{
        p('M-23 11L-25 -8L-15 -22L3 -31L-2 -49L13 -39L23 -45L22 -34L36 -29L39 -15L53 1L50 15L37 20L20 9L8 5L-3 19Z',iron,2.8);
        p('M-18 3L-16 -11L1 -24L13 -27L5 -19L-5 -12L6 -15L-5 -3L0 -1L-7 11Z M28 -15L36 -23L36 -13L45 0L36 -5L42 9L30 5L20 -3Z',steel);
        p('M2 -26L22 -37L34 -33L32 -25L18 -23L8 -11L1 -12Z M14 -9L31 -21L33 -11L26 -1L18 1Z',bronze,2);
        p('M3 -24L24 -34L26 -31L15 -28L7 -19ZM17 -9L27 -15L24 -8Z',gold);
        p('M15 -21L33 -20L26 -10L16 -12L11 -16Z',black);
        p('M16 -18H29L24 -13Z',mint);
        p('M28 9L39 -5L46 -2L34 14Z',gold,1.7);
        p('M45 4L50 2L49 7ZM39 13L47 10L42 14Z',black)
      });end();end();
      hoof(-49,-m*sin(f),false);hoof(30,-m*cos(f),true);
      p('M-1 -85Q31 -38 78 -65',null,3,ink);
      p('M-1 -86Q31 -41 78 -67',null,1.4,gold)
    }
    at(-3,fallen?38:bob,fallen?.14:0,fallen?1.1:1);
    if(fallen){
      p('M-5 -69L18 -76L30 -64L23 -48L37 -43L36 -37L10 -38L2 -47Z',iron,2.6);
      p('M9 -61L17 -70L25 -65L18 -57Z M14 -52L20 -55L19 -46L27 -43L12 -44Z',steel);
      p('M4 -65L15 -74L20 -69L8 -59Z',gold,1.6)
    }
    at(-17,-98,.11*sin(f));
    p('M10 3Q-15 -9 -34 8L-61 14L-40 16L-68 31L-39 30L-50 43L-12 28L5 32L16 19Z',rust,2.5);
    p('M0 6L-23 10L-35 19L-26 17L-44 27L-16 21L1 14Z',red);end();
    tile('hauberk',-47,-119,86,90,()=>{
      p('M-27 -106L-4 -99L17 -105L29 -91L11 -68L-17 -60L-34 -77Z',iron,2.8);
      p('M-24 -96L-7 -85L11 -95L7 -82L-4 -75L-22 -81Z M11 -80L24 -96L23 -85Z',steel);
      p('M-20 -88L-5 -78L21 -96L13 -80L2 -72L-9 -77Z M-25 -109L-8 -104L14 -108L10 -100L-7 -97L-18 -100Z',gold,1.7);
      gem(-2,-84,6,mint);
      p('M-29 -68L-10 -75L4 -65L-3 -54L8 -40L4 -34L-15 -36L-24 -48L-12 -57Z',iron,2.5);
      p('M-20 -66L-9 -72L-3 -65L-13 -57Z M-17 -51L-9 -53L-7 -43L0 -39L-14 -39Z',steel);
      p('M-25 -64L-14 -69L-12 -62L-19 -56Z',gold,1.5)
    });
    fire(-5,-103,1.31,t,'#5ce8dc',ivory);fire(-13,-105,.63,t+3,'#398597',mint);
    at(-26,-91,.18+bite*.62);
    blade(-20,22,-.65-.22*bite,.91,cyan);
    p('M9 -11L-16 -19L-30 -2L-21 6L-28 16L-19 26L-6 24L1 8L6 4Z',steel,2.8);
    p('M6 -7L-12 -15L-22 -5L-12 0L2 -2L-6 4L-17 5L-17 14L-6 15L-10 21L-2 18Z',iron);
    p('M-23 0L-4 -4L-7 1L-18 4Z',gold);gem(-10,-8,5,cyan);end();
    end()
  }



  // 马鞍上的青焰、血红披风与胸前宝石沿用同一套配色。盾和刀分别随肩转动。
  function riderFoot(t,m,bite,cast,rise){
    const lean=1-rise*rise*(3-2*rise),step=sin(t*9)*m;
    const lift=abs(step)*3,bob=1.45*sin(t*3)-lift;
    at(0,0,lean*.14,1,1-.22*lean);
    at(-14,-93+bob,-.12+.063*sin(4*t)+.3*m);
    tile('ntWarMantle',-91,-13,119,110,()=>{
      p('M6 -7Q-21 5 -49 3L-33 11Q-60 20 -83 11L-72 23L-86 29Q-70 39 -61 34L-79 57L-46 45L-61 76L-47 71L-57 93L-32 74L-18 82L7 71L19 85L22 40L8 9Z',rust,3);
      p('M-6 3Q-41 27 -72 21L-53 31L-65 46L-26 26L-43 43L-52 63L-26 47L-10 52L-20 77L1 61L5 7Z',red);
      p('M-7 5Q-30 25 -64 23M-38 36L-31 32L-49 58L-30 48M-49 79L-38 69',null,2.1,'#ff9964');
    });end();
    for(const j of pairs){
      const foot=step*j;
      at(j*17+foot*8,-max(0,foot)*8,-.06*j,j,1);
      tile('ntIronBoot',-20,-65,48,69,()=>{
        p('M-17 -58L6 -55L11 -37L15 -12L24 -7L25 0L-7 0L-11 -16L-10 -29Z',iron,2.9);
        p('M-6 -25L9 -28L11 -14L2 -11L10 -8L15 -9L21 -5L0 -4L-5 -10Z',steel);
        p('M-5 -13L0 -9L15 -13M4 -8L20 -6',null,2.3,edge);
        p('M-12 -36L7 -48L15 -39L14 -30L0 -22L-11 -26Z',steel,2.5);
        p('M-7 -34L8 -42L11 -39L-1 -32Z',gold);
        p('M-4 -28L10 -35L0 -25Z',cyan)
      });end()
    }
    at(0,bob+5*lean,.24*lean+.056*bite);
    tile('ntBlackHarness',-39,-106,83,88,()=>{
      p('M-32 -92L-10 -100L18 -100L34 -92L22 -58L34 -34L18 -38L5 -21L-16 -35L-31 -30L-19 -57Z',iron,3.2);
      p('M-28 -88L3 -94L29 -88L20 -68L6 -62L-11 -66L-20 -74ZM-21 -46L-2 -52L4 -32L-13 -42L-25 -37Z',steel);
      p('M-23 -86L6 -79L27 -91L18 -75L8 -66L-10 -72ZM-18 -63L4 -57L21 -64L19 -54L4 -49L-19 -54Z',bronze,2);
      p('M-22 -87L6 -79L27 -91L18 -80L6 -72L-9 -77ZM-16 -61L4 -56L19 -61L17 -57L3 -52L-15 -57Z',gold);
      p('M-6 -49L8 -46L16 -49L6 -27L-1 -36Z',red,1.8);
      gem(6,-76,8,cyan);gem(4,-55,5,red);
      p('M-19 -100L-2 -104L18 -102L23 -94L10 -89L-12 -90Z',gold,2.6);
      oval(1,-99,16,4.6,black,1.5);
    });
    for(const j of pairs){
      at(j*29,-88,j*(.03*sin(t*3+j)+.28*cast-.14*bite),j,1);
      p('M-6 -4L13 -10L21 0L20 12L30 20L26 37L8 40L-1 22L4 16Z',iron,2.7);
      p('M0 12L19 7L17 18L10 25L22 18L26 23L7 32L3 24Z',steel);
      if(j===1){
        const turn=.49-.48*cast+1.1*bite+.044*sin(3*t)+1.1*lean;
        at(18,30,turn,.93);
        tile('ntExecutioner',-22,-95,53,119,()=>{
          p('M-4 20V-16H4V20Z',bronze,2.4);
          p('M-8 -16L-12 -50L-5 -46L-10 -66L1 -61L1 -75L18 -91Q7 -66 18 -52L23 -55Q23 -28 9 -14Z',iron,3);
          p('M-5 -20L-7 -43L1 -38L-6 -60L5 -53L5 -72L14 -84Q7 -58 14 -51L6 -49L15 -42L7 -26Z','#2186b3');
          p('M9 -67Q7 -54 17 -48L12 -48L20 -42Q18 -25 7 -20L6 -32L13 -36L6 -40L3 -48Z',cyan);
          p('M13 -48L20 -51L18 -37L15 -30L17 -41ZM5 -61L7 -52L-1 -48Z',white);
          p('M-19 -26L-7 -22L2 -25L13 -22L21 -31L19 -19L5 -11L-3 -11L-16 -15Z',gold,2.4);
          gem(2,-17,6,cyan);gem(0,16,4,gold);
        });end()
      }
      tile('ntSpur',-15,-27,48,72,()=>{
        p('M-12 -8L-6 -19L11 -16L24 -24L21 -9L30 3L24 3L25 13L5 16L-9 10Z',iron,2.8);
        p('M-8 -6L-3 -15L9 -12L19 -17L17 -8L24 -1L17 -4L15 4L5 7L-4 4Z',steel);
        p('M-9 2L4 8L23 1L22 7L5 13L-8 8Z',gold,1.6);
        p('M-9 -6L-5 -16L11 -13L1 -12Z',edge);
        gem(6,-4,5,cyan);
        p('M5 30L22 22L30 29L27 40L13 42L5 36Z',iron,2.3);
        p('M9 31L25 26M13 34L17 39M19 32L23 38',null,2,edge);
      });
      if(j===-1){
        p('M-8 9L13 4L32 19L26 41L15 56L-6 42Z',iron,3);
        p('M-4 14L12 8L27 20L21 34L12 46L-2 37Z',steel,2.1,gold);
        p('M0 21L8 14L7 29L14 34L21 22L24 27L15 41L4 34Z',ink);
        gem(12,22,6,cyan)
      }
      end()
    }
    halo(1,-111,39,'#1b9cff',.66);
    fire(-9,-101,.79,t+.4,'#327dda',cyan);
    fire(10,-100,.86,t+2.8,'#2a83ae',mint);
    fire(0,-99,1.45+.12*cast,t,'#40cafa','#d5ffff');
    for(let j=0;j<4;j++){
      const s=(t*.8+.28*j)%1;
      c.save();c.globalAlpha*=sin(PI*s);
      star(-11+7*j+9*sin(5*s+j),-111-30*s,1.9+1.4*sin(PI*s),j&1?cyan:white);
      c.restore()
    }
    end();end()
  }

  function draw(g,x,y,id,o){
    c=g;c.save();const k=(o.s||1)*1.5,t=o.t||0,u=o.actor,pose=u?.ntPose||'',state=o.bs||{};
    const bite=max(state.mouth||0,(u?.act==='atk' || o.act==='atk')?sin(PI*min(1,max(0,(u?.actT||o.at||0)/.48))):0);
    const cast=pose==='cast'||pose==='breath'||u?.bc||o.act==='cast'||o.act==='raise'?1:0;
    const mv=min(1,o.mv||0),dead=o.dead||0;
    c.translate(x,y);c.scale(k*(o.dir||1)*(1+dead*.05),k*(1-.48*dead));c.lineJoin=c.lineCap='round';
    if(pose==='down'&&!u?.rqFoot){c.scale(1,.72);c.rotate(.11)}
    if(dead)c.globalAlpha*=1-dead*.54;
    switch(id){
      case 'nt_twin':case 'nt_gargoyle':gargoyle(t,mv,bite,pose,id==='nt_twin',u?.ntBroken);break;
      case 'nt_whelp':case 'nt_wolf':{
        const pup=id==='nt_whelp';if(pup)c.scale(.425,.425);
        wolf(t,mv,bite,pose==='dive'?1:0,pup);break
      }
      case 'nt_coffin':coffin();break;
      case 'nt_bat':bat(t);break;
      case 'nt_count':if(pose==='hide'){c.globalAlpha*=.54;for(const j of pairs){at(23*j,-48+sin(t*3)*11,0,j,1);bat(t+j);end()}}else count(t,bite,cast);break;
      case 'nt_siren':case 'nt_choir':case 'nt_witch':voices(t,id,cast,bite);break;

      case 'nt_guard':case 'nt_king':king(t,bite,cast,id==='nt_guard',u?.crownStride);break;
      case 'nt_head':at(0,-19+.8*sin(t*3),.07*sin(t*3),.63);helm(t,true);end();break;

      case 'nt_husk': case 'nt_dragon':dragon(t,max(bite,state.mouth||0),pose,id==='nt_husk');break;

      case 'nt_rider':
        if(u?.rqFoot)riderFoot(t,mv,bite,cast,u.rqRise||0);
        else rider(t,mv,bite,pose==='down');
        break;


      default:bat(t)
    }
    if(o.hit){const b=boxes[id];star(-3,-(b?b[3]*.54:20),o.royal?10:5,ivory)}
    c.restore();c=null;
  }
  return {draw,boxes};
})();
function ntArtBox(id){return ntInk.boxes[id]||[-30,-43,60,43]}
function ntDrawMonster(c,x,y,id,o){ntInk.draw(c,x,y,id,o)}

