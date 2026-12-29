/* —— 团本的每周进度：每周一（本地时间）重置；打倒的首领记在角色身上 ch.raid = { wk: 这周一的日期数, done: [首领键…] }（老存档没有这个字段，读的时候补） —— */
function weekKey(t) { const d = new Date(t); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return dayKey(d.getTime()) }
// 两个难度按相同的本地周一边界各自续打。普通沿用原字段，旧档没有英雄记录。
// 日期键不是连续整数。跨月、跨年按民用日期相减，向西跨时区回到上周日时不二次换周。
function khWeekChanged(before,wk){
  if(!Number.isSafeInteger(before)||before<wk)return true;
  if(before===wk)return false;
  const day=k=>Date.UTC(Math.floor(k/10000),Math.floor(k/100)%100-1,k%100);
  return day(before)-day(wk)>=14*86400000;
}
function raidWeek(ch,heroic=false) {
  const k=heroic?'khHeroWeek':'raid', wk=weekKey(Date.now()), r=ch[k];
  // 仅当前角色正在进行的实战可在周一零点后结算入本周。退本即按新周计算。
  // 真人以外的模拟、被替换的存档和进度记录都不能续用。
  if(r&&r.wk<wk&&Array.isArray(r.done)&&G?.raid&&['play','wipe','ending'].includes(G.state)&&
      G.heroic===heroic&&ch===CH){
    const o=G.dgId==='night'?ntCourtOwner(G):khLandBinding(G);
    if(o?.live&&o.week===r&&o.ch===ch)return r;
  }
  if (!r || khWeekChanged(r.wk,wk) || !Array.isArray(r.done)) ch[k]={wk,done:[]};
  return ch[k];
}
function raidMark(ch, boss, heroic=false) { const r = raidWeek(ch,heroic); if (r.done.indexOf(boss) < 0) r.done.push(boss) }
function raidBosses(id) { const out = []; for (const S of DUNGEON[id].stages) if (S.boss) out.push(S.boss); return out }
/* 进团本从第几关开始：这周一个没打从头来；打过的直接到下一个没打的首领那一关；全打完了返回 -1 */
function raidFrom(ch, id, heroic=false) {
  const D = DUNGEON[id]; if (!D || !D.raid) return 0; const done = raidWeek(ch,heroic).done; if (!done.length) return 0;
  // 王庭先清东翼时，集合石展示正在推进的教堂首领，与进本落点一致。
  if(id==='night'&&done.includes('nt_wolf')){
    const reg=raidWeek(ch,heroic).ntCourt?.reg;
    const wing=reg===3?['nt_rider','nt_siren']:reg===2?['nt_count','nt_witch']:[];
    const next=wing.find(b=>!done.includes(b));
    if(next)return D.stages.findIndex(s=>s.boss===next);
    if(done.includes('nt_rider')&&!done.includes('nt_siren')&&!done.includes('nt_count'))
      return D.stages.findIndex(s=>s.boss==='nt_siren');
  }
  for (let i = 0; i < D.stages.length; i++) { const b = D.stages[i].boss; if (b && done.indexOf(b) < 0) return i } return -1;
}

// 预览时直接读周记录，避免 raidWeek 在取消兑换时也写入新周。
function khRaidResetPreview(save,ch,wk,stillOpen,gift){
  const flag=gift?.flag||'khRaidResetGift',max=gift?.max||1,used=()=>save[flag]===true?1:(save[flag]|0);
  function invalid(){
    if(!ch||SAVE!==save||CH!==ch||save.chars[save.cur]!==ch||G||!stillOpen())
      return '请回到主城，重新打开兑换码页面。';
    if(used()>=max)return max>1?'这份存档已用完此团本重置码（'+max+' 次）。':'这份存档已使用过此团本重置码。';
    if(weekKey(Date.now())!==wk)return '已跨周，请重新输入兑换码。';
    return '';
  }
  const error=invalid();
  if(error)return {error};
  const groups=[];
  for(const id of DG_LIST){
    if(!DUNGEON[id].raid)continue;
    const bosses=raidBosses(id);
    for(const heroic of [false,true]){
      const field=heroic?'khHeroWeek':'raid',week=ch[field];
      if(week?.wk!==wk||!Array.isArray(week.done))continue;
      const done=bosses.filter(b=>week.done.includes(b));
      if(!done.length)continue;
      const label=(heroic?'英雄':'普通')+' · '+DUNGEON[id].n;
      groups.push({id,key:id+':'+Number(heroic),label,field,done,total:bosses.length});
    }
  }
  if(!groups.length)return {error:'当前角色本周没有可重置的团本进度，兑换码未使用。'};
  const options=groups.map(g=>({key:g.key,label:g.label+'　'+g.done.length+'/'+g.total}));
  if(groups.length>1)options.push({key:'all',label:'全部已有进度（共 '+groups.length+' 项）'});
  function confirm(key){
    const error=invalid();
    if(error)return {error};
    const chosen=groups.filter(g=>key==='all'||g.key===key);
    if(!chosen.length)return {error:'请选择重置范围。'};
    const before={},after={};
    for(const {id,field,done} of chosen){
      const week=ch[field];
      if(week?.wk!==wk||!Array.isArray(week.done)||!done.every(b=>week.done.includes(b)))
        return {error:'团本进度已变化，请重新输入兑换码。'};
      before[field]=week;
      const current=after[field]||week;
      after[field]={...current,done:current.done.filter(b=>!done.includes(b))};
      if(id==='night'){delete after[field].ntVisit;delete after[field].ntCourt}
      if(current.khMarch?.[id]){
        after[field].khMarch={...current.khMarch};delete after[field].khMarch[id];
      }
      if(current.khLandVisit?.[id]){
        // 只重置所选团本，保存失败时旧对象也要能完整回退。
        after[field].khLandVisit={...current.khLandVisit};
        delete after[field].khLandVisit[id];
      }
    }
    Object.assign(ch,after);
    const prev=save[flag];save[flag]=used()+1;
    if(!saveGame()){
      Object.assign(ch,before);
      if(prev===undefined)delete save[flag];else save[flag]=prev;
      return {error:'未能保存，进度已还原，兑换码未使用。请处理存档提示后重试。'};
    }
    const name=chosen.length===1?chosen[0].label:'全部 '+chosen.length+' 项团本';
    const left=max-used();
    return {message:'已重置'+name+'的本周进度。可重新挑战并获得掉落。'+(max>1?'此码还可用 '+left+' 次。':'')};
  }
  return {options,confirm};
}

