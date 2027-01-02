// 放在地上的修理机器人：铜桶身、两只圆灯眼、抡小锤。看得见、点得着，小地图上有记号（用户 2027-01-02）。
function khMendBotOn(g){return g&&g===G?khGearRepair.robot(g):null}
function khMendBotDraw(c,g){
  const q=khMendBotOn(g);
  if(!q)return;
  const [X,Y]=W2S(q.x,q.y),z=VIEW.z;
  if(X<-80||X>LW+80||Y<-30||Y>LH+110)return;
  const t=NOW,hop=Math.abs(Math.sin(t*3.1))*1.6,swing=Math.sin(t*6.2);
  c.save();c.translate(X,Y);c.scale(z,z);c.lineJoin=c.lineCap='round';
  const shape=(fill,d,w=1.6)=>{const p=khMendBotPath(d);if(fill){c.fillStyle=fill;c.fill(p)}c.lineWidth=w;c.strokeStyle='#2a1a0e';c.stroke(p)};
  // 脚下的工位圈，走一圈正好五分钟
  c.beginPath();c.ellipse(0,0,31,31*KY,0,0,TAU);c.fillStyle='rgba(30,20,10,.34)';c.fill();
  c.lineWidth=2;c.strokeStyle='rgba(255,222,150,.28)';c.stroke();
  c.beginPath();c.ellipse(0,0,31,31*KY,0,-PI/2,-PI/2+TAU*clamp(q.left/300,0,1));c.strokeStyle='#ffd98a';c.stroke();
  c.translate(0,-hop);
  shape('#6b4a2c','M-12 0H-4V-9H-12ZM4 0H12V-9H4Z');
  shape('#8b5a30','M-27 1V-11H-15V1Z');shape(null,'M-27 -6H-15M-24 -11V-14H-18V-11',1.4);
  shape('#b9813f','M-15 -9Q-18 -24 -12 -36H12Q18 -24 15 -9Q0 -4 -15 -9Z');
  const line=(color,d,w)=>{c.lineWidth=w;c.strokeStyle=color;c.stroke(khMendBotPath(d))};
  line('rgba(74,40,14,.5)','M11.5 -33Q15.5 -22 12 -11',4);line('rgba(255,233,176,.55)','M-10.5 -33Q-14 -22 -12 -12',2.6);
  shape('#8f5f2c','M-16.5 -17Q0 -11 16.5 -17V-22Q0 -16 -16.5 -22Z',1.2);
  line('#f0cd83','M-13 -18.6H-12.6M-6.5 -16.6H-6.1M6.1 -16.6H6.5M12.6 -18.6H13',1.9);
  shape('#3a2716','M0 -31A5 5 0 1 0 .1 -31Z',1.1);line('#ffcf73','M0 -26L2.8 -28.6M-3 -24.6H-2.6M2.6 -24.6H3',1.2);
  shape('#d6a458','M-13 -36Q-12 -52 0 -53Q12 -52 13 -36Q0 -31 -13 -36Z');
  line('rgba(255,243,203,.7)','M-9.5 -41Q-8 -49 -1 -50.4',2.2);line('rgba(96,54,18,.5)','M10.6 -39Q10.4 -46 6 -49.4',2.6);
  shape('#7b4f26','M-2 -53V-59H2V-53Z',1.2);
  c.beginPath();c.arc(0,-61,3,0,TAU);c.fillStyle='#8fe3d2';c.fill();c.stroke();
  for(const s of [-1,1]){
    c.beginPath();c.arc(5.4*s,-43,4,0,TAU);c.fillStyle='#2b1b10';c.fill();
    c.beginPath();c.arc(5.4*s,-43,2.7,0,TAU);c.fillStyle=t%4<.14?'#4b6f66':'#a6f5e3';c.fill()
  }
  shape('#a06d34','M-14 -28Q-22 -26 -20 -15L-15 -15Q-16 -22 -12 -24Z',1.4);
  c.translate(14,-27);c.rotate(-.55+swing*.42);
  shape('#a06d34','M-2 -3Q8 -6 14 -2L13 3Q6 1 -1 4Z',1.4);
  shape('#7b5130','M12 -14H16V5H12Z',1.2);shape('#aeb9bd','M6 -21H22V-12H6Z',1.5);
  c.restore();
  const s=q.left,label=s>=60?Math.floor(s/60)+':'+String(s%60).padStart(2,'0'):s+' 秒',top=Y-72*z;
  txt(c,'修理机器人 '+label,X,top,'600 12px '+FONT,'#ffe3a4','center',3)
}
const khMendBotPaths=new Map();
function khMendBotPath(d){
  let p=khMendBotPaths.get(d);
  if(!p)khMendBotPaths.set(d,p=new Path2D(d));
  return p
}
// 修好的队友头上冒一句，知道是谁去修了。
function khMendBotFloat(g,q){
  if(!q?.ids)return;
  for(const id of q.ids){const u=g.byId?.[id];if(u)ftext(u.x,u.y,86,'已修好','#a9e2a0',12.5,{vx:0})}
}
function khMendBotDot(c,g,at,big=false,inside){
  khCampDots(c,g,at,big,inside);
  const q=khMendBotOn(g);
  if(!q)return;
  const [x,y]=at(q),r=big?6:4.2;
  if(inside&&!inside(x,y))return;
  c.save();c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle='#4a2f16';c.fill();c.lineWidth=1.3;c.strokeStyle='#ffd98a';c.stroke();
  c.lineCap='round';c.lineWidth=big?1.9:1.4;c.beginPath();c.moveTo(x-r*.42,y+r*.48);c.lineTo(x+r*.28,y-r*.3);
  c.moveTo(x-r*.12,y-r*.58);c.lineTo(x+r*.58,y+r*.06);c.stroke();c.restore()
}
// 由 economy/scene.js 挂到地面那一层。
const khMendBotLayer={draw:khMendBotDraw,tap(g,x,y){
  const q=khMendBotOn(g);
  if(!q)return false;
  const [X,Y]=W2S(q.x,q.y),ch=CH;
  if(Math.abs(x-X)>34||y<Y-78*VIEW.z||y>Y+20)return false;
  // 打着的时候不接点击，别挡了点地走路。
  if(!khGearRepair.canOpen('robot',g))return false;
  sfx('click');
  PAUSED=true;khReleaseControls();
  const back=()=>{if(G!==g||CH!==ch)return;syncHero();PAUSED=false;ACC=0;uiShow('')};
  if(khRepairPanel('robot',back)===false)back();
  return true
}};
