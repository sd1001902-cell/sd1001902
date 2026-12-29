// 三个入口使用同一份现场信息。临时事件没有任务进度，不抢主线追踪。
function dTrail8(d){
 const rows=[],seen=new Set();
 if(d.zone!=='waste')return rows;
 for(const site of d.wind?.sites?.()||[]){
    const at=dFocus('waste',site.at);
    if(!at||seen.has(site.id)||!site.title)continue;
    seen.add(site.id);
    const label=typeof site.place==='string'?(DT.maps.waste.points[site.place]?.n||site.place):'';
    rows.push({id:'wind8-'+site.id,type:'wind',title:site.title,lv:site.lv,zone:'waste',at,
      desc:(label?label+' · ':'')+'建议 '+site.lv+' 级'+(site.lv>d.ch.lv?'，可稍后再来':'，点按前往')})
 }
 return rows
}
function dWalk8(d,q){
 if(!d.fight.info().dead&&d.walk(q.zone,q.at)){
   d.toast('前往'+q.title+' · 摇杆可接手');d.fresh=0
 }
}
function dClock8(d){
 const t=Math.max(0,Math.floor(d.state.seconds||0));
 return Math.floor(t/60)+' 分 '+String(t%60).padStart(2,'0')+' 秒'
}
function dReward8(q){
 return !q.done&&q.reward>0?'经验 +'+q.reward:''
}
function DawnUI(d,run) {
 const modal=run.pineModal;
 const set=(e,a)=>{a=String(a||'');if(e.textContent!==a)e.textContent=a};
 const close=()=>{modal.hidden=true;modal.replaceChildren();d.fresh=0;run.resetTime()};
 const bind=(node,fn)=>node.onclick=e=>{e.stopPropagation();sfx('click',.5);fn()};
 const btn=(parent,txt,fn,cls='ssB')=>{let a=document.createElement('button');a.className=cls;a.textContent=txt;parent.appendChild(a);bind(a,fn);return a};
 const sheet=(title,wide=false)=>{
   run.release?.();
   d.stop();d.fight.cancel?.();modal.hidden=false;modal.innerHTML='<div class="ssBox'+(wide?' wide':'')+'" role="dialog" aria-modal="true"><header><b></b><div class="ssTabs"></div></header><main></main><footer></footer></div>';
   const head=modal.querySelector('header');set(head.firstChild,title);
   const x=btn(head,'×',close,'ssClose');x.setAttribute('aria-label','关闭');
   // 防止宿主把打开界面的同一次触摸再投递给新出现的关闭键。快按第二次仍可立即退出。
   const opened=performance.now();let intentional=false;
   x.addEventListener('pointerdown',()=>{intentional=true});
   x.addEventListener('click',e=>{if(!intentional&&e.detail>0&&performance.now()-opened<360){e.preventDefault();e.stopImmediatePropagation()}},true);
   return {body:modal.querySelector('main'),foot:modal.querySelector('footer'),tabs:modal.querySelector('.ssTabs')}
 };
 function dialog(title,body,choices){
   const t=sheet(title);t.body.className='txt';t.body.textContent=body;
   for(const [i,[label,func]] of (choices||[]).entries())btn(t.foot,label,()=>{close();func?.();d.fresh=0},'ssB'+(i?'':' prime'));
   if(!t.foot.children.length)btn(t.foot,'知道了',close)
 }
 function route8(body,q){
   const b=btn(body,'',()=>{close();dWalk8(d,q)},'ssRow ssEvent8');
   b.innerHTML='<span>前往 ›</span><b>'+esc(q.title)+'</b><small>'+(q.type==='wind'?'野外事件':'附近猎物')+'</small><div>'+esc(q.desc)+'</div>'
 }
 function journey8(body){
   const c=d.ch,s=d.state.story,b=s.book8||{},r=d.story.secrets(),step=Math.min(21,s.i||0);
   const state=step>=21?'断流已止':step<6?'初入山海':step<11?'追查车队':step<15?'追查水源':step<19?'遗迹救援':'北桥分水口';
   const xp=c.lv<LV_CAP?'　·　距 '+(c.lv+1)+' 级差 '+Math.max(0,xpNeed(c.lv)-c.xp)+' 经验':'';
   const tiles=[['主线经验',b.main],['支线经验',b.side],['猎怪经验',b.wild],['事件经验',b.events]];
   const panel=document.createElement('section');panel.className='ssStats8';
   panel.innerHTML='<div><span>野外活动时间　'+dClock8(d)+'</span><b>消失的河流</b>　'+state+'</div>'+
     '<div class="ssMeter8"><i style="width:'+100*step/21+'%"></i></div>'+
     '<p>主线 '+step+' / 21　·　'+esc(c.name)+'　'+c.lv+' 级'+xp+'</p>'+
     '<div class="ssValues8">'+tiles.map(([k,v])=>'<div>'+k+'<b>'+(Number(v)||0)+'</b></div>').join('')+'</div>'+
     '<p>击败野怪 '+(b.fieldKills||0)+'　·　击败对手 '+(s.pk||0)+'　·　夺猎 '+(s.steal||0)+'　·　拾遗 '+r.done+' / '+r.total+'</p>'+
     '<small>野外计时不含暂停对话、菜单和副本。以上仅统计南境野外经验。</small>';
   body.appendChild(panel);
   if(c.lv<10){
     const note=document.createElement('p');note.className='ssAside';
     note.textContent=c.lv<3?'跟随村内主线即可出发。':c.lv<8?'附近委托、野外事件和狩猎都能获得经验。8 级点亮遗迹入口后，可组队进本。':'星陨遗迹与野外委托都可升级。10 级领坐骑，过北桥去青岚泽。';
     body.appendChild(note)
   }
 }
 // 村闻要主动翻看。未遇见的支线只说方位，路边活动不计入任务。
 function wander(){
   if(d.zone==='hollow')return log(1);
   const {body,foot}=sheet(DZONE[d.zone][0]+' · 附近事件',true);
   const s=d.state.pineDays||{};
   const show=(label,desc,at,badge)=>{
      const line=btn(body,'',()=>{close();if(d.walk(d.zone,at))d.toast('去'+label+'看看 · 摇杆可接手')},'ssRow');
      line.innerHTML='<span>'+badge+'</span><b>'+esc(label)+'</b><div>'+esc(desc)+'</div>'
   };
   const tips=d.story.rumors?.()||[];
   const about=document.createElement('p');about.className='ssAside';about.textContent='点一个事件就能动身。点路上的 AI 冒险者可邀请同行，离开本图时自动道别。';body.appendChild(about);
   for(const q of dTrail8(d))route8(body,q);
   const prey=d.story.hunting?.();
   if(prey)route8(body,{...prey,title:prey.name,desc:prey.lv+' 级 · 猎物会巡逻，抵达后点选攻击'});
   for(const tip of tips)show(tip.desc.split('，')[0],tip.desc,tip.at,'听说');
   for(const a of d.events.places())show(a.title,a.desc,a.at,s[a.key]?'再访':'闲逛');
   btn(foot,'同伴',()=>d.friends.menu());btn(foot,'回行记',()=>log());btn(foot,'继续走',close,'ssB prime')
 }
 function log(filter=0){
   const a=d.story.log(),{body,foot,tabs}=sheet('南境行记',true);
   for(const [i,n]of ['待完成','本地','已完成','旅程'].entries())btn(tabs,n,()=>log(i),filter===i?'on':'');
   if(filter===3)journey8(body);
   if(filter<2)for(const q of dTrail8(d))route8(body,q);
   for(const q of a.filter(q=>filter!==3&&(filter===2?q.done:!q.done&&(!filter||q.zone===d.zone)))){
      const b=btn(body,'',()=>{
       if(q.done){dialog(q.title,q.desc,[['返回行记',()=>log(filter)]]);return}
       const go=()=>{close();d.story.track(q.id);if(q.zone&&q.at)d.walk(q.zone,q.at);d.fresh=0};
       if(q.type==='main'||q.id==='east'||q.id==='west')go();
       else dialog(q.title,q.desc,[['追踪前往',go],['返回行记',()=>log(filter)]]);
      },'ssRow'+(q.done?' done':''));
      b.innerHTML='<span>'+esc(DZONE[q.zone]?.[0]||'见闻')+'</span><b>'+esc(q.title)+'</b><small>'+esc(q.type==='main'?'主线':q.done?'已完成':q.type==='secret'?'拾遗':'支线')+(dReward8(q)?'　'+dReward8(q):'')+'</small><div>'+esc(q.desc)+'</div>'
   }
   if(!body.childElementCount)body.innerHTML='<div class="txt">暂无记录</div>';
   const r=d.story.secrets();
   foot.innerHTML='<small>'+(filter===3?'寻访 '+Object.keys(d.state.pins).length+' 处　拾遗 '+r.done+' / '+r.total:'野外活动时间　'+dClock8(d))+'</small>';
   if(d.events)btn(foot,'附近事件',wander)
   if(d.ch.lv>=10)btn(foot,'去青岚泽',()=>{close();d.marsh()},'ssB prime');
   btn(foot,'地图',()=>map());btn(foot,d.zone==='hollow'?'寻路回井口':'追踪主线',()=>{close();d.story.track('main');d.track()},'ssB prime')
 }
 function map(){
   if(!modal.hidden)close();
   return Journey.localMap()
 }
 return {map,log,wander,dialog,close,open:()=>!modal.hidden}
}
