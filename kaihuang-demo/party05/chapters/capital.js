// 主城就是南境的钟塔城和扶桑营。借用正式版的菜单和通知，场景和移动交给南境。
const Capital=(()=>{
  let seat=null,timer=null,stats='',mounted=false;
  const active=()=>khTownField(G);
  const visible=()=>active()&&SCREEN==='play'&&!G.pine.ui?.open();
  const suspended=()=>!G&&seat?.owner===CH?seat:null;
  const summary=()=>[CH.lv,CH.xp,CH.gold,CH.bag.length,CH.ksChest?.wk,socDayN(socNow())].join('/');

  // 两城都以广场落脚点为中心。左右各两名接待，面朝中间。坐骑可从正中穿过。
  // 四个岗位只在广场办理。坐骑与集合石留在底栏，街区居民负责各自的剧情。
  const posts={};
  function locals(z=G?.pine?.zone){
    if(z!=='bell'&&z!=='sun')return [];
    if(posts[z])return posts[z];
    const p=dFocus(z,'plaza'),west=z==='bell';
    const station=(kind,name,dx,dy,cls,race)=>Object.freeze({
      id:kind,kind,name,x:p.x+dx,y:p.y+dy,cls,race,station:true,face:dx<0?1:-1
    });
    return posts[z]=Object.freeze([
      station('arena','竞技场',-98,-6,'rogue',west?'elf':'qingqiu'),
      station('market',west?'军需官':'货郎',-49,5,west?'warrior':'hunter',west?'dwarf':'zhong'),
      station('dungeon','副本',49,5,'mage',west?'human':'qingqiu'),
      station('battle','战场',98,-6,'paladin',west?'dwarf':'kuafu')
    ])
  }
  // 街区导师与广场四岗分别列出，沿用主城居民的绘制和寻路。
  const tutors=(z=G?.pine?.zone)=>khEco.get('profession')?.tutors(z)||[];
  function approach(kind,z){
    const n=locals(z).find(a=>a.kind===kind)||tutors(z).find(a=>a.kind===kind);
    // 脚点在接待员身前，自动寻路到站后不和 NPC 重合。
    if(n?.key)return {x:n.x+n.dx,y:n.y+n.dy};
    return n&&{x:n.x,y:n.y+23}
  }
  function tap(x,y){
    if(!visible())return false;
    const hit=a=>Math.abs(a.x-x)<=16&&y>=a.y-44&&y<=a.y+5;
    const n=locals().find(hit)||tutors().find(hit);
    if(!n)return false;
    sfx('click');service(n.kind);return true
  }

  // 沿广场四边分流过路居民。玩家、玩家邀请的同伴和任务寻路仍走原路。
  function lane(z,p){
    if(z!=='bell'&&z!=='sun')return false;
    const c=dFocus(z,'plaza');
    return !!c&&Math.abs(p.x-c.x)<136&&p.y>c.y-46&&p.y<c.y+50
  }
  function street(z,p,q){
    const path=DT.path(z,p,q);
    if((z!=='bell'&&z!=='sun')||!path.length||lane(z,p)||lane(z,q))return path;
    function crosses(a,road){
      for(const b of road){
        const steps=Math.max(1,Math.ceil(dDist(a,b)/10));
        for(let j=1;j<=steps;j++){
          if(lane(z,{x:a.x+(b.x-a.x)*j/steps,y:a.y+(b.y-a.y)*j/steps}))return true
        }
        a=b
      }
      return false
    }
    if(!crosses(p,path))return path;
    const c=dFocus(z,'plaza');
    const corners=[[-140,-50],[140,-50],[140,54],[-140,54]].map(([x,y])=>({x:c.x+x,y:c.y+y}));
    const via=point=>{
      const sorted=corners.slice().sort((a,b)=>dDist(a,point)-dDist(b,point));
      for(const v of sorted){
        const route=DT.path(z,point,v);
        if(route.length&&!crosses(point,route))return route
      }
      return null
    };
    const start=via(p),end=via(q);
    if(!start||!end)return path;
    const u=start[start.length-1],v=end[end.length-1];
    if(u.x!==v.x&&u.y!==v.y)start.push({x:u.x,y:v.y});
    return start.concat(end.reverse(),[q])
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
  function service(kind){
    if(!visible())return;
    const g=G,d=g.pine;
    if(!g.player.alive||d.fight.info().battle)return d.toast('脱离战斗后再办理');
    d.stop();khReleaseControls();
    const tutor=tutors().find(n=>n.kind===kind);
    if(tutor)return khEco.get('profession').visit(tutor.key);
    switch(kind){
      case 'market':
        return openNpc({id:'vendor',n:locals(d.zone).find(n=>n.kind==='market').name});
      case 'mount':
      case 'collection': {
        PAUSED=true;
        const resume=()=>{if(G===g){syncHero();PAUSED=false;ACC=0;uiShow('')}};
        return kind==='mount'?khMountPage(resume):khCollectionPage(resume)
      }
      case 'stone':
        if(!dgOpen())return South.meet(null);
        return away(()=>South.meet(null),true);
      case 'dungeon': {
        if(dgOpen())return away(()=>openDgPick());
        const choices=[['追踪主线',()=>{d.story.track('main');d.track()}]];
        // 保留未点亮遗迹但已满级的旧角色原有的秘境入口。
        if(ksOpen(CH))choices.push(['山海秘境',()=>away(()=>ksPanel())]);
        return d.ui.dialog('副本 · 星陨遗迹','到达 8 级并点亮陨星荒原的遗迹路标后，可以在这里选择副本。',choices)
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
    for(const k of ['bag','tal'])$('#cbar [data-k="'+k+'"]')?.classList.toggle('dot',tabDot(k))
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
    stats=summary();
    if(timer==null)timer=setInterval(tick,1000)
  }
  return {active,refresh,service,vault,suspended,settings,locals,tutors,approach,tap,street,lane}
})();
