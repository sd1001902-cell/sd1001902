/* 鹰羽、灵狼、蛇母与刺客三橙。随身效果读取战斗状态，短动画只读事件坐标。
   图像离屏画一次。无叠加发光，低画质保留各自的轮廓与实际数量。 */
const khOrHuntArt=(()=>{
  const cache=new Map();
  function sprite(k){
    if(cache.has(k))return cache.get(k);
    const cv=mkCv(192,192),c=cv.getContext('2d');
    c.translate(96,96);c.scale(2,2);c.lineCap=c.lineJoin='round';
    const ink='#1a192a',ivory='#efe7c6',gold='#c89757',aqua='#a1d2cf',lilac='#b4a2cf';
    function path(d,f,s,w=1.5){
      const p=new Path2D(d);
      if(f){c.fillStyle=f;c.fill(p)}
      if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke(p)}
    }
    function dot(x,y,r,f){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=f;c.fill()}
    switch(k){
      case 'feather':
        path('M43 -2Q25 -15 4 -12L12 -8L-2 -12L-18 -9L-9 -6L-30 -7L-23 1L-31 11L-10 7L-17 12L0 12L12 7L8 11Q31 9 43 -2Z','#879eaf',ink,2.4);
        path('M42 -2Q23 -13 6 -11L13 -7L-3 -11L-15 -9L-7 -5L-28 -6L-21 2Z','#e2e2d5');
        path('M-25 9L-7 2L-11 7L9 1L-2 11L15 2L9 9Q27 7 39 -2L-18 1Z','#b1c7c8');
        path('M-43 4L35 -2M-22 -3L-16 2L-22 6M-16 -3L-10 1L-15 5',null,ink,3.5);
        path('M-43 4L35 -2M-22 -3L-16 2L-22 6M-16 -3L-10 1L-15 5',null,gold,1.8);
        path('M-7 1L1 -4L9 0L1 4Z','#486587',ivory);
        break;
      case 'wolf':
        path('M-11 0Q-28 -22 -43 -15L-35 -9L-38 -9Q-26 8 -11 9L-21 20L-12 25L-7 23L-11 18L0 13L6 24L19 23L16 19L13 19L13 12L22 20L34 15L29 12L24 13L20 6L29 -15L20 -20L4 -16L-6 -10L-2 -9L-14 -5Z','#4f6a7c',ink,2.6);
        path('M-40 -14Q-32 -17 -22 -11L-26 -9L-22 -5L-29 -4L-36 -9L-33 -8Z','#cedacf');
        path('M-12 -7L-2 -13L14 -12L29 1L12 18L13 9L4 13L6 8L-3 7L-11 11L-8 5L-18 3L-5 0L-10 -2L-3 -4Z','#c9d2c6',ink,1.8);
        path('M-1 -2L3 -8L13 7L24 3L20 9L7 10Z',gold,ink);
        path('M3 -13L-3 -31L14 -23L23 -22L35 -31L32 -15L35 -9L42 -7L36 1L16 4L4 0L-4 -6L2 -6L-5 -17Z','#7298a2',ink,2.6);
        path('M2 -25L11 -21L5 -17ZM26 -20L32 -26L30 -16Z','#354760');
        path('M3 -8L15 -4L23 -8L27 -12L32 -8L40 -7L34 0L19 3L9 -1Z',ivory);
        path('M10 -16L23 -12L22 -7L15 -8Z',ink);
        path('M15 -13L22 -11L19 -9Z','#f2c679');
        path('M37 -9L43 -8L41 -4L37 -4Z',ink);
        path('M14 -22L21 -21L24 -16L17 -17Z',aqua);
        dot(5,9,4.6,ink);dot(5,9,3.3,gold);dot(4,8,1.2,ivory);
        break;
      case 'pool':
        path('M-44 -8Q-38 -31 -24 -32Q-19 -44 -3 -40Q10 -47 21 -37Q36 -35 38 -18Q48 -11 42 5Q44 25 28 30Q18 45 6 39Q-16 46 -24 31Q-38 32 -38 16Q-47 10 -44 -8Z','#435940','#8ca064',1);
        path('M-39 -3Q-23 -26 -4 -17T34 -23M-34 14Q-18 4 -8 14T31 9M-19 27Q-12 23 0 30Q9 34 21 23',null,'#839352',2);
        for(const [x,y] of [[-28,5],[-13,-27],[14,18],[21,-14]]){dot(x,y,4,'#304637');dot(x-1,y-1,2,'#adc576')}
        break;
      case 'cobra':
        path('M-15 27Q16 28 -4 12C-41 -18 -17 -39 0 -37C17 -39 41 -18 4 12Q-4 17 19 21Q33 27 11 34Q-15 40 -27 32L-5 33Q27 30 9 28Z','#355547',ink,2.4);
        path('M0 19Q-12 -5 -5 -21H5Q12 -5 0 19Z','#bdba71',ink);
        for(const d of [-1,1]){
          c.save();c.scale(d,1);
          path('M8 -24Q24 -30 19 -6L13 2L16 -8L10 -6L16 -19L9 -14Z','#85af79');
          path('M5 -28L16 -27L10 -22Z',gold);c.restore()
        }
        path('M-12 -26Q0 -38 12 -26L11 -16L5 -13L0 -5L-5 -13L-11 -16Z','#799e61',ink,2);
        path('M-10 -23L-2 -20L-5 -17ZM10 -23L2 -20L5 -17Z',ivory,ink);
        path('M-5 -14L-3 -6L-1 -13M5 -14L3 -6L1 -13',ivory);
        path('M0 -9V-3L-4 1M0 -3L4 1',null,'#bc8068',1.5);
        break;
      case 'shade':case 'twin':{
        const hue=k==='shade'?lilac:aqua;
        path('M24 3Q4 16 36 27L30 17L18 10L42 7L26 2Z','#687188',hue);
        path('M-11 -9L15 -12L22 2L15 10L21 19L33 30L16 28L3 18L-22 31L-35 31L-20 20L-16 10L-43 16L-31 3L-40 3Z',ink,hue,1.8);
        path('M-17 6L-32 11L-10 -5L10 -4L-3 8L5 12L-15 25L-6 11Z',k==='shade'?'#644f74':'#455e74');
        path('M-25 4L-11 -15L-7 -28L6 -36L22 -31L30 -15L23 -3L11 1L-3 -4Z','#363350',hue,2);
        path('M-15 -3L-6 -19L7 -32L16 -30L3 -23L3 -9Z',k==='shade'?'#625782':'#486680');
        path('M3 -17L18 -27L28 -16L23 -6L14 -3L5 -6Z',ink,hue);
        path('M8 -16L18 -13L16 -10L10 -11ZM25 -16L20 -13L21 -10L25 -12Z',ivory);
        path('M-24 25L-4 4L4 1L13 6L25 4L16 13L7 10L-15 22Z','#636381',hue,1.6);
        path('M12 4L39 -8L27 4L17 10Z',hue,ink);path('M17 5L39 -8L31 -1Z',ivory);
        break
      }
      case 'shell':
        path('M0 -31Q-13 -34 -24 -8Q-34 16 -15 27L0 31L-6 20L1 9L-9 1L-1 -8L-9 -16Z','#9a682f',ink,2.4);
        path('M-4 -28Q-26 -15 -20 7L-14 2L-11 -10L-6 -10L-11 -17Z','#e2c77b');
        path('M-19 -6L-12 1L-17 9L-24 3Z','#799a59',ivory);
        path('M-22 12L-6 22L-1 30L-16 25Z','#cf984f');
        break;
      case 'moth':
        for(const d of [-1,1]){
          c.save();c.scale(d,1);
          path('M3 7Q10 -29 39 -28L31 -18L36 -19Q34 -4 20 2Q34 23 15 25L17 36L7 22Z','#78904c',ink,2);
          path('M7 -2Q15 -24 35 -26Q29 -19 28 -13L19 -10L24 -8Z','#d4b263');
          path('M8 6L18 2L23 14L13 19Z','#e0ce87');dot(18,-14,4,ink);dot(18,-14,2,ivory);
          path('M2 -8Q6 -22 16 -25',null,ivory,1.8);c.restore();
        }
        path('M0 23L-5 -8L0 -15L5 -8Z',gold,ink,1.6);dot(0,-10,3,ivory);
        break;
      case 'slash':
        path('M-44 22Q-11 -27 43 -20Q-4 -12 -44 22Z','#a6d5ce');
        path('M-29 5Q-5 -24 43 -20Q3 -22 -29 5Z',ivory);
        break;
      case 'fang':
        path('M-24 -15L-16 8L-11 -10L-3 -5L-3 -14L7 -12L8 -6L12 -11L17 8L24 -15Q-2 -22 -24 -15ZM-19 12L-13 1L-8 12L9 12L13 1L20 12Q0 23 -19 12Z',ivory,ink,1.8);
        break;
    }
    cache.set(k,cv);return cv
  }
  return function(c,k,x,y,w,h,alpha=1,angle=0){
    if(!(alpha>0)||!Number.isFinite(x+y+w+h+angle))return;
    c.save();c.translate(x,y);if(angle)c.rotate(angle);c.scale(w/96,h/96);
    c.globalAlpha*=Math.min(1,alpha);c.drawImage(sprite(k),-48,-48,96,96);c.restore()
  }
})();
function khOrHuntGround(c,g,Z,low){
  const s=g.player?.khOr;
  if(s?.key!=='hunter2'||!s.list?.length)return;
  for(const w of s.list){
    if(w.until<=g.t)continue;
    const [x,y]=W2S(w.x,w.y),t=g.t+6-w.until;
    const d=238*Z*clamp(.25+t*3,.25,1),a=clamp(w.until-g.t,0,1);
    khOrHuntArt(c,'pool',x,y,d,d*KY,a*(low?.29:.36));
    if(!low){
      for(let i=0;i<4;i++){
        const f=(.7*t+i*.25)%1;
        c.save();c.globalAlpha*=a*.6*Math.sin(f*Math.PI);
        c.strokeStyle='#b7c27b';c.lineWidth=1.4;
        c.beginPath();c.arc(x+Math.sin(7*i+1)*d*.32,y+Math.cos(5*i)*d*.16-f*13*Z,(3+f*3)*Z,0,Math.PI*2);c.stroke();c.restore()
      }
    }
  }
}
function khOrHuntFollow(c,g,Z,low){
  const p=g.player,s=p?.khOr;
  if(!s||!p.alive||p.swal>0)return;
  const t=g.t,art=khOrHuntArt;
  const [x,y]=W2S(p.x,p.y),d=Math.cos(p.face)<0?-1:1;
  if(s.key==='hunter0'&&s.list?.length){
    for(let i=0;i<s.list.length;i++){
      art(c,'feather',x+(24+i*4)*Z*d,y-(41-i*4)*Z,21*Z*d,21*Z,.9,d*(-1.5+i*.34))
    }
  }else if(s.key==='hunter1'&&p.pet&&s.list?.length){
    const pet=p.pet,[a,b]=W2S(pet.x,pet.y),dir=Math.cos(pet.face)<0?-1:1;
    for(let i=0;i<s.list.length;i++){
      const left=s.list[i]-t;
      if(left<=0)continue;
      // 契兽咬中时响应同一个伤害事件。幼狼前扑后回位，不增加额外的伤害次数。
      const leap=low?0:Math.sin(Math.PI*clamp((t-(s.fx||0)+1.2-.035*i)/.36,0,1));
      const hop=Math.sin(8*t+2*i);
      const w=33*Z*clamp((10-left)*4+.55,.55,1);
      art(c,'wolf',a-dir*([30,54,40][i]-leap*21)*Z,b+([-13,-6,10][i]+hop*2-leap*9)*Z,w*dir,w,Math.min(.9,left*3),hop*.06*dir)
    }
  }else if(s.key==='rogue2'&&s.until>t){
    art(c,'twin',x-33*d*Z,y-(29+Math.sin(t*4)*3)*Z,60*Z*d,67*Z,.66*clamp((s.until-t)*4,0,1))
  }
}
function khOrHuntDraw(c,g,q,Z,age,low){
  const art=khOrHuntArt,[x,y]=W2S(q.x,q.y),dir=q.x>=q.px?1:-1;
  const unit=v=>Math.max(0,Math.min(1,v));
  const hit=y-30*Z;
  switch(q.kind){
    case 'feather':{
      if(age>=.52)break;
      const [a,b]=W2S(q.fx??q.px,q.fy??q.py),dx=x-a,dy=hit-b+39*Z;
      const n=Math.min(3,q.pts||1),len=Math.max(1,Math.hypot(dx,dy));
      const t=unit(age/.42),reach=.08+1.05*t,spread=Math.sin(Math.PI*t);
      for(let i=0;i<n;i++){
        const gap=(i-(n-1)/2)*Math.min(57*Z,len*.35);
        const u=a+dx*reach-dy/len*gap*spread,v=b-39*Z+dy*reach+dx/len*gap*spread;
        const angle=Math.atan2(dy,dx)+Math.atan2(gap*Math.PI*Math.cos(Math.PI*t),len*1.05);
        const alpha=unit((.52-age)*7);
        if(!low)art(c,'feather',u-18*Z*Math.cos(angle),v-18*Z*Math.sin(angle),78*Z,31*Z,alpha*.23,angle);
        art(c,'feather',u,v,72*Z,65*Z,alpha,angle)
      }
      break
    }
    case 'cubcall':{
      const t=unit(age/.76),w=(37+18*Math.sin(Math.PI*t))*Z;
      art(c,'wolf',x-7*dir*Z,y-(28+23*Math.sin(t*2.65))*Z,w*dir,w,unit((1-t)*1.8),-.13*dir);
      break
    }
    case 'cub':{
      const t=unit(age/.34),w=(56-19*t)*Z;
      art(c,'fang',x,hit+6*Z,w,w*(1.3-t*.7),.85*(1-t*t),-.24*dir);
      break
    }
    case 'swamp':{
      const t=unit(age/.92),rise=Math.sin(Math.PI*t);
      art(c,'cobra',x,y-(12+31*rise)*Z,76*Z,(31+54*rise)*Z,unit((1-t)*3)*.92,.11*Math.sin(t*6));
      break
    }
    case 'bog':{
      if(age<.45)art(c,'fang',x,y-(5+18*age)*Z,44*Z,39*Z,(low?.33:.56)*(1-age/.45));
      break
    }
    case 'shadow':{
      if(age>=.71)break;
      const t=unit((age-.1)/.46),d=(88-95*t*t)*Z,a=unit((.71-age)*5);
      for(let i=0;i<3;i++){
        const angle=-Math.PI/2+i*Math.PI*2/3,sign=i===1?-1:1;
        const sx=x+d*Math.cos(angle),sy=hit+d*Math.sin(angle)*.85;
        art(c,'shade',sx,sy,61*Z*sign,62*Z,a*.93,i===0?1.14:-.35*sign);
        if(!low&&t>.45)art(c,'slash',sx+12*sign*Z,sy-6*Z,55*Z*sign,46*Z,a*(t-.45),angle)
      }
      break
    }
    case 'egg':{
      if(age>=.92)break;
      const t=unit((age-.15)/.65),f=1-(1-t)*(1-t);
      for(const d of [-1,1])art(c,'shell',x+d*(2+32*f)*Z,hit+(35*t*t-15*f)*Z,-65*Z*d,65*Z,(1-t*t)*.94,1.9*t*d);
      if(t>0){
        const w=(28+49*Math.sin(Math.PI*t))*Z;
        art(c,'moth',x,hit-38*f*Z,w*(.8+.2*Math.cos(15*t)),w,unit((1-t)*3))
      }
      break
    }
    case 'clone':{
      const t=unit(age/.55);
      art(c,'slash',x,hit,(63+43*t)*Z,88*Z,.8*(1-t),t*3.3-.35);
      break
    }
    case 'cloneHit':{
      const t=unit(age/.34);
      art(c,'slash',x+dir*(t-.5)*27*Z,hit,70*Z*dir,62*Z,(1-t*t)*.94,dir*(-.45+.4*t));
      break
    }
    default:return false
  }
  return true
}
