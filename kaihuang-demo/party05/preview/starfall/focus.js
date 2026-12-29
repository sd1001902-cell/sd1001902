// 远程领队点怪或全自动接敌时，坦克和近战沿直达路段向前排队。
// 不替玩家移动或开怪。拐角、隔墙、点地、接战后沿用原站位。
;(()=>{
  const march=twMarch;
  twMarch=function(g,u){
    const p=g.player,q=g.tw;
    if(g.dgId!=='ruins'||!q||g.pull||u===p||!p.alive||HUD.mapBig||q.destination||
       CLS[p.cls].auto?.melee||!CLS[u.cls].auto?.melee||roleOf(u)==='heal'||dist(u,p)>350)
      return march(g,u);
    const e=g.byId[q.aim||p.cast?.tid||g.auto&&!g.manual&&q.interest];
    if(!tgCanPull(g,e)||e.combat||!twFree(g,...plane(p),...plane(e)))return march(g,u);
    const d=dist(p,e);
    if(d>650||d<95)return march(g,u);
    const dx=(e.x-p.x)/d,dy=(e.y-p.y)/d,tank=u===g.tank;
    const ahead=Math.min(tank?210:170,d-e.r-(tank?78:112)),side=tank?-24:35;
    const next=plane({x:p.x+dx*ahead-dy*side,y:p.y+dy*ahead+dx*side});
    if(!twFree(g,...plane(u),...next)||!twFree(g,...plane(p),...next))return march(g,u);
    twMove(g,u,...next,10)
  }
})();
