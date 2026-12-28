// 表层与水下共用区域图操作，按本层地形生成地标、导航与传送选项。
function qRegion(g){
 const q=g.ql,s=QL.state,sub=q.sub,room=sub?QStory.room():-1;
 const here=sub?room:q.id,mark=QStory.target(),goal=mark&&!(sub&&mark.transfer)?mark.pt:null;
 const lim=sub?QDeep.lim:{x0:-QW/2,y0:-QH/2,x1:QW/2,y1:QH/2};
 const sites=sub?QDeep.names.map((n,i)=>({...QDeep.point(i),n,id:i,seen:s.depths[i]})):
   QAll.map(p=>({...p,seen:s.visits[p.id]}));
 for(const a of sites){
   a.current=here===a.id;
   a.go=()=>QL.nav(sub?QDeep.point(a.id):QL.spawn(a.id),a.n,sub?30:34);
   if(a.seen&&!a.current){
     a.fastName=sub?'灯井':'传送';
     a.fast=()=>sub?QStory.well(a.id):QL.jump(a.id)
   }
   if(!sub&&a.id==='altar'&&CH.lv>=18&&a.current){
     a.fastName='副本';a.fast=()=>QStory.dungeon()
   }
 }
 const extra=[];
 if(sub)extra.push({id:'rise',n:'浮出 · '+QStory.wells[room],icon:'↑',go:()=>QStory.rise()});
 const terrain=sub?QDeep.atlas():QLand.miniature(false);
 return {
   title:sub?'青岚泽 · 水下':'青岚泽 · 水面',me:g.player,lim,sites,extra,
   ratio:sub?(lim.x1-lim.x0)/(lim.y1-lim.y0):1.5,bg:terrain||DArt.preload('map'),
   // 地表拼接图有一圈不可行走的边缘。投影与地图坐标始终对应，不再叠印两套地名。
   inset:!sub&&terrain?[.1,.125]:[0,0],
   goal,goalName:mark?.label,route:q.road,dest:q.dest,locked:QL.locked,
   snap(p){
     const a=QGeo.snap(p.x,p.y,sub);
     return dDist(p,a)>(sub?100:155)?null:a
   },
   move:(pt,n,r)=>QL.nav(pt,n,r)
 }
}
