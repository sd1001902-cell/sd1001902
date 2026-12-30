// 原版战斗界面直接读取 HUD.map、HUD.track、HUD.mark、HUD.ctxOn。
// 松风村只提供目标和操作回调，不另建技能、移动、选怪、装备、战斗模式或设置。
function pineUI(g){
  const d=g.pine,zone=g.zone; if(d.zone!=='hollow')DArt.preload(d.zone);
  const modal=document.createElement('div');
  modal.hidden=true;
  modal.className='pineAtlas';
  $('#ui').appendChild(modal);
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
  const sheets=DawnUI(d,{pineModal:modal,release:lock,resetTime:resume});
  function close(){
    sheets.close();
    resume()
  }
  function dispose(){
    disposed=true;
    sheets.close();
    modal.remove()
  }
  // 村民对话走原版 popup，支持读条暂停、菜单返回和直接打开下一段对话。
  function dialog(title,body,choices=[]){
    if(disposed||G!==g)return;
    if(sheets.open())sheets.close();
    lock();
    const list=choices?.length?choices:[['知道了']];
    const actions=list.map(([t,fn],i)=>({t,big:list.length===1,fn:()=>{
      if(!busy||G!==g||disposed)return;
      close();fn?.()
    }}));
    if(choices?.length)actions.push({t:'稍后',fn:close});
    const row=d.story?.log?.().find(q=>q.title===title),seal={main:'主线',route:'委托',secret:'拾遗',wind:'奇遇'}[row?.type]||(row?'支线':'见闻');
    const shot=d.headless?null:Tale.view(g);
    popup(title,Tale.dress(seal,zone.n)+'<div class="pineTalk">'+esc(body)+'</div>',actions,'pineDialog ktPage');khKeepRolling(close);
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
    const s=d.state.story;
    return Capital.active()&&d.ch.lv>=10&&!d.trip&&!s.track&&(!s.i||s.i>=21)
  }
  function taskTap(p){
    const b=HUD.map,r=LW-SAFE.r,y=b.y+b.h;
    if(p.x<r-174||p.x>r||p.y<y+4||p.y>y+Math.max(40,HUD.track.length*15+9))return false;
    if(!g.player.alive)return true;
    sfx('click',.6);
    if(d.trip){d.stop();d.toast('已停止寻路')}
    else if(returning())Journey.previous()?Journey.warp('resume'):WorldAtlas.open();
    else if(!d.story.info().practice||!d.story.choose?.())d.track();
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
    if(disposed||G!==g||!d.fight||!d.story)return;
    layout();
    const pl=g.player,ch=d.ch,q=d.q=d.story.info(),point=dGoal(d,q.zone,q.at);
    const nearPlaza=Capital.active()&&dDist(d.p,dFocus(d.zone,'plaza'))<38;
    const plaza=nearPlaza&&!d.trip&&q.zone!==d.zone;
    HUD.mark=point&&!plaza?[point.x*d.K,point.y*d.KY]:null;
    const label=(d.trip?'赶路 · ':'')+q.title, lines=[label,...Array.from(q.desc||'').join('').match(/.{1,15}/gu)||[]];
    HUD.track=lines.slice(0,nearPlaza?2:3).map((txt,i)=>({txt,done:i===0&&d.trip}));
    if(returning()){
      const last=Journey.previous();HUD.mark=null;
      HUD.track=[{txt:last?'继续探索 · '+last:'选择探索地点',done:false},{txt:last?'点此前往':'打开世界地图',done:false}]
    }
    if(d.trip?.cityService){
      HUD.mark=null;
      HUD.track=[{txt:'寻路中 · '+d.trip.cityService,done:true},{txt:'推摇杆取消',done:false}]
    }
    // 章节追踪与画面不一定同帧刷新。章节优先，空位只保留仍有效的已显示采集键。
    const actions=pl.alive?d.controls():[];
    if(Capital.active()&&actions.some(a=>/^(guide-|tutor-)/.test(a.id)))HUD.mark=null;
    HUD.ctxOn=context(actions)||HUD.ctxOn?.keepGather?.(g)||null;
    HUD.xp=ch.lv>=LV_CAP?null:{fr:ch.xp/xpNeed(ch.lv)};
    HUD.dotMenu=hasDot();
    tip=pl.alive?(d.guideEnd>d.t?d.guideText:q.hint||'').replace('左上角任务','右上角任务').replace('左侧任务','右上角任务'):'';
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
      const atCamp=len2(p.x-g.camp[0],p.y-g.camp[1])<340;
      if(g.manual&&atCamp)o.stay=true;
      if(!atCamp)o.stay=false;
      o.hold=atCamp&&o.stay;
      autoWiden(g,p,o);
      o.mobs=g.units.filter(u=>u.team===1&&u.alive&&u.pineActor?.story).map(u=>u.mob)
    }
  }
  function key(k){
    if(busy){if(k==='escape')close();return true}
    if(!live())return false;
    if(k==='m')sheets.map();
    else if(k==='l')openMenu('quest');
    else if(k==='t'){if(d.trip)d.stop();else if(g.player.alive)d.track()}
    else return false;
    return true
  }
  let questRows=[];
  function questHTML(){
    const rows=d.story.log().slice(),active=d.story.info().id;
    // 将现场事件排在当前主线或两条分岔之后，不改变玩家选中的线索。
    const firstSide=rows.findIndex(q=>q.type!=='main'&&q.type!=='route'||q.done);
    rows.splice(firstSide<0?rows.length:firstSide,0,...dTrail8(d));
    questRows=rows;
    const cards=rows.map(q=>{
      const kind=q.type==='main'?'主线':q.type==='route'?'系列委托':q.type==='secret'?'拾遗':q.type==='wind'?'事件':'支线';
      const stage=q.done?'已完成':active===q.id?'追踪中':'待完成';
      const state=q.type==='wind'?'野外事件 · '+q.lv+' 级':kind+' · '+(dReward8(q)||stage);
      return '<button class="qc'+(active===q.id?' on':q.done?' av':q.type==='wind'?' pineEvent8':'')+'" data-id="'+esc(q.id)+'">'+
        '<canvas width="264" height="156" class="pinePlace"></canvas><b>'+esc(q.title)+'</b>'+
        '<span>'+esc(q.done?DZONE[q.zone]?.[0]||'南境':q.desc)+'</span>'+
        '<div class="pb'+(q.done?' ok':'')+'"><i style="width:'+(q.done?100:0)+'%"></i><u>'+state+'</u></div></button>'
    }).join('');
    return '<div class="qcs scroll pineQuests">'+cards+'</div>'+
      '<div id="idet" class="pinePlan"><div class="tx"></div><button id="pineFollow" class="btn">追踪前往</button></div>'+
      '<div class="pineLinks"><button class="btn" data-pine="log">行记</button><button class="btn" data-pine="map">地图</button>'+
      '<button class="btn" data-pine="progress">旅程</button>'+
      (d.events||d.zone==='hollow'?'<button class="btn" data-pine="wander">附近事件</button>':'')+
      (d.friends||d.zone==='hollow'?'<button class="btn" data-pine="invite">同伴</button>':'')+'</div>'
  }
  function preview(cv,q){
    const z=DT.maps[q.zone]?q.zone:'pine';
    const {w,h}=DT.maps[z],im=z==='hollow'?HollowLand.image():DArt.preload(z),at=dFocus(z,q.at)||{x:w/2,y:h/2};
    function paint(){
      if(!cv.isConnected||!im.naturalWidth)return;
      const c=cv.getContext('2d');
      const kx=im.naturalWidth/w, ky=im.naturalHeight/h;
      c.drawImage(im,clamp(at.x-132,0,w-264)*kx,clamp(at.y-78,0,h-156)*ky,264*kx,156*ky,0,0,264,156)
    }
    if(im.naturalWidth)paint();
    else im.addEventListener('load',paint,{once:true})
  }
  function bindMenu(B,tab){
    if(tab==='set'){
      const back=B.querySelector('#sback');
      if(!back)return;
      back.textContent='回城';
      back.onclick=()=>{sfx('click');South.travel('home')};
      const guide=document.createElement('button');guide.className='btn';
      guide.textContent='新手指引 · '+(d.story.guided()?'开':'关');
      guide.onclick=()=>{sfx('click');d.story.guide(!d.story.guided());buildMenu()};
      back.before(guide);
      if(Capital.active())Capital.settings(back);
      return
    }
    if(tab!=='quest')return;
    const cards=[...B.querySelectorAll('.pineQuests .qc')],rows=questRows,go=B.querySelector('#pineFollow');
    const select=i=>{
      const q=rows[i];
      if(!q)return;
      cards.forEach((b,j)=>b.classList.toggle('on',j===i));
      B.querySelector('.pinePlan .tx').textContent=q.title+(dReward8(q)?'　'+dReward8(q):'')+'　·　'+q.desc;
      go.hidden=!!q.done;
      go.textContent=q.type==='wind'?'前往现场':'追踪前往';
      go.onclick=()=>{
        if(q.done)return;
        closeMenu();
        if(!g.player.alive)return;
        if(q.type==='wind')dWalk8(d,q);
        else if(d.story.track(q.id))d.track();
        d.fresh=0
      }
    };
    for(const [i,b]of cards.entries()){
      b.onclick=()=>{sfx('click');select(i)};
      if(rows[i])preview(b.querySelector('.pinePlace'),rows[i])
    }
    const i=Math.max(0,cards.findIndex(b=>b.classList.contains('on')));
    select(i);
    if(i>0)cards[i].parentElement.scrollLeft=cards[i].offsetLeft-cards[0].offsetLeft;
    for(const b of B.querySelectorAll('[data-pine]'))b.onclick=()=>{
      closeMenu();
      if(b.dataset.pine==='invite')d.zone==='hollow'?Hollow.partner(d):d.friends.menu();
      else if(b.dataset.pine==='progress')sheets.log(3);
      else sheets[b.dataset.pine]()
    }
  }
  return {zone,tracker,slow,taskTap,dialog,close,dispose,open:()=>busy,layout,tint,key,guidance,
    questHTML,bindMenu,map:sheets.map,log:sheets.log,wander:sheets.wander}
}
