/* 玄武、刑天、蚩尤、圣誓、金乌、神将与三系牧师的天赋橙装。仅画事件和当前技能状态。
   轮廓在 128 单位内，首次使用时烘焙为两倍贴图，战斗中只做旋转、缩放和透明度变化。 */
const khOrGuardImages=new Map();
function khOrGuardImage(id){
  const cached=khOrGuardImages.get(id);if(cached)return cached;
  const im=mkCv(256,256),c=im.getContext('2d');
  c.scale(2,2);c.translate(64,64);c.lineJoin=c.lineCap='round';
  const ink='#282232',brass='#b67c47',gold='#dbae65',ivory='#f5e1b3',silver='#c5d8de',
    teal='#49817b',mint='#b6ddc8',steel='#50627b',wine='#743347',red='#bd5958';
  function path(d,fill,stroke=ink,w=2.6){
    const p=new Path2D(d);
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p)}
  }
  const line=(d,stroke,w=2)=>path(d,null,stroke,w);
  function disk(r,f,b=ink,w=2.5){
    c.fillStyle=f;c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fill();
    if(b){c.lineWidth=w;c.strokeStyle=b;c.stroke()}
  }
  function sides(fn){for(const i of [-1,1]){c.save();c.scale(i,1);fn();c.restore()}}
  function radial(n,fn){c.save();for(let i=0;i<n;i++){fn(i);c.rotate(2*Math.PI/n)}c.restore()}
  switch(id){
    case 'turtle':
      path('M0 -54L33 -41L48 -9L41 25L23 45L0 54L-23 45L-41 25L-48 -9L-33 -41Z','#224342',gold,4);
      sides(()=>{
        path('M1 -50L29 -38L16 -12L1 -20Z M32 -34L44 -9L39 12L20 7L19 -8Z M37 16L19 41L9 19L17 11Z',teal,'#172e35',2);
        line('M4 -46L23 -38L15 -23 M33 -29L41 -8L38 5 M31 18L19 35',mint);
      });
      path('M-15 42L0 50L15 42L6 22H-6Z',teal);
      path('M0 -23L20 -11V11L0 24L-20 11V-11Z','#315450',gold);
      line('M-11 4L0 11L11 4V-5L0 -12L-10 -6V-1L0 4L5 1',mint,3);
      break;
    case 'axe':
      path('M-4 57V-54L0 -60L5 -54V57L0 61Z','#673843');
      path('M-8 38H8V48H-8Z M-7 5H7V13H-7Z',gold);
      line('M-4 19L4 25L-4 31L4 37',brass,3);
      sides(()=>{
        path('M4 -39Q25 -35 38 -56Q67 -31 46 10L24 -6L18 4L5 -12Z',steel,gold,3);
        path('M38 -55Q67 -31 46 9L39 1Q52 -25 38 -55Z',silver,'#384055',1.5);
        path('M9 -32L27 -36L34 -42L34 -16L26 -22L21 -13L9 -20Z',wine);
        line('M11 -25L25 -30L28 -26',gold);
      });
      path('M0 -50L12 -27L0 -3L-12 -27Z',red,brass,3);line('M0 -41V-15',ivory,3);
      break;
    case 'wave':
      path('M-40 -56Q69 -16 -28 58Q3 26 -18 29Q12 11 -18 5Q13 -9 -40 -56Z',wine,'#52283a',3);
      path('M-40 -56Q69 -16 -28 58Q49 -12 -40 -56Z',red,'#df9a88',1.6);
      path('M-21 -38Q33 -7 -9 35Q17 1 -5 5L0 -9Z','#e18475',null);
      line('M5 -35Q49 -9 7 35','#b55560',2);break;
    case 'oath':
      sides(()=>{
        path('M17 -14Q42 -20 60 -42L57 -21L48 -14L56 -15L46 -1L34 2L45 4L36 12L18 9Z',silver,brass,2);
        line('M29 -7L46 -17M28 2L38 -2','#66829c',3);
      });
      path('M0 -44L33 -30L30 8Q27 28 0 46Q-27 28 -30 8L-33 -30Z','#4c5065',gold,4);
      path('M0 -35L25 -24L22 6Q18 25 0 36Z','#747989',null);
      path('M0 -31L7 -9L22 -4L6 2L0 29L-6 2L-22 -4L-7 -9Z',ivory,brass,2);
      break;
    case 'fire':
      path('M-25 13C-33 -15 -9 -14 -10 -34L0 -23Q14 -36 7 -54Q30 -36 20 -8L28 -13C37 12 15 29 0 32Q-17 31 -25 13Z',brass,'#704244');
      path('M-14 15Q-18 3 -3 -11L-4 -3L11 -22Q10 -3 17 7Q15 21 0 25Z',ivory,gold,2);break;
    case 'sun':
      disk(32,'#d89b53',ivory);
      sides(()=>{
        path('M0 -4Q25 -11 58 -39L52 -23L28 -8L58 -15L39 1L25 2L45 6L22 13L4 10Z','#59323d',gold);
        line('M12 -4L45 -24M19 3L40 -6',brass,3);
        path('M2 10L14 20L8 20L21 39L1 24Z',wine,gold,2);
      });
      path('M-5 14Q-15 -1 -6 -16L-9 -32L1 -25Q11 -30 12 -22L21 -16L10 -14L7 7L2 16L5 42L0 53L-5 35Z','#382936',ink,2);
      line('M-3 -24L4 -17L10 -18M-4 -4L0 9L4 -3',ivory,2.4);
      break;
    case 'drop':
      path('M0 -48C-9 -27 -28 -11 -28 5A28 28 0 0 0 28 5C28 -11 9 -27 0 -48Z',gold,'#865337',3);
      path('M0 -24Q1 -1 16 5Q0 7 0 24Q-2 8 -16 5Q-3 2 0 -24Z',ivory,null);break;
    case 'guard':
      path('M-22 -6L-37 48L-17 44L-8 57L8 46L27 53L19 -4Z',wine);
      path('M-22 3H19L24 32L0 50L-23 34Z',steel);
      sides(()=>{
        path('M2 18L22 13L29 36L12 42Z',brass);
        line('M9 23L21 20M11 29L23 26',ivory,2);
        path('M4 -5L23 -17L41 -10L46 4L29 1L33 9L16 9Z',gold);
        line('M19 -6L25 -11L39 -7',ivory,3);
      });
      path('M0 -36Q-2 -55 14 -56L0 -48L29 -44L18 -39L34 -31L12 -35L2 -26Z',red);
      path('M-19 -9L-17 -28Q0 -47 17 -28L19 -9L0 5Z',ink,gold,3);
      path('M0 -43L7 -29L29 -40L17 -21L0 -13L-17 -21L-29 -40L-7 -29Z',brass);
      line('M-11 -14L-4 -10M4 -10L11 -14M-12 -26L0 -20L12 -26',ivory,3);
      path('M0 0L16 11L0 23L-16 11Z',gold);
      path('M-44 26L29 3L31 8L-41 31Z',brass);
      path('M24 -3L46 -12L57 18L34 26Z',steel,gold,3);
      line('M31 -3L39 20M40 -7L49 16',ivory,2);break;
    case 'hammer':
      path('M-29 -51L-21 -54L15 20L6 24Z',brass);
      path('M-27 13L35 -15L50 18L-13 48Z',steel,gold,4);
      path('M-41 13L-28 6L-7 47L-22 54Z M28 -15L42 -22L61 15L47 22Z',brass,ivory);
      path('M6 1L25 9L21 31L0 23Z',gold);break;
    case 'lotus':case 'lotusShield':case 'seed':{
      const hue=id==='lotusShield'?gold:teal,border=id==='lotusShield'?ivory:mint;
      if(id==='lotusShield'){disk(46,'#66503e44',brass,3);disk(40,'#fff4ae18',ivory,1.7)}
      path('M0 -43Q-34 -7 0 23Q34 -7 0 -43Z',hue,border);
      sides(()=>{
        path('M0 19Q-32 17 -31 -25Q-4 -12 0 19Z',hue,border);
        if(id!=='seed'){
          path('M0 19Q-49 19 -53 -6Q-18 -8 0 19Z',hue,border);
          path('M0 21Q-36 19 -44 29Q-18 43 0 21Z',hue,border);
        }
      });
      path('M0 -12Q-15 7 0 20Q15 7 0 -12Z',ivory,gold);break;
    }
    case 'lamp':
      path('M-24 -24L-12 -35L0 -48L12 -35L24 -24L19 22L0 35L-19 22Z','#453452',gold,3);
      path('M-30 -16Q-12 -35 0 -33Q12 -35 30 -16L19 -19H-19Z M-24 26L-18 18H18L24 26Z','#70517c',gold,2);
      path('M0 14Q-21 4 -5 -5L-7 3L5 -13Q18 9 0 14Z','#b197bd','#e1c9d5',2);
      line('M0 30V53M-9 31L-11 43M9 31L11 43',gold,3);break;
    case 'soul':
      path('M-27 7Q-28 -8 3 -41Q0 -19 26 -13Q38 18 2 35Z','#85658c','#493752');
      path('M-11 11L-2 -14L12 9L2 23Z','#dfbcd2',null);break;
    case 'spark':
      path('M-45 0L-9 -9L0 -55L10 -10L46 0L10 10L0 55L-9 9Z',ivory,null);break;
  }
  khOrGuardImages.set(id,im);
  return im
}
function khOrGuardStamp(c,id,x,y,size,a=1,rad=0,mirror=1){
  if(!(a>0)||!Number.isFinite(x+y+size+rad))return;
  c.save();c.translate(x,y);if(rad)c.rotate(rad);if(mirror<0)c.scale(-1,1);
  c.globalAlpha*=Math.min(a,1);
  c.drawImage(khOrGuardImage(id),-size/2,-size/2,size,size);c.restore()
}
// 召唤物与莲种读取实际存续时间。它们位于副本预警下层。
function khOrGuardFollow(c,g,Z,low){
  const p=g.player,s=p?.khOr;if(!s||!p.alive||p.swal>0)return;
  const [x,y]=W2S(p.x,p.y),dir=Math.cos(p.face||0)<0?-1:1,t=g.t;
  if(s.key==='paladin2'&&s.guard?.until>t){
    const rest=s.guard.until-t;
    if(rest>7.6&&s.guard.next-t<=.6&&s.guard.next-t>.2)return;
    khOrGuardStamp(c,'guard',x-dir*45*Z,y-(39+Math.sin(t*4)*3)*Z,(low?68:81)*Z,.84*Math.min(1,rest*3),0,dir)
  }else if(s.key==='paladin1'&&s.rel){
    if(s.rel.n>=5&&s.rel.next-t>.02)return;
    khOrGuardStamp(c,'sun',x-dir*38*Z,y-(70+Math.sin(t*6)*4)*Z,(low?44:56)*Z,.87,Math.sin(t*7)*.12,dir)
  }else if(s.key==='priest0'){
    for(const v of s.list||[])if(v.at>t){
      if(v.at-t>1.15)continue;
      const [X,Y]=W2S(v.x,v.y);
      khOrGuardStamp(c,'seed',X,Y-10*Z,(39+6*Math.cos(t*5))*Z,.85)
    }
  }
}
function khOrGuardDraw(c,g,q,Z,age,low){
  if(age<0)return false;
  const [x,y]=W2S(q.x,q.y),[px,py]=W2S(q.px,q.py);
  const t=age,dir=x>=px?1:-1,unit=g.byId?.[q.t];
  const side=Math.cos(q.face||0)<0?-1:1;
  const h=unit?.def?.art?Math.min(90,utop(unit)*.48):36;
  const f=v=>Math.max(0,Math.min(1,v));
  const fade=(dur=.9)=>f((dur-t)/(dur*.44));
  const ease=dur=>1-(1-f(t/dur))**3;
  const stamp=(id,X,Y,w,a,rad=0,m=1)=>khOrGuardStamp(c,id,X,Y,w*Z,a,rad,m);
  function spray(id,X,Y,delay,radius,num,size){
    if(low||t<delay||t>delay+.52)return;
    const k=(t-delay)/.52;
    for(let i=0;i<num;i++){
      const r=i*6.2831853/num+.23,d=radius*(.19+.81*k)*Z;
      stamp(id,X+Math.cos(r)*d,Y+Math.sin(r)*d*.61,size*(1-.48*k),.9*(1-k*k),r+1.571)
    }
  }
  switch(q.kind){
    case 'turtle':{
      const d=ease(.28),power=f(q.pts/10);
      stamp('turtle',px+dir*Z*(27+25*d),py-(45-7*d)*Z,(56+31*power)*(.75+.25*d),.9*fade(.87),-.24*dir*(1-d));
      spray('spark',px+dir*54*Z,py-38*Z,.16,48,6,15);break
    }
    case 'axe':{
      const d=f(t/.29)**2;
      stamp('axe',x-dir*(55-34*d)*Z,y-(122-85*d)*Z,118,.96*fade(.81),dir*(-.83+1.2*d),dir);
      spray('spark',x,y-24*Z,.26,68,7,25);break
    }
    case 'wave':{
      const a=Math.atan2(y-py,x-px),w=76+34*f(q.pts/8);
      const travel=Math.hypot(x-px,y-py)/Math.max(1,Math.hypot(q.x-q.px,q.y-q.py));
      const d=f(t/.58)*460*travel;
      if(!low&&d>65*Z)stamp('wave',px+(d-39*Z)*Math.cos(a),py-34*Z+(d-39*Z)*Math.sin(a),w*.76,.4*fade(.65),a);
      stamp('wave',px+d*Math.cos(a),py+d*Math.sin(a)-34*Z,w,.96*fade(.75),a);break
    }
    case 'oath':
      stamp('oath',x,y-(12+38*ease(.28))*Z,90,.83*fade(.97));
      spray('spark',x,y-43*Z,.12,59,6,19);break;
    case 'oathFire':{
      const d=ease(.52),n=low?4:8;
      for(let i=0;i<n;i++){
        const a=i*6.2831853/n;
        stamp('fire',x+Math.cos(a)*84*d*Z,y+(Math.sin(a)*38*d-23)*Z,55,.88*fade(.75),.15*Math.cos(a))
      }break
    }
    case 'sun':
      stamp('sun',x-side*38*Z,y-(40+30*ease(.4))*Z,84,.93*fade(.61),-.24*(1-ease(.4)),side);
      spray('spark',x-side*38*Z,y-70*Z,.13,49,6,14);break;
    case 'drop':{
      const d=f(t/.39),u=px-side*38*Z;
      stamp('drop',u+(x-u)*d,py-72*Z+(y-py+35*Z)*d-27*Z*Math.sin(d*Math.PI),38,.93*fade(.6));
      spray('spark',x,y-41*Z,.35,22,4,13);break
    }
    case 'guard':{
      if(q.pts===0){spray('spark',x-side*45*Z,y-39*Z,0,32,5,14);break}
      stamp('guard',x-side*45*Z,y-(87-48*ease(.33))*Z,88,.95*fade(.62),0,side);
      spray('spark',x-side*45*Z,y-39*Z,.2,47,6,16);break
    }
    case 'hammer':{
      const d=f(t/.26)**2;
      stamp('hammer',x-dir*(41-30*d)*Z,y-(h+55-60*d)*Z,76,fade(.62),dir*(d-.63),dir);
      spray('spark',x,y-h*Z,.23,42,6,19);break
    }
    case 'seed':
      stamp('seed',x,y-(36-22*ease(.36))*Z,44,.81*fade(.55));break;
    case 'lotus':
      stamp('lotus',x,y-(8+17*ease(.46))*Z,44+68*ease(.46),.85*fade(1.1));
      spray('spark',x,y-28*Z,.14,72,7,18);break;
    case 'lotusShield':{
      const [a,b]=W2S(q.fx??q.px,q.fy??q.py),d=f(t/.38);
      stamp('lotusShield',a+(x-a)*d,b+(y-b)*d-(36+38*Math.sin(d*Math.PI))*Z,47+32*d,.95*fade(1),.45*(d-1));
      spray('spark',x,y-35*Z,.36,53,6,16);break
    }
    case 'lamp':{
      const v=y-(h+18)*Z;
      stamp('lamp',x,v-12*ease(.3)*Z,74+19*ease(.45),fade(.65),.18*Math.sin(t*20));
      if(t>.28){
        const k=f((t-.28)/.78),n=low?3:6;
        for(let i=0;i<n;i++){
          const a=6.2831853*i/n+k*.5;
          stamp('soul',x+Math.cos(a)*(23+67*k)*Z,v+(Math.sin(a)*(14+31*k)-14*k)*Z,41,fade(1.06),a+1.57)
        }
      }break
    }
    default:return false;
  }
  return true
}
