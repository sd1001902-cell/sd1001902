/* —— 存档 —— */
// 时装不进入装备、背包或个人成就奖励。只汇总达成结果，不拼合多人进度。
function khDressProgress(ch,n){
  if(!ch)return 0;
  if(n===1)return Object.entries(ch.khEliteKills||{}).filter(([id,k])=>MOB[id]?.elite&&Number.isSafeInteger(k)&&k>0).length;
  if(n===2)return ch.khBossHonors?.tq_zhurong===1?1:0;
  if(n===3)return ch.ksBest?ksScore(ch):0;
  return n===4&&SAVE.khDresses?.[4]===1?1:0;
}
function khDressHas(save,n){
  if(!Number.isInteger(n)||n<0||n>4)return false;
  if(!n||save.khDresses?.[n]===1)return true;
  return n<=3&&save.chars.some(c=>khDressProgress(c,n)>=[0,5,1,1700][n]);
}
function khDressOwned(n){return khDressHas(SAVE,n)}
function khDressAllowed(save,ch,n){
  return khDressHas(save,n)&&(n!==4||ch.cls==='mage'&&ch.sex==='female');
}
function khDressId(ch){
  const n=ch?.khDress;
  return n&&SAVE.chars.includes(ch)&&khDressAllowed(SAVE,ch,n)?n:0;
}
function khDressWear(ch,n){
  if(!SAVE.chars.includes(ch)||!khDressAllowed(SAVE,ch,n))return false;
  const old=ch.khDress;
  if(n)ch.khDress=n;else delete ch.khDress;
  if(saveGame())return true;
  if(old===undefined)delete ch.khDress;else ch.khDress=old;
  return false;
}
function khDressSync(save=SAVE){
  if(!Array.isArray(save?.chars))return false;
  const old=save.khDresses;
  // 不覆盖非法的外部收藏，交给整档校验拒绝。
  if(old!==undefined&&(!old||typeof old!=='object'||Array.isArray(old)))return false;
  let added=false;
  for(const n of [1,2,3])if(old?.[n]===undefined&&khDressHas(save,n)){
    if(!added)save.khDresses={...old};
    save.khDresses[n]=1;added=true;
  }
  return added;
}
// 仅供已验签的兑换事务调用。由调用方统一写盘，失败时恢复原收藏引用。
function khDressGrantLimited(save=SAVE){
  if(save.khDresses?.[4]===1)return false;
  save.khDresses={...save.khDresses,4:1};
  return true;
}
function khDressRestore(old){
  if(old===undefined)delete SAVE.khDresses;else SAVE.khDresses=old;
}
// 保持原 05 存档键。防止同时打开两个页面时，较旧页面在切后台或关页时写回过期名单。
// 保护副本仅覆盖同一设备同一站点，供已打开的旧版页面误写主键时恢复。无配额时仍可用普通存档。
const KH_GUARD_KEY=SAVE_KEY+'_guard23';
let khDiskRaw=null,khLostFocus=false;
// 只隔离未通过核对的这个本地对象，允许导出并用正常的备份替换。
const khBadEconomy=new WeakSet();
function khReadDisk(){
  const raw=localStorage.getItem(SAVE_KEY)||null,copy=localStorage.getItem(KH_GUARD_KEY)||null;
  if(!copy||raw===copy)return raw;
  const parse=s=>{try{const v=JSON.parse(s);return v?.v===1&&Array.isArray(v.chars)?v:null}catch(e){return null}};
  const a=parse(raw),b=parse(copy);
  // 只在主档缺失、损坏或落后时使用副本。同修订号保留主档，兼容原有的导入和技能栏迁移。
  return b?.khRev>0&&b.khRev>(a?.khRev||0)?copy:raw;
}
function khOtherSave(){
  if(!khLostFocus)try{khLostFocus=khReadDisk()!==khDiskRaw}catch(e){}
  if(!khLostFocus)return false;
  if(typeof window!=='undefined'&&typeof document!=='undefined'&&document.body&&!document.hidden&&!document.getElementById('kh-tab-conflict')){
    PAUSED=true;
    const cover=kcCover('kh-tab-conflict',khPlateBox('另一个页面已保存新进度',{bg:'mirror',cap:'另一页',seal:'提醒'},
      '这个页面已暂停写入。你可以回到另一个页面继续，或在这里读取最新存档。',['读取最新存档']));
    cover.querySelector('button').onclick=()=>location.reload();
  }
  return true;
}
// 写入失败时只记录状态。重试读取此刻的 SAVE，不复用某个操作回滚前的临时数据。
let khDiskFailed=false,khDiskRetry=null;
function khDiskStatus(failed){
  if(!failed&&!khDiskFailed)return;
  khDiskFailed=failed;
  if(typeof document==='undefined'||!document.getElementById)return;
  const el=document.getElementById('khDiskIssue');
  if(!el)return;
  el.hidden=!failed;
  if(failed){
    document.getElementById('khDiskTip').textContent='请腾出空间后重试';
    document.getElementById('khRescueFile').hidden=!SAVE.chars.length
  }
}
function khRetryAfterMigration(){
  if(khDiskRetry||!khUseArchive())return;
  // 让赠礼、领装等同步事务先完成回滚。重试永远从此刻的 SAVE 取快照。
  khDiskRetry=khMigrateArchives().then(()=>{
    if(khDiskFailed&&!khOtherSave()&&!KC.leaving&&!KH_AUTO_BUSY)khWriteDisk(true);
  }).catch(()=>{}).finally(()=>{khDiskRetry=null});
}
function khWriteDisk(retry=false){
  if(khBadEconomy.has(SAVE)||khOtherSave())return false;
  const rev=SAVE.khRev,dresses=SAVE.khDresses;
  SAVE.khRev=(Number.isSafeInteger(rev)?rev:0)+1;
  let raw;
  try{
    khDressSync();
    raw=khSerialize(SAVE);
    const old=()=>khUseArchive()&&khArchiveKeys().some(k=>localStorage.getItem(k));
    try{khStoreMain(raw,false)}
    catch(e){
      if(!retry&&old())throw e;
      khStoreMain(raw,true);
    }
  }catch(e){
    khDressRestore(dresses);
    if(rev===undefined)delete SAVE.khRev;else SAVE.khRev=rev;
    const first=!khDiskFailed;
    khDiskStatus(true);
    if(!retry){
      khRetryAfterMigration();
      // 删掉最后一人后写失败，外层还要把角色放回。不能把临时空栏当成已删除并停用同步。
      if(SAVE.chars.length)try{if(first)kcUrgent();kcWritten()}catch{}
    }
    return false;
  }
  khDiskRaw=raw;
  khDiskStatus(false);
  // 云端失败不能影响本机保存的返回值。
  try{kcWritten()}catch(e){try{kcFail(e)}catch{}}
  return true;
}
// t 是写入时刻。小幅校时保留已结算的 last。误快至少两周时从校正时刻重计，避免长期冻结。
function khStampOnline(save,ch){
  save.t=Date.now();
  if(!ch)return;
  if(ch.last-save.t>=14*86400000){
    ch.khRestFence=Math.max(ch.khRestFence||0,ch.last);
    ch.last=save.t;
  }else if(!Number.isFinite(ch.last)||ch.last<save.t)ch.last=save.t;
  if(ch.khRestFence<=save.t)delete ch.khRestFence;
}
function saveGame(){
  const last=CH?.last,fence=CH?.khRestFence,t=SAVE.t;
  khStampOnline(SAVE,CH);
  if(khWriteDisk())return true;
  if(CH){
    CH.last=last;
    if(fence===undefined)delete CH.khRestFence;else CH.khRestFence=fence;
  }
  SAVE.t=t;return false;
}

// 旧首杀名单记录的是当时的中文职业名。旧申请和 AI 聊天也有少数模板保存了填好的文字。
// 只迁移职业栏和这些模板里的职业词。昵称、公会名、玩家发言和系统公告原样保留。
function khFixClassLabels(save) {
  const old = {甲士:'warrior', 祝卫:'paladin', 射师:'hunter', 游侠:'rogue', 巫祝:'priest', 方士:'mage'};
  const slot = new RegExp('(我[的得]?|有人玩|[没木]有|[缺来]个|队里有个|遇到个|我[来去] |带我一个 |^1 |级|吗 |^)(' + Object.keys(old).join('|') + ')', 'g');
  const fix = x => typeof x==='string' ? x.replace(slot, (m,p,n) => {
    // 句首也可能是在招呼队友，只有这几种句式以职业开头。
    if (!p && !/^(点哪系|是猛|要不|哈哈|嘿嘿|[～！？…]|$)/.test(x.slice(n.length))) return m;
    return p+clsN(old[n]);
  }) : x;
  const chat = list => { if(Array.isArray(list)) for(const m of list) if(m?.s>=0) m.x=fix(m.x) };
  chat(save.soc?.log?.star);
  for (const c of save.chars) {
    for (const book of [c.khBook,c.khHeroBook]) for (const r of Object.values(book || {})) if(Array.isArray(r?.roster)) {
      for(const u of r.roster) if(Array.isArray(u) && Object.hasOwn(old,u[2])) u[2]=clsN(old[u[2]]);
    }
    if(c.fac!=='star')continue;
    chat(c.guild?.log);
    if(Array.isArray(c.guild?.app?.list)) for(const a of c.guild.app.list) if(a) a.m=fix(a.m);
  }
}
// 沿用 05 的角色栏位。旧版的三种套装散件保留原 id，未掷完的点数也原样接续。
function loadGame() {
  let previous=false,legacy=null;
  try {
    const raw=khReadDisk(),s=JSON.parse(raw||'null');
    khDiskRaw=raw;khLostFocus=false;
    if(s&&s.v===1&&Array.isArray(s.chars)){
      SAVE=khRepair(s); if(!SAVE.set)SAVE.set={snd:1,low:0};
      previous=!s.khWardrobe;
      if(!s.khOldSupply&&!previous){
        const backup=JSON.parse(localStorage.getItem(SAVE_KEY+'_before14')||'null');
        if(backup && !backup.khWardrobe && Array.isArray(backup.chars))legacy=backup.chars;
      }
      if(previous&&s.chars.length&&!localStorage.getItem(SAVE_KEY+'_before14'))
        khOriginal(SAVE_KEY+'_before14',raw).catch(()=>{});
    }
  } catch(e) {}
  khMigrateArchives().then(()=>khArchiveList()).catch(()=>{});
  for (const c of SAVE.chars) {
    if(c.guild&&!c.guild.auto)khAutoState(c.guild);
    talFix(c); tkFix(c); khMigrateXp(c);khMigrateWarriorBar(c);
    // 旧角色保留实际等级与财物。仅迁移早期误标的任务，取消所有特殊通行资格。
    const wasTrial=!!c.test;
    if(wasTrial && !c.qfix)for(const Q of QUEST){
      if((Q.zone||'wastes')!=='wastes' && c.qd?.[Q.id])delete c.qd[Q.id];
    }
    delete c.test; delete c.qfix;
    khCollectSync(c);
    if(khOrangeGrant(c))c.khOrNew=1;      // 有核心橙装的满级角色补发通用橙装，进城再提示（gear/orange.js）
    if(c.vanity!==undefined){
      const v=khVanityClean(c);
      if(v)c.vanity=v;else delete c.vanity
    }
    // 旧八栏满级角色若六个新部位尚未穿过，补同级基础绿装以衔接 14 栏装等。只补空位，每份存档至多一次。
    const orig=previous?c:legacy?.find(q=>q.id&&q.id===c.id&&q.cls===c.cls);
    const oldCap=!SAVE.khOldSupply&&!wasTrial&&c.lv===LV_CAP&&orig?.lv===LV_CAP&&
      ['weapon','head','chest','hands','legs','feet','ring','trinket'].every(key=>ITEM[orig.eq?.[key]]);
    if(oldCap){
      for(const slot of ['shoulder','back','wrist','neck','ring2','trinket2']){
        if(c.eq[slot])continue;
        const id=greenFor(c.cls,slot,tierOf(c.lv));
        if(ITEM[id]&&khCanSlot(c,ITEM[id],slot)&&!hasItem(c,id)){
          c.eq[slot]=id; khRemember(c,id,{source:'旧版满级补给'});
        }
      }
    }
  }
  khFixClassLabels(SAVE);
  SAVE.khWardrobe=1;SAVE.khOldSupply=1;
  // 本机允许空角色栏。只核对带经济记录的存档，保留原先的旧版读档迁移。
  if(SAVE.khDeleted!==undefined||SAVE.khMarket!==undefined||SAVE.khAid!==undefined||SAVE.soc?.P?.some?.(p=>p?.khWear!==undefined)||
    SAVE.chars.some(c=>c.khEco!==undefined||c.khGearMarket!==undefined||c.khKillCarry!==undefined)){
    try{
      const ids=new Set();
      for(const ch of SAVE.chars){
        if(!ch.id||ids.has(ch.id))throw Error('角色编号异常');
        ids.add(ch.id);
        khCheckEconomyChar(ch);
      }
      khCheckEconomyWorld(SAVE);
    }catch{khBadEconomy.add(SAVE)}
  }
  CH=khBadEconomy.has(SAVE)?null:SAVE.chars[SAVE.cur]||null;
  return SAVE
}
/* 1.0.2 以前的坦克：点了副系的断岳、狂暴、普照、审判，挑衅被顶掉了。读档时放回来一次（13_talents.js 的 tankTaunt：放进坦克用不上的格子，没有这种格子就不动；记 tkFix，以后不再管） */
function tkFix(c) { if (c.tkFix) return; tankTaunt(c); c.tkFix = 1 }
function pickChar(i) { SAVE.cur = i; CH = SAVE.chars[i] || null; if(CH&&typeof khCollectSync==='function')khCollectSync(CH); return CH }
function addChar(ch) {
  if(khBadEconomy.has(SAVE)||!ch?.id||SAVE.chars.some(c=>c.id===ch.id)||
     SAVE.khDeleted?.some(r=>r.k.startsWith('deleted:'+ch.id+':'))||khFreeCharSlots(SAVE.chars)<=0)return false;
  const prior=CH,cur=SAVE.cur;
  eachSkillBar(ch,lvLearn);
  if(typeof khCollectSync==='function')khCollectSync(ch,true);
  SAVE.chars.push(ch);pickChar(SAVE.chars.length-1);
  if(saveGame())return true;
  SAVE.chars.pop();SAVE.cur=cur;CH=prior;
  if(khDiskFailed)khDiskStatus(true);
  return false
}
function khCanDeleteChar(ch){
  if(!ch||khBadEconomy.has(SAVE))return false;
  // 老档首次结算前，角色本人仍可能有寄售、竞价担保和装备托管。
  if(ch.khGearMarket?.orders?.length||ch.khEco?.market?.orders?.some(o=>!o.seller||o.hold))return false;
  const market=khEco.get('market');
  return market?.canDelete?market.canDelete(ch)===true:SAVE.khMarket===undefined
}
// 本机归档与同一次删除后写入的存档配对。角色内容仍然只留在本机七日备份里。
function khSetDeleted(save,rows){
  if(rows?.length)save.khDeleted=rows;else delete save.khDeleted
}
function delChar(i,archive){
  if(!khCanDeleteChar(SAVE.chars[i]))return false;
  const priorStable=SAVE.khStable,dresses=SAVE.khDresses,priorDeleted=SAVE.khDeleted;
  const kept=archive&&[...(priorDeleted||[]).filter(r=>!khArchiveExpired(r)),archive];
  khDressSync();
  khRetireMounts(SAVE,SAVE.chars[i]);
  const before=SAVE.cur,prior=CH,[ch]=SAVE.chars.splice(i,1);
  SAVE.cur=-1;CH=null;
  if(archive)khSetDeleted(SAVE,kept);
  if(saveGame())return true;
  khSetDeleted(SAVE,priorDeleted);
  khDressRestore(dresses);
  if(priorStable===undefined)delete SAVE.khStable;else SAVE.khStable=priorStable;
  SAVE.chars.splice(i,0,ch);SAVE.cur=before;CH=prior;
  if(khDiskFailed)khDiskStatus(true);
  return false;
}
