// 星陨遗迹全图。地标和小径都落在同一张原画上，动态进度只跟随本局选定的路线。
let twAtlasArt=null;
const twAtlasPins={
 // 原画坐标，地名放在下方(1)、上方(-1)或侧边(±2)。用地形编号，不依赖不同支路里的怪组序号。
 2:[305,673,1],3:[129,426,1],4:[354,458,-1],5:[556,416,1],
 6:[323,183,-2],7:[682,167,1],8:[895,356,2],9:[765,570,1],10:[1106,500,-1],
 11:[1008,657,1],12:[1360,665,1],13:[1489,452,2],14:[1452,296,-2],15:[1784,188,1]
};
// 每段的两端是实际地标，中间用三次贝塞尔曲线沿着地形走，分支在同一山门和暗河收束。
const twAtlasRoads=[
 [2,3, 172,629,237,501,129,426],
 [3,6, 192,367,193,259,323,183],
 [2,4, 170,563,403,545,354,458],
 [4,6, 265,389,456,373,346,312, 258,259,425,249,323,183],
 [2,5, 423,605,367,463,556,416],
 [5,6, 665,303,464,216,323,183],
 [6,7, 480,235,570,183,682,167],
 [7,8, 831,188,755,314,895,356],
 [8,9, 745,417,664,443,765,570],
 [8,10, 851,382,757,421,911,442, 977,458,939,502,1106,500],
 [9,11, 844,618,924,550,1008,657],
 [10,11, 1195,506,1238,472,1254,479, 1245,581,1056,568,1008,657],
 [11,12, 1100,756,1238,637,1360,665],
 [12,13, 1422,629,1333,619,1419,582, 1604,513,1282,540,1489,452],
 [13,14, 1676,401,1366,433,1536,374, 1623,341,1462,348,1452,296],
 [14,15, 1545,321,1578,255,1644,267, 1716,270,1697,195,1784,188]
];
function twAtlasBadge(c,x,y,boss,here,selected,next,done,missed,active,flip){
 const ink='#142032',gold='#ffda88';
 c.save();c.translate(x,y);
 // 只给选中的目的地画外圈。当前位置的小三角可与首领、漏怪和已清理标记并存。
 if(selected)twDisc(c,0,0,boss?11:9,ink,'#ffebad',1.6);
 if(boss&&!done){
   const rim=[[0,-9.5],[9,0],[0,9.5],[-9,0]];
   twPath(c,rim,'#80372f','#efba93',1.15);
   twDisc(c,0,-1,4.3,'#ffedc6');c.fillStyle='#ffedc6';c.fillRect(-2.5,1,5,3);
   for(const dx of [-1.8,1.8])twDisc(c,dx,-.65,1.15,'#421813');
   c.fillStyle='#742820';c.fillRect(-.55,2.4,1.1,1.75)
 }else if(done||missed){
   twDisc(c,0,0,6,done?'#16383d':'#5a361b',done?'#86c6bc':gold,1.15);
   if(done)twPath(c,[[-3.1,-.4],[-.8,2.15],[3.4,-2.35]],null,'#a1ffed',1.85);
   else txt(c,'!',0,3.8,'bold 11px '+FONT,'#fff1bd','center',0)
 }else{
   if(here||selected)twDisc(c,0,0,5.5,gold,ink,1.5);
   else if(next)twDisc(c,0,0,5,ink,gold,1.8);
   else twDisc(c,0,0,active?3.7:3,active?'#ecd8ab':'#aab6c6',ink,1.2)
 }
 if(here){
   if(flip)c.scale(1,-1);
   const d=selected||boss?13:9;
   twPath(c,[[-5,-d-6],[0,-d],[5,-d-6]],gold,ink,1.2)
 }
 c.restore()
}
function twOverview(c,g,x,y,w,h){
 const {pins,roads}=twChart(g.dgId);
 const q=g.tw,active=new Map(rooms.map((r,i)=>[r.zone,i])),hits=[];
 const px=t=>x+w*t/1962,py=t=>y+h*t/801;
 const info=rooms.map((r,i)=>({cleared:g.ks?true:twLevelDone(g,i),skipped:false}));
 groups.forEach((s,i)=>{
   if(s.extra||q.beaten[i])return;
   info[s[0]].cleared=false;
   if(q.skipped[i])info[s[0]].skipped=true
 });
 c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.lineJoin=c.lineCap='round';
 c.fillStyle='#112237';c.fillRect(x,y,w,h);
 if(twAtlasArt){
   c.save();c.globalAlpha=.48;c.drawImage(twAtlasArt,x,y,w,h);c.restore()
 }
 const draw=(color,width)=>{c.strokeStyle=color;c.lineWidth=width;c.stroke()};
 for(const solid of [false,true])for(const edge of roads){
   const [a,b]=edge,from=active.get(a),to=active.get(b);
   if((!solid&&!g.ks)||solid!==(from!=null&&to!=null))continue;
   const [X,Y]=pins[a],done=info[from]?.cleared&&info[to]?.cleared;
   const chosen=q.selectedRoom,preview=solid&&chosen!=null&&chosen<=q.front&&
      Math.min(q.where,chosen)<=from&&to<=Math.max(q.where,chosen);
   c.beginPath();c.moveTo(px(X),py(Y));
   for(let i=2;i<edge.length;i+=6)c.bezierCurveTo(px(edge[i]),py(edge[i+1]),px(edge[i+2]),py(edge[i+3]),px(edge[i+4]),py(edge[i+5]));
   if(!solid){
     c.setLineDash([4,5]);draw('#bccbd6cf',1.15);c.setLineDash([])
   }else{
     draw('#0f1c2b99',preview?3.9:3.1);
     draw(preview?'#ffebac':done?'#85bbb6':'#e7c684',preview?2.6:1.75)
   }
 }
 const size=clamp(Math.floor(w/48),12,15);
 for(const [key,[X,Y,sign]] of Object.entries(pins)){
   const zone=+key,i=active.get(zone),on=i!=null,here=i===q.where,chosen=on&&q.selectedRoom===i;
   if(!g.ks&&!on)continue;
   const boss=!!TW_BOSS_STAGE[zone],done=!!info[i]?.cleared,missed=!!info[i]?.skipped;
   const cx=px(X),cy=py(Y),name=rooms[i]?.name||twLane(zone);
   const sz=on?size:Math.max(11,size-1),bw=Math.min(w*.103,sz*4+12),side=Math.abs(sign)===2;
   const lx=side?cx+Math.sign(sign)*(sz*2+16):cx,ly=cy+(side?-4:sign*(boss?23:20));
   if(on){
     const height=boss?24:side?34:44;
     const left=side?Math.min(cx-12,lx-bw/2):cx-bw/2;
     hits.push({room:i,x:left,y:boss?ly-height/2:(cy+ly-height)/2,w:Math.max(cx+12,lx+bw/2)-left,h:height})
   }
   const col=chosen||here?'#ffe19a':!on?'#bec9d6':done?'#b1d5cd':'#fcf5e6';
   txt(c,name,lx,ly+sz*.34,(here||chosen||boss?'bold ':'500 ')+sz+'px '+FONTS,col,'center',1.35)
 }
 for(const [key,[X,Y]] of Object.entries(pins)){
   const zone=+key,i=active.get(zone),on=i!=null,here=i===q.where;
   if(!g.ks&&!on)continue;
   if(on&&TW_BOSS_STAGE[zone]){
     const a=khGuideTag(c,px(X),py(Y),twBossName(g.dgId,zone),zone===15,info[i].cleared);
     twGuidePin(g,zone,a.x+a.w/2,a.y+a.h/2,a.w,22)
   }
   twAtlasBadge(c,px(X),py(Y),!!TW_BOSS_STAGE[zone],here,on&&q.selectedRoom===i,
      i===groups[q.next]?.[0],info[i]?.cleared,info[i]?.skipped,on,pins[zone][2]===-1)
 }
 c.restore();return hits
}
