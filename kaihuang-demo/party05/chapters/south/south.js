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
    if(d.voyage||d.loadingHollow){d.toast('请先靠岸或等到场景就绪');return false}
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
    if(!m||!CLS[m.cls]||!RACE[m.race])return null;
    return {n:m.name,c:m.cls,r:m.race,x:.7,o:0,src:'gen'}
  }
  function meet(id){
    if(!unlocked())return;
    if(!dgOpen())return d.ui.dialog('集合石 · 星陨遗迹','8 级开放。先跟着任务升级。',[['去做任务',()=>d.quest.go()]]);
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
    if(Capital.active())return Capital.service(action);
    d.ui.close();d.stop();d.save();
    PAUSED=true;if(action==='mount')return khMountPage(()=>{PAUSED=false;ACC=0;uiShow('')},'horse');return $('#sp-shop').onclick()
  }
  function ship(){
    if(!unlocked())return;
    const dest=d.zone==='sun'?'bell':'sun',name=DZONE[dest][0];
    d.ui.dialog('南境渡船','下一班船将前往'+name+'。航线双向开放，抵达后可从陆路返回。',[['搭船去'+name,()=>d.change(dest,'port')]])
  }
  function enter(zone,arrival){
    if(!CH)return;
    leave();
    setZone('wastes');CH.zone='wastes';
    d=dNew(CH,{
      native:true,label:DArt.bubble,
      load:z=>{if(z==='hollow')HollowLand.image();else {PineView.prime(d.p,z);DArt.preload(z)}},
      store:o=>{if(CH===o.ch&&saveGame()===false)o.toast('存档写入失败，请检查可用空间')},
      dialog:(...a)=>d.ui.dialog(...a),city,ship,
      marsh:()=>travel('marsh'),dungeon:()=>meet('ruins'),
      travel:o=>{uiShow('');o.toast(DZONE[o.zone][0]+'　·　'+DZONE[o.zone][1]);sfx('open')}
    });
    if(zone==='hollow'&&Hollow.unlocked(CH)){
      DT.hollowBridge(d.state.hollow?.bridge===1);
      const p=Number.isFinite(arrival?.x)&&Number.isFinite(arrival?.y)&&DT.free(zone,arrival.x,arrival.y)?arrival:DT.maps.hollow.points.well;
      d.zone=zone;Object.assign(d.p,{x:p.x,y:p.y})
    }else if(DORDER.includes(zone)&&(zone!==d.zone||arrival)){
      const m=DT.maps[zone];
      const a=arrival&&Number.isFinite(arrival.x)&&Number.isFinite(arrival.y)&&DT.free(zone,arrival.x,arrival.y)?arrival:m.points[m.start];
      d.zone=zone;Object.assign(d.p,{x:a.x,y:a.y})
    }
    d.enter(true);uiShow('');LAST=performance.now();
    return G
  }
  return {enter,active,sync,leave,travel,meet,friend,fromStone,returnFromRuins,quest:()=>active()?d.quest:null,field:()=>d}
})();
// 第一章接进据点任务。回主城的低级角色也归这里，好一路带回野外。
KhPosts.attach('south',{
  on:()=>South.active()&&(!Capital.active()||CH.lv<10),
  go:id=>South.quest()?.go(id),
  near:()=>!!South.quest()?.near(),
  trip:j=>j.trip==='well'&&South.field()?.zone==='hollow',
  talk(){return KhPosts.talk(this)},
  stop(){const d=South.field();d?.stop();d?.fight?.cancel()},
  save:()=>South.field()?.save(),
  award:r=>South.quest().award(r),
  after(){const d=South.field();if(!d)return;d.quest.refresh();d.ui?.tracker()}
});
