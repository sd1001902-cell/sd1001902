// 十人幽都与天倾。按副本、周、难度隔离进度。沿用原有装备、背包、旧藏和英雄词条算法。
const KH_MARCH_ORDER={
 careful:['谨慎','逐组处理，等后排跟上。'],
 standard:['标准','装备足够且全队安全时，合拉相邻守军。'],
 bold:['激进','主动合拉，留意援军与精英的预警。']
};
const KH_MARCH_ITEMS={
 youdu:['镇狱铁符','裂枷链坠','卷风大氅','百相骨雕','照影戒','余烬锁链','鬼门扣','缚魂锦','遗火玉','墨骨坠'],
 tianqing:['断岳指环','青鸾坠','踏霜披风','鸣雷砧','司潮戒','天关佩','云纹指环','松风氅','赤玉印','星河珠']
};
const KH_MARCH_SLOTS=['ring','neck','back','trinket','ring','neck','ring','back','trinket','neck'];
const KH_MARCH_AFFIX=[['vers','block'],['crit','haste'],['leech','mastery'],['haste','mastery'],['mastery','vers'],['crit','vers']];
for(const [dg,names] of Object.entries(KH_MARCH_ITEMS))for(const [k,n] of names.entries()){
  const id='kh_patrol_'+dg+'_'+k,elite=k<6,slot=KH_MARCH_SLOTS[k];
  const source=(dg==='youdu'?'幽都狱':'天倾墟')+' · '+(elite?KH_FORCE_CAPTAINS[dg][k]:'沿途守军');
  const il=KH_RAID_GEAR[dg][1]-(elite?3:5),q=elite?3:2;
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
      khWeekChanged(b.week.wk,weekKey(Date.now())))return;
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
    const k=elite?Number(elite)-1:regular&&regular%6===0?6+(regular/6-1)%4:null;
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
  if(g&&(!khLandBinding(g)||g.dgId!==dg||g.state!=='play'))return false;
  (ch.khMarch??={})[dg]=v;
  if(g)g.landPace=v;
  if(!saveGame())SAVET=Math.min(SAVET,1);
  return true
}
// 仅收敛十人本额外的跨代攻击加成。面板与团本加成的乘积过折点后仍递增，
// 守军与首领各自结算。换件、混穿不按套装件数跳档，减伤与治疗沿用原计算。
const KH_MARCH_KNEE={youdu:[6.82,9.18],tianqing:[7.47,9.46]};
// 只调整沿路的跨档攻击加成，不更改守军以外目标的收益。
const KH_GUARD_KNEE={youdu:[8.10,11.65],tianqing:[6.56,8.42]};
function khMarchPower(g,u,target){
  const raw=u.khRaidPower||1;
  if(raw<=1||!g.landForces||!u.pow)return 1;
  const knee=(target?.landKey?KH_GUARD_KNEE:KH_MARCH_KNEE)[g.dgId][g.heroic?1:0];
  // 幽都可跨两代，普攻及读条同时受急速、暴击和强度影响。只软化超出本档的叠加收益。
  // 同档基准及额外收益以下保留原值，过折点后期望输出仍递增。
  if(target?.landKey&&g.dgId==='youdu'){
    const ref=KH_RAID_GEAR.youdu[1]+(g.heroic?4:0);
    const il=u.gear?.il||u.il||ref;
    const rate=(1+(u.sec?.haste||0))*(1+.6*(u.sec?.crit||0));
    const floor=khGearK(ref)/khGearK(Math.max(il,ref))/raw;
    return Math.max(floor,Math.min(1,.005+.995*knee/(u.pow*rate)))
  }
  return Math.max(1/raw,Math.min(1,.03+.97*knee/u.pow))
}
