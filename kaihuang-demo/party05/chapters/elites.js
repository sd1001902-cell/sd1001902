/* 野外精英的地图标记。大地图、右栏、小地图都从这里取：老地方在哪、叫什么、倒下以后还有多久再来。
   只管怎么标，刷新还是各章自己管：陨星荒原 nativeFight、青岚泽 tour、幽都山和涿鹿 ridge/core 的 patrols。 */
const KhElites=(()=>{
 const SKULL='M12 2.5C6.9 2.5 3.5 6 3.5 10.4C3.5 13.2 4.9 15.2 7 16.3V20.5H9.6V18.4H11V20.5H13V18.4H14.4V20.5H17V16.3C19.1 15.2 20.5 13.2 20.5 10.4C20.5 6 17.1 2.5 12 2.5ZM8.6 8.9A2.1 2.1 0 1 1 8.6 13.1A2.1 2.1 0 1 1 8.6 8.9ZM15.4 8.9A2.1 2.1 0 1 1 15.4 13.1A2.1 2.1 0 1 1 15.4 8.9Z';
 // 每只：{mob,n,lv,x,y 本章地图坐标, left 还有几秒再来，在场的是 0, u 眼下站在场上的那只}
 const list=g=>((g?.pine?g.pine.fight?.elites?.():g?.ql?QL.elites():g?.ridge?Ridge.QL.elites():null)||[]).map(a=>({...a,n:MOB[a.mob].n.split(' · ').pop(),elite:1,stop:70}));
 const wait=s=>s<60?'不到 1 分钟再来':Math.ceil(s/60)+' 分钟后再来';
 const label=a=>a.n+(a.left>0?' '+wait(a.left):' '+a.lv);
 let path=null;
 // 金边骷髅。倒下的灰掉
 function draw(c,x,y,r,down){
  path||=new Path2D(SKULL);
  c.save();c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=down?'#3b3733':'#6d1713';c.fill();
  c.lineWidth=Math.max(1.2,r*.18);c.strokeStyle=down?'#8d8678':'#ffcf58';c.stroke();
  c.translate(x-r*.72,y-r*.72);c.scale(r*.06,r*.06);c.fillStyle=down?'#a59d8f':'#fff0cf';c.fill(path,'evenodd');c.restore()
 }
 // 小地图。put 把本章坐标换成小地图上的点，出了边框返回空
 function mini(c,g,put){
  for(const a of list(g)){const p=put(a.u?.pineActor||a.u||a);if(p)draw(c,p[0],p[1],5.2,a.left>0)}
 }
 return {list,wait,label,draw,mini,SKULL}
})();
