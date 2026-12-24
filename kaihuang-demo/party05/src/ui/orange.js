/* 天赋橙装的画面：只读内核报来的 khOr 事件（combat/orange.js），跳字、出声，形状交给 render/orange-effects.js。不改内核，不掷内核随机数。
   每种事件：[光的颜色, 粒子颜色, 短标签, 音效, 字号, 几秒内不重复跳字出声]。 */
const KH_OR_FX={
  guardcd:['127,209,176','green','铁壁缩短','clang',12,1.5],wave:['255,86,70','red','血刃横扫','swing',17,.2],bulwark:['255,140,92','gold','战心成盾','shield',12,3],
  bounce:['255,214,120','gold','制裁弹跳','clang',14,.6],grace:['255,207,98','gold','金乌','holy',12,1.5],duet:['255,198,90','gold','神将令','holy',12,1.5],dawn:['255,214,110','gold','曙光不灭','holy',19,.2],
  howl:['255,190,92','gold','兽鸣','taunt',12,1.5],gale:['182,236,124','green','游击延长','blink',12,1.5],return:['168,226,204','cyan','折返箭','bow',14,.2],
  shadow:['200,150,255','violet','三影','smash',15,.2],venom:['168,224,92','green','蛊毒','poison',12,4],night:['177,149,255','violet','疾风延长','blink',12,1.5],knife:['240,167,187','red','飞刃','swing',14,.2],
  spirit:['143,240,204','green','化作灵体','holy',16,.2],rise:['190,250,220','green','青莲再生','levelup',18,.2],atone:['255,226,150','gold','钟鸣','heal',12,6],lamp:['200,140,255','violet','魂灯','boom',14,.2],calm:['216,247,234','white','静心','holy',13,1],
  phoenix:['255,140,60','fire','焚天炎爆','boom',21,.2],spike:['150,215,255','ice','巨型冰刺','ice',19,.2],echo:['135,211,245','ice','小鲲','ice',12,3],orb:['200,160,255','violet','雷球','shock',15,.2],haste:['159,180,255','cyan','读条未断','blink',12,1]
};
const KH_OR_SAID=Object.create(null);
function khOrFX(g,e){
  const P=g.player,t=g.byId[e.t]||P,row=KH_OR_FX[e.kind];
  if(!row||!P)return;      // 层数在状态栏常驻，攒层的 charge 不画
  const [rgb,col,label,sound,size,gap]=row;
  // 队友的橙装只在触发那一下留一小团光，不跳字、不出声、不震屏，画面留给玩家自己的技能。
  if(e.u!==P.id){
    if(khFxEnabled()&&!FX.low)burst(e.x,e.y,t?utop(t)*.52:30,2,col,46,2,.28,18);
    return
  }
  khOrCanvas.pulse(g,e);
  const since=g.t-(KH_OR_SAID[e.kind]??-99);
  if(since>=0&&since<gap)return;
  KH_OR_SAID[e.kind]=g.t;
  // 打在敌人身上的字跟着敌人，其余在自己头顶。火凤会挡住头顶，字再高一点；不顶到首领血条，也让开正在播的机制大字
  const foe=t.team===1&&e.kind!=='atone',u=foe?t:P,x=foe?e.x:P.x,y=foe?e.y:P.y,Z=VIEW.z;
  let z=foe?u.kind==='boss'?utop(u)*.9:utop(u)+15:utop(P)+(e.kind==='spirit'||e.kind==='rise'?40:17);
  if(e.kind==='phoenix')z=Math.max(z,176);
  z=Math.min(z,(LH/2-(FX.banner?136:98))/Z+(y-CAM.y)*KY);
  ftext(x,y,z,label,'rgb('+rgb.split(',').map(v=>Math.round(+v+(255-v)*(size>15?.76:.56)))+')',size,{vx:0,vz:size>15?14:30,life:size>15?1.15:.85});
  if(sound)sfx(sound,size>15?.8:.5)
}

// 冰面铺在危险提示下面。跟随小像按天赋、阶位缓存，场上只位移和贴图。
function khOrTerrain(c,g,z){
  const s=g.player.khOr;
  if(s?.key!=='mage1'||!Array.isArray(s.list))return;
  for(const f of s.list){
    if(!f||!(f.until>g.t)||!Number.isFinite(f.x+f.y+f.dx+f.dy))continue;
    const [x,y]=W2S(f.x,f.y);
    c.save();c.globalAlpha=clamp(f.until-g.t,0,1);c.translate(x,y);c.scale(z,z*KY);c.rotate(Math.atan2(f.dy,f.dx));
    c.lineWidth=2;c.fillStyle='rgba(90,185,229,.18)';c.strokeStyle='rgba(151,215,255,.58)';
    c.beginPath();c.moveTo(-5,-20);c.lineTo(12,-45);c.lineTo(625,-45);c.lineTo(640,-10);c.lineTo(640,20);c.lineTo(622,45);c.lineTo(15,45);c.lineTo(-5,20);c.closePath();c.fill();c.stroke();
    c.beginPath();
    for(let i=42;i<=600;i+=76){c.moveTo(i,-42);c.lineTo(i+9,-26);c.lineTo(i+24,-42);c.moveTo(i,42);c.lineTo(i+20,21);c.lineTo(i+31,42)}
    c.stroke();c.restore();
  }
}
const KH_OR_SPRITES=new Map();
function khOrSprite(key,tier){
  const id=key+':'+tier;
  if(KH_OR_SPRITES.has(id))return KH_OR_SPRITES.get(id);
  const cv=mkCv(96,96),c=cv.getContext('2d');
  c.scale(2,2);c.translate(24,24);c.lineJoin=c.lineCap='round';
  const cut=(shape,col,stroke='#201825',w=1.7)=>{
    const path=new Path2D(shape);
    if(col){c.fillStyle=col;c.fill(path)}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(path)}
  };
  const dot=(x,y,r,col)=>{c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=col;c.fill()};
  if(key==='mage0'){
    if(tier===2){
      cut('M-12 16Q-12 -11 13 -17L10 -7L5 -5L9 -5Q4 5 -6 7L-3 8Z','#c94d36');
      cut('M-10 13Q-7 1 9 -13M-3 3L4 0M1 -5L2 -10',null,'#ffe3a1',2);
    }else{
      cut('M2 0Q-11 2 -18 -8Q-18 5 -9 8L-20 13Q-3 19 10 4L17 -2L11 -6L10 -12L5 -7Q1 -6 2 0Z','#ce4836');
      cut('M8 2Q-8 11 -15 -18Q-9 -14 -4 -13L-6 -17Q6 -12 8 2','#e78632');
      cut('M5 1Q-6 -1 -10 -11M5 2L0 -8M11 -2L17 -2M-5 8L-13 11',null,'#ffe693',2);
      dot(9,-4,1.5,'#281625');
    }
  }else if(key==='mage1'){
    if(tier===2){
      for(const [x,y] of [[-11,5],[0,-6],[11,5]]){
        dot(x,y,7,'#122b3b');dot(x,y,5.7,'#70c7ee');dot(x-1.4,y-2,2.4,'#e1ffff');
      }
    }else{
      cut('M-12 -2L-22 -8L-19 0L-22 7L-11 4Q6 16 18 6Q21 -4 11 -7L3 -8L-6 -14L-6 -6Z','#4694bf');
      cut('M-7 4Q7 10 17 3Q12 14 -7 4','#d0f5ed',null);
      cut('M4 2Q0 12 -11 13L-4 4','#60b5e1');
      cut('M-5 -4Q8 -8 14 -3',null,'#98ecff',2);
      dot(12,0,2,'#132942');dot(12.5,-.6,.8,'#fffde5');
    }
  }else{
    if(tier===2){
      cut('M6 -18L-12 3L-3 3L-9 18L12 -5L2 -5Z','#ac88df');
      cut('M1 -8L-5 0H3L-3 9',null,'#f8eeff',2);
    }else{
      const d='M-19 9Q-14 -9 -4 0T5 10Q14 10 7 -3';
      cut(d,null,'#241734',10);cut(d,null,'#9469c8',7);cut(d,null,'#e5c6fe',2);
      cut('M3 -1L-3 -9L2 -8L-2 -17L8 -11L14 -17L13 -8L20 -5L17 0L8 -1L4 4Z','#b18ed9');
      cut('M8 0L18 1L22 -2M2 -3L-5 -6',null,'#fbd889',2);dot(11,-6,1.8,'#ffe595');
    }
  }
  KH_OR_SPRITES.set(id,cv);
  return cv;
}
function khOrCompanion(c,key,tier,x,y,z,t,dir=1){
  if(!(tier>=2)||!key?.startsWith('mage'))return;
  const size=(tier===3?35:21)*z;
  c.save();c.translate(x,y+Math.sin(2.9*t)*z*4);c.scale(dir,1);
  c.rotate(.11*Math.sin(t*2));c.drawImage(khOrSprite(key,tier),-size/2,-size/2,size,size);c.restore();
}
// 跟随的小像只有法师三件核心有，别的职业升到二阶三阶也不画
function khOrCity(c,ch,x,y,z,t,dir,mount){
  const it=ch?.khOrT&&khOrangeWorn(ch);
  if(!it||it.khOrange.cls!=='mage'||!ch.khOrT[it.id])return;
  khOrCompanion(c,'mage'+it.khOrange.ti,ch.khOrT[it.id],x-dir*(mount?50:33)*z,y-(mount?69:46)*z,z,t,dir);
}
// 二、三阶的小像跟着法师。朱雀飞出去的那几秒绕着目标，小鲲去补刺时不在身边
function khOrTrail(c,g,x,y,z,t){
  const p=g.player,s=p.khOr;
  if(!p.alive||p.swal||!khOrReady(g,p)||khOrCanvas.has('echo'))return;
  let dx=-32*z,dy=-46*z;
  if(s?.bird?.until>g.t){
    const v=g.byId[s.bird.tid];
    if(khOrFoe(v)){
      const [tx,ty]=W2S(v.x,v.y);
      dx=tx-x+Math.cos(t*4)*44*z;dy=ty-y-43*z+Math.sin(t*4)*18*z;
    }
  }
  khOrCompanion(c,p.flags.khOrange,p.flags.khOrT,x+dx,y+dy,z,t,Math.cos(p.face)<0?-1:1)
}
