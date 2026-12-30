// 05 始终只有一张活动战场。退回主城、切换角色、重复进本前恢复本局覆写的战斗函数。
// 保持正常副本、团队本、野外、城镇的关卡、经验与掉落逻辑不变。
let khActiveAtlas=null;
function khAtlas(g){return g&&khActiveAtlas?.game===g?khActiveAtlas:null}
function khLeaveAtlas(){
  if(!khActiveAtlas)return;
  const a=khActiveAtlas;
  khActiveAtlas=null;
  a.restore();
  twMapButtons=[];
}
function khEnterAtlas(g){
  const restore=khAtlasSnapshot();
  try{
    const a=khAtlasFactory[g.dgId](Math);
    a.game=g;a.restore=restore;
    khActiveAtlas=a;
    twBind(g);
  }catch(e){khActiveAtlas=null;restore();throw e}
}
function khAtlasGuide(){
  const g=G,a=khAtlas(g);
  if(!a)return;
  HUD.mapBig=false;khReleaseControls(true);PAUSED=true;
  const bosses=[7,12,15].map(z=>twBossName(g.dgId,z));
  const sea=g.dgId==='liubo'&&g.ks.lv>=10?'。金环巡队各给 19% 镇压。打断怒号，头领易伤 5 秒，同组小怪暂缓出招，已亮的预警仍要躲':'';
  const heads=[7,12,15].map(z=>DUNGEON[g.dgId].stages[TW_BOSS_STAGE[z]].boss),face=i=>'<span>'+cvs('data-mob="'+heads[i]+'"',62,50)+'<b>'+bosses[i]+'</b></span>';
  KhPlate.page(ksDgN(g.dgId)+' · 秘境路线',{bg:'dg-'+g.dgId,mob:heads[2],cap:g.ks.lv+' 层',seal:'路线'},'<div class="pbWay"><div>'+face(0)+face(1)+'<small>先打，顺序不限</small></div><i>›</i><div>'+face(2)+'<small>最后打</small></div><i>›</i><div><span>'+cvs('data-ui="zone"',44)+'<b>镇压 100%</b></span><small>满了通关</small></div></div>'+
    '<div class="note">点地图或场地寻路，点怪接战。开启全自动可自行寻怪，摇杆随时接手。<br>'+a.tip+sea+'。</div><div class="plLine">限时，倒地会增加用时<em>'+ksMMSS(g.ks.limit)+'</em></div>',
    [{t:'继续探索',big:1,fn(){if(khAtlas(G)!==a)return;uiShow('');PAUSED=false;ACC=0;LAST=performance.now()}}]);
}
window.addEventListener('keydown',e=>{
  if(!khSuspended&&!document.hidden&&e.target?.tagName!=='INPUT')khAtlas(G)?.key(e)
},true);

// 画面只持有当前视口和邻接地块。分片按 URL 复用浏览器与离线缓存。
function khAtlasGround(c,im,plan,cols,rows,i,j,x,y,w,h){
  if(im?.naturalWidth&&im.complete)return c.drawImage(im,x,y,w,h);
  if(!plan?.naturalWidth)return;
  const sw=plan.naturalWidth/cols,sh=plan.naturalHeight/rows;
  c.drawImage(plan,sw*i,sh*j,sw,sh,x,y,w,h)
}
function khAtlasTiles(sources){
  const tiles=[],active=new Map(),retry=new Map();
  function load(){return Promise.resolve()}
  function prime(i){
    if(!sources[i]||retry.has(i)&&Date.now()<retry.get(i))return;
    retry.delete(i);
    let item=active.get(i);
    if(item)active.delete(i);
    else {
      const im=tiles[i]=new Image();
      im.decoding='async';im.src=sources[i];
      item={im,ready:im.decode()};
      item.ready.catch(()=>{if(tiles[i]===im){active.delete(i);tiles[i]=null;retry.set(i,Date.now()+5000)}});
    }
    active.set(i,item);
    if(active.size>42){
      const k=active.keys().next().value;
      active.delete(k);tiles[k]=null
    }
    return item.ready
  }
  return {tiles,load,prime,near:prime};
}
function khAtlasWarm(g){
  const a=khAtlas(g);
  if(!a?.load)return;
  a.loading=true;
  let timeout;
  const stop=new Promise((_,reject)=>{timeout=setTimeout(()=>reject(Error('首屏加载超时')),30000)});
  Promise.race([a.load(),stop]).then(()=>{
    if(khAtlas(G)!==a)return;
    a.loading=false;ACC=0;LAST=performance.now()
  },function cancel(){
    if(khAtlas(G)!==a||khOtherSave())return;
    // 还没有发生战斗，不消耗断线补偿名额。仅恢复这一把预扣的本人镇石。
    const k=g.ks,stone=CH.keystone;
    if(k.pre&&k.own&&!k.go&&stone?.dg===g.dgId&&stone.lv===k.lv-1){
      stone.lv=k.lv;
      if(saveGame())ksRunEnd(g);
      else{
        stone.lv--;
        // 即使主档没有空间，原记录也预留了一位。回城或重登按未开战核销。
        const b=ksRunBook(),r=b.run;
        if(!r||r.id!==CH.id||r.dg!==stone.dg||r.lv!==k.lv||r.wk!==stone.wk||
           !ksRunNote(b.wk,b.n,{...r,voided:1})){
          KhPlate.page('镇石尚未退回',{bg:'stone',ui:'dg',col:'#9fd8e0',cap:'集合石',seal:'未存'},'地图未能载入，请腾出存储空间后重试。',[{t:'重试保存',big:1,fn:cancel}]);
          return
        }
        k.run=false;k.paid=true;
      }
    }
    enterCity(()=>{uiShow('city');toast('秘境地图暂时无法加载，请检查网络后重新进入')})
  }).finally(()=>clearTimeout(timeout))
}
function khAtlasWait(g){
  const a=khAtlas(g);
  if(!a?.loading)return false;
  CX.save();
  CX.fillStyle='#13242b';CX.fillRect(0,0,LW,LH);
  txt(CX,ksDgN(g.dgId)+'  ·  正在展开地图',LW/2,LH/2,'bold 19px '+FONTS,'#efe2b8','center',2);
  CX.restore();ACC=0;return true
}
