// 主城就是南境的钟塔城和扶桑营。借用正式版的菜单和通知，场景和移动交给南境。
const Capital=(()=>{
  let seat=null,timer=null,stats='',mounted=false;
  const active=()=>khTownField(G);
  const visible=()=>active()&&SCREEN==='play'&&!G.pine.ui?.open();
  const suspended=()=>!G&&seat?.owner===CH?seat:null;
  const summary=()=>[CH.lv,CH.xp,CH.gold,CH.bag.length,CH.ksChest?.wk,socDayN(socNow())].join('/');

  // 两城都以广场落脚点为中心。左右各三名接待，面朝中间。坐骑可从正中穿过。
  // 任务居民与街区原地点仍独立存在，广场接待不占用任务地点的键。
  const posts={};
  function locals(z=G?.pine?.zone){
    if(z!=='bell'&&z!=='sun')return [];
    if(posts[z])return posts[z];
    const p=dFocus(z,'plaza'),west=z==='bell';
    const station=(kind,name,dx,dy,cls,race)=>Object.freeze({
      id:kind,kind,name,x:p.x+dx,y:p.y+dy,cls,race,station:true,face:dx<0?1:-1
    });
    return posts[z]=Object.freeze([
      station('arena','竞技场',-112,-8,'rogue',west?'elf':'qingqiu'),
      station('mount','坐骑',-78,0,'hunter',west?'human':'zhong'),
      station('market',west?'军需官':'货郎',-44,5,west?'warrior':'mage',west?'dwarf':'qingqiu'),
      station('stone','集合石',44,5,'priest',west?'elf':'zhong'),
      station('dungeon','副本',78,0,'mage',west?'human':'qingqiu'),
      station('battle','战场',112,-8,'paladin',west?'dwarf':'kuafu')
    ])
  }
  function approach(kind,z){
    const n=locals(z).find(a=>a.kind===kind);
    // 脚点在接待员身前，自动寻路到站后不和 NPC 重合。
    return n&&{x:n.x,y:n.y+23}
  }
  function tap(x,y){
    if(!visible())return false;
    const n=locals().find(a=>Math.abs(a.x-x)<=16&&y>=a.y-44&&y<=a.y+5);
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

  function service(kind){
    if(!visible())return;
    const g=G,d=g.pine;
    if(!g.player.alive||d.fight.info().battle)return d.toast('脱离战斗后再办理');
    d.stop();khReleaseControls();
    switch(kind){
      case 'market': {
        const name=d.zone==='sun'?'货郎':dDist(d.p,dFocus('bell','market'))<60?'蓝帆集市':'军需官';
        return openNpc({id:'vendor',n:name})
      }
      case 'mount':
      case 'collection': {
        PAUSED=true;
        const resume=()=>{if(G===g){syncHero();PAUSED=false;ACC=0;uiShow('')}};
        return kind==='mount'?khMountPage(resume):khCollectionPage(resume)
      }
      case 'stone':
      case 'dungeon':
        if(!dgOpen())return South.meet(null);
        if(kind==='stone')return away(()=>South.meet(null),true);
        return away(()=>openDgPick());
      case 'keystone':
        if(!ksOpen(CH))return d.toast('山海秘境 '+LV_CAP+' 级开放');
        return away(()=>ksPanel());
      case 'arena':
        if(!arenaOpen(CH))return d.toast('竞技场 '+ARENA.minLv+' 级开放');
        return away(openArena);
      case 'battle':
        if(!bgOpen(CH))return d.toast('战场 '+BG.minLv+' 级开放');
        return away(openBg);
      case 'chat':return away(()=>openSoc('w'));
      case 'guild':return away(()=>openSoc('g'));
      case 'friends':return away(()=>khBondsOpen());
      case 'plaza': {
        const west=d.zone==='bell';
        const places=[['market',west?'蓝帆集市':'灯市'],['stone','集合石'],['arena','竞技场'],
          ['battle',west?'战场报名处':'战鼓营'],['port',west?'西港':'东渡口']];
        return d.ui.dialog(west?'誓约广场':'逐日台','想去哪里？副本入口和秘境碑都在集合石旁。',
          places.map(([id,name])=>[name,()=>d.walk(d.zone,id)]))
      }
    }
  }

  // 所有入口都经过原版 buildMenu，任务页始终能够追踪当前南境任务。
  function settings(back){
    const button=(id,label,fn)=>{
      const b=document.createElement('button');b.id=id;b.className='btn';b.textContent=label;
      b.onclick=fn;back.before(b);return b
    };
    button('meet2','集合石',()=>{closeMenu();service('stone')});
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
    if(document.hidden||!visible()||KH_AUTO_BUSY)return;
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
  return {active,refresh,service,suspended,settings,locals,approach,tap,street,lane}
})();
