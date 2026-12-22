/* 天赋橙装的画面：只读内核报来的 khOr 事件（combat/orange.js），画圈、光束、粒子、跳字和声音。不改内核，不掷内核随机数。 */
const KH_OR_FX={
  turtle:['126,214,176','green','玄武震','clang'],axe:['255,150,80','gold','开天','smash'],wave:['255,70,60','red','血浪','swing'],
  oath:['255,226,140','gold','圣誓护盾','shield'],oathFire:['255,200,90','gold','圣火','holy'],
  sun:['255,200,90','gold','金乌飞起','holy'],drop:['255,210,110','gold','','heal'],
  guard:['255,190,80','gold','金甲神将','holy'],hammer:['255,200,100','gold','','smash'],
  feather:['170,220,255','cyan','鹰羽','bow'],cubcall:['255,180,80','gold','灵狼','taunt'],cub:['240,170,90','gold','',''],
  swamp:['176,224,96','green','毒沼','boom'],bog:['150,210,80','green','',''],
  shadow:['200,150,255','violet','三影','smash'],egg:['150,220,90','green','蛊卵破开','boom'],clone:['150,120,255','violet','影分身','blink'],cloneHit:['150,120,255','violet','',''],
  seed:['127,224,176','green','','heal'],lotus:['127,224,176','green','青莲','heal'],lotusShield:['255,220,110','gold','金莲','shield'],
  lamp:['200,140,255','violet','魂灯','boom'],mark:['255,128,64','red','凤火','fire'],feed:['255,128,64','red','',''],phoenix:['255,140,60','red','火凤','boom'],
  dive:['255,177,83','gold','',''],echo:['135,211,245','cyan','',''],spark:['207,175,250','violet','',''],
  stake:['211,180,251','violet','引雷',''],awake:['235,198,254','violet','龙醒','shock'],
  spike:['150,215,255','cyan','玄冥冰刺','ice'],dragon:['210,176,255','violet','雷龙','shock']
};
function khOrFX(g,e){
  const P=g.player,t=g.byId[e.t]||P,name=KH_OR_NAME[e.key]||'';
  if(e.kind==='charge'){
    if(P)ftext(P.x,P.y,utop(P)+13,name+' · '+e.pts,'#ffc46b',12,{life:.68});
    return
  }
  const row=KH_OR_FX[e.kind];if(!row)return;
  const [rgb,col,label,sound]=row,x=e.x,y=e.y,z=t?utop(t)*.52:30;
  switch(e.kind){
    case 'echo':case 'spark':case 'dive':
      beam([e.fx,e.fy,30],[x,y,z],rgb,.28);burst(x,y,z,5,col,66,3,.3,22);break;
    case 'spike':case 'wave':case 'feather':
      beam([e.fx,e.fy,36],[x,y,z],rgb,.4);ring(x,y,12,e.kind==='spike'?90:60,.5,rgb,e.kind==='spike'?5:3);
      burst(x,y,z,e.kind==='spike'?22:12,col,110,5,.6,40);if(e.kind==='spike')FX.shake=Math.max(FX.shake,3);break;
    case 'axe':case 'turtle':case 'shadow':case 'oathFire':case 'phoenix':case 'lamp':case 'egg':
      ring(x,y,15,e.kind==='phoenix'||e.kind==='oathFire'?135:95,.6,rgb,5);burst(x,y,z,20,col,130,5,.7,90);
      FX.shake=Math.max(FX.shake,e.kind==='axe'||e.kind==='phoenix'?4:2);break;
    case 'dragon':{
      let a=P;for(const id of e.ids||[]){const b=g.byId[id];if(b){beam([a.x,a.y,40],[b.x,b.y,utop(b)*.5],rgb,.45);ring(b.x,b.y,10,55,.4,rgb,3);a=b}}
      burst(x,y,z,14,col,120,4,.5,60);break
    }
    case 'swamp':case 'bog':ring(x,y,e.kind==='swamp'?20:100,110,e.kind==='swamp'?.6:.9,rgb,e.kind==='swamp'?4:2);burst(x,y,4,e.kind==='swamp'?14:5,col,50,4,.8,20);break;
    case 'lotus':case 'seed':ring(x,y,10,e.kind==='lotus'?150:40,e.kind==='lotus'?.7:1.4,rgb,3);burst(x,y,6,e.kind==='lotus'?16:6,col,70,4,.8,60);break;
    case 'lotusShield':beam([e.fx,e.fy,30],[x,y,z],rgb,.45);ring(x,y,40,22,.6,rgb,3);break;
    case 'sun':case 'oath':case 'guard':case 'clone':case 'cubcall':ring(x,y,48,18,.7,rgb,3);burst(x,y,30,14,col,90,4,.6,80);break;
    case 'drop':case 'hammer':if(P&&t!==P)beam([P.x,P.y,60],[x,y,z],rgb,.3);ring(x,y,10,48,.4,rgb,3);burst(x,y,z,8,col,70,4,.4,30);break;
    default:burst(x,y,z,5,col,60,3,.35,20);
  }
  if(label)ftext(x,y,(t?utop(t):30)+15,label,'#ffb04a',e.kind==='charge'?12:14,{life:1.1});
  if(sound)sfx(sound,.6)
}

// 急速冰面和引雷桩在危险提示下面。跟随小像按天赋、阶位缓存，场上只位移和贴图。
function khOrTerrain(c,g,z){
  const s=g.player.khOr;
  if(!s?.list.length||!['mage1','mage2'].includes(s.key))return;
  c.save();
  if(s.key==='mage1'){
    for(const f of s.list){
      const [x,y]=W2S(f.x,f.y);
      c.save();c.globalAlpha=clamp(f.until-g.t,0,1);c.translate(x,y);c.scale(z,z*KY);c.rotate(Math.atan2(f.dy,f.dx));
      c.lineWidth=2;c.fillStyle='rgba(90,185,229,.18)';c.strokeStyle='rgba(151,215,255,.58)';
      c.beginPath();c.moveTo(-5,-20);c.lineTo(12,-45);c.lineTo(625,-45);c.lineTo(640,-10);c.lineTo(640,20);c.lineTo(622,45);c.lineTo(15,45);c.lineTo(-5,20);c.closePath();c.fill();c.stroke();
      c.beginPath();
      for(let i=42;i<=600;i+=76){c.moveTo(i,-42);c.lineTo(i+9,-26);c.lineTo(i+24,-42);c.moveTo(i,42);c.lineTo(i+20,21);c.lineTo(i+31,42)}
      c.stroke();c.restore();
    }
  }else{
    const posts=s.list.map(f=>W2S(f.x,f.y));
    if(posts.length>1){
      c.strokeStyle='rgba(190,161,248,.7)';c.lineWidth=1.5;c.setLineDash([7,4]);c.beginPath();
      c.moveTo(...posts[0]);c.lineTo(...posts[1]);c.stroke();c.setLineDash([]);
    }
    for(const [x,y] of posts){
      c.save();c.translate(x,y);c.scale(z,z);
      c.lineWidth=2;c.strokeStyle='#b998fa';c.fillStyle='#352348';
      c.beginPath();c.moveTo(-4,0);c.lineTo(-6,-20);c.lineTo(0,-31);c.lineTo(6,-20);c.lineTo(4,0);c.closePath();c.fill();c.stroke();
      c.strokeStyle='#faf0cd';c.beginPath();c.moveTo(1,-24);c.lineTo(-3,-15);c.lineTo(2,-15);c.lineTo(-1,-7);c.stroke();c.restore();
    }
  }
  c.restore();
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
function khOrCity(c,ch,x,y,z,t,dir,mount){
  const it=ch?.khOrT&&khOrangeWorn(ch);
  if(!it||!ch.khOrT[it.id])return;
  khOrCompanion(c,'mage'+it.khOrange.ti,ch.khOrT[it.id],x-dir*(mount?50:33)*z,y-(mount?69:46)*z,z,t,dir);
}
function khOrTrail(c,g,x,y,z,t){
  const p=g.player,s=p.khOr;
  if(!p.alive||p.swal||!khOrReady(g,p))return;
  let dx=-32*z,dy=-46*z;
  if(s?.bird?.until>g.t){
    const v=g.byId[s.bird.tid];
    if(khOrFoe(v)){
      const [tx,ty]=W2S(v.x,v.y);
      dx=tx-x+Math.cos(t*4)*44*z;dy=ty-y-43*z+Math.sin(t*4)*18*z;
    }
  }
  if(s?.awake?.until>g.t){dx=Math.cos(t*4)*35*z;dy+=Math.sin(t*4)*15*z}
  khOrCompanion(c,p.flags.khOrange,p.flags.khOrT,x+dx,y+dy,z,t,Math.cos(p.face)<0?-1:1);
  const note=s?.fire?.sum?'凤火 '+Math.ceil(s.fire.until-g.t)+'秒':s?.awake?.until>g.t?'瞬发 × '+s.awake.free:'';
  if(note){c.save();c.textAlign='center';c.font='bold 11px sans-serif';c.lineWidth=3;c.strokeStyle='#160e0c';c.fillStyle=s.fire?'#ffca80':'#dfcbff';c.strokeText(note,x,y+21);c.fillText(note,x,y+21);c.restore()}
}
