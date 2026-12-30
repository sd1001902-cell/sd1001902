// 街口和短栈双向相连。新地面、返回地面均先解码成功，过场中保留原位置和队伍。
async function passage(id,u,v){
  const g=G,q=current(),p=g.player;
  if(locked()||q.passing)return;
  const dest=project(u,v);
  if(!QGeo.free(dest.x,dest.y)||QGeo.zone(dest.x,dest.y)!==id)return toast('此处暂时无法通行');
  cancel();khReleaseControls();q.passing=true;PAUSED=true;HUD.ctxOn=null;
  const veil=document.createElement('div');
  veil.style.cssText='position:fixed;inset:0;z-index:9998;pointer-events:auto;background:#1e2d3c;opacity:0;transition:opacity .18s';
  document.body.appendChild(veil);
  void veil.offsetWidth;veil.style.opacity=1;
  const wait=ms=>new Promise(done=>setTimeout(done,ms));
  // 网慢的时候说一声正在去哪。
  veil.style.cssText+=';display:flex;align-items:center;justify-content:center;color:#ffe7b8;font:600 16px sans-serif';
  const slow=setTimeout(()=>{veil.textContent='正前往'+QPts[id].n+'……'},700);
  let ok=false;
  try{
    await Promise.all([wait(200),QLand.prepare(id)]);
    if(G!==g)return;
    const yard=!!QLand.yards[id];
    if(id==='forge')CloudRun.inTown=true;
    if(yard&&CH.khMounted){CH.khMounted=0;khMountSync(g,CH)}
    Object.assign(p,dest,{px:dest.x,py:dest.y,mx:0,my:0,chase:null,face:id==='street'||id==='s10'?0:PI});
    for(const [unit,dx,dy] of [[q.ally,-36,29],[p.pet,35,21]]){
      if(!unit)continue;
      const a=QGeo.snap(p.x+dx,p.y+dy);
      Object.assign(unit,a,{px:a.x,py:a.y,mx:0,my:0})
    }
    q.id=id;q.anchor=id;q.safe={...dest};g.camp=[p.x,p.y-70];
    state.id=id;state.visits[id]=true;
    spawnField(g);fxReset();QLand.releaseYards(id);save();
    CAM.x=p.x;CAM.y=p.y-16;QLand.frame(g);
    banner(id==='wharf'?(u<1250?'晒衣坡':'回信埠'):QPts[id].n,'#ffe2a9',1.6);
    ok=true;
  }catch(err){
    console.error(err);toast('山路载入失败，请重试')
  }finally{
    clearTimeout(slow);
    if(G===g){
      q.passing=false;khReleaseControls();PAUSED=false;LAST=performance.now();ACC=0;status()
    }
    requestAnimationFrame(()=>{veil.style.opacity=0;setTimeout(()=>veil.remove(),220)})
  }
  return ok
}
