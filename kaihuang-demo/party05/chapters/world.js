// 世界图的坐标以原画左上角为原点，单位为百分比。比例与可点击区域一起缩放。
const WorldAtlas=(()=>{
  const stops=[
    ['bell','钟塔城',14,78], ['pine','松风村',31,80],
    ['waste','陨星荒原',47,65,'3–10'], ['peach','桃溪村',66,80], ['sun','扶桑营',85.5,79],
    ['marsh','青岚泽',50,40,'10–20'], ['youshan','幽都山',27,21,'20–30'],
    ['zhuolu','涿鹿之野',70,23.5,'30–40']
  ];
  const old=[['legacy-wastes','陨星荒原'],['legacy-marsh','青岚泽']];
  function location(){
    if(G?.pine)return G.pine.zone;
    if(G?.ql)return 'marsh';
    const zone=G?.zone?.id||CH.zone;
    return zone==='wastes'||zone==='marsh'?'legacy-'+zone:zone
  }
  function close(){
    if(SCREEN!=='world')return;
    PAUSED=false;LAST=performance.now();ACC=0;uiShow('');
    $('#s-world').innerHTML=''
  }
  function open(){
    if(!CH||G?.kind!=='field'||SCREEN==='world')return;
    const root=$('#s-world'),here=location(),legacy=here.startsWith('legacy-');
    const current=stops.concat(old).find(([id])=>id===here)?.[1]||'野外';
    const title=current+(G.ql?.sub?' · 水下':legacy?' · 旧地图':'');
    function destination([id,name,x,y,lv]){
      const reason=Journey.canWarp(id),active=here===id;
      const pos=x==null?'':' style="left:'+x+'%;top:'+y+'%"';
      return '<button type="button" data-warp="'+id+'"'+pos+
        ' class="'+(x==null?'btn wa-old':'wa-pin')+(lv?' wa-zone':'')+(active?' wa-here':'')+(reason?' wa-locked':'')+'"'+
        (active?' aria-current="location"':'')+' aria-label="'+esc(name+(active?'，当前位置':'')+'，'+(reason||'传送'))+'">'+
        '<b>'+name+'</b>'+(lv?'<small>'+lv+' 级</small>':'')+'</button>'
    }
    const hint='轻点地图上的地名传送',last=Journey.previous();
    root.innerHTML='<div class="wa-board">'+
      '<div class="wa-sheet"><div class="wa-land"><img src="art/world.webp" alt="山海大陆" draggable="false">'+
      stops.map(destination).join('')+'</div></div>'+
      '<aside><header><h2>世界地图</h2><button class="wa-close" aria-label="关闭地图">×</button></header>'+
      '<div class="wa-place">'+cvs('data-ui="gate"',18)+'<strong>'+esc(title)+'</strong></div>'+
      '<button class="btn wa-local">当前区域<span>查看'+(G.ql?.sub?'水下':'区域')+'地图</span></button>'+
      (last?'<button class="btn wa-return" data-warp="resume">继续探索 · '+esc(last)+'</button>':'')+
      '<div class="wa-hint" role="status">'+hint+'</div>'+
      '<div class="wa-archive"><div>'+cvs('data-ui="quest"',15)+' 旧任务地图</div>'+old.map(destination).join('')+'</div>'+
      '</aside></div>';
    PAUSED=true;HUD.mapBig=false;uiShow('world');paintIcons(root);
    root.querySelector('.wa-close').onclick=close;
    root.querySelector('.wa-local').onclick=()=>{
      if(SCREEN!=='world')return;
      close();Journey.localMap()
    };
    for(const button of root.querySelectorAll('[data-warp]'))button.onclick=()=>{
      if(SCREEN!=='world')return;
      const id=button.dataset.warp,reason=Journey.canWarp(id);
      if(reason){
        const feedback=root.querySelector('.wa-hint');
        feedback.textContent=reason;feedback.classList.add('wa-warn');
        return
      }
      close();return Journey.warp(id)
    }
  }
  return {open,close}
})();
