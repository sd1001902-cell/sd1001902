/* 永夜王庭旧稿。取自开荒 05 src/art/night.js 的原画路径，独立关节、步相与时序。
   黑龙取自王庭真实飞翔形态，按翼、尾、爪、颈、上下颚拆分。
   不读取游戏战斗状态或存档。 */
(()=>{
'use strict';

  const ink='#171421', coal='#252034', black='#0e101e', lilac='#9585bd', steel='#54516d', iron='#323349', edge='#a0afcf';
  const gold='#e2ac55', yellow='#fff0a1', bronze='#995331', rust='#652735', red='#bf3347', amber='#ff7e40';
  const ivory='#ffedc2', bone='#b89376', white='#fffaf0', cyan='#7bf7f6', mint='#84ffcc', ice='#a6d7eb';
  const {sin,cos,PI,max,min,abs}=Math, pairs=[-1,1];
  const path=new Map(); let c;

  function tile(id,x,y,w,h,paint){paint()}
  const tau=PI*2, smooth=(a,b,p)=>{let x=min(1,max(0,(p-a)/(b-a)));return x*x*(3-2*x)};
  let dir,phase,u,move,breath,swing,ready,hit,fall,collapse,stun,rest,spring,lids,turn,withdraw;
  function timing(action,q,gain){
    phase=action==='death'?smooth(0,.86,q):q===1?0:q;
    u=tau*phase;
    move=action==='move'?gain:0;
    const still=action==='idle'?1:0;
    breath=still*sin(u);
    swing=move*sin(u);
    const wind=(a,b,d,e)=>smooth(a,b,q)-smooth(d,e,q),atk=action==='attack'?1:0,dead=action==='death'?1:0;
    ready=atk*wind(.01,.405,.435,.59);
    hit=atk*wind(.414,.595,.621,.949);
    turn=atk*wind(.32,.507,.535,.674);
    withdraw=atk*wind(.595,.704,.74,.97);
    stun=dead*wind(0,.139,.17,.359);
    fall=dead*smooth(.155,.62,q);
    collapse=dead*smooth(.24,.618,q);
    rest=dead*smooth(.56,.96,q);
    spring=dead*(wind(.604,.689,.69,.8)-.28*wind(.74,.814,.829,.952));
    lids=1-max(still*wind(.662,.691,.7,.747),dead*smooth(.35,.57,q));
    return 1.2+.36*breath+.18*still*(cos(u)-1)+.37*swing-.28*ready+.12*hit+.64*fall;
  }
  function glow(f){c.save();c.globalAlpha*=lids;f();end()}
  function arc(x,y,a,k=1,h=k){at(x,y,a,k,h);c.translate(-x,-y)}
  function stride(j,lead,dist){
    const f=(phase+(j>0?.5:0)+.25+lead)%1;
    // Feet move opposite to camera while on the ground, then return in an arc.
    let up=(f-.5)*2;
    return [dist*(f<=.5?.25-f:smooth(0,1,up)*.5-.25)*move,f<=.5?0:sin(up*PI)*move];
  }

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
  // 蚀月狼。前爪蓄力、后腿蹬地、尾焰沿脊线翻卷。
  function wolf(t,m,bite,leap,pup){
    const step=swing, bob=sin(3*t)*1.4-abs(step)*3 +6*ready+2*hit-7*stun+30*fall-4*spring;
    const drive=7*hit-5*ready-4*stun;
    const mid=pup?'#826b71':'#596891',hi=pup?'#cab3a6':'#b1d7ec',snow=pup?'#ffdfb6':'#e2f8ff';
    at(-49+drive,-57+bob-8*collapse,.14*sin(3*t)+.22*leap+.23*swing+.28*ready+.44*stun-.31*collapse-.08*rest);
    tile('wolfTail'+pup,-57,-41,65,68,()=>{
      p('M5 -6Q-22 -1 -30 -18L-27 -14L-33 -36L-41 -23L-50 -29Q-55 -14 -47 1L-53 -2Q-50 15 -31 18L-38 22Q-10 25 6 9Z',mid,2.8);
      p('M-6 1Q-28 0 -31 -17L-34 -30L-40 -16L-46 -24Q-51 -6 -37 4L-45 3Q-34 14 -20 9L-26 5Z',hi);
      p('M-47 -21L-41 -10L-35 -22L-33 -9L-39 -3Z',snow);
      p('M-48 5L-36 14L-27 16L-34 19L-8 15L-1 9L-17 12L-11 7L-28 12Z',iron)
    });end();
    function leg(x,y,rear,j){
      let [dx,lift]=stride(j,rear?.54:.04,86);
      const reach=(rear?-16:19)*hit+(rear?-4:5)*ready+(rear?-19:12)*fall;
      const contact=dx+reach,ax=x+drive,ay=y+bob*.74-lift*5,dy=y+48-lift*13-4*stun;
      at(ax,ay,0);
      c.transform(1,0,(x+contact-ax)/47,max(.44,(dy-ay)/48),0,0);
      at(0,0);


      tile('wolfLeg'+pup+rear+j,-22,-10,52,63,()=>{
        p(rear?'M-16 -6L9 -8L18 8L5 21L-6 27L-2 37L11 40L15 48H-10L-19 25L-10 16L-17 12Z':'M-12 -9L11 -7L7 10L12 7L6 21L7 36L22 40L25 47L1 48L-4 26L-11 19L-8 11L-13 14Z',j<0?iron:mid,2.6);
        p(rear?'M-11 -3L8 0L8 11L-7 21L-4 12L-10 12Z M-16 25L-8 24L-4 39L-10 38Z':'M-8 -5L8 -3L1 14L7 13L1 22L3 39L-1 35L-5 16L-8 14L-4 10Z',j<0?steel:hi);
        at(rear?2:13,43);p('M-10 -3L-3 -6L7 -3L11 3H-7Z',hi,1.4);
        p('M-5 3V-1M1 3V-2M7 2L6 -1',null,1.6);end()
      });end();end()
    }
    leg(-25,-54,true,-1);leg(44,-53,false,-1);
    at(drive,bob+leap*3);arc(-35,-30,.024*collapse,1,1-.24*collapse);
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
    end();
    at(55+leap*7+3*fall,-88+leap*4-6*ready-9*stun+23*collapse-4*spring+1*rest,.04*sin(2*t)+bite*.13-.18*ready-.28*stun+.25*collapse-.14*rest);
    at(8,15,.54*bite+.17*ready+.24*stun+.1*collapse);
    p('M-1 5L35 1L32 15L16 17L-1 11Z',iron,2.5);
    p('M10 7L17 -1L19 6L27 -1L29 6L34 5L27 12Z',ivory,1.4);end();
    tile('wolfHead'+pup,-32,-40,84,74,()=>{
      p('M7 -18L20 -35L24 -14L36 -7L34 1L46 7L43 19L29 25L10 21L9 29L-5 23L-15 20L-27 8L-16 9L-25 -4L-12 -6L-21 -35L1 -24Z',mid,2.7);
      p('M-16 -29L-5 -19L-1 -7L-11 -11Z M12 -18L18 -29L19 -17Z',iron);
      p('M-19 -1L-3 -7L7 -20L16 -12L24 -11L29 -5L18 -5L30 5L39 8L40 16L18 16L6 8L8 20L-8 14L-2 11L-18 6L-9 4Z',hi);
      p('M-13 -1L-4 -3L-9 1L3 1L0 5L-10 2ZM9 -16L16 -10L11 -8L18 -2L6 -6Z M20 9L33 8L39 15L24 15Z',snow);
      p('M-1 -9L21 -1L24 5L14 9L0 2L9 2Z M23 -5L29 -10L33 -6L30 1Z M32 8L43 5L48 10L45 16L39 15Z',ink);
      glow(()=>{p('M7 -4L20 0L18 5L13 4ZM27 -5L32 -7L31 -3Z',yellow);oval(16,1,.9,3,ink);})
      p('M37 8L44 7L41 10Z',edge);
      p('M8 13L20 14L30 18L42 17L38 23L34 22L30 31L26 22L20 22L17 26L13 19Z',ivory,1.7);
      p('M-12 -3L-3 -4L-8 2L0 4L-10 7L-14 1Z',cyan,1.5)
    });end();end();
    leg(-48,-48,true,1);leg(22,-49,false,1);
    if(!pup){at(-21+drive,-89+bob+17*collapse,.2*sin(t*2)-.67*fall);c.globalAlpha*=1-rest;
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
    const stone=pose==='stone',bob=stone?.75*breath:sin(t*2.7)*2,tilt=(.13*hit-.083*ready+.06*swing-.15*stun+.09*fall)*dir;
    const vv=stone?.45:1, flap=(sin(u-.36)+.352)*move*vv;
    const dark=stone?'#464553':twin?'#493c5e':'#28484b',mid=stone?'#7d7c85':twin?'#796392':'#4c7572',hi=stone?'#bbb3ad':twin?'#b09abc':'#86b5a2',clr=stone?yellow:twin?'#e4abff':mint;
    at(dir*(-3*ready+7*hit),bob+4*ready+2*hit-4*flap-8*stun+13*fall-4*spring,tilt);
    for(const j of pairs){
      if(broken?.wing&&j===1)continue;
      at(j*15,-62+j*3*swing,j*((stone?.46:.16+.07*sin(3*t))+.37*flap-.32*ready+.47*hit-.4*stun+.48*fall+.2*rest),j*((stone?.54:.77)+.29*hit-.065*flap-.21*fall),.82+.1*ready-.31*fall);
      wing(twin?1:0);end()
    }
    tile('perch'+mid+(broken?.leg?'broken':''),-56,-81,113,85,()=>{
      for(const j of pairs){
        if(broken?.leg&&j===1)continue;
        at(j*(3*hit+2*move+7*fall),-9*move-8*fall-dir*j*5*hit,j*(-.14*move+.07*swing-.14*collapse),j,1-.17*move-.21*fall);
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
      at(j*(23+3*move+4*hit),-58+7*collapse,j*((stone?.67:.19+.06*sin(t*3+j))+.22*ready-.42*move+j*.13*swing-(j===dir?(stone?1.99:1.43):.55)*hit-.22*turn-.7*stun-(stone?1.52:1.05)*fall+.18*rest),j,1+(j===dir?.38:.1)*hit);
      tile('garm'+mid,-19,-26,47,84,()=>{
        p('M-10 5L4 -8L16 -3L13 12L21 34L19 42L3 42L1 25L-7 20Z',mid,2.6);
        p('M-1 14L6 2L11 16L19 34L10 30L6 37L4 18Z',hi);
        p('M-11 7L-16 -5L-6 -14L3 -11L16 -20L15 -5L25 -7L16 4L7 12Z',dark,2.6);
        p('M-11 -5L-4 -10L4 -7L12 -13L10 -5L17 -3L10 4L0 0L-4 4Z',hi);
        p('M1 30L19 27L23 33L4 37Z',bronze,1.6);
        p('M2 31L17 29L15 32L5 34Z',gold);talons(10,43,1,hi)
      });end()
    }
    at(4+dir*(hit*8-4*ready),-79+bob+hit*7-6*stun+23*collapse-3*spring+9*rest,(stone?.18:0)-.08*breath+dir*(.12*hit-.23*stun+.5*collapse-.12*rest));
    tile('ghead'+mid+(broken?.horn?'broken':''),-48,-45,98,82,()=>{
      for(const j of pairs){if(broken?.horn&&j===1)continue;at(0,0,0,j,1);
        p('M10 -11L19 -28L36 -40L31 -23L26 -9L44 -17L39 -2L30 5L34 11L18 21L0 24V-14Z',mid,2.5);
        p('M13 -12L21 -24L32 -34L26 -20L20 -12Z M25 -2L40 -13L33 -1L20 6Z',hi);
        p('M10 -21L14 -14L5 -9L7 8L19 15L3 22L0 0Z',dark);end()}
      p('M-21 -13L-7 -24L10 -22L24 -11L21 9L25 21L11 29L-6 28L-19 19L-16 8L-24 3Z',mid,2.6);
      p('M-17 -9L-5 -20L8 -19L-1 -13L2 -6L-6 -3L-10 -9ZM9 -11L15 -16L21 -11L17 -6L12 -5Z',hi);
      p('M-19 -4L0 1L6 -4L18 -5L24 -9L18 6L10 9L0 6L-8 9L-14 6Z',ink);
    glow(()=>{p('M-13 0L-3 3L-9 6ZM12 3L21 -2L17 5Z',clr);})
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

    end();end()
  }

  // 宫廷衣甲。立领、袖子和头部各自有支点。
  function mantle(type,t,v){
    const dark=type===0?'#5b1b30':type===1?'#212e53':'#371e48',mid=type===0?red:type===1?'#495d99':'#713485',hi=type===0?'#f3634d':type===1?ice:lilac;
    for(const j of pairs){
      at(0,-87+19*fall,j*(.035*sin(t*2+j)+.08*v+.09*swing-.19*move+.13*stun-.23*fall),j*(1+.11*ready-.53*fall),1-.41*fall);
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
    const bob=1.5*sin(t*2.8), squash=.055*ready;
    at(1.8*swing,0,0);arc(0,-43,.1*move+.055*swing-.14*ready+.159*hit-.236*stun-1.39*collapse-.16*rest,1,1-squash);
    mantle(0,t,cast);
    for(const j of pairs){
      at(j*(10+1.6*move),-44-5*move,j*(-.16*move+.2*swing-.33*hit+.35*fall),j,1+.11*fall);
      tile('countBoot',-13,-7,35,54,()=>{
        p('M-11 -3L9 0L6 30L19 36L20 42L-5 42L-8 27Z',coal,2.5);
        p('M-6 11L5 13L4 28L14 35L4 34L-2 28Z',steel);p('M-8 15L6 14L6 19L-7 18Z',gold,1.4)
      });end()
    }
    at(0,bob-2*swing+3*withdraw+4*collapse);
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
      at(j*24,-78,j*(-.62*ready-.104*turn+(j>0?.21:-.42)*hit+.10*sin(t*3+j)+.13*swing+.29*move+1.6*collapse-.41*stun),j*(1+.33*hit),1);
      p('M-8 0L2 -6L13 1L17 12L27 6L31 10L26 28L13 31L1 24Z',iron,2.7);
      p('M5 -2L12 11L8 20L20 15L12 27L7 22L1 6Z',steel);
      p('M15 13L27 4L34 13L29 25L22 25Z',red,2);
      p('M22 9L33 23',null,1.8,gold);
      claw(31,9,.33-.65*ready+.42*hit+.2*swing+.22*rest,.92,true);end()
    }
    gem(4,-76,6.6,'#da223d');star(3,-78,2+4*cast,white);
    at(3+bite*5,-104+bob+bite*5-7*ready+9*collapse,.055*sin(t*2)+bite*.15-.15*ready+.13*swing-.25*stun-.39*fall+.21*rest);
    tile('countHead',-42,-35,83,67,()=>{
      p('M-24 -11L-36 -20L-29 -23L-37 -30L-16 -27L-4 -32L16 -29L25 -19L25 1L33 -6L29 7L18 13L-8 17L-24 10L-36 -8L-25 -5Z',ink,2.4);
      p('M-28 -26L-9 -25L-15 -22L8 -27L18 -25L8 -23L-2 -14L-18 -20L-11 -14L-23 -13Z',steel);
      p('M-13 -12L-6 -21L7 -12L17 -21L22 -12L19 6L14 19L8 25L-5 20L-17 11L-25 10L-34 -4L-20 2Z','#eff0db',2.2);
      p('M-14 -10L-4 -9L-7 6L-2 13L-13 10L-24 7L-28 1L-18 6Z M14 0L20 -3L16 7L11 6Z M1 6L7 1L9 6Z','#a9818c');
      p('M-18 -10L3 -5L6 0L-6 3L-12 -2L-4 -4Z M9 -4L23 -10L17 0L10 1Z',ink);
    glow(()=>{p('M-8 -3L1 -2L-4 1ZM12 -2L19 -6L15 -1Z','#ff4f46');})
      p('M-6 9L3 10L14 8L11 16L3 17L-2 15Z',rust,1.3);
      p('M-3 10L2 11L0 18ZM8 10L13 9L10 16Z',white);
      p('M-6 18L5 21L12 19L6 28Z',ink);
      gem(-21,10,2.6,red)
    });end();



    for(const j of pairs){
      const lift=3.6+1.7*j+u;
      at(j*(56+5*sin(lift)+12*ready+8*move)+20*hit,-91+12*cos(lift)-9*turn+5*swing,sin(lift)*.28,-j*.56,.56);c.globalAlpha*=1-fall;
      bat(1.2+u/3+j);end()
    }end();end();end()
  }

  // 女巫靠镜片折光，三位歌者错开半拍吸气。
  function voices(t,id,cast,bite){
    const witch=id==='nt_witch',solo=id==='nt_choir';
    const body=(j,size)=>{
      const key=witch?'mirror':j===0?'song':'chorus';
      const dark=witch?'#392755':j===0?'#213462':'#1c4c64',mid=witch?'#85479d':j===0?'#4267a3':'#457f8f',light=witch?'#f0bfff':j===0?'#87eeed':'#81cdde';
      const bob=sin(t*2.4+j)*2.4, note=cast*(.84+.16*cos(t*6-j*2));
      const echo=j*5*swing-4*move-j*3*hit;
      const fold=collapse-.12*spring;
      at(j*(57+7*ready-7*move-44*collapse)+echo,-abs(j)*22+bob-3*note-5*swing+7*ready+8*hit-9*stun+abs(j)*12*fold,-j*.15-.12*move+.035*swing-.11*ready+.185*hit-.18*stun+(j===1?.91:j===-1?-.92:-.79)*fold,size,size*(1-.36*fold));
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
        at(i*15,-76,i*(-.19+.08*breath-.63*ready+.26*move+i*.15*swing+(i>0?.23:-.27)*hit-.41*stun+.95*collapse-.25*rest),i*(1+.22*hit),1);
        p('M-4 0L7 -6L20 6L28 -5L39 2L34 19L38 33L25 28L21 42L7 23L3 9Z',mid,2.4);
        p('M1 0L8 -2L20 11L27 1L36 1L28 17L31 25L18 18L17 25L10 17Z',dark);
        p('M8 4L21 16L24 9L22 19L17 17L20 29L14 18Z M29 2L35 4L28 10Z',light);
        claw(32,0,.74+.3*swing-.42*ready-.27*hit,.73);
        if(witch||cast){at(34+7*hit,-18+bob-7*ready,t*.36+i-i*turn);c.globalAlpha*=witch?1-fall:cast;
          p('M0 -13L6 0L0 13L-6 0Z',light,1.7);p('M0 -10L4 0L0 5Z',white);end()}
        end()
      }
      at((witch?4:0)+3*hit,-100+1.4*sin(t*3+j)+3*bite-4*ready+8*collapse,-.09*j-.14*cast+.078*swing+.17*hit-.18*stun-.3*collapse+.14*rest);
      tile(key+'mask',-39,-41,78,69,()=>{
        p('M-20 -9L-12 -19H9L21 -9L13 9L2 23L-3 23L-14 13Z',witch?'#f3d1ca':'#d5f7fa',2.4);
        p('M-16 -5L-10 -10L-1 -5L-6 5L1 11L-1 18L-12 10ZM10 -9L15 -3L11 10L7 8Z',witch?'#b880a5':'#819cd4');
        p('M-19 -5L-4 0L-3 4L-12 3L-13 0L-17 1ZM3 0L19 -6L15 1L11 3L4 5Z',ink);
    glow(()=>{p('M-11 0L-6 1L-7 3ZM6 1L14 -1L10 2Z',witch?'#ffe35a':mid);})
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
      if(!witch)oval(0,12,3.2,.9+1.4*lids+note*4,ink,1,light);
      end();end()
    };
    if(witch){
      at(0,-72-4*swing+3*ready-5*stun+44*collapse,.1*swing-.4*ready+.6*hit-.42*collapse,1-.06*move,.9-.57*collapse);
      oval(0,0,65,72,'#302346',3);
      oval(0,0,61,68,'#486398',2,gold);
      oval(0,0,55,61,'#292e59',1.7,ice);
      for(const j of pairs){
        at(0,0,0,j,1);
        p('M23 -52L37 -42L48 -27L31 -21L37 -34L17 -22L24 -41Z M32 2L54 -21L57 -2L41 16L49 5L26 21Z','#526bb0');
        p('M18 -6L47 -23L43 -39L56 -46M42 -20L55 -14M21 30L40 43L53 26',null,1.3,ice);
        end()
      }
      for(let j=0;j<8;j++){at(0,0,1.2*.21+u+j*PI*.25);gem(0,-65,4,lilac);end()}
      end();
      for(let j=0;j<6;j++){
        const a=1.2*.28+u+j*PI/3+.32*turn-.34*ready+.2*hit;
        at((76+7*move-13*ready+9*hit)*cos(a),-74+54*sin(a)+collapse*(62-47*sin(a)),a+.2+fall*j*.5);c.globalAlpha*=1-.58*rest;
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
        const v=(1.2*.46+phase+(j+1)*.25)%1;
        at(j*(46+9*sin(v*PI)),-111-25*v,.28*j,.78+.18*cast);
        c.globalAlpha*=sin(v*PI)*(1-fall)*(.76+.24*cast);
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
    glow(()=>{p('M-14 -4L-4 0L-6 4L-11 2ZM5 0L15 -5L12 2L7 4Z',king?amber:mint);})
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
    const swing=move*sin(u);
    arc(0,-44,-1.06*collapse);
    for(const j of pairs){
      const [dx,lift]=stepKing(j);
      at(dx+j*(5*ready+6*hit+2*fall),-lift*11,j*(-.04*lift-.11*fall),j,1-.08*ready-.1*fall);
      tile('regalBoot',-1,-64,53,67,()=>{
        p('M7 -49L26 -59L30 -29L35 -14L47 -8L47 -2L13 -2L5 -18Z',iron,2.5);
        p('M12 -29L29 -28L30 -20L17 -19L21 -14L16 -9Z M19 -7L35 -11L43 -5Z',steel);
        p('M10 -40L22 -45L32 -33L18 -20L7 -30Z',gold,2.4);
        p('M12 -36L21 -40L27 -33L18 -24Z',bronze)
      });end()
    }
    end()
    c.translate(2.9*swing,-2.6*swing*swing+5*ready+3*hit-6*stun+12*collapse-4*spring);
    arc(0,-45,.052*swing-.085*ready+.12*hit-.19*stun-1.17*collapse-.19*rest);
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
    for(const j of [1,-1]){
      at(30*j+(j<0?48*hit+16*turn:0),-85-10*ready+3*hit,j*(.04*sin(t*2+j)-.19+.1*swing-.32*ready+(j===-1?1.52:-.32)*hit+.37*turn-.44*stun+1.33*collapse-.08*rest),j,1);
      if(j===-1)blade(27,30,.61+.1*swing+.22*ready-.62*turn-3.45*hit-1.08*collapse,.96,guard?edge:'#e0a1ff');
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
          at(34,13,bob*.2+.42*ready);oval(0,0,11,11,'#782591',2.8);star(0,0,9-8*fall,white);halo(0,0,18+14*ready,'#fa78ef',.6*(1-fall));end()
        }
      }end()
    }
    at(0,-105+bite*4+8*collapse,-.08-.1*ready+.12*hit-.17*stun-.31*collapse+.15*rest,1.09);helm(t,false,!guard);end();
    if(!guard){
      at(-6*collapse,-123+2*bob-4*cast+8*collapse-5*spring,.08*sin(t*2.6)+.09*hit-.76*collapse-.31*rest);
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
    }end();end()
  }
  // 永夜黑龙分件。原图尺寸 1200 × 726，各部件重叠的根部向内延展。
  const cuts={
    anchor:'M358 251L386 219L410 221L453 207L490 216L506 252L454 294L392 300L368 271Z',
    scale:'M484 365L535 373L602 392L656 374L702 362L687 427L611 480L571 473L512 423Z',
    pelvis:'M535 444L654 464L630 498L615 542L595 564L565 555Z',
    span:'M0 0 H427 L433 191 L410 225 L445 251 L389 266 L356 280 L340 337 H0Z',
    tail:'M536 467L612 497L603 532L605 568L649 579L664 552L673 526L743 560L765 725H460L456 582L536 575L578 590L554 541Z',
    thighL:'M482 406L548 422L560 474L537 492L547 508L522 588H403V450Z',
    thighR:'M611 521L632 491L695 422L724 416L752 452L743 510L671 526L652 580L601 572Z',
    chest:'M383 257L420 236L421 208L515 200L596 263L681 213L770 192L807 244L789 352L706 390L687 428L661 456L639 486L610 501L572 495L530 459L478 418L439 339Z',
    handL:'M342 310L361 278L375 253L425 234L470 259L475 293L485 311L483 342L501 378L495 399L478 427L460 444L381 440Z',
    handR:'M849 310L833 274L815 253L766 234L726 262L716 298L715 335L702 377L709 403L727 431L741 435L795 436L849 372Z',
    mask:'M493 175L685 173L678 257L676 280L692 273L676 291L681 314L650 309L634 337L595 363L564 333L544 312L509 320L517 294L499 283L516 277L499 254Z',
    chin:'M555 316L571 321L585 327L596 330L612 324L625 318L641 312L630 337L599 364L579 350L560 337Z'
  };
  function dragon(img){
    const flick=.105*breath+.18*swing+.19*ready-.16*hit+.47*stun;
    const flap=.39*swing+.055*breath-.38*ready+.53*turn+.43*hit-.39*stun+.68*collapse+.17*rest;
    const rootY=22*breath-45*swing+40*ready+52*hit-73*stun-10*spring+127*fall;
    function part(tag){
      const d=cuts[tag];
      if(!path.has(d))path.set(d,new Path2D(d));
      c.save();c.clip(path.get(d));c.drawImage(img,0,0);end()
    }
    at(-600+65*hit,-722+rootY);
    // 腹后长尾和后足
    arc(586,484,flick+1.35*fall+.32*rest,1,1-.33*collapse);
    part('tail');end();
    arc(589,479,-.21*fall,1.05,1.12-.16*fall);part('pelvis');end();
    for(const j of pairs){
      arc(597+j*91,440,j*(.097*breath+.26*j*swing+.15*move-.13*ready-.24*hit-.42*stun-.66*fall),1,1-.13*move-.18*collapse);
      part(j<0?'thighL':'thighR');end()
    }
    for(const j of pairs){
      if(j>0)arc(600,0,0,-1,1);
      c.save();c.translate(0,56*fall);arc(394,233,-flap+(j>0?.18*hit:0),1+.11*ready-.14*abs(swing)-.38*collapse-(j>0?.4*hit:0),1-.12*hit-.48*fall);
      part('span');end();part('anchor');end();if(j>0)end()
    }
    // 甲片遮住关节，肩与下腹错开半拍。
    arc(596,425,.02*breath+.05*swing-.06*ready+.105*hit-.12*stun+.18*fall,1+.02*breath,1-.13*hit-.38*fall);
    part('chest');end();
    for(const j of pairs){
      const x=596+157*j;
      at(j*3*breath+12*hit,100*fall-20*stun);
      arc(x,282,j*(.077*breath+.23*move+j*.12*swing+.48*ready-(j>0?.89:.31)*hit+.38*stun-.62*collapse+.15*rest),1+.1*ready,1+(j>0?.48:.13)*hit-.12*fall);
      part(j<0?'handL':'handR');end();end()
    }
    // 抬颈蓄势，肩部伸展时补画露出的各节颈甲。
    const dx=10*breath+26*swing-37*ready+330*hit+41*turn-31*stun+24*collapse,
          dy=12*breath-16*swing-65*ready+46*hit+31*turn-42*stun+184*collapse-18*spring+18*rest;
    const gap=ready+hit+turn+stun+collapse+.74*move+.46*abs(breath);
    if(gap>.001){
      c.save();c.globalAlpha*=min(1,gap*1.9);

      for(let i=0;i<5;i++){
        const k=i/5;
        at(596+dx*k,304+dy*k+42*(1-k)*fall,.12*hit-.14*ready,1-.22*k,.85-.21*k);
        c.translate(-596,-404);part('scale');end()
      }
      end()
    }
    at(dx,dy);
    arc(597,297,.04*breath-.14*ready-.28*turn-.71*hit-.14*stun+.43*fall-.12*rest,1+.68*hit,1+.6*hit);
    part('mask');
    const open=12*abs(breath)+21*ready+25*hit+14*turn+21*stun+6*collapse;
    if(open>0){
      at(597,317,.01,1,open/31);
      p('M-43 -3Q-25 6 0 9Q19 8 44 -5Q30 24 2 46Q-28 36 -43 -3Z','#260f1a',3,'#100c15');
      p('M-24 17Q-3 24 25 14L0 38Z','#922f19');
      p('M-13 25L2 17L12 22L0 35Z','#e58a2b');end();
      c.save();c.translate(0,open);part('chin');end();
      c.save();c.globalAlpha*=min(1,open/11);
      for(const j of pairs){
        at(597,316,0,j,1);
        p('M3 9L14 7L8 21ZM19 4L33 0L20 19Z','#edab4c',1.8,'#1b1113');
        p('M7 10L11 9L8 17ZM22 5L28 3L22 14Z','#fff2b3');end()
      }
      end()
    }
    if(fall>.3){
      c.save();c.globalAlpha*=1-lids;
      p('M542 267L580 276L582 295L559 290ZM612 278L655 263L632 291L615 291Z','#221826');
      p('M541 267L561 282L581 288M612 288L633 280L656 264',null,4,'#0f0c11');end()
    }
    end();end();end()
  }



  function stepKing(j){return stride(j,0,62)}
  const profile={
    nt_wolf:['蚀月狼王',1.68,88,-142,187,-111,86/205],
    nt_gargoyle:['石翼恶魔',1.9,10,-150,232,-97,.95],
    nt_gargoyle_stone:['石化守像',2.25,-7,-177,251,-106,.73],
    nt_gargoyle_broken:['破损石像鬼',2.31,25,-180,263,-118,.8],
    nt_count:['血族伯爵',2.13,10,-220,186,-135,.95],
    nt_witch:['镜后女巫',1.98,8,-198,163,-141,.95],
    nt_siren:['三身唱诗妖',1.77,0,-175,42,-142,.95],
    nt_king:['窃星伪王',1.84,0,-193,261,-59,.337],
    nt_dragon:['黑鳞巨龙',.29,0,-128,149,-83,.92],
  };
  const meta={};
  for(const [id,[type,k,x,y,tx,ty,stride]] of Object.entries(profile))meta[id]={type,head:[x,y],hit:[tx,ty],stride,fly:['nt_wolf','nt_king'].includes(id)?0:1,ranged:['nt_count','nt_siren','nt_witch'].includes(id)?1:0};
  function draw(ctx,id,action,q,weight=1,parts){
    const t=timing(action,q,weight), bite=.21*ready+.43*turn+hit+.15*stun, cast=.92*ready+.36*turn+.86*hit;
    dir=id.includes("gargoyle_")?-1:1; c=ctx;c.save();const k=profile[id][1];c.scale(k,k);c.lineJoin=c.lineCap='round';
    switch(id){
      case 'nt_gargoyle':gargoyle(t,move,bite,'',false,parts);break;
      case 'nt_gargoyle_stone':case 'nt_gargoyle_broken':
        arc(0,-43,0,-1,1);
        gargoyle(t,move,bite,id.endsWith('stone')?'stone':'',false,parts||(id.endsWith('broken')?{horn:1,wing:1,leg:1}:null));
        end();break;
      case 'nt_wolf':wolf(t,move,bite,turn+.47*hit,false);break;
      case 'nt_count':count(t,bite,cast);break;
      case 'nt_witch':case 'nt_siren':voices(t,id,cast,bite);break;
      case 'nt_king':king(t,bite,cast,false,u);break;
      case 'nt_dragon':dragon(khRigBank.legacyImages[id]);break;
    }
    end();c=null;
  }
  khRigBank.night={draw,meta};
})();
;
