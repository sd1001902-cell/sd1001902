/* 永夜王庭普通怪与精英 · 复用 05 版 src/art/night.js 矢量笔画。 */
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
  function wolf(t,m,bite,leap,pup){
    const step=swing, bob=sin(3*t)*1.8-abs(step)*4 +6*ready+2*hit-7*stun+30*fall-4*spring;
    const drive=9*hit-7*ready-4*stun;
    const mid=pup?'#826b71':'#596891',hi=pup?'#cab3a6':'#b1d7ec',snow=pup?'#ffdfb6':'#e2f8ff';
    at(-49+drive,-57+bob-8*collapse,.14*sin(3*t)+.22*leap+.23*swing+.28*ready+.44*stun-.31*collapse-.08*rest);
    tile('wolfTail'+pup,-57,-41,65,68,()=>{
      p('M5 -6Q-22 -1 -30 -18L-27 -14L-33 -36L-41 -23L-50 -29Q-55 -14 -47 1L-53 -2Q-50 15 -31 18L-38 22Q-10 25 6 9Z',mid,2.8);
      p('M-6 1Q-28 0 -31 -17L-34 -30L-40 -16L-46 -24Q-51 -6 -37 4L-45 3Q-34 14 -20 9L-26 5Z',hi);
      p('M-47 -21L-41 -10L-35 -22L-33 -9L-39 -3Z',snow);
      p('M-48 5L-36 14L-27 16L-34 19L-8 15L-1 9L-17 12L-11 7L-28 12Z',iron)
    });end();
    function leg(x,y,rear,j){
      let [dx,lift]=stride(j,rear?.54:.04,90);
      const reach=(rear?-16:19)*hit+(rear?-4:5)*ready+(rear?-19:12)*fall;
      const contact=dx+reach,ax=x+drive,ay=y+bob*.74-lift*5,dy=y+48-lift*15-4*stun;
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
    const stone=pose==='stone',bob=stone?.75*breath:sin(t*2.7)*2,tilt=(.21*hit-.154*ready+.091*swing-.15*stun+.09*fall)*dir;
    const vv=stone?.45:1, flap=(sin(u-.36)+.352)*move*vv;
    const dark=stone?'#464553':twin?'#493c5e':'#28484b',mid=stone?'#7d7c85':twin?'#796392':'#4c7572',hi=stone?'#bbb3ad':twin?'#b09abc':'#86b5a2',clr=stone?yellow:twin?'#e4abff':mint;
    at(dir*(-3*ready+7*hit),bob-13*ready-13*turn+2*hit-6*flap-8*stun+13*fall-4*spring,tilt);
    for(const j of pairs){
      if(broken?.wing&&j===1)continue;
      at(j*15,-62+j*3*swing,j*((stone?.46:.16+.07*sin(3*t))+.37*flap-.43*ready+.2*hit-.4*stun+.48*fall+.2*rest),j*((stone?.54:.77)+.16*hit-.065*flap-.21*fall),.82+.1*ready-.31*fall);
      wing(twin?1:0);end()
    }
    tile('perch'+mid+(broken?.leg?'broken':''),-56,-81,113,85,()=>{
      for(const j of pairs){
        if(broken?.leg&&j===1)continue;
        at(j*(3*hit+2*move+7*fall),-9*move-8*fall-dir*j*5*hit,j*(-.27*move+.1*swing-.14*collapse-.21*turn),j,1-.17*move-.21*fall);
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
      at(j*(23+3*move+4*hit),-58+7*collapse,j*((stone?.67:.19+.06*sin(t*3+j))+.22*ready-.42*move+j*.13*swing-(j===dir?(stone?1.99:1.43):.55)*hit-.31*turn-.7*stun-(stone?1.52:1.05)*fall+.18*rest),j,1+(j===dir?.39:.14)*hit);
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

  // 两只共用黑鳞幼龙原画，负伤者单翼慢半拍，吐息后胸腹回缩。

  function hatchling(t,wounded){
    c.scale(1,.286/.238);
    const fireUp=false, limp=wounded?1:0, weak=limp*(.5*abs(breath)+.8*move+ready+.8*hit+withdraw+fall),
          drag=limp*(move*sin(u-.83)+.45*breath), pant=limp*breath*abs(breath);
    const brace=(1-limp*.36)*ready, tuck=.4*ready+.82*turn+move;
    const flap=.48*swing-.08*breath-.32*brace+.22*hit-.45*stun+.39*fall+.21*rest;
    const arch=.05*swing-.11*brace+.23*hit-.16*stun+.09*fall+.11*weak;
    const b=sin(t*2.15),thrust=max(.04+.04*b,.22*ready+.66*turn+1.01*hit+.24*stun+.13*withdraw);
    const rise=4*breath-4*pant+8*swing+7*brace-4*hit+9*stun-(5+7*limp)*withdraw+6*spring;
    const rootX=5*swing-5*brace+8*hit-3*stun;
    at(rootX,-3-rise,0);

    // 背翼独立摆动，胸腹和双臂各自调整相位。
    for(const j of pairs){
      const sore=j<0?limp:0;
      const local=flap*(1-.46*sore)+sore*(.23*drag+.32*weak);
      at(j*40,-60+4*j*swing+13*collapse+sore*10*weak,j*(.09+.052*sin(t*1.95)+local),j*(1.1+.14*brace-.19*hit-.47*collapse-.21*sore*weak),1.13-.11*abs(swing)-.36*fall+.04*brace);
      wing(fireUp?4:3);end();
    }
    arc(0,-23,arch,1+.025*breath+.044*brace,1+.026*breath+.025*pant-.12*withdraw*limp-.34*fall);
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
    });end();
    for(const j of pairs){
      const wave=sin(t*2.1+j),sore=j<0?limp:0;
      const extension=j>0?hit*11:-hit*3;
      at(j*(68+10*fall)+extension,-41+wave*1.5-12*tuck+4*j*swing+4*fall+2*weak,-j*(.13+.1*breath+.26*tuck+j*swing*.14+.26*stun+.51*collapse-.18*rest-.13*withdraw+sore*.23*weak),j,1-.18*tuck);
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
      at(3,25,.1*breath+j*.12*swing-.11*ready,2.65,1.87+thrust*.24-.3*move);talons(0,0,1);end();end()
    }






    gem(0,-24,10,'#5383d1');
    // 颈部前探和下颚张合独立于头顶双角。翼受伤时收招稍慢。
    at(7*swing-6*brace+27*hit+4*turn+12*fall,-91+b*2+thrust*8-8*brace+5*hit+5*weak-9*stun+33*collapse-5*spring+5*rest,
       .027*b-.11*swing-.06*brace-.46*hit-.23*stun+.39*collapse-.18*rest+.08*drag+.15*limp*withdraw-.2*limp*collapse,1+.08*hit,1+.04*hit-.13*fall);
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
    at(0,12,0,1,.71+thrust*.52-.13*collapse);
    p('M-39 -4L38 -5L30 25L16 38L0 46L-21 35L-31 24Z',steel,3);
    p('M-34 4L0 9L34 4L24 23L8 34L-11 34L-25 23Z',rust,2.6);
    p('M-23 22L-11 17L-3 19L5 17L23 22L9 33L-10 32Z',red);
    p('M-26 22L-17 26L-9 32L0 35L21 26L8 38L-3 40Z',iron);
    for(const j of pairs){at(0,0,0,j,1);
      p('M5 31L10 20L14 29L21 13L25 23L14 32Z',ivory,1.5);end()}
    if(thrust>.21){c.save();c.globalAlpha*=smooth(.21,.88,thrust);p('M-16 26L-21 14L-7 20L1 8L5 19L20 16L12 29L-4 33Z',amber);p('M-10 26L-3 22L0 16L5 24L12 24L1 31Z',yellow);end()}end();
    tile('dragonSkull'+fireUp,-74,-69,149,119,()=>{
      for(const j of pairs){
        at(0,0,0,j,1);
        p('M-1 -35L13 -58L21 -42L37 -55L32 -28L57 -39L50 -17L61 -8L54 -2L70 0L54 14L61 19L39 29L48 36L22 39L-2 27Z',iron,3.1);
        p('M4 -25L12 -51L17 -32L32 -47L26 -23L46 -33L41 -11L56 -7L37 -3L60 4L42 12L51 16L34 20L37 28L21 21L10 12Z',steel);
        p('M15 -14L33 -29L27 -17L49 -28L39 -12L30 -11L30 -6L44 0L31 5L52 10L36 16L29 13L18 21L19 8Z',fireUp?'#ad4651':'#687993');
        p('M8 -22L14 -44L16 -32L22 -36L17 -25L29 -29L18 -18Z M20 -13L35 -24L33 -18L47 -26L31 -12Z M39 6L48 9L35 11M40 19L25 21L34 26Z',fireUp?amber:edge);
        // 遮光骨嵴与金色竖瞳
        p('M6 -2L32 -18L52 -23L41 -8L50 -10L37 4L20 9L11 6Z',ink,1.7);
        glow(()=>{        p('M12 0L42 -13L32 1L19 5Z',amber,1.4);
        p('M16 0L38 -9L31 -2L23 2Z',yellow);
        p('M24 -4L29 -8L26 1L24 3Z',black);oval(30,-4,1.4,1.4,white);})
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

      p('M12 14L20 12L15 16L11 17Z',fireUp?yellow:'#ec7f32');
      glow(()=>star(30,-4,2.6+1.1*b+2.2*thrust,yellow));





      end()
    }
    end();end()
  }
  const profile={
    nt_twin:['紫晶石翼',1.9,10,-150,231,-94,.95,1,0],
    nt_twin_stone:['石化守像',2.14,-7,-168,252,-102,.78,1,0],
    nt_whelp:['蚀月幼狼',1.68,88,-142,189,-111,90/205,0,0],
    nt_husk:['黑鳞幼龙',1.13,0,-125,65,-42,.88,1,1],
    nt_wounded:['负伤黑龙',1.13,0,-125,65,-36,.78,1,1]
  };
  const meta={};
  for(const [id,[type,k,x,y,tx,ty,stride,fly,ranged]] of Object.entries(profile))meta[id]={type,head:[x,y],hit:[tx,ty],stride,fly,ranged};
  function draw(ctx,id,action,q,weight=1){
    const t=timing(action,q,weight),bite=.21*ready+.43*turn+hit+.15*stun;
    const k=profile[id][1];dir=id==='nt_twin_stone'?-1:1;
    c=ctx;c.save();c.scale(k*dir,k);c.lineJoin=c.lineCap='round';
    if(id==='nt_twin'||id==='nt_twin_stone')gargoyle(t,move,bite,dir===-1?'stone':'',true,null);
    if(id==='nt_whelp'){c.translate(0,-13*turn-3*hit);wolf(t,move,bite,turn+.45*hit,true)}
    if(id==='nt_husk'||id==='nt_wounded')hatchling(t,id==='nt_wounded');
    end();c=null;
  }
  khRigBank.court={draw,meta}
})();
;
