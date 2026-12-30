'use strict';
// 雪山的六职业共用吊架。板甲握横杆，皮甲、布甲从翼梁挂双肩背带，落地即恢复手持装备。
module.exports = function pilot(html){
  function index(text,key){
    const i=text.indexOf(key);
    if(i<0||i!==text.lastIndexOf(key))throw Error('复核 05 滑翔姿态 '+key);
    return i;
  }
  // 05 的人形怪也有同名战士画笔，只在角色绘制模块里接入吊架。
  const fusion=index(html,'const KH_FUSION');
  const last=index(html,'const guard=-.13+.012*sway');
  const first=fusion+index(html.slice(fusion,last),'function warrior(A,T,t,a,head)');
  let paint=html.slice(first,last);
  function change(from,to){
    index(paint,from);
    paint=paint.replace(from,()=>to);
  }
  change('const bare=A.unarmed,','const pilot=A.look.skyHarness,bare=A.unarmed,');
  // 握住滑翔杆时固定双手。落地后恢复新版职业的待机和挥砍姿态。
  change('const pose=A.pose,','const pose=pilot?null:A.pose,');
  // 在步行和骑乘之外，复用分段腿甲与关节。小腿随风拖后，不播放跑动周期。
  change('if(!move&&!ride&&!A.wet){','if(!pilot&&!move&&!ride&&!A.wet){');
  change('if(ride||move||A.wet){const fin=', 'if(pilot||ride||move||A.wet){const fin=pilot?pilot.leg(side):');
  change('side===1||ride||A.wet||move>.32','side===1||pilot||ride||A.wet||move>.32');
  // 双手与握杆共用画稿中的同一个高度。原画前臂先按 1.03、.882 变换再接手套。
  change('elbowX=(wet?', 'elbowX=pilot?pilot.elbow:(wet?');
  change('elbowY=(wet?', 'elbowY=pilot?pilot.bend:(wet?');
  change('let handX=two?', 'let handX=pilot?70:two?');
  change('handY=two?', 'handY=pilot?pilot.grip/.882:two?');
  change('const shieldX=', 'const shieldX=pilot?-wx:');
  change('const shieldY=', 'const shieldY=pilot?wy:');
  change('const bendX=two?', 'const bendX=pilot?-pilot.elbow:two?');
  change('bendY=two?', 'bendY=pilot?pilot.bend:two?');
  change('const special=!bare&&A.specialWeapon(wx,wy,swingAngle,1);',
    'if(pilot)pilot.rail(A,wy,breath);\nconst special=!bare&&A.specialWeapon(wx,wy,swingAngle,1);');
  html=html.slice(0,first)+paint+html.slice(last);
  let count=0;
  html=html.replace(/const scale=\.87\+\.06\*z,wing=soft\(z\*3\)[\s\S]*?(?=c\.restore\(\);snow\(c,t,z\))/g,()=>{
    count++;return 'drawMailPilot(IMAGES,soft,c,p,a,x,y,t,z,dir);\n'
  });
  if(count!==1)throw Error('复核雪山展翼绘制顺序');
  return html.replace('const Ridge=((World)=>{',()=> 'function drawMailPilot(IMAGES,soft,...args){return ('+paintPilot.toString()+')(...args)}\nconst Ridge=((World)=>{');
};

function paintPilot(c,p,a,x,y,t,z,dir){
  const open=soft(z*3),scale=1-.07*open,bank=(a.b+.034*Math.sin(t*2.5))*open;
  const lean=(dir*.095+bank*.2)*open;
  const width=.22+.78*open,height=.48+.52*open;
  // 翼围绕横梁转，人绕脚点轻倾，两者相对独立。翼下自带的提环应完整露在盔顶之上。
  const hang=-79,cos=Math.cos(bank),sin=Math.sin(bank);
  const wingPoint=(u,v)=>({x:cos*u*width-sin*v*height,y:hang+sin*u*width+cos*v*height});
  if(!a.pilot){
    const look=heroLook(p);
    a.pilot={...look,G:{...look.G,wp:null,wpK:null,offK:null,wpHi:0},skyHarness:{}};
  }
  const rig=a.pilot.skyHarness;
  rig.grip=-98-42*open;
  rig.elbow=49+17*open;rig.bend=-130;
  rig.leg=side=>({
    kx:side*31+(18-side*11)*open,ky:-62-(13+side*5)*open,
    a:open*(.63-side*.18+.045*Math.sin(t*2.9+side))
  });
  // 握杆在板甲画笔的掌心层，直接从翼骨锚点连到握杆两端。
  rig.rail=(brush,h,breath)=>{
    if(open<.01)return;
    const g=brush.c,k=.95*FIG_K;
    g.save();g.globalAlpha*=open;g.lineCap='round';
    g.beginPath();
    for(const side of [-1,1]){
      const q=wingPoint(39*side,-13);
      const u=q.x*Math.cos(lean)+q.y*Math.sin(lean);
      const v=q.y*Math.cos(lean)-q.x*Math.sin(lean);
      g.moveTo(u*dir/(k*brush.sx),v/(k*brush.sy)-breath);
      g.lineTo(85*side*dir,h);
    }
    g.lineWidth=8;g.strokeStyle='#372321';g.stroke();
    g.lineWidth=3;g.strokeStyle='#c19659';g.stroke();
    g.beginPath();g.moveTo(-88,h);g.lineTo(88,h);
    g.lineWidth=13;g.strokeStyle='#301f1a';g.stroke();
    g.lineWidth=7;g.strokeStyle='#aa642e';g.stroke();
    g.lineWidth=2.5;g.strokeStyle='#f3ce89';g.stroke();
    g.restore();
  };
  if(open>.01){
    if(Math.hypot(a.vx,a.vy)>45&&z>.65){
      for(const side of [-1,1]){
        const tip=wingPoint(side*93,-37);
        c.beginPath();c.moveTo(x+scale*tip.x,y+scale*tip.y);
        for(let i=1;i<a.trail.length;i++){
          const h=a.trail[i],[xx,yy]=W2S(h.x,h.y);
          c.lineTo(xx+scale*tip.x,yy-h.z*68+scale*tip.y+3*Math.sin(i*.65+t*6));
        }
        c.strokeStyle='#f3faffb3';c.lineWidth=1.35;c.stroke();
      }
    }
    c.save();c.translate(x,y);c.scale(scale,scale);c.translate(0,hang);
    c.rotate(bank);c.scale(width,height);c.globalAlpha*=open;
    c.drawImage(IMAGES.glider,-98,-55,196,66);
    for(const side of [-1,1]){
      c.strokeStyle='#a83b2b';c.lineWidth=1.9;c.beginPath();c.moveTo(side*87,-32);
      c.quadraticCurveTo(side*86-12*dir,-15,side*87-28*dir,-19+Math.sin(t*8+side)*6);c.stroke();
    }
    c.restore();
  }
  c.translate(x,y);c.scale(scale,scale);c.rotate(lean);
  // 皮甲与布甲保留自己的袖口、手势和披风。两端系在同一翼梁上，随倾角转动，背带藏在人物后层。
  if(open>.01&&p.cls!=='warrior'&&p.cls!=='paladin'){
    c.save();c.globalAlpha*=open;c.lineCap='round';c.lineJoin='round';
    for(const side of [-1,1]){
      const q=wingPoint(39*side,-13),u=q.x*Math.cos(lean)+q.y*Math.sin(lean),v=q.y*Math.cos(lean)-q.x*Math.sin(lean);
      const loop=side*18;
      c.beginPath();c.moveTo(u,v);c.lineTo(loop,-39);c.lineTo(side*4,-21);
      c.lineWidth=2.95;c.strokeStyle='#472819';c.stroke();
      c.lineWidth=1.15;c.strokeStyle='#f5c078';c.stroke();
      c.beginPath();c.arc(loop,-39,1.8,0,Math.PI*2);
      c.fillStyle='#c5773e';c.fill();c.lineWidth=.8;c.strokeStyle='#532c20';c.stroke()
    }
    c.restore()
  }
  drawHuman(c,0,0,a.pilot,{a:dir>0?0:PI,dir,s:.95,t,noShadow:true,mv:0,walk:0,act:''});
}
