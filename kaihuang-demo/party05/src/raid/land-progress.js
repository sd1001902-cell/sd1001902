// 十人幽都与天倾。按副本、周、难度隔离进度。沿用原有装备、背包、旧藏和英雄词条算法。
const KH_MARCH_ORDER={
 careful:['谨慎','队伍逐组处理，等后排跟上。你亲手点的那组随时能开。'],
 standard:['标准','全队血线和治疗法力充足时，合拉相邻守军。精英队由你亲手点开。'],
 bold:['激进','合拉至多三队。英雄合拉时守军普攻提高10%。稳住双坦可引发守军交火，连续化解三次追招可破势。']
};
// 只在英雄激进合拉多队时加重守军普攻。单队、封场援军和首领机制仍用原值。
function khMarchRisk(g,u){
  if(!g.heroic||g.seal||!u?.alive||!u.combat||u.reset||!u.pk)return false;
  const key=u.landKey?'landKey':u.courtKey?'courtKey':null;
  return !!key&&(u.landKey?g.landPace:g.courtPace)==='bold'&&
    g.units.some(v=>v[key]&&v.pk!==u.pk&&v.alive&&v.combat&&!v.reset);
}
function khGuardSwing(g,u){return u.def.dmg*(khMarchRisk(g,u)?1.1:1)}
function khMarchGuide(id){
  const guard=id==='youdu'?'幽都脱战快行。交火连中两轮，间隔从8秒减至4秒，落空重置。五连可触发狱阵反击。':'';
  return '英雄激进 · '+guard+'双坦血量均高于45%，双治疗和至少9人存活。坦克身边受伤守军遭交火，逐轮增强。追招三连成功使首领易伤30%，从15秒延至最多25秒，失误中断。'
}
// 用户 2027-01-01：团本精英怪掉装太多，整本打完能出一件紫装就很不错。
// 六名具名精英里每周最多一名掉紫装，约三次里有两次。按角色、周、副本、难度定死，退出重进、重置进度都不能重掷，也不用战斗随机数。
const KH_GUARD_BLUE=20;
function khGuardLuck(ch,dg,heroic,wk){
  let h=2166136261;
  for(const c of [ch.id,dg,heroic?1:0,wk].join('|'))h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;
  return Math.floor(mkRng(h)()*9)
}
const KH_MARCH_ITEMS={
 youdu:['镇狱铁符','裂枷链坠','卷风大氅','百相骨雕','照影戒','余烬锁链','鬼门扣','缚魂锦','遗火玉','墨骨坠'],
 tianqing:['断岳指环','青鸾坠','踏霜披风','鸣雷砧','司潮戒','天关佩','云纹指环','松风氅','赤玉印','星河珠']
};
const KH_MARCH_SLOTS=['ring','neck','back','trinket','ring','neck','ring','back','trinket','neck'];
const KH_MARCH_AFFIX=[['vers','block'],['crit','haste'],['leech','mastery'],['haste','mastery'],['mastery','vers'],['crit','vers']];
for(const [dg,names] of Object.entries(KH_MARCH_ITEMS))for(const [k,n] of names.entries()){
  const id='kh_patrol_'+dg+'_'+k,elite=k<6,slot=KH_MARCH_SLOTS[k];
  const source=(dg==='youdu'?'幽都狱':'天倾墟')+' · '+(elite?KH_FORCE_CAPTAINS[dg][k]:'沿途守军');
  const il=(dg==='youdu'?49:53)-(elite?3:5),q=elite?3:2;
  const item={id,n,slot,source,il,q,affix:KH_MARCH_AFFIX[k]||null,lv:40,minLv:40};
  addItem(item);
  const b=ITEM[id],up=il+4,raise=x=>x?Math.max(x+1,Math.round(x*up/il)):0;
  addItem({...item,id:id+'_hero',baseId:id,n:'英雄·'+n,il:up,heroic:true,source:'英雄'+source,
    green:Object.fromEntries(Object.entries(b.green).map(([stat,v])=>[stat,raise(v)])),pow:raise(b.pow),sta:raise(b.sta)});
}
const khLandBindings=new WeakMap();
function khLandBinding(g){
  const b=khLandBindings.get(g);
  if(!b||b.dg!==g.dgId||b.heroic!==g.heroic||b.ch[b.field]!==b.week||b.week.khMarch?.[b.dg]!==b.record||
      (!b.live||!['play','wipe','ending'].includes(g.state))&&khWeekChanged(b.week.wk,weekKey(Date.now())))return;
  if(b.live&&(g!==G||CH!==b.ch||SAVE!==b.save||SAVE.chars[SAVE.cur]!==b.ch))return;
  return b
}
function khLandRestore(g,opts){
  if(!g.landForces||g.ks||g.landProgress)return;
  const ch=opts.landOwner,live=!!opts.landLive,dg=g.dgId;
  const week=ch&&(!live||ch===CH&&SAVE.chars[SAVE.cur]===ch)?raidWeek(ch,g.heroic):null;
  const record=week?.khMarch?.[dg];
  if(week)khLandBindings.set(g,{ch,live,save:live?SAVE:null,dg,heroic:g.heroic,week,field:g.heroic?'khHeroWeek':'raid',record});
  const keys=k=>new Set(Array.isArray(record?.[k])?record[k]:[]);
  const s=g.landProgress={dead:keys('dead'),clear:keys('clear'),elite:keys('elite'),pending:[],groups:new Map()};
  for(const pk of g.landForces.post){
    s.groups.set(pk.forceId,pk.team.map(e=>e.landKey));
    for(const e of pk.team)if(s.dead.has(e.landKey)&&e.alive)m7Gone(e);
  }
}
function khLandTrack(g,u,e){
  e.landKey=u.landKey;e.landName=u.name;
  g.landProgress.pending.push({key:u.landKey,elite:u.landElite,id:u.pk.forceId,e});
}
function khLandSaveMarch(g){
  const s=g.landProgress;
  if(!s?.pending.length)return;
  const b=khLandBinding(g);
  let changed=false;
  for(const {key,id,elite,e} of s.pending){
    if(s.dead.has(key))continue;
    changed=true;s.dead.add(key);
    if(!s.clear.has(id)&&s.groups.get(id)?.every(k=>s.dead.has(k))){
      s.clear.add(id);
      if(!g.seal)for(const p of g.party)if(p.alive&&CLS[p.cls].res.n==='法力')p.res=Math.min(p.resMax,p.res+p.resMax*.22)
    }
    if(elite){
      if(s.elite.has(elite))continue;
      s.elite.add(elite)
    }
    if(!b)continue;
    const ch=b.ch,result=e.landAward=onKill(ch,e,true),regular=s.dead.size-s.elite.size;
    const k=elite?(khGuardLuck(ch,g.dgId,g.heroic,b.week.wk)===Number(elite)-1?Number(elite)-1:null):regular&&regular%KH_GUARD_BLUE===0?6+(regular/KH_GUARD_BLUE-1)%4:null;
    if(k===null)continue;
    const item='kh_patrol_'+g.dgId+'_'+k+(g.heroic?'_hero':'');
    if(addItem2(ch,item,{boss:e.mob,source:ITEM[item].source,hold:true})==='bag'){
      result.items.push(item);if(elite&&!ch.khEpic)ch.khEpic=item
    }else{khStashPut(ch,{id:item,boss:e.mob});result.khFind={item,held:true}}
  }
  s.pending.length=0;
  if(!changed||!b)return;
  const records=b.week.khMarch??={};
  records[b.dg]=b.record={dead:[...s.dead],elite:[...s.elite],clear:[...s.clear]};
  if(g.ydRaid)ydRecord(g,b.ch);else khLandRecord(g,b.ch);
  if(b.live&&!saveGame())SAVET=Math.min(SAVET,1)
}
function khMarchSet(ch,dg,v,g=null){
  if(!KH_MARCH_ITEMS[dg]||ntCourtPace(v)!==v||ch!==CH||SAVE.chars[SAVE.cur]!==ch||G!==g)return false;
  if(g&&(!khLandBinding(g)||g.dgId!==dg||g.state!=='play'||g.seal||g.khRegrouping||raidFighting(g)))return false;
  (ch.khMarch??={})[dg]=v;
  if(g)g.landPace=v;
  if(!saveGame())SAVET=Math.min(SAVET,1);
  return true
}
