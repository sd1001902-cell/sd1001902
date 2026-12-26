function twClose(){
 $('#s-trail').onclick=null;$('#s-trail').innerHTML='';uiShow('');PAUSED=false;LAST=performance.now();ACC=0;SLOWT=0;khReleaseControls()
}
function twPanel(mode){
 const g=G,q=g?.tw,holder=$('#s-trail');
 if(!q||mode!=='route'||!twCanChange(g))return;
 HUD.mapBig=false;khReleaseControls();PAUSED=true;
 const d=twRealmDefs[g.dgId],label=twRealmName();
 const challenge=(g.ks.lv>=5?' · 头领怒号要打断':'')+(g.ks.lv>=15?' · '+TW_HIGH_RULES[g.dgId].join('，')+(g.ks.lv>=18?'（尾王两次）':''):'');
 const act=(id,t,big=false)=>'<button class="'+(big?'big':'btn')+'" data-tw="'+id+'">'+t+'</button>';
 if(mode==='route'){
   let a=q.a,b=q.b;
   const line=(v,s)=>'<button data-path="'+v+'" '+(twLocked(g,v<=5?'a':'b')?'disabled':'')+' aria-pressed="'+(v===a||v===b)+'"><b>'+twLane(v)+'</b><span>'+s+'</span></button>';
   const option=(z,sub)=>{
     if(g.dgId==='ruins')return line(z,sub);
     const lane=KS_FORKS[g.dgId][z<6?0:2].lanes[z<6?z-3:z-9];
     return line(z,lane.sub+(z<6?'<br>'+KS_RELAY[g.dgId][z-3].n.split('，').pop():''))
   };
   const redraw=()=>{
     holder.innerHTML='<div class="tw-box tw-plan"><h2>'+label+' · 选路线</h2><div class="tw-desc">进支路前可改选，选路暂停计时'+challenge+'</div><h3>'+d.fork[0]+(twLocked(g,'a')?' · 已锁定':'')+'</h3><div class="tw-paths">'+
       option(3,'打断治疗 · 暗河裂片不分裂')+option(4,'成群清怪 · 暗河少一名信徒')+option(5,'单点精英 · 暗河信徒不发狂')+
       '</div><h3>'+d.fork[1]+(twLocked(g,'b')?' · 已锁定':'')+'</h3><div class="tw-paths">'+option(9,'引并封冲撞裂墙，抄近路')+option(10,'走吊桥，留意桥上的巡逻队')+
       '</div><div class="tw-actions">'+act('close','返回')+act('confirm','按此路线出发',true)+'</div></div>'
   };
   redraw();uiShow('trail');
   holder.onclick=e=>{
    const btn=e.target.closest('button');if(!btn||btn.disabled||G!==g||SCREEN!=='trail')return;
    const id=btn.dataset.tw,v=Number(btn.dataset.path);
    if(v){if(v<=5)a=v;else b=v;redraw();return}
    if(id==='close')twClose();
    if(id==='confirm'&&twChoose(g,a,b)){twClose();twAct()}
   };return
 }
}
