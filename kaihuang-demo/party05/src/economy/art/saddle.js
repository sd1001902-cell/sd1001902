// 只给大地图主角的渲染记录保存鞍位。采集中仍可开关回骑，读条、移速和拥有权沿用原值。
function transfer(r,ride,job,dt){
  const state=r.khBoard||(r.khBoard={id:ride,phase:ride?1:0,delay:0});
  const goal=ride&&!job?1:0;
  if(ride)state.id=ride;
  if(job&&!state.working){
    // 离鞍占用读条开头，短动作也会保留至少三分之二的作业时间。
    state.delay=Math.min(.30*state.phase,job.total*.32);
    state.period=state.phase?state.delay/state.phase:.30
  }
  state.working=!!job;
  if(!job){state.delay=0;state.period=.30}
  if(state.phase!==goal){
    const step=Math.min(.1,Math.max(0,dt))/state.period;
    state.phase=Math.abs(state.phase-goal)<=step+1e-6?goal:state.phase+(goal?step:-step)
  }
  state.seated=ease(state.phase);
  state.caption=job?(ride?'采后骑':'采后走'):state.phase!==goal?(ride?'上马中':'下马中'):'';
  if(!ride&&!state.phase)state.id='';
  return state
}
// 越鞍时近手稳住鞍沿，远腿先跨过，落脚时再屈膝。中途反向仍使用相同的支点。
function vault(c,x,y,L,scale,t,dir,mix){
  const arc=Math.sin(Math.PI*mix),bend=Math.sin(2*Math.PI*Math.min(.5,mix));
  const w={lean:.095*mix+.18*arc,dip:10*bend,shift:-6*arc,nod:-.06*arc,
    spine(A){
      spine(A);
      const ground=A.pose.foot;
      A.pose.foot=(x,y)=>ground(x+mix*28+arc*(x>0?20:-19),y-mix*31-arc*(x>0?12:43))
    },
    workHands(A){
      const x=20+mix*19,y=-74-mix*19;
      workArm(A,25,-138,47+arc*18,-96-arc*15,false);
      workArm(A,-28,-138,x,y,true);
      fist(A,47+arc*18,-96-arc*15,.16);fist(A,x,y,-.35)
    }
  };
  KH_FUSION.draw(c,x,y,L,{s:scale*FIG_K,dir,battle:true,t,work:w,noShadow:true})
}
