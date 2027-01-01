/* 同一术士的异兽合围。只处理术士刚加入的绘制行，足下排序、阴影和贴图共用一个脚点。 */
;(()=>{
  const collect=khWlCanvas.list,groups=new WeakMap();
  function together(u,b){
    for(const other of u.wl.beasts)if(other!==b&&other.tid===b.tid)return true;
    return false;
  }
  function place(G,row,al,now){
    const r=row[2],{u,b,v}=r;
    if(!b)return; // 生魂
    const t=b.tid&&G.byId[b.tid],shared=t?.alive&&together(u,b);
    let state=v.formation;
    if(!shared&&!state)return;
    // 号令编排时的脚点就是战斗位置加动作偏移，回程才重新叠加普通站位。
    // 直接沿用原画面的起落，不复制三连咬、共鸣或俯冲的时序表。
    const staged=v.on&&Math.abs(r.x-lerp(b.px??b.x,b.x,al)-v.ox)<.01&&
      Math.abs(r.y-lerp(b.py??b.y,b.y,al)-v.oy)<.01;
    if(staged||b.leap&&!v.on&&(!state||b.k!=='qi')){
      if(!state)v.formation=state={};
      state.x=r.x;state.y=r.y;state.at=now;state.release=0;
      return;
    }
    let x=r.x,y=r.y,tx,amount=0;
    if(shared){
      tx=lerp(t.px??t.x,t.x,al);
      const ty=lerp(t.py??t.y,t.y,al),radius=t.r;
      // 仍在赶路的异兽不提前移到怪身边。最后一小段逐渐分开。
      amount=Math.min(1,Math.max(0,(radius+112-Math.hypot(b.x-tx,b.y-ty))/54));
      if(amount>0){
        // 按接敌时主人所在侧分工，主人过中线时不会让两只地兽来回换边。
        let group=groups.get(u);
        if(group?.target!==t){
          group={target:t,side:u.x<=tx?-1:1};groups.set(u,group);
        }
        const qi=b.k==='qi',bird=b.k==='bi',side=qi?group.side:-group.side;
        const extra=qi?(khBurstKey(G,u)==='wl_king'?13:u.flags?.wl_elder?6:0):0;
        const width=radius+(bird?46:qi&&b.leap?24:38)+extra;
        const depth=bird?-29-Math.min(22,radius*.6):(qi?8:17)+Math.min(16,radius*.25);
        let gx=tx+side*width,gy=ty+depth/KY;
        // 狭窄栈道上的地兽优先留在可通行桥面。
        if(G.tw&&!bird&&!twFree(G,tx+SX,ty*KY+SY,gx+SX,gy*KY+SY)){
          gx=b.x;gy=b.y;
        }
        x=lerp(x,gx,amount);y=lerp(y,gy,amount);
      }
    }
    // 保留上次画面脚点供转场及下一招起跳使用，绝不回写 b 的移动、朝向和目标。
    if(state){
      const dt=now-state.at;
      // 换怪或解散后即使一直在奔跑，也要结束缓动，交还原来的步幅和脚点。
      if(amount)state.release=0;
      else if(!state.release)state.release=now+.25;
      else if(now>=state.release){v.formation=null;return}
      if(dt>=0&&dt<.25&&Math.hypot(x-state.x,y-state.y)<230){
        const k=state.release?dt/(state.release-now+dt):1-Math.exp(-(v.on?9:16)*dt);
        x=lerp(state.x,x,k);y=lerp(state.y,y,k);
      }
    }
    if(!amount&&Math.hypot(x-r.x,y-r.y)<.5){v.formation=null;return}
    if(!state)v.formation=state={};
    state.x=v.x=r.x=x;
    state.y=v.y=r.y=row[0]=y;
    state.at=now;
    if(amount>.5&&Math.abs(tx-x)>5)r.dir=v.dir=tx>x?1:-1;
  }
  khWlCanvas.list=function(G,rows,al,vis){
    const start=rows.length;
    collect(G,rows,al,vis);
    const now=G.t+(al-1)*TICK;
    for(let i=start;i<rows.length;i++)place(G,rows[i],al,now);
  };
})();
