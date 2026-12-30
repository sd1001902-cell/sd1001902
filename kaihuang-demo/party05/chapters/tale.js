/* 任务窗口。四章的对话共用一个样子：左边是眼前的实景，右边一页旧纸，下面是要做的事。样式在 tale.css。 */
const Tale=(()=>{
  // 不带按键重画一帧，再裁玩家四周，人和景都是现场的。画不出来时只留边框和地名。
  function view(g){
    const from=$('#cv'),keep=FDT;
    if(!g?.player||!from?.width)return null;
    try{
      FDT=0;render(g,1);
      const w=204,h=246,k=from.width/LW,[px,py]=W2S(g.player.x,g.player.y),cv=document.createElement('canvas');
      cv.width=w*2;cv.height=h*2;
      const c=cv.getContext('2d');c.imageSmoothingQuality='high';
      c.drawImage(from,clamp(px-w/2,0,LW-w)*k,clamp(py-h*.6,0,LH-h)*k,w*k,h*k,0,0,cv.width,cv.height);
      return cv
    }catch(e){return null}finally{FDT=keep}
  }
  const dress=(seal,place)=>'<figure class="ktPic"><figcaption>'+esc(place)+'</figcaption></figure><i class="ktSeal">'+[...seal].join('\n')+'</i>';
  const hang=(el,shot)=>{if(shot)el?.querySelector?.('.ktPic')?.prepend?.(shot)};
  // 第二章起的对话画在 #s-ql 里。buttons 是拼好的按钮。
  function box(el,{title,seal,place,body,decor='',buttons,cls=''},shot){
    el.innerHTML='<div class="ktBox '+cls+'">'+dress(seal,place)+'<h2 class="ktTitle">'+esc(title)+'</h2><div class="ktBody scroll">'+decor+
      '<p class="pineTalk">'+esc(body)+'</p></div><div class="ktRow">'+buttons+'</div></div>';
    hang(el,shot)
  }
  return {view,dress,hang,box}
})();
