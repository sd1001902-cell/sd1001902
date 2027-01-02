// 05 始终只有一张活动战场。退回主城、切换角色、重复进本前恢复本局覆写的战斗函数。
// 普通五人本和秘境用同一张图；团队本、野外、城镇的关卡、经验与掉落逻辑不变。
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
    khLeadHook(g);
    if(g.tk.lite){
      // 普通五人本只换三处界面：小地图下面的牌子、顶上一句话、场上的「自动寻路」。
      twLevelPick(g);
      const context=twContext;
      ksHud=khLevelHud;twHint=khLevelHint;
      twContext=g=>{context(g);khLevelContext(g)}
    }else{
      // 秘境手动时，用同一个位置的按钮叫坦克带头去拉。
      const context=twContext;
      twContext=g=>{context(g);if(khLeadOn(g))khLevelContext(g)}
    }
  }catch(e){khActiveAtlas=null;restore();throw e}
}
// —— 普通五人本的界面 ——
const khLevelName=(g,b)=>twBossName(g.dgId,b.zone);
// 下一个该打的首领：前两个不限先后，走过去近的在前，都打掉了才是尾王。
// 路程隔一秒多重算一次，同时记下脚下这一段路的方向，牌子上的小箭头照着它指。
function khLevelNext(g){
  const k=g.tk,all=twLevelBosses(g),n=all.filter(b=>b.done).length;
  if(k.next&&k.next.n===n&&g.t-k.next.at<1.2&&g.t>=k.next.at)return k.next.boss;
  const [a,b,last]=all,left=[a,b].filter(x=>!x.done),pool=left.length?left:last.done?[]:[last];
  const from=plane(g.player),route=khAtlas(g)?.route;
  let best=Infinity,boss=null,angle=0;
  for(const x of pool){
    const s=groups[x.i],line=route?route(...from,s[1],s[2]):[from,[s[1],s[2]]];
    let d=0;
    for(let j=1;j<line.length;j++)d+=Math.hypot(line[j][0]-line[j-1][0],(line[j][1]-line[j-1][1])/KY);
    if(line.length<2)d=1e8;
    if(d<best){
      best=d;boss=x;
      const to=line.find(p=>Math.hypot(p[0]-from[0],p[1]-from[1])>60)||[s[1],s[2]];
      angle=Math.atan2(to[1]-from[1],to[0]-from[0])
    }
  }
  k.next={n,at:g.t,boss,angle};
  return boss
}
function khLevelHud(c,g,m){
  const k=g.tk;
  if(!k||!g.tw)return;
  const x=m.x,y=m.y+m.h+6,w=Math.min(132,LW-SAFE.r-6-x),h=38,all=twLevelBosses(g),n=all.filter(b=>b.done).length;
  c.save();
  rr(c,x,y,w,h,5);c.fillStyle='rgba(14,13,12,.84)';c.fill();c.strokeStyle='#4f6f6a';c.lineWidth=1;c.stroke();
  txt(c,'首领 '+n+'/3',x+7,y+15,'700 12.5px '+FONTS,n===3?'#9de5d0':'#f4d7a1','left',2);
  all.forEach((b,i)=>{
    const X=x+w-13-(2-i)*13,Y=y+11;
    c.beginPath();c.moveTo(X,Y-5);c.lineTo(X+5,Y);c.lineTo(X,Y+5);c.lineTo(X-5,Y);c.closePath();
    c.fillStyle=b.done?'#2f6b58':'#6b2f26';c.fill();c.strokeStyle=b.done?'#9de5d0':'#ffce75';c.lineWidth=1.1;c.stroke()
  });
  const next=khLevelNext(g),fight=g.tw.activeBoss!=null&&all.find(b=>b.i===g.tw.activeBoss);
  const s=!next?'打通了':(fight?'正在打 ':'下一个 ')+khLevelName(g,fight||next);
  c.font='600 10.5px '+FONT;
  txt(c,s,x+7,y+30,c.font,'#cfe3dc','left',2);
  if(next&&!fight){
    c.translate(x+w-13,y+26);c.rotate(k.next.angle);c.beginPath();c.moveTo(6,0);c.lineTo(-4,4.5);c.lineTo(-1.5,0);c.lineTo(-4,-4.5);c.closePath();c.fillStyle='#ffd98a';c.fill()
  }
  c.restore()
}
// 第一次进本只走三句话，每句几秒，不挡操作。以后只在该换地方的时候提醒一句。
const khLevelTeach=['点小地图或地面，小队就走过去','点「自动寻路」去下一处，点怪就开打','切到「全自动」会自己走、自己打'];
function khLevelHint(c,g){
  const k=g.tk,q=g.tw;
  if(HUD.mapBig||FX.banner||g.state!=='play'||!g.player.alive||g.pull)return;
  let s='';
  const all=twLevelBosses(g),n=all.filter(b=>b.done).length,here=rooms[q.where]?.zone;
  if(k.teach&&g.t<18)s=khLevelTeach[Math.min(2,Math.floor(g.t/6))];
  else if(here===15&&n<2)s='先打掉 '+all.slice(0,2).filter(b=>!b.done).map(b=>khLevelName(g,b)).join(' 和 ')+'，这里才能开打';
  else if(g.auto&&!g.manual||q.destination||q.aim)return;
  else if(!k.go&&g.t<12)s='先打 '+khLevelName(g,all[0])+' 和 '+khLevelName(g,all[1])+'，顺序随意';
  else if(n===2&&here!==15)s='两个首领都打掉了，去打 '+khLevelName(g,all[2]);
  if(!s)return;
  c.save();let size=12.5;c.font='600 '+size+'px '+FONTS;
  // 窄屏上字缩小一号，不压到左边队伍和右边小地图
  while(size>9.5&&c.measureText(s).width+24>LW-316)c.font='600 '+(size-=.5)+'px '+FONTS;
  const w=c.measureText(s).width+24,y=40;
  rr(c,(LW-w)/2,y,w,25,8);c.fillStyle='rgba(16,24,30,.88)';c.fill();
  txt(c,s,LW/2,y+17,c.font,'#ffedc6','center',2);c.restore()
}
function khLevelContext(g){
  const q=g.tw,a=khAtlas(g),p=g.player;
  if(!a||g.pull||g.auto&&!g.manual||g.state!=='play'||!p.alive||PEND||HUD.mapBig||q.destination||q.aim)return;
  // 起手技能还在读条、箭还在飞，这时再点会把目标换掉，那一下就白打了。等命中开打再说。
  if(p.cast||g.proj.some(a=>a.s===p.id))g.tk.busy=g.t+.7;
  if(g.t<(g.tk.busy||0))return;
  const lead=khLeadOn(g);
  if(lead&&q.chain?.wild)return;
  // 按钮底下站着怪就让位，点到的得是怪。
  if(lead){
    const b=HUD.ctx;
    for(const e of g.units)if(e.team===1&&e.alive&&!e.combat){
      const [X,Y]=W2S(e.x,e.y),w=e.r*VIEW.z+26;
      if(X>b.x-w&&X<b.x+b.w+w&&Y>b.y-16&&Y-uz(e)*VIEW.z*2<b.y+b.h+16)return
    }
  }
  const who=khLeadMine(g)?'':'T ';
  HUD.ctxOn={s:!lead?'自动寻路':khLeadAhead(g)?who+'去开首领':khLeadMany(g)>1?who+'去拉 '+khLeadMany(g)+' 组':who+'去开怪',fn(){
    HUD.ctxOn=null;
    if(khAtlas(G)!==a||g.pull||g.state!=='play')return;
    const e=lead?khLeadPick(g):a.plan(g);
    if(e&&khLeadStart(g,e,khLeadMany(g),true)){if(lead&&g.ks&&!g.tw.chain.rush&&g.tw.chain.ids.length<g.tw.chain.want)khLeadSay(g,g.tw.chain.want);return}
    if(e)a.target(e);else toast('附近没有能打的，点小地图选个地方')
  }}
}
function khAtlasGuide(){
  const g=G,a=khAtlas(g);
  if(!a)return;
  HUD.mapBig=false;khReleaseControls(true);PAUSED=true;
  const bosses=[7,12,15].map(z=>twBossName(g.dgId,z)),lite=g.tk.lite;
  const sea=g.dgId==='liubo'&&g.tk.lv>=10?'。金环巡队各给 19% 镇压。打断怒号，头领易伤 5 秒，同组小怪暂缓出招，已亮的预警仍要躲':'';
  const heads=[7,12,15].map(z=>DUNGEON[g.dgId].stages[TW_BOSS_STAGE[z]].boss),face=i=>'<span>'+cvs('data-mob="'+heads[i]+'"',62,50)+'<b>'+bosses[i]+'</b></span>';
  const way='<div class="pbWay"><div>'+face(0)+face(1)+'<small>先打，顺序不限</small></div><i>›</i><div>'+face(2)+'<small>最后打</small></div>';
  const go=[{t:'继续探索',big:1,fn(){if(khAtlas(G)!==a)return;uiShow('');PAUSED=false;ACC=0;LAST=performance.now()}}];
  if(lite)return KhPlate.page(g.dg.n+' · 怎么走',{bg:'dg-'+g.dgId,mob:heads[2],cap:'五人本',seal:'路线'},way+'</div>'+
    '<div class="note">点小地图或地面就走过去，点怪就开打。点「自动寻路」去下一处。<br>切到「全自动」会自己走、自己打，推摇杆随时接手。路上的小怪可以绕开。</div>',go);
  KhPlate.page(ksDgN(g.dgId)+' · 秘境路线',{bg:'dg-'+g.dgId,mob:heads[2],cap:g.ks.lv+' 层',seal:'路线'},way+'<i>›</i><div><span>'+cvs('data-ui="zone"',44)+'<b>镇压 100%</b></span><small>满了通关</small></div></div>'+
    '<div class="note">点地图或场地寻路，点怪接战。开启全自动可自行寻怪，摇杆随时接手。'+(khLeadOn(g)?'<br>小地图下的「指挥」定坦克拉几组、绕开哪组，看到「聚好了」再开爆发。镇压明显领先时，坦克自己绕开小怪找首领。':'')+'<br>'+a.tip+sea+'。</div><div class="plLine">限时，倒地会增加用时<em>'+ksMMSS(g.ks.limit)+'</em></div>',go);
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
  a.loading=true;a.since=NOW;
  let timeout;
  const stop=new Promise((_,reject)=>{timeout=setTimeout(()=>reject(Error('首屏加载超时')),g.tk.lite?90000:30000)});
  Promise.race([a.load(),stop]).then(()=>{
    if(khAtlas(G)!==a)return;
    a.loading=false;ACC=0;LAST=performance.now()
  },function cancel(){
    if(khAtlas(G)!==a||khOtherSave())return;
    // 普通本没有镇石，地图没展开就原路退回去。
    if(g.tk.lite){enterCity();toast('地图暂时无法加载，请检查网络后重新进入');return}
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
  // 新手第一次进本要下几兆的图，网慢时说一声，别让人以为卡住了
  if(g.tk.lite&&NOW-a.since>4)txt(CX,'第一次来要下载几兆的地图，存好以后再来就快了',LW/2,LH/2+26,'13px '+FONTS,'#a9c0bf','center',2);
  CX.restore();ACC=0;return true
}
