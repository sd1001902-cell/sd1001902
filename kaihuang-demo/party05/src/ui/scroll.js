// 原生滚动有起步距离。浏览器仍可能把短拖合成为一次点击，尤其是从按钮上起滑时。
// 捕获在稳定的宿主上，不随列表刷新重复绑定。只取消拖动后的 click，不接管滚动、战斗或地图操作。
function khGuardSwipe(doc){
  let point=null,dragged=false;
  const passive={passive:true,capture:true};
  const inPanel=el=>el?.closest?.('#s-menu,#s-pop,#s-npc,.scroll,.khPick,.rg-scroll,.ssBox,.sq,.qcs');
  doc.addEventListener('pointerdown',e=>{
    if(e.isPrimary===false)return;
    dragged=false;point=null;
    if(e.pointerType==='mouse'||!inPanel(e.target))return;
    const list=e.target.closest('.scroll,.kcDetail,.kpRows,.rg-scroll,.ssTabs,.ssBox main,.sq,.qcs,.khPathStrip');
    point={id:e.pointerId,x:e.clientX,y:e.clientY,list,top:list?.scrollTop,left:list?.scrollLeft}
  },passive);
  const check=e=>{
    if(!point||point.id!==e.pointerId)return;
    const {x,y,list,top,left}=point;
    if(e.type==='pointercancel'||Math.hypot(e.clientX-x,e.clientY-y)>=7||
      (list&&(Math.abs(list.scrollTop-top)>2||Math.abs(list.scrollLeft-left)>2)))dragged=true;
    if(dragged||e.type!=='pointermove')point=null
  };
  for(const type of ['pointermove','pointerup','pointercancel'])doc.addEventListener(type,check,passive);
  doc.addEventListener('click',e=>{
    if(!dragged||(!e.detail&&!e.pointerType)||!inPanel(e.target))return;
    e.stopPropagation();e.preventDefault()
  },{capture:true})
}
if(typeof document!=='undefined'&&document.addEventListener)khGuardSwipe(document);
