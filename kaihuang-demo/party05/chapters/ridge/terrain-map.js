// 缩图也调用地面渲染器，英雄、野怪、NPC 和任务标记全部按脚点投影。
const TerrainMap=(()=>{
 // survey.cjs 预先渲染原始地形，避免手机在飞行时重复创建整张世界地图的画布。
 const overview=k=>IMAGES[k==='s'?'surveyS':'surveyG'];
 function mini(c,m,g){
  const {x,y,w,h}=m,H=h-17,p=g.player,k=g.ridge.id[0],a=Flight.active;
  const cx=x+w/2,cy=y+H/2;
  const sc=a?.058:.090,dx=sc*.85,dy=dx*.62;
  c.save();rr(c,x,y,w,h,5);c.clip();c.fillStyle='#0d272d';c.fillRect(x,y,w,h);
  c.save();c.beginPath();c.rect(x,y,w,H);c.clip();
  c.drawImage(overview(k),cx-(p.x+QW/2)*dx,cy-(p.y+QH/2)*dy,QW*dx,QH*dy);
  c.fillStyle='#0b20331f';c.fillRect(x,y,w,H);
  if(!a)khResourceMap.mini(g,c,m,H,cx-p.x*dx,cy-p.y*dy,dx,dy);
  const project=(px,py)=>[cx+(px-p.x)*dx,cy+(py-p.y)*dy];
  const dot=(q,r,color,edge='#251719')=>{
   const [X,Y]=project(q.x,q.y);
   if(Math.abs(X-cx)>w/2||Math.abs(Y-cy)>H/2)return;
   c.beginPath();c.arc(X,Y,r,0,TAU);c.fillStyle=color;c.fill();c.strokeStyle=edge;c.lineWidth=.9;c.stroke()
  };
  if(khMiniOn('foe'))for(const e of g.units)if(e.team===1&&e.alive)dot(e,e.elite?3:2.1,'#f45d43');
  if(khMiniOn('foe')&&!a)KhElites.mini(c,g,q=>{const [X,Y]=project(q.x,q.y);return Math.abs(X-cx)<w/2-4&&Math.abs(Y-cy)<H/2-4&&[X,Y]});
  if(khMiniOn('place'))for(const n of g.npcs)dot(n,2.15,'#aafca1');
  const mark=a?Flight.data.aim:HUD.mark&&{x:HUD.mark[0],y:HUD.mark[1]};
  if(mark&&khMiniOn('quest')){
   let [u,v]=project(mark.x,mark.y);const d=Math.max(1,Math.abs(u-cx)/(w*.5-5),Math.abs(v-cy)/(H*.5-5));
   const tag=a?'':KhPosts.badge();
   if(tag)KhPosts.pin(c,cx+(u-cx)/d,cy+(v-cy)/d-3,tag,16);
   else{c.save();c.translate(cx+(u-cx)/d,cy+(v-cy)/d);c.rotate(PI/4);c.fillStyle='#ffdf5a';c.strokeStyle='#603809';c.lineWidth=1.4;c.fillRect(-3,-3,6,6);c.strokeRect(-3,-3,6,6);c.restore()}
  }
  if(khMiniOn('me')){c.beginPath();c.arc(cx,cy,4.2,0,TAU);c.fillStyle='#15ffdb';c.fill();c.lineWidth=1.6;c.strokeStyle='#032f39';c.stroke()}
  c.restore();
  txt(c,QPts[g.ridge.id].n,cx,y+h-8,'600 12px '+FONT,'#fff0cd','center',1.4);c.restore();
  c.save();rr(c,x,y,w,h,5);c.strokeStyle='#d2b982';c.lineWidth=1.1;c.stroke();c.restore()
 }
 return {mini,overview}
})();
