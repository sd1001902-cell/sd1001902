// 五人本的画面、小地图、点地都在 live/ 和 preview/ 的五张新图里，进本时逐个接管下面这些名字。
// 这里只留接口和两张图共用的小画法。老的过关长图、选路页和底图都已经拿掉。
let twMapButtons=[];
function twPath(c,pts,fill,s,w=1){
 c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));if(fill){c.closePath();c.fillStyle=fill;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke()}
}
function twDisc(c,x,y,r,fill,edge,line=1){
 c.beginPath();c.arc(x,y,r,0,TAU);
 if(fill){c.fillStyle=fill;c.fill()}
 if(edge){c.strokeStyle=edge;c.lineWidth=line;c.stroke()}
}
function twMapHit(p){
 return twMapButtons.find(b=>p.x>=b.x&&p.x<=b.x+b.w&&p.y>=b.y&&p.y<=b.y+b.h)
}
function twScene(){}
function twGround(){}
function twHint(){}
function twMini(){}
function twMapTap(){return true}
// 规则测试用的固定路线（tests/linear-trail.cjs）从这里展开，正式进本由 khEnterAtlas 换成各图自己的 twBind。
function twBind(g,path){
 const a=[3,4,5].includes(path?.[0])?path[0]:5,b=[9,10].includes(path?.[1])?path[1]:10;
 twRealm=g.dgId;twConfigure(a,b,g.tk.lv);
 g.tw={a,b,last:1,next:0,beaten:Array(groups.length).fill(false),where:0};
 twMapButtons=[];
}
