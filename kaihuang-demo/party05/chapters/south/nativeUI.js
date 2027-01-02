// 原版战斗界面直接读取 HUD.map、HUD.track、HUD.mark、HUD.ctxOn。
// 松风村只提供目标和操作回调，不另建技能、移动、选怪、装备、战斗模式或设置。
function pineUI(g){
  const d=g.pine,zone=g.zone; if(d.zone!=='hollow')DArt.preload(d.zone);
  let nParty=g.party.length,tip='',busy=false,disposed=false;
  function lock(){
    khReleaseControls();
    PAUSED=true;ACC=0;busy=true;khKeepRolling(close);
    if(Capital.active())Capital.refresh()
  }
  function resume(){
    if(!busy||disposed||G!==g)return;
    busy=false;
    PAUSED=false;KH_FLOW=null;ACC=0;LAST=performance.now();
    if(SCREEN==='pop')uiShow('');else if(Capital.active())Capital.refresh();
    d.fresh=0
  }
  const close=resume;
  const dispose=()=>{disposed=true};
  // 村民对话走原版 popup，支持读条暂停、菜单返回和直接打开下一段对话。
  function dialog(title,body,choices=[]){
    if(disposed||G!==g)return;
    lock();
    const list=choices?.length?choices:[['知道了']];
    const actions=list.map(([t,fn],i)=>({t,big:list.length===1,fn:()=>{
      if(!busy||G!==g||disposed)return;
      close();fn?.()
    }}));
    if(choices?.length)actions.push({t:'稍后',fn:close});
    const shot=d.headless?null:Tale.view(g);
    popup(title,Tale.dress('见闻',zone.n)+'<div class="pineTalk">'+esc(body)+'</div>',actions,'pineDialog ktPage');khKeepRolling(close);
    Tale.hang($('#pbody'),shot)
  }
  function layout(){
    if(nParty!==g.party.length){nParty=g.party.length;hudLayout()}
  }
  function tint(c,m){
    if(d.zone==='hollow'){
      c.save();c.translate(m.x,m.y);c.scale(m.w/1536,m.h/1024);HollowLand.map(c,d);c.restore();return
    }
    const mapImage=DArt.preload(d.zone);
    if(mapImage.naturalWidth)c.drawImage(mapImage,m.x,m.y,m.w,m.h)
  }
  function returning(){
    return Capital.active()&&!d.trip&&(d.ch.lv>=10||!!Journey.previous())
  }
  // 点任务栏带路，赶路时再点同一项停下。
  function taskTap(p){
    const row=khTrackHit(p);
    if(!row)return false;
    if(!g.player.alive)return true;
    sfx('click',.6);
    const goal=d.trip?.goal?.id;
    if(d.trip&&(row.id==='head'||!row.id||!goal||row.id===goal)){d.stop();d.toast('已停止寻路')}
    else if(returning())Journey.previous()?Journey.warp('resume'):WorldAtlas.open();
    else (d.zone==='hollow'?d.quest:KhPosts.here()||d.quest).go(row.id);
    d.fresh=0;return true
  }
  function act(a){
    if(!g.player.alive||disposed||G!==g)return;
    const q=d.controls().find(it=>it.id===a.id&&it.label===a.label);
    if(q)q.act();
    d.fresh=0;
    if(!disposed&&G===g)tracker()
  }
  function context(actions){
    if(!actions.length)return null;
    const a=actions[0];
    if(actions.length===1)return {s:a.label,fn:()=>act(a)};
    return {s:actions.length===2?a.label+' · '+actions[1].label:a.label+' 等 '+actions.length+' 项',
      fn:()=>dialog(zone.n,'选择现在要做的事。',actions.map(item=>[item.label,()=>act(item)]))}
  }
  function tracker(){
    if(disposed||G!==g||!d.fight||!d.quest)return;
    layout();
    const pl=g.player,ch=d.ch,q=d.q=d.quest.info(),point=dGoal(d,q.zone,q.at);
    const nearPlaza=Capital.active()&&dDist(d.p,dFocus(d.zone,'plaza'))<38;
    const plaza=nearPlaza&&!d.trip&&q.zone!==d.zone;
    HUD.mark=point&&!plaza?[point.x*d.K,point.y*d.KY]:null;
    HUD.track=d.quest.lines(d.trip?'赶路':'');
    if(returning()){
      const last=Journey.previous();HUD.mark=null;
      HUD.track=[{txt:last?'继续探索 · '+last:'选择探索地点',done:false},{txt:last?'点此前往':'打开世界地图',done:false}]
    }
    if(d.trip?.cityService){
      HUD.mark=null;
      HUD.track=[{txt:'寻路中 · '+d.trip.cityService,done:true},{txt:'推摇杆取消',done:false}]
    }
    // 任务和场景的按键优先，空位只保留仍有效的已显示采集键。
    const actions=pl.alive?d.controls():[];
    if(Capital.active()&&actions.some(a=>/^(guide-|tutor-)/.test(a.id)))HUD.mark=null;
    HUD.ctxOn=context(actions)||HUD.ctxOn?.keepGather?.(g)||null;
    HUD.xp=ch.lv>=LV_CAP?null:{fr:ch.xp/xpNeed(ch.lv)};
    HUD.dotMenu=hasDot();
    tip=pl.alive?(d.guideEnd>d.t?d.guideText:q.hint||''):'';
  }
  function guidance(c){
    if(!busy&&g.player.alive&&d.bubble?.until>d.t&&!Capital.active()){
      const [x,y]=W2S(g.player.x,g.player.y),w=Math.min(266,LW-32);
      const lines=d.bubble.body.match(/.{1,18}/gu)||[],h=lines.length*17+12;
      const l=clamp(x-w/2,8,LW-w-8),t=Math.max(MateCard.below(45,6),y-80-h);
      c.save();rr(c,l,t,w,h,8);c.fillStyle='#102727ef';c.fill();c.strokeStyle='#ccb37a';c.stroke();
      lines.forEach((line,i)=>txt(c,line,l+w/2,t+18+i*17,'600 13px '+FONT,'#fff1d0','center'));
      c.restore();return
    }
    if(d.zone==='waste'&&g.player.alive&&!busy){const f=d.fight.info(),m=HUD.map;const msg=f.safe?'安全区':f.protect>0?'保护 '+Math.ceil(f.protect)+' 秒':f.pk?'交战区':'新手保护';txt(c,msg,m.x+m.w/2,m.y+12,'600 10px '+FONT,f.pk?'#ffad88':'#afffc6','center',3)}
    if(!tip||busy||Capital.active()||!g.player.alive||FX.banner||MateCard.info)return;
    c.save();
    const w=Math.max(160,LW-2*(Math.max(SAFE.l,SAFE.r)+170));
    c.textAlign='center';c.font='600 12px '+FONT;c.lineWidth=3;c.strokeStyle='rgba(0,0,0,.85)';
    const y=MateCard.below(67,15);c.strokeText(tip,LW/2,y,w);c.fillStyle='#f4e6c0';c.fillText(tip,LW/2,y,w);
    c.restore()
  }
  function slow(){
    // 原版野外自动战斗锚点与范围，任务怪信息从本村取。
    if(g.auto&&g.autoOpt&&g.player.alive){
      const o=g.autoOpt,p=g.player;
      if(g.manual)autoAnchor();
      const atCamp=d.zone!=='hollow'&&len2(p.x-g.camp[0],p.y-g.camp[1])<340;
      if(g.manual&&atCamp)o.stay=true;
      if(!atCamp)o.stay=false;
      o.hold=atCamp&&o.stay&&KhPosts.view('south',d.ch).phase!=='work';      // 手头有活就出门，不在村口守着
      autoWiden(g,p,o);
      o.mobs=g.units.filter(u=>u.team===1&&u.alive&&u.pineActor?.job).map(u=>u.mob)
    }
  }
  function key(k){
    if(busy){if(k==='escape')close();return true}
    if(!live())return false;
    if(k==='m')Journey.localMap();
    else if(k==='l')openMenu('quest');
    else if(k==='t'){if(d.trip)d.stop();else if(g.player.alive)d.quest.go()}
    else return false;
    return true
  }
  /* 任务页：上面是据点路线和手头的事，下面一排是可去可不去的玩法。 */
  function wander(){
    dialog(zone.n+' · 路边小事','点一处就带你过去，不去也不耽误升级。',d.events.places().map(a=>[a.title,()=>{d.quest.stroll(a.at);if(d.walk(d.zone,a.at))d.toast('去'+a.title+'看看 · 摇杆可接手')}]))
  }
  function questHTML(){
    const below=d.zone==='hollow';
    const main=!below||d.quest.below(),small=below?d.quest.goals():[];
    // 主线派下井时，任务页归主线，井下两件小事收成底下的小按键。
    const goals=main?KhPosts.pageHTML(Capital.active()?KhPosts.chapOf(d.ch):'south',d.ch):
      '<div class="pineGoals"><b>倒悬星河</b>'+small.map(q=>'<button class="btn" data-goal="'+q.id+'"'+(q.done?' disabled':'')+'>'+esc(q.title)+'<small>'+esc(q.desc)+'</small></button>').join('')+'</div>';
    return '<div class="pineQuest scroll">'+goals+'</div><div class="pineLinks"><button class="btn" data-pine="map">地图</button>'+
      (main?small.filter(q=>!q.done).map(q=>'<button class="btn" data-goal="'+q.id+'">'+esc(q.title)+'</button>').join(''):'')+
      (d.events?.places().length?'<button class="btn" data-pine="wander">路边小事</button>':'')+
      (!below&&!Capital.active()&&Hollow.unlocked(d.ch)?'<button class="btn" data-pine="well">下井 · 倒悬星河</button>':'')+
      (d.friends?'<button class="btn" data-pine="invite">邀请同伴</button>':'')+'</div>'
  }
  function bindMenu(B,tab){
    if(tab==='set'){
      const back=B.querySelector('#sback');
      if(!back)return;
      back.textContent='回城';
      back.onclick=()=>{sfx('click');South.travel('home')};
      const guide=document.createElement('button');guide.className='btn';
      guide.textContent='新手指引 · '+(d.quest.guided()?'开':'关');
      guide.onclick=()=>{sfx('click');d.quest.guide(!d.quest.guided());buildMenu()};
      back.before(guide);
      if(Capital.active())Capital.settings(back);
      return
    }
    if(tab!=='quest')return;
    KhPosts.bindPage(B,KhPosts.here()||{go:()=>KhPosts.leap(d.ch)},closeMenu);
    for(const b of B.querySelectorAll('[data-goal]'))b.onclick=()=>{sfx('click');closeMenu();d.quest.go(b.dataset.goal);d.fresh=0};
    const open={map:()=>Journey.localMap(),wander,invite:()=>d.friends.menu(),well:()=>d.walk('waste',Hollow.rim())};
    for(const b of B.querySelectorAll('[data-pine]'))b.onclick=()=>{closeMenu();open[b.dataset.pine]()}
  }
  return {zone,tracker,slow,taskTap,dialog,close,dispose,open:()=>busy,layout,tint,key,guidance,
    questHTML,bindMenu}
}
