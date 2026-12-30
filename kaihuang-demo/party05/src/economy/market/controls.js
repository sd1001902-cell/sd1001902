  // 使用浏览器原生滚动。竖持时游戏画面会旋转 90°，不能锁定视口的单一轴。
  // 慢拖偶尔会补发 click，捕获阶段仅拦截本次触摸，不吞下一次点按或键盘操作。
  function guardSwipe(list){
    let point=null,dragged=false;
    list.addEventListener('pointerdown',e=>{
      if(e.isPrimary===false)return;
      dragged=false;
      point=e.pointerType==='mouse'?null:{id:e.pointerId,x:e.clientX,y:e.clientY,top:list.scrollTop}
    },{passive:true});
    const check=e=>{
      if(!point||point.id!==e.pointerId)return;
      if(Math.hypot(e.clientX-point.x,e.clientY-point.y)>=7||Math.abs(list.scrollTop-point.top)>2)dragged=true;
      if(e.type!=='pointermove')point=null
    };
    list.addEventListener('pointermove',check,{passive:true});
    list.addEventListener('pointerup',check,{passive:true});
    list.addEventListener('pointercancel',e=>{
      if(point?.id===e.pointerId){point=null;dragged=true}
    },{passive:true});
    list.addEventListener('click',e=>{
      if(!dragged||(!e.detail&&!e.pointerType))return;
      e.stopPropagation();e.preventDefault()
    },true)
  }
