// 普通五人本和满级秘境共用同一张图、同一套寻路、怪群和首领。
// G.tk 是地图要用的进度账本。秘境里它就是 G.ks；普通本是下面单独的一份，没有层数、倒计时、词缀和镇石。
// 普通本的 G.ks 始终为空，秘境的奖励、周记录、排行、好友邀约和存档都只认 G.ks，所以碰不到普通本。
// 数值一本一个文件，互不牵连（trails/level/ruins.js 等）：
//   packs   全自动一趟大约清几组小怪，清够就直奔首领。时长主要靠它
//   mobHp   小怪血量倍率，mobDmg 小怪伤害倍率。1 就是原来普通本过关小图的数
//   bossHp、bossDmg  首领倍率，按分区写：7 是第一个首领，12 是第二个，15 是尾王。1 就是原来的数
//   keep    留哪几组小怪，键是「分区:组号」，值是这组的怪；写 1 就照秘境低层的编制。空表示全留
const TW_LEVEL={};
/* @include trails/level/ruins.js */
/* @include trails/level/xiong.js */
/* @include trails/level/xuangong.js */
/* @include trails/level/liubo.js */
/* @include trails/level/tiangui.js */
const twLevelSpec=id=>TW_LEVEL[id];
function twLevelInit(g,id){
  g.tk={lite:1,dg:id,lv:0,sc:1,aff:[],has:{},pools:[],fire:null,fireT:0,castT:0,kunT:0,dead:{},deaths:0,sup:0,go:false,t0:g.t,done:false,
    stage:{n:twRealmDefs[id].names[2],room:'hall',w:40000,h:40000,mobs:[]}}
}
// 只留表里的怪群。points 不是镇压度，只给全自动挑顺路的怪用：清够 packs 组就直奔首领。
function twLevelPick(g){
  const T=TW_LEVEL[g.dgId],each=Math.ceil(KS_NEED/T.packs),some=Object.keys(T.keep).length>0;
  groups=groups.filter(s=>{
    const zone=rooms[s[0]].zone;
    if(TW_BOSS_STAGE[zone])return true;
    const v=T.keep[zone+':'+s.pack];
    if(some&&!v)return false;
    if(typeof v==='string')s[4]=v;
    s[3]=each;
    return true
  });
  g.tw.beaten=groups.map(()=>false);g.tw.skipped=groups.map(()=>false)
}
const twLevelBosses=g=>[7,12,15].map(zone=>{
  const i=groups.findIndex(s=>rooms[s[0]].zone===zone),mob=DUNGEON[g.dgId].stages[TW_BOSS_STAGE[zone]].boss;
  return {zone,i,mob,done:!!g.tw.beaten[i]}
});
const twLevelBeaten=(g,boss)=>twLevelBosses(g).some(b=>b.mob===boss&&b.done);
function twLevelTick(g){
  const k=g.tk;
  if(!k.go&&g.pull){k.go=true;k.t0=g.t}
}
// 打死的小怪记一笔，团灭重整时不再站起来。首领没打掉就重头打。
function twLevelKill(g,u){
  const k=g.tk;
  if(u.team===0){if(g.party.includes(u))k.deaths++;return}
  if(u.ksKey&&u.kind!=='boss')k.dead[u.ksKey]=1
}
function twLevelWin(g){
  g.tk.done=true;
  g.stage.boss=DUNGEON[g.dgId].stages[TW_BOSS_STAGE[15]].boss
}
// 第一次进五人本，顶上走三句话说明怎么走，不弹整页说明。说过一次就不再说。
function twLevelTeach(g){
  let old=true;
  try{old=!!localStorage.getItem('kh_party05_tut_dg');if(!old)localStorage.setItem('kh_party05_tut_dg','1')}catch(e){}
  g.tk.teach=!old
}
// 中途离开、再进来接着打（青岚泽的凶水泽记进度）：打掉的首领不再站起来，从最后那个首领的地方重新出发。
function twLevelResume(g,zones){
  const q=g.tw;
  for(const b of twLevelBosses(g))if(zones.includes(b.zone)){
    q.beaten[b.i]=true;q.retryRoom=rooms.findIndex(r=>r.zone===b.zone)
  }
  setupStage(g,0,false)
}
// 三个首领都打掉就算通关，不管小怪清了多少。秘境仍要补满镇压。
const twCleared=g=>!!g.tk.lite||g.tk.sup>=KS_NEED;
// 图比原来的过关小图大得多，脱战赶路时全队走快一点。
const TW_LEVEL_PACE=1.35;
function twLevelPace(g,u){
  return g.tk?.lite&&!g.pull&&u.team===0&&g.state==='play'?TW_LEVEL_PACE:1
}
