// Map identity stays on the original save slot. Each chapter keeps its own location.
const Journey=(()=>{
 const village=ch=>ch.fac==='seal'?'pine':'peach';
 const city=ch=>ch.fac==='seal'?'bell':'sun';
 const southName=ch=>DZONE[DORDER.includes(ch.southV1?.zone)?ch.southV1.zone:village(ch)][0];
 function sync(){
   if(!CH||!G)return;
   if(G.pine)South.sync();
   if(G.ql||G.qlFerry)QL.sync();
   // 只存本角色上次离开的野外位置。城内办事或进副本不能改写返程点。
   if(G.kind!=='field'||Capital.active()||G.qlFerry||!G.player?.alive)return;
   if(G.pine){
     const {zone:id,x,y}=CH.southV1;
     CH.khWayBack={id,x,y}
   }else if(G.ql)CH.khWayBack={id:'marsh'};
   else if(ZONE_LIST.includes(G.zone?.id)){
     const id=G.zone.id;
     CH.khWayBack={id:id==='wastes'||id==='marsh'?'legacy-'+id:id}
   }
 }
 function leave(){
   if(G?.pine)South.leave();
   if(G?.ql)QL.sync()
 }
 function home(){
   if(!CH)return false;
   if(!saveGame())return false;
   enterCity();return true
 }
 function south(zone){
   if(!CH)return false;
   if(G&&!saveGame())return false;
   sndInit();return South.enter(zone)
 }
 async function marsh(){
   if(!CH||CH.lv<10){toast('青岚泽 10 级开放');return false}
   if(!saveGame())return false;
   sndInit();
   return QL.enter()
 }
 function north(){
   if(!CH||CH.lv<20){toast('幽都山 20 级开放');return false}
   if(!saveGame())return false;
   leave();enterField(null,'youshan');saveGame();return true
 }
 // 回城、登录和退出城内服务共用城市地图。仅服务返回时沿用上次的街道脚点。
 function arrive(){
   if(Capital.active()){PAUSED=false;uiShow('');return}
   const last=Capital.suspended(),s=CH.southV1;
   if(!CH.khWayBack){
     if(CH.zone==='marsh'&&CH.qlV1?.id)CH.khWayBack={id:'marsh'};
     else if(['pine','peach','waste'].includes(s?.zone))CH.khWayBack={id:s.zone,x:s.x,y:s.y}
   }
   sndInit();
   South.enter(last?.zone||city(CH),last||true)
 }
 function previous(){
   const id=CH?.khWayBack?.id;
   if(!Capital.active()||!['pine','waste','peach','marsh','youshan','zhuolu','legacy-marsh','legacy-wastes'].includes(id))return '';
   if(DORDER.includes(id))return DZONE[id][0];
   if(id==='marsh')return CH.qlV1?.id==='sub'?'青岚泽 · 水下':QPts[CH.qlV1?.id]?.n||'青岚泽';
   return (id.startsWith('legacy-')?'旧 · ':'')+ZONES[id.replace(/^legacy-/,'')].n
 }
 function canWarp(id){
   if(id==='resume')return previous()?canWarp(CH.khWayBack.id):'还没有探索记录';
   if(!CH||!G||G.kind!=='field'||G.qlFerry)return '副本和对战中无法传送';
   if(!G.player?.alive||G.pdead>0)return '复活后才能传送';
   if(G.pine){
     const st=G.pine.fight.info();
     if(st.battle||st.dead)return '脱离战斗后再传送'
   }else if(G.ql?QL.locked():G.calm<4||G.player.combat)return '脱离战斗后再传送';
   if(DORDER.includes(id)){
     if(id==='waste'&&CH.lv<3&&!CH.southV1?.visits?.waste)return '陨星荒原 3 级开放';
     return ''
   }
   const key=id==='legacy-wastes'?'wastes':id==='legacy-marsh'?'marsh':id;
   if(!ZONE_LIST.includes(key))return '这里尚未开放';
   return zoneOpen(CH,key)?'':ZONES[key].n+' '+ZONES[key].lv[0]+' 级开放'
 }
 function warp(id){
   const reason=canWarp(id);
   if(reason){toast(reason);return false}
   if(!saveGame()){toast('存档未写入，请稍后再试');return false}
   if(id==='resume'){
     const back=CH.khWayBack;
     if(back.id==='marsh')return marsh();
     if(DORDER.includes(back.id))return South.enter(back.id,back);
     id=back.id
   }
   if(id===city(CH)&&!Capital.active())return home();
   if(DORDER.includes(id)){
     sndInit();return South.enter(id,true)
   }
   if(id==='marsh')return QL.enter('bridge');
   leave();enterField(null,id.replace(/^legacy-/,''));saveGame();return true
 }
 function localMap(){
   if(!G||G.kind!=='field')return;
   if(G.ql)return QL.panel('map');
   if(G.pine)return G.pine.ui.map();
   if(khHasAtlas(G))return ntAtlasOpen(G);
   HUD.mapBig=true;sfx('open')
 }
 return {sync,leave,home,south,marsh,north,southName,arrive,canWarp,warp,localMap,previous}
})();
