// 南境五图用本机正式角色和同一套野外 HUD。只有可序列化的 southV1 随角色保存。
const South=(()=>{
  let d=null, meetOwner=null;
  const active=()=>!!(d&&d.ch===CH&&G?.pine===d&&d.nativeGame===G);
  function sync(){
    if(!active())return;
    const p=d.p;
    PineField.sync(G);
    d.friends?.save();
    Object.assign(d.state,{zone:d.zone,x:p.x,y:p.y,hp:p.hp,mode:d.mode})
  }
  function leave(){
    meetOwner=null;
    if(!d)return;
    if(active()){
      sync();d.stop();PineField.detach(d)
    }else d.ui?.dispose();
    d=null
  }
  function unlocked(){
    if(!active())return false;
    const st=d.fight.info();
    if(!G.player.alive||st.battle||st.dead){
      d.toast('脱离战斗后再出发');return false
    }
    return true
  }
  function travel(to){
    if(!unlocked())return;
    if(to==='marsh'&&CH.lv<10)return d.toast('青岚泽 10 级开放');
    d.ui.close();d.stop();d.save();
    if(to==='marsh')return Journey.marsh();
    return Journey.home()
  }
  function friend(){
    if(!CH||meetOwner!==CH)return null;
    const s=CH.southV1?.story,m=s?.friend;
    if(!m||s.i<5||!CLS[m.cls]||!RACE[m.race])return null;
    return {n:m.name,c:m.cls,r:m.race,x:.7,o:0,src:'gen'}
  }
  function meet(id){
    if(!unlocked())return;
    if(!dgOpen())return d.ui.dialog('集合石 · 星陨遗迹','到达 8 级，点亮陨星荒原的遗迹路标，就能邀请伙伴组队。',[['继续主线',()=>{d.story.track('main');d.track()}]]);
    const ch=CH;
    // 集合石的正式入口要求 G 为空，先保存脚点并移除 HUD 与地图监听。
    d.ui.close();d.stop();d.save();leave();meetOwner=ch;
    openMeetStone(id,()=>{meetOwner=null;if(ch===CH&&!G)Journey.south()})
  }
  function fromStone(id){
    const back=id==='ruins'&&((meetOwner===CH&&!!CH)||G?.southRuins===true);
    meetOwner=null;
    return back
  }
  function returnFromRuins(){
    if(CH&&!G)Journey.south()
  }
  function city(action){
    if(!unlocked())return;
    if(action==='stone')return meet(null);
    if(action==='arena'&&!arenaOpen(CH))return d.toast('竞技场 '+ARENA.minLv+' 级开放');
    if(action==='battle'&&!bgOpen(CH))return d.toast('战场 '+BG.minLv+' 级开放');
    d.ui.close();d.stop();d.save();
    if(action==='market'){PAUSED=true;return $('#sp-shop').onclick()}
    if(action==='mount'){
      const g=G; PAUSED=true;khReleaseControls();
      return khMountPage(()=>{if(g===G){syncHero();PAUSED=false;ACC=0;uiShow('')}})
    }
    if(action==='arena'){leave();return openArena()}
    if(action==='battle'){leave();return openBg()}
    if(action==='plaza')return d.ui.dialog(DZONE[d.zone][0]+' · 广场','前往集市、集合石或回主城办理其他事务。',[
      ['逛集市',()=>d.walk(d.zone,'market')],['去集合石',()=>d.walk(d.zone,'stone')],['地图',()=>d.ui.map()],['回主城',()=>travel('home')]]);
    openMenu(action==='gear'?'bag':'char')
  }
  function ship(){
    if(!unlocked())return;
    const dest=d.zone==='sun'?'bell':'sun',name=DZONE[dest][0];
    d.ui.dialog('南境渡船','下一班船将前往'+name+'。航线双向开放，抵达后可从陆路返回。',[['搭船去'+name,()=>d.change(dest,'port')]])
  }
  function enter(zone){
    if(!CH)return;
    leave();
    setZone('wastes');CH.zone='wastes';
    d=dNew(CH,{
      native:true,label:DArt.bubble,person:DArt.person,
      load:z=>{PineView.prime(d.p,z);DArt.preload(z)},
      store:o=>{if(CH===o.ch&&saveGame()===false)o.toast('存档写入失败，请检查可用空间')},
      dialog:(...a)=>d.ui.dialog(...a),city,ship,
      marsh:()=>travel('marsh'),dungeon:()=>meet('ruins'),
      level:()=>sfx('levelup'),
      travel:o=>{uiShow('');o.toast(DZONE[o.zone][0]+'　·　'+DZONE[o.zone][1]);sfx('open')}
    });
    if(DORDER.includes(zone)&&zone!==d.zone){
      const m=DT.maps[zone];
      d.zone=zone;Object.assign(d.p,{x:m.points[m.start].x,y:m.points[m.start].y})
    }
    d.enter(true);uiShow('');LAST=performance.now();
    return G
  }
  return {enter,active,sync,leave,travel,friend,fromStone,returnFromRuins}
})();
