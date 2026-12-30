// 战利品只保留档次时用三种伏地残影。带物种编号时使用该怪已定稿的死亡末帧。
const drops={
  normal:{fur:'#726276',shadow:'#40384c',edge:'#c9977d',glint:'#a4fff0',shade:'#4dddbd',level:0},
  elite:{fur:'#596893',shadow:'#303051',edge:'#a4c1de',glint:'#c3eaff',shade:'#779bff',level:1},
  boss:{fur:'#a65049',shadow:'#522d49',edge:'#efa35c',glint:'#fff09c',shade:'#ffad41',level:2}
};
function vestige(c,p){
  const {fur,shadow,edge,level}=p;
  // 收拢的后腿、贴地的尾尖与垂下的吻部。精英有分叉角，首领增加覆翼。
  if(level===2){
    paint(c,'M-8 6L-34 -4Q-24 -20 -44 -30Q-24 -31 -11 -20L-19 -29Q1 -21 14 1Z',shadow,ink,3);
    flat(c,'M-30 -23L-11 -11L-4 -4L-27 -11L-25 -16L-12 -12Z',fur);
    stroke(c,'M-36 -27Q-17 -21 -8 -10',edge,2.3)
  }
  paint(c,'M-30 6Q-27 -12 -14 -13L-20 -17Q-6 -21 5 -11L12 -14L11 -7L21 -6L20 10L-5 16L-25 14Z',fur);
  flat(c,'M-24 5L-12 -5L-8 1L-4 -5L13 -3L13 10L-18 13Z',shadow);
  flat(c,'M-19 -9L-10 -12L-13 -15L-5 -13L-2 -9L-9 -10Z',edge);
  paint(c,'M-23 0Q-17 -5 -11 4L-14 9L-5 10Q0 11 1 16L-22 16Z',fur,ink,2.8);
  paint(c,'M-23 5Q-38 13 -41 -4L-46 1Q-46 20 -30 19L-12 15L-26 14L-20 11L-30 10Z',shadow,ink,2.8);
  flat(c,'M-44 3Q-42 13 -33 15L-26 14L-35 11L-32 9Q-41 11 -44 3Z',edge);
  paint(c,'M1 6L10 3L19 12L31 12Q39 14 36 19L12 19Z',fur,ink,2.8);
  if(level){
    paint(c,'M17 -3L2 -17L7 -17L2 -26L13 -20L14 -27L21 -13L28 -17L26 -6Z',edge,ink,3);
    flat(c,'M7 -21L16 -15L13 -20L19 -15L23 -4L16 -7Z',shadow)
  }
  paint(c,'M23 -8Q33 -9 36 3L45 8L41 14L24 14L19 11L13 14L14 9L6 8L11 1L6 -9L18 -5Z',fur,ink,3);
  flat(c,'M11 -5L19 -2L15 2Z M20 5L25 9L38 6L42 10L39 12L25 12Z',edge);
  flat(c,'M37 6L45 8L40 12Z M22 1Q26 5 31 1Q30 8 22 5Z',ink);
  if(level===2){
    paint(c,'M-24 0Q-14 -18 5 -14L13 -7L-1 -8L-14 -2L-7 -3L-21 7Z',fur,ink,2.6);
    stroke(c,'M-15 -6L-3 -11L5 -11',edge,2)
  }
}
function deadTile(c,art){
  const [cx,cy,w,h]=restFit[art.key];
  const s=Math.min(91/w,56/h);
  c.save();c.scale(s,s);c.translate(-cx,-cy);
  khBeastArt.draw(c,art.v,'death',1,1,art.parts);
  c.restore()
}
function deadPose(c,p,source){
  const key=typeof source==='string'?source:source?.mob;
  const known=typeof key==='string'&&Object.prototype.hasOwnProperty.call(restFit,key);
  const v=known&&typeof khBeastMotion!=='undefined'&&khBeastMotion.pick({mob:key});
  c.save();
  if(source?.dir<0)c.scale(-1,1);
  if(v){
    const [, ,w,h]=restFit[key],height=Math.min(91*h/w,56);
    oval(c,0,height*.5+3,42,7,'#1f15277a');
    c.translate(0,5);c.globalAlpha*=.86;
    tile(c,bodies,key,deadTile,{key,v},160)
  }else{
    oval(c,0,18,45,6,'#1b152a80');
    tile(c,tiles,'rest'+p.level,vestige,p)
  }
  c.restore()
}
function gleam(c,p,t,low){
  const n=p.level,light=p.glint,shade=p.shade;
  const breath=low?0:Math.sin(t*3.3),y=-21-5*n+breath*1.9;
  if(!low){
    c.save();c.globalAlpha*=.83+.15*breath;
    oval(c,0,6,22+7*n,5+2*n,shade+'33');
    flat(c,'M-3 10L-11 -28L11 -28L3 10Z',shade+'2c');
    stroke(c,'M0 10V-25',light+'a8',1.75+n);
    for(let k=0;k<=n;k++){
      const u=wave(t*.71+.39*k);
      star(c,(k%2?-1:1)*(11+k*3+u*4),4-u*32,(2.8+n)*Math.sin(u*Math.PI),light)
    }
    c.restore()
  }
  c.save();c.translate(0,y);
  if(!n){
    star(c,0,0,10,'#142737b0');star(c,0,0,8,light)
  }else{
    if(n===2){
      // 金印两侧有羽翼，避开玩家的向下箭头与范围预警的圆环。
      paint(c,'M-6 -3L-19 -8Q-18 -1 -13 0L-16 1Q-13 6 -6 6H6Q13 6 16 1L13 0Q18 -1 19 -8L6 -3Z',shade,ink,2.2);
      flat(c,'M-16 -6L-7 -2L-9 1Z M16 -6L7 -2L9 1Z',light);
      oval(c,0,0,10,10,ink);oval(c,0,0,8,8,light);oval(c,0,0,6.2,6.2,'#c5692d');
      star(c,0,-.4,6.6,ivory)
    }else{
      paint(c,'M0 -12L9 0L0 12L-9 0Z',shade,ink,2.5);
      flat(c,'M0 -10L7 0L0 8L2 0L-7 0Z',light);
      star(c,-2,-3,6,ivory)
    }
  }
  c.restore()
}
function remains(c,kind,t,glow,source){
  const p=drops[kind],opt=glow&&typeof glow==='object'?glow:null;
  deadPose(c,p,source||opt);
  const value=opt?opt.glow:glow;
  if(!value)return;
  if(typeof value==='number')c.globalAlpha*=Math.min(1,Math.max(0,value));
  gleam(c,p,t,quiet())
}
