// 王庭十人团。角色的策略是偏好，击杀与物品归属跟随本周、当前难度。
// 只保存固定成员键，不把坐标、血量、召唤物或本场生成的单位编号写入存档。
const NT_COURT_PACES={
  careful:['谨慎','队伍一次只拉一组，王宫走正门。你亲手点的那组随时能开。'],
  standard:['标准','全队血线和治疗法力充足时可合拉邻近守军，王宫走正门。精英队由你亲手点开。'],
  bold:['激进','可合拉邻近守军，王宫可走侧门。英雄合拉时守军普攻提高10%。']
};
function ntCourtPace(value){
  return typeof value==='string'&&Object.hasOwn(NT_COURT_PACES,value)?value:'standard';
}
function ntCourtGate(g,opts){
  const ch=opts?.courtOwner;
  const week=ch?.[g.heroic?'khHeroWeek':'raid'];
  const saved=week&&!khWeekChanged(week.wk,weekKey(Date.now()))&&week.ntCourt?.gate;
  if(saved==='front'||saved==='side')return saved;
  return opts?.courtGate==='front'||opts?.courtGate==='side'?opts.courtGate:null;
}
function ntCourtSetPace(ch,value,g=null){
  if(!ch||ch!==CH||SAVE.chars[SAVE.cur]!==ch||G!==g||ntCourtPace(value)!==value)return false;
  if(g&&(!g.crown||g.state!=='play'||!ntCourtOwner(g)))return false;
  ch.ntCourtPace=value;
  if(g){
    g.courtPace=value;
    ntCourtSwitchGate(g,value);
  }
  if(!saveGame())SAVET=Math.min(SAVET,1);
  return true;
}
const NT_COURT_LOOT={
  marshal:['断桥督军','断桥铁印','ring',['vers','block']],
  camp:['逐月猎首','逐月牙坠','neck',['crit','haste']],
  vicar:['血窖勋爵','绯宴披风','back',['leech','mastery']],
  workshop:['千面镜匠','千面棱镜','trinket',['haste','mastery']],
  crypt:['招魂院长','静祷指环','ring',['mastery','vers']],
  warden:['王冠执刑官','行刑者锁链','neck',['crit','vers']]
};
const NT_COURT_COMMON=[
  ['巡夜徽记','trinket'],['城防披肩','back'],['银卫指环','ring'],['长街护符','neck']
];
for(const heroic of [false,true]){
  const define=(key,source,name,slot,affix,elite)=>{
    const baseId='nt_guardloot_'+key,id=baseId+(heroic?'_hero':'');
    const il=(elite?54:52)+(heroic?4:0),item={id,n:(heroic?'英雄·':'')+name,slot,affix,q:elite?3:2,il,
      lv:40,minLv:40,source:(heroic?'英雄':'普通')+'永夜王庭 · '+source};
    if(heroic){
      // 同款沿用普通词条，按英雄装等逐项提升，避免新物品编号重新掷点。
      const base=ITEM[baseId],raise=n=>n?Math.max(n+1,Math.round(n*il/base.il)):0;
      const green=Object.fromEntries(Object.entries(base.green).map(([k,v])=>[k,raise(v)]));
      Object.assign(item,{heroic,baseId,green,pow:raise(base.pow),sta:raise(base.sta)});
    }
    addItem(item);
  };
  for(const [key,row] of Object.entries(NT_COURT_LOOT))define(key,...row,true);
  NT_COURT_COMMON.forEach(([name,slot],i)=>define(i,'沿途守军',name,slot,null,false));
}

// 临时模拟只能结算给显式传入的角色。实战额外核对本场对象、当前角色、存档、周记录和难度。
const ntCourtOwners=new WeakMap();
function ntCourtOwner(g){
  const o=ntCourtOwners.get(g);
  if(!o||o.heroic!==g.heroic||o.ch[o.field]!==o.week||o.week.ntCourt!==o.record||
      (!o.live||!['play','wipe','ending'].includes(g.state))&&khWeekChanged(o.week.wk,weekKey(Date.now())))return null;
  if(o.live&&(g!==G||CH!==o.ch||SAVE!==o.save||SAVE.chars[SAVE.cur]!==o.ch))return null;
  return o;
}
function ntCourtResume(g,opts={}){
  if(!g?.crown||g.dgId!=='night'||!g.raid||g.ks||g.courtProgress)return;
  const ch=opts.courtOwner,live=opts.courtLive===true;
  const bound=ch&&(!live||ch===CH&&SAVE.chars[SAVE.cur]===ch);
  const week=bound?raidWeek(ch,g.heroic):null,record=week?.ntCourt;
  if(week?.ntVisit&&!opts.ntVisit)ntDistrictInit(g,week.ntVisit);
  if(bound)ntCourtOwners.set(g,{ch,week,record,field:g.heroic?'khHeroWeek':'raid',heroic:g.heroic,live,save:live?SAVE:null});
  g.courtPace=ntCourtPace(opts.courtPace??(bound?ch.ntCourtPace:null));
  const keys=a=>new Set(Array.isArray(a)?a.filter(k=>typeof k==='string'&&k.length<=64):[]);
  const s=g.courtProgress={dead:keys(record?.dead),elite:keys(record?.elite),clear:keys(record?.clear),
    pending:[],reg:g.region.id,groups:new Map()};
  s.side=[...s.dead].filter(k=>k.startsWith('tax-')||k.startsWith('vault-')).length;
  for(const id of ['tax','vault'])if(s.clear.has(id))g.ntLife.flags[id]=true;
  // 女巫存活时暗哨不在场上，但仍是王宫事件中需要结算的固定一员。
  for(const u of g.ntLife.shade?[...g.units,g.ntLife.shade]:g.units){
    if(!u.courtKey||!u.pk?.life||u.sumBy)continue;
    const id=u.pk.life;
    if(!s.groups.has(id))s.groups.set(id,[]);
    s.groups.get(id).push(u.courtKey);
    if(s.dead.has(u.courtKey))m7Gone(u);
  }
  for(const [life,group] of Object.entries(g.ntLife.groups)){
    if(group.length&&group.every(u=>!u.alive&&s.dead.has(u.courtKey)))delete g.ntLife.groups[life];
  }
  // 双翼可任选先后。续打只用地图定义的区域复活点，不信任存档内的坐标或已关闭的通路。
  const r=g.map.regions.find(v=>v.id===record?.reg);
  if(r&&!g.gates[r.id]&&ntRegionOpen(g,r.id)&&r.id!==g.region.id){
    ntMoveParty(g,r,ntCheckPoint(g,r));ntDistrictTick(g,0,true);s.reg=r.id;
  }
}
// 两处支线由互动创建。只为进度补固定键，沿用原本的战斗行为、金币和旧藏奖励。
function ntCourtSide(g,pk,team){
  const s=g.courtProgress;
  if(s.groups.has(pk.life))return;
  s.groups.set(pk.life,team.map((u,i)=>{
    const key=u.courtSideKey=pk.life+'-'+i;
    if(s.dead.has(key))m7Gone(u);
    return key;
  }));
}
function ntCourtTrack(g,u,event){
  const key=u.courtKey||u.courtSideKey;
  if(!g.courtProgress||!key||!u.pk?.life||u.sumBy||u.def.boss)return;
  event.courtKey=key;
  event.courtName=u.name;
  g.courtProgress.pending.push({key,life:u.pk.life,elite:u.courtElite,side:!!u.courtSideKey,event});
}
function ntCourtAward(g,ch,s,row,wk){
  const e=row.event,result=onKill(ch,e,true);
  e.courtAward=result;
  if(row.side)return;
  // 六位精英各有一件专属紫装，每周最多掉其中一件（khGuardLuck）。普通守军共用计数，跨次进本连续，掉落不消耗战斗随机数。
  const common=s.dead.size-s.elite.size-s.side;
  const item=row.elite?(Object.keys(NT_COURT_LOOT)[khGuardLuck(ch,'night',g.heroic,wk)]===row.elite?row.elite:null):common>0&&common%KH_GUARD_BLUE===0?(common/KH_GUARD_BLUE-1)%NT_COURT_COMMON.length:null;
  if(item==null)return;
  const id='nt_guardloot_'+item+(g.heroic?'_hero':''),info={boss:e.mob,source:ITEM[id].source,hold:true};
  if(addItem2(ch,id,info)==='bag'){
    result.items.push(id);
    if(row.elite&&!ch.khEpic)ch.khEpic=id;
  }else{
    khStashPut(ch,{id,boss:e.mob});
    result.khFind={item:id,held:true};
  }
}
function ntCourtRecord(g){
  const s=g.courtProgress;
  if(!s)return;
  const reg=g.region?.id;
  if(!s.pending.length&&s.reg===reg)return;
  const o=ntCourtOwner(g);
  let changed=false;
  if(reg!==s.reg&&reg&&ntRegionOpen(g,reg)){s.reg=reg;changed=true}
  for(const row of s.pending){
    if(s.dead.has(row.key))continue;
    s.dead.add(row.key);changed=true;
    if(row.side)s.side++;
    if(s.groups.get(row.life)?.every(k=>s.dead.has(k))){
      s.clear.add(row.life);
      if(row.side)g.ntLife.flags[row.life]=true;
      // 收缴该队补给。按完整编队的永久清场键结算一次，重整和重进都不刷新。
      if(!row.side&&!g.night&&!g.seal){
        for(const u of g.party)if(u.alive&&CLS[u.cls].res.n==='法力'){
          u.res=Math.min(u.resMax,u.res+u.resMax*.22)
        }
      }
    }
    if(row.elite){
      if(s.elite.has(row.elite)||!Object.hasOwn(NT_COURT_LOOT,row.elite))continue;
      s.elite.add(row.elite);
    }
    if(o)ntCourtAward(g,o.ch,s,row,o.week.wk);
  }
  s.pending.length=0;
  if(!o||!changed)return;
  o.week.ntCourt=o.record={dead:[...s.dead],elite:[...s.elite],clear:[...s.clear],reg:s.reg};
  if(!s.clear.has('portcullis')&&s.groups.get('portcullis')?.some(k=>s.dead.has(k)))
    o.week.ntCourt.gate=g.courtMarch.bold?'side':'front';
  // 最后一名关卡守卫与玩家同拍倒下时，支线清理可能要等到下一帧。
  const f=g.ntLife.flags;
  if(s.clear.has('checkpoint')&&!f.alarm&&!f.rescued){f.rescued=true;ntLifeNotice(g,'关卡守卫已倒，商队获救',1)}
  ntDistrictRecord(g,o.ch);
  // 同一拍的击杀凭据、金币、背包及待领取同步落盘。失败沿用本机存档警告与重试。
  if(o.live&&!saveGame())SAVET=Math.min(SAVET,1);
}
