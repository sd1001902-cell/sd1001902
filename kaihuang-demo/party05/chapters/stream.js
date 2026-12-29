// 同一张章图只按内容版本缓存。所有等待均可取消，过期请求无法切换场景。
const ChapterArt=(()=>{
 const ids=@@PLATE_IDS@@,previews=@@TOWN_PREVIEW@@,low=new Map();
 function preview(z){
   if(!previews[z])return null;
   if(!low.has(z)){const img=new Image();img.src=previews[z];low.set(z,img)}
   return low.get(z)
 }
 function url(file){return ids[file]?file+'?v='+ids[file]:file}
 let active=null;
 function begin(label){
   active?.cancel();
   const el=$('#qloading'),message=document.createElement('span'),button=document.createElement('button');
   button.type='button';button.className='btn';button.textContent='返回原地';
   const pending=new Set();
   let stop;
   const cancelled=new Promise((resolve,reject)=>{stop=reject});
   const op={closed:false,cancelled,pending,
     say(s){if(!op.closed)message.textContent=s},
     cancel(){if(!op.closed){stop(Error('已取消'));op.aborted=true;op.close()}},
     close(){
       if(op.closed)return;
       op.closed=true;
       for(const abort of [...pending])abort();
       if(active===op){active=null;el?.classList.remove('on');el?.replaceChildren()}
     }};
   button.onclick=op.cancel;active=op;op.say(label);
   if(el){el.replaceChildren(message,button);el.classList.add('on')}
   return op
 }
 function request(img,path,op,settle){
   let timer,attempt=0,done=false;
   const finish=ok=>{
     if(done)return;
     done=true;clearTimeout(timer);img.onload=img.onerror=null;
     op?.pending.delete(cancel);
     if(!ok)img.removeAttribute?.('src');
     settle(ok)
   };
   const cancel=()=>finish(false);
   function load(){
     if(op?.closed)return cancel();
     const n=++attempt;
     function retry(){if(n!==attempt||done)return;clearTimeout(timer);if(n<2&&!op?.closed)load();else finish(false)}
     img.onload=()=>{if(img.naturalWidth)finish(true);else retry()};
     img.onerror=retry;timer=setTimeout(retry,14000);
     img.src=url(path)
   }
   op?.pending.add(cancel);load()
 }
 // 南境按可见范围补图。弱网断线后仅当画面仍需要它时才重发。
 function background(img,path,first=false){
   if(img.khLoading||img.naturalWidth||Date.now()<(img.khRetry||0))return img;
   img.khLoading=true;img.decoding='async';if(first)img.fetchPriority='high';
   request(img,path,null,ok=>{img.khLoading=false;img.khRetry=ok?0:Date.now()+3000});
   return img
 }
 return {url,request,begin,background,preview,get loading(){return !!active}}
})();
