/* 点地走路。青岚泽、雪山、草原、云上、团本、战场和竞技场用这一份，五人本和秘境的五张图、第一章各有自己的寻路。
   规矩都一样：点空地就走过去，打着架也能走；推摇杆、放技能、点怪都算改主意，马上停。
   走的时候等于替玩家推着摇杆，全自动、骑乘、化身、潜水都照推摇杆那一套算，这里不另开规则。 */
const khWalk=(()=>{
  let goal=null;
  const stop=()=>{goal=null};
  const pvp=g=>g.kind==='arena'||g.kind==='bg';
  // 已经交上手。野外怪盯上来不算，挨了打或自己出手才算，和骑马减速用同一条。
  const fighting=g=>pvp(g)||(g.kind==='field'?g.khRideHit>g.t||!!g.boss?.combat:!!g.seal||raidFighting(g));
  // 点在按键边上多半是没按准，不当成点地。
  function nearKeys(p){
    if(khTownField(G))return false;
    const by=(b,r)=>!!b&&Math.hypot(p.x-b.x,p.y-b.y)<b.r+r;
    return HUD.btn.some(b=>by(b,16))||[HUD.cyc,HUD.pot,HUD.drum,HUD.buff,HUD.menu].some(b=>by(b,14))
  }
  // 各章地面自带路网，别的场地没有，每一拍照着场地里现成的绕路走。
  function land(g){
    if(g.ridge)return {snap:(x,y)=>Ridge.QGeo.snap(x,y,g.ridge.sub),path:(p,to)=>Ridge.QL.way?.(p,to)||Ridge.QGeo.path(p.x,p.y,to.x,to.y,g.ridge.sub)};
    if(g.ql)return {snap:(x,y)=>QGeo.snap(x,y,g.ql.sub),path:(p,to)=>QGeo.path(p.x,p.y,to.x,to.y,g.ql.sub)};
    if(g.pine){
      const d=g.pine,z=d.zone,on=q=>({x:q.x*d.K,y:q.y*d.KY}),off=q=>({x:q.x/d.K,y:q.y/d.KY});
      return {snap:(x,y)=>on(DT.snap(z,x/d.K,y/d.KY)),path:(p,to)=>(DT.path(z,off(p),off(to))||[]).map(on)}
    }
    return null
  }
  // 照着玩家做一个影子去试探，落脚点和方向写在影子上，不动真人。
  const shade=(p,at)=>Object.assign(Object.create(p),{dash:null},at);
  // 把一个点收进站得住人的地面。
  const foot=(g,x,y)=>{const to=shade(g.player,{x,y,px:x,py:y});clampB(g,to);return {x:to.x,y:to.y}};
  function go(g,x,y){
    const p=g.player,field=land(g);
    const to=field?field.snap(x,y):foot(g,x,y);
    let road=null;
    if(!to||Math.hypot(to.x-x,to.y-y)>90){toast('这里过不去');return false}
    if(Math.hypot(to.x-p.x,to.y-p.y)<12)return true;
    if(field){
      road=field.path(p,to);
      if(!road?.length){toast('这里过不去');return false}
      road=road.map(q=>({x:q.x,y:q.y}))
    }
    goal={g,x:to.x,y:to.y,road,field,at:g.t,ox:p.x,oy:p.y,check:g.t+.5,stuck:0,hot:fighting(g),ghost:null};
    p.chase=null;return true
  }
  function tap(g,x,y){
    const p=g?.player;
    if(!p?.alive||g.state!=='play'||JOY.on||HUD.mapBig||p.swal>0)return false;
    if(g.rideQuest||g.night?.chase||g.crownTransfer||g.ridge&&Ridge.Flight.active)return false;
    go(g,CAM.x+(x-LW/2-CAM.sx)/VIEW.z,CAM.y+(y-LH/2-CAM.sy)/VIEW.z/KY);
    return true
  }
  // 摇杆圈里干脆地点一下也算点地。打着架的时候不算，免得想挪一小步却跑出老远。
  const quick=()=>NOW-JOY.at<.3&&!fighting(G);
  function aim(g,p,w){
    if(!w.road){
      if(Math.hypot(w.x-p.x,w.y-p.y)<=10)return null;
      const s=w.ghost||=shade(p,{});
      s.mx=s.my=0;
      if(pvp(g))moveTo(s,w.x,w.y,10);else if(navTo(g,s,w.x,w.y,10))return null;
      return [s.mx,s.my]
    }
    while(w.road.length&&Math.hypot(w.road[0].x-p.x,w.road[0].y-p.y)<Math.max(6,p.spd*khRideSpeed(g,p)*TICK*.6))w.road.shift();
    if(!w.road.length)return null;
    const q=w.road[0],dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy)||1;
    return [dx/d,dy/d]
  }
  // 每一拍开始前替玩家推一下摇杆。返回真表示这一拍的方向是它给的，过后要还原。
  function step(g){
    const w=goal;if(!w)return false;
    const p=g?.player,I=g?.input;
    if(w.g!==g||!p.alive||g.state!=='play'||Math.hypot(I.mx,I.my)>.05||I.press.length||I.target||I.cycle||I.pull||
       fighting(g)&&!w.hot||g.t-w.at>12){stop();return false}
    // 走着走着又去点了人、点了任务，那边已经在带路，让给它。
    if(g.t-w.at>.1&&(g.ridge?.road||g.ql?.road||g.pine?.trip||g.ydPath||g.ntRoute)){stop();return false}
    if(p.stun>0||p.dash||p.kb||hasBuff(p,'root')){w.check=g.t+.5;return false}
    if(g.t>=w.check){
      if(Math.hypot(p.x-w.ox,p.y-w.oy)<5){
        if(++w.stuck>2){stop();return false}
        if(w.field){const r=w.field.path(p,w);if(r?.length)w.road=r.map(q=>({x:q.x,y:q.y}))}
      }else w.stuck=0;
      w.ox=p.x;w.oy=p.y;w.check=g.t+.5
    }
    const v=aim(g,p,w);
    if(!v||!v[0]&&!v[1]){stop();return false}
    I.mx=v[0];I.my=v[1];return true
  }
  // 落点画一圈，走到就没了。
  function draw(c,g){
    const w=goal;if(!w||w.g!==g)return;
    const [x,y]=W2S(w.x,w.y),k=(g.t-w.at)*1.4%1,z=VIEW.z;
    c.save();c.lineWidth=2;
    c.strokeStyle='rgba(255,230,155,.85)';c.beginPath();c.ellipse(x,y,17*z,17*z*KY,0,0,TAU);c.stroke();
    c.strokeStyle='rgba(255,245,187,'+(1-k)*.8+')';c.beginPath();c.ellipse(x,y,(17+14*k)*z,(17+14*k)*z*KY,0,0,TAU);c.stroke();
    c.restore()
  }
  return {tap,go,foot,stop,step,draw,quick,nearKeys,fighting,get goal(){return goal}}
})();
