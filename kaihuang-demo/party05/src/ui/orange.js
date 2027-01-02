/* 天赋橙装的画面：只读内核报来的 khOr 事件（combat/orange.js），跳字、出声，形状交给 render/orange-effects.js。不改内核，不掷内核随机数。
   每种事件：[光的颜色, 粒子颜色, 短标签, 音效, 字号, 几秒内不重复跳字出声]。 */
const KH_OR_FX={
  guardcd:['127,209,176','green','铁壁缩短','clang',12,1.5],wave:['255,86,70','red','血刃横扫','swing',14,.2],whirl:['255,110,84','red','血环','swing',12,3],axe:['255,150,82','fire','斧影','clang',12,3],bulwark:['255,140,92','gold','战心成盾','shield',12,3],
  bounce:['255,214,120','gold','制裁弹跳','clang',14,.6],grace:['255,207,98','gold','金乌','holy',12,1.5],duet:['255,198,90','gold','神将令','holy',12,1.5],dawn:['255,214,110','gold','曙光不灭','holy',14,.2],
  howl:['255,190,92','gold','兽鸣','taunt',12,1.5],gale:['182,236,124','green','游击延长','blink',12,1.5],return:['168,226,204','cyan','折返箭','bow',14,.2],
  shadow:['200,150,255','violet','三影','smash',14,.2],venom:['168,224,92','green','蛊毒','poison',12,4],night:['177,149,255','violet','疾风延长','blink',12,1.5],knife:['240,167,187','red','飞刃','swing',14,.2],
  spirit:['143,240,204','green','化作灵体','holy',14,.2],rise:['190,250,220','green','青莲再生','levelup',14,.2],atone:['255,226,150','gold','钟鸣','heal',12,6],lamp:['200,140,255','violet','魂灯','boom',14,.2],calm:['216,247,234','white','静心','holy',13,1],
  phoenix:['255,140,60','fire','焚天炎爆','boom',14,.2],spike:['150,215,255','ice','巨型冰刺','ice',14,.2],shatter:['170,226,255','ice','冰面炸开','ice',13,1],echo:['135,211,245','ice','小鲲','ice',12,3],orb:['200,160,255','violet','雷球','shock',14,.2],haste:['159,180,255','cyan','读条未断','blink',12,1],
  flute:['200,160,255','violet','骨笛','holy',11,8],cauldron:['255,196,120','gold','鼎鸣','clang',12,3],nightpass:['120,245,190','green','引路','shield',12,3]
};
// 强调色和音量沿用原来较大的招式，字号单独封顶。
const KH_OR_EMPHASIS=new Set(['wave','dawn','spirit','rise','phoenix','spike']);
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
  if(e.kind==='flute')HUD.flute={t:NOW,s:e.more>0?'+'+e.more+'秒':e.pts>0?'−'+Math.ceil(e.pts)+'秒':'齐跳'};      // 爆发键上飘一下，见 khBurstDial
  khOrCanvas.pulse(g,e);
  const since=g.t-(KH_OR_SAID[e.kind]??-99);
  if(since>=0&&since<gap)return;
  KH_OR_SAID[e.kind]=g.t;
  // 打在敌人身上的字跟着敌人，其余在自己头顶。火凤会挡住头顶，字再高一点；不顶到首领血条，也让开正在播的机制大字
  const foe=t.team===1&&e.kind!=='atone',u=foe?t:P,x=foe?e.x:P.x,y=foe?e.y:P.y,Z=VIEW.z;
  let z=foe?u.kind==='boss'?utop(u)*.9:utop(u)+15:utop(P)+(e.kind==='spirit'||e.kind==='rise'?40:17);
  if(e.kind==='phoenix')z=Math.max(z,176);
  z=Math.min(z,(LH/2-(FX.banner?136:98))/Z+(y-CAM.y)*KY);
  const strong=KH_OR_EMPHASIS.has(e.kind);
  ftext(x,y,z,label,'rgb('+rgb.split(',').map(v=>Math.round(+v+(255-v)*(strong?.76:.56)))+')',size,{title:true,vx:0,vz:strong?14:30,life:strong?1.15:.85});
  if(sound)sfx(sound,strong?.8:.5)
}

// 冰面铺在危险提示下面。跟随小像按天赋、阶位缓存，场上只位移和贴图。
function khOrTerrain(c,g,z){
  const s=g.player.khOr;
  if(s?.key!=='mage1'||!Array.isArray(s.list))return;
  for(const f of s.list){
    if(!f||!(f.until>g.t)||!Number.isFinite(f.x+f.y+f.dx+f.dy))continue;
    const [x,y]=W2S(f.x,f.y),left=f.until-g.t;
    c.save();c.globalAlpha*=clamp(left,0,1);c.translate(x,y);c.scale(z,z*KY);c.rotate(Math.atan2(f.dy,f.dx));
    // 寒髓的立足区从出手起就有效，先画边界，碎冰纹路按弹道推进
    c.lineWidth=1.7;c.fillStyle='rgba(46,158,229,.19)';c.strokeStyle='rgba(154,237,255,.63)';
    c.beginPath();c.moveTo(-5,-20);c.lineTo(12,-45);c.lineTo(625,-45);c.lineTo(640,-10);c.lineTo(640,20);c.lineTo(622,45);c.lineTo(15,45);c.lineTo(-5,20);c.closePath();c.fill();c.stroke();c.clip();
    const ray=s.fly?.find?.(q=>q.x===f.x&&q.y===f.y&&q.dx===f.dx&&q.dy===f.dy&&!q.at);
    if(ray&&Number.isFinite(ray.d)){
      c.beginPath();c.rect(-6,-46,ray.d+6,92);c.clip()
    }
    khOrStamp(c,'iceCrack',318,0,1,FX.low?.48:.7+.13*Math.sin(left*4));c.restore()
  }
}
/* @include ui/orange-spirits.js */
const KH_OR_SPRITES=new Map();
function khOrSprite(key,tier){
  const id=key+':'+tier;
  if(KH_OR_SPRITES.has(id))return KH_OR_SPRITES.get(id);
  const cv=mkCv(144,144),c=cv.getContext('2d');
  c.scale(3,3);c.translate(24,24);c.lineJoin=c.lineCap='round';
  if(tier===3){
    const hue=ITEM[khOrKeyId(key)].look.pal[3],halo=c.createRadialGradient(0,0,4,0,0,24);
    halo.addColorStop(0,hue+'cc');halo.addColorStop(.67,hue+'55');halo.addColorStop(1,hue+'00');
    c.fillStyle=halo;c.fillRect(-24,-24,48,48);
    khOrSpirit(c,key)
  }else if(key==='mage1'){
    for(const [x,y] of [[-11,5],[0,-6],[11,5]]){
      for(const [dx,dy,r,col] of [[0,0,7,'#122b3b'],[0,0,5.7,'#70c7ee'],[-1.4,-2,2.4,'#e1ffff']]){
        c.beginPath();c.arc(x+dx,y+dy,r,0,TAU);c.fillStyle=col;c.fill()
      }
    }
  }else{
    const fire=key==='mage0';
    const wing=new Path2D(fire?'M-12 16Q-12 -11 13 -17L10 -7L5 -5L9 -5Q4 5 -6 7L-3 8Z':'M6 -18L-12 3L-3 3L-9 18L12 -5L2 -5Z');
    c.fillStyle=fire?'#c94d36':'#ac88df';c.strokeStyle='#201825';c.lineWidth=1.7;c.fill(wing);c.stroke(wing);
    c.strokeStyle=fire?'#ffe3a1':'#f8eeff';c.lineWidth=2;
    c.stroke(new Path2D(fire?'M-10 13Q-7 1 9 -13M-3 3L4 0M1 -5L2 -10':'M1 -8L-5 0H3L-3 9'))
  }
  KH_OR_SPRITES.set(id,cv);
  return cv
}
function khOrCompanion(c,key,tier,x,y,z,t,dir=1,city=false){
  if(!key||!(tier===3||tier===2&&key.startsWith('mage')))return;
  const small=key.endsWith('C'),size=(small?21:tier===3?(city?43:30):21)*z;
  const beat=Math.sin(t*(small?3.4:2.65));
  c.save();c.translate(x,y+beat*z*(small?2:3.5));c.scale(dir,1);
  c.rotate(.08*Math.sin(t*2));if(!city)c.globalAlpha*=.83;
  c.drawImage(khOrSprite(key,tier),-size/2,-size/2,size,size);
  if(city&&tier===3&&!FX.low){
    c.fillStyle=ITEM[khOrKeyId(key)].look.pal[3];
    for(let i=0;i<3;i++){
      const f=(t*.68+i/3)%1,k=1.7*z*Math.sin(PI*f);
      c.globalAlpha=.87*Math.sin(PI*f);
      const sx=-size*(.17+.43*f),sy=size*(.32-.5*f+.15*Math.cos(t*2+i*3));
      c.fillRect(sx-k,sy-.42*k,2*k,.84*k);c.fillRect(sx-.42*k,sy-k,.84*k,2*k)
    }
  }
  c.restore()
}
// 只显示本次主修正在生效的藏品。通用印记位于另一侧，不遮住人物。
function khOrCity(c,ch,x,y,z,t,dir,mount){
  if(!ch?.khOrT||ch.lv<40)return;
  const core=khOrActive(ch),com=khOrActive(ch,true),tier=ch.khOrT[core];
  if(core&&(tier===3||tier===2&&ch.cls==='mage'))
    khOrCompanion(c,ch.cls+ITEM[core].khOrange.ti,tier,x-dir*(mount?46:39)*z,y-(mount?84:50)*z,z,t,dir,true);
  if(com&&ch.khOrT[com]===3&&!FX.low)
    khOrCompanion(c,ch.cls+'C',3,x+dir*(mount?50:27)*z,y-(mount?74:35)*z,z,t,dir,true)
}
// 战场仅保留核心器灵。法师冰鲲补刺时由弹道接管，三阶朱雀跟随其真实目标。
function khOrTrail(c,g,x,y,z,t){
  const p=g.player,s=p.khOr;
  if(!p.alive||p.swal||!khOrReady(g,p)||khOrCanvas.has('echo')||khOrWarning(g)||khOrGhost(g,p))return;
  if(p.cls!=='mage'&&(FX.low||!KH_DETAIL||!khFxEnabled()||!p.flags.khOrange||p.flags.khOrT!==3))return;
  // 高频提示出现在器灵附近，给图形让出完整轮廓。
  if(khOrCanvas.hasMark()||p.cls==='mage'&&(p.cast===s?.big&&p.cast||s?.key==='mage0'&&s.until>g.t))return;
  const dir=Math.cos(p.face)<0?-1:1,mount=khRider(g,p);
  let dx=dir*(mount?-46:-34)*z,dy=(mount?-84:-47)*z;
  if(s?.bird?.until>g.t){
    const v=g.byId[s.bird.tid];
    if(khOrFoe(v)){
      const [tx,ty]=W2S(v.x,v.y);
      dx=tx-x+Math.cos(t*4)*44*z;dy=ty-y-43*z+Math.sin(t*4)*18*z;
    }
  }
  khOrCompanion(c,p.flags.khOrange,p.flags.khOrT,x+dx,y+dy,z,t,dir)
}
