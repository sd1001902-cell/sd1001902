// 主城就是南境的钟塔城和扶桑营。借用正式版的菜单和通知，场景和移动交给南境。
const Capital=(()=>{
  let seat=null,timer=null,stats='',mounted=false;
  const active=()=>khTownField(G);
  const visible=()=>active()&&SCREEN==='play'&&!G.pine.ui?.open();
  const suspended=()=>!G&&seat?.owner===CH?seat:null;
  const summary=()=>[CH.lv,CH.xp,CH.gold,CH.bag.length,CH.ksChest?.wk,socDayN(socNow())].join('/');

  const posts={};
  function locals(z=G?.pine?.zone){
    if(z!=='bell'&&z!=='sun')return [];
    return posts[z]??=khCityStations(z)
  }
  const tutors=(z=G?.pine?.zone)=>khEco.get('profession')?.tutors(z)||[];
  function approach(kind,z){
    const n=locals(z).find(a=>a.kind===kind)||tutors(z).find(a=>a.kind===kind);
    // 脚点在接待员身前，自动寻路到站后不和 NPC 重合。
    if(n?.dx!=null)return {x:n.x+n.dx,y:n.y+n.dy};
    return n&&{x:n.x,y:n.y+23}
  }
  function tap(x,y){
    if(!visible())return false;
    const hit=a=>Math.abs(a.x-x)<=16&&y>=a.y-44&&y<=a.y+5;
    const n=locals().find(hit)||tutors().find(hit);
    if(!n)return false;
    sfx('click');
    const d=G.pine;
    if(!n.key&&(dDist(d.p,n)>45||!DT.clear(d.zone,d.p,n))){
      if(d.walk(d.zone,approach(n.kind)))Object.assign(d.trip,{cityService:n.name,desk:n.kind});
    }else service(n.kind);
    return true
  }

  // 商贩和导师已经散到建筑门口。仅来往居民使用避让通道，临时队友照常跟随玩家。
  const streetMaps={};
  const streetMap=z=>streetMaps[z]??=DT.sidewalk(z,locals(z).concat(tutors(z)));
  function lane(z,p){
    return (z==='bell'||z==='sun')&&(!streetMap(z).free(z,p.x,p.y)||dDist(p,dFocus(z,'plaza'))<32)
  }
  function street(z,p,q){
    if(z!=='bell'&&z!=='sun')return DT.path(z,p,q);
    const roads=streetMap(z),a=roads.snap(z,p.x,p.y),b=roads.snap(z,q.x,q.y);
    const path=roads.path(z,a,b);
    if(!path.length||!DT.clear(z,p,a)||!DT.clear(z,b,q))return DT.path(z,p,q);
    if(dDist(p,a)>.01)path.unshift(a);
    if(dDist(q,b)>.01)path.push(q);
    return path
  }

  // 好友、私信组队、竞技预览和集合石要求没有运行中的战局。只暂离地图，
  // 不触发回城结算，也不改变所到城市。乘船来访时同样回到实际停留的位置。
  function away(open,stone=false){
    const d=G.pine;
    d.stop();khReleaseControls();
    if(!saveGame())return;
    seat={owner:CH,zone:d.zone,x:d.p.x,y:d.p.y};
    if(!stone)South.leave();
    open();
    if(!G&&CH&&SCREEN==='play')uiShow('city')
  }

  function vault(){
    if(visible()&&!khWorking&&!KH_AUTO_BUSY&&!khOtherSave())away(khPortalOpen)
  }
  function rift(){
    if(SCREEN!=='npc'||NPC_ON?.station?.kind!=='keystone'||!active()||khTownBusy(G)||!ksOpen(CH))return;
    closeNpc();away(()=>ksPanel())
  }
  function service(kind,uid){
    if(!visible())return;
    const g=G,d=g.pine;
    if(!g.player.alive||d.fight.info().battle)return d.toast('脱离战斗后再办理');
    d.stop();khReleaseControls();
    const tutor=tutors().find(n=>n.kind===kind);
    if(tutor)return khEco.get('profession').visit(tutor.key);
    switch(kind){
      case 'market':case 'shop':case 'smith':case 'reforge':case 'quarter':case 'style':case 'keystone':{
        const station=locals().find(n=>n.kind===kind);
        if(!station)return;
        openNpc({id:'vendor',n:station.name,station,uid:typeof uid==='string'?uid:null});
        return
      }
      case 'mount':
      case 'craft':
      case 'auction':
      case 'collection': {
        PAUSED=true;
        const resume=()=>{if(G===g){syncHero();PAUSED=false;ACC=0;uiShow('')}};
        if(kind==='craft')return khEco.get('craft').open(resume);
        // 底栏直接开市，走到拍卖师跟前点他仍是先对话。
        if(kind==='auction')return khEco.get('market').open(resume);
        return kind==='mount'?khMountPage(resume):khCollectionPage(resume)
      }
      case 'stone':
        if(!dgOpen())return South.meet(null);
        return away(()=>South.meet(null),true);
      case 'dungeon': {
        if(dgOpen())return away(()=>openDgPick());
        const choices=[['去做任务',()=>d.quest.go()]];
        // 保留未点亮遗迹但已满级的旧角色原有的秘境入口。
        if(ksOpen(CH))choices.push(['山海秘境',()=>away(()=>ksPanel())]);
        return d.ui.dialog('副本 · 星陨遗迹','8 级开放。先跟着任务升级。',choices)
      }
      case 'arena':
        if(!arenaOpen(CH))return d.toast('竞技场 '+ARENA.minLv+' 级开放');
        return away(openArena);
      case 'battle':
        if(!bgOpen(CH))return d.toast('战场 '+BG.minLv+' 级开放');
        return away(openBg);
      case 'chat':return away(()=>openSoc('w'));
      case 'guild':return away(()=>openSoc('g'));
      case 'friends':return away(()=>khBondsOpen());
    }
  }

  // 所有入口都经过原版 buildMenu，任务页始终能够追踪当前南境任务。
  function settings(back){
    const button=(id,label,fn)=>{
      const b=document.createElement('button');b.id=id;b.className='btn';b.textContent=label;
      b.onclick=fn;back.before(b);return b
    };
    button('khrec','开荒册',()=>khBook(()=>openMenu('set')));
    button('sswitch','换角色',()=>{if(saveGame())toTitle()});
    const vault=button('khSaveMenu','存档与换机',khPortalOpen);
    // 正式菜单随后还会绑定同一个按钮的 onclick。先保存、退出场景，再由它打开换机页。
    vault.addEventListener('click',ev=>{
      if(!active())return;
      ev.stopImmediatePropagation();
      if(!khWorking&&!KH_AUTO_BUSY&&!khOtherSave())away(khPortalOpen)
    },true);
    const gift=$('#khGiftMenu');if(gift)gift.onclick=()=>away(khGiftDialog);
    back.remove()
  }

  function tick(){
    if(document.hidden||!visible()||KH_AUTO_BUSY||KC.checking||KC.applying||KC.leaving)return;
    if(summary()!==stats)return refresh();
    // 原版频道已在 socUiTick 推进，此处只更新这块可见的主城工具栏。
    socStrip();khRelTick(SAVE.soc,socNow());
    const guild=CH.guild;
    $('#kh-friends')?.classList.toggle('dot',khRelUnread());
    $('#cbar .socb2')?.classList.toggle('dot',!!(khAutoUnread(guild)||
      guild?.app?.list.length&&guild.app.d===socDayN(socNow())));
    khCityBar.tick()
  }
  function refresh(){
    if(G||!CH||seat?.owner!==CH)seat=null;
    if(!mounted&&!visible())return;
    const sc=$('#s-city');
    if(!sc)return;
    mounted=visible();
    sc.classList.toggle('capital',mounted);
    if(!visible()){
      if(timer!=null){clearInterval(timer);timer=null}
      return
    }
    buildCity();
    const west=G.pine.zone==='bell',room=LW-SAFE.l-SAFE.r;
    sc.classList.toggle('compact',room<735);
    sc.classList.toggle('narrow',room<610);
    sc.classList.toggle('sun',!west);
    $('#cname2').textContent=room<735?(west?'钟塔城':'扶桑营'):(west?'封星 · 钟塔城':'逐星 · 扶桑营');
    const bind=(selector,kind)=>{
      const b=$(selector);
      if(b)b.onclick=()=>{sfx('click');service(kind)}
    };
    bind('#cbar .socb','chat');bind('#soc-strip','chat');
    bind('#cbar .socb2','guild');bind('#kh-friends','friends');
    for(const k of ['stone','mount','collection'])bind('#cbar [data-k="'+k+'"]',k);
    for(const b of $$('#khWeek [data-week]')){
      const open=b.onclick;
      b.onclick=()=>{if(visible())away(open)}
    }
    khCityBar.mount(service);
    stats=summary();
    if(timer==null)timer=setInterval(tick,1000)
  }
  return {active,refresh,service,rift,vault,suspended,settings,locals,tutors,approach,tap,street,lane}
})();
