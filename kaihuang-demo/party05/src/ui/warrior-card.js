// 单角色文件只提供三份配装和用于避免误选存档的昵称。忽略整档导入路径，先预览再追加。
// 永远从 newChar 创建独立背包、收藏和任务，不接收外部角色对象、财物、进度或同步信息。
function khWarriorDestination(owner,redeem=false){
  const outside=redeem?SCREEN!=='pop'||!CH||SAVE.chars[SAVE.cur]!==CH:SCREEN!=='transfer'||!!CH;
  if(outside||G||khOtherSave()||KC.block||KC.review||KC.leaving||KC.checking||KC.meta&&!KC.active)
    throw Error('请先核对存档并完成同步，再导入角色。');
  if(SAVE.khWarriorImported||SAVE.chars.some(c=>c.khWarriorTrial&&!c.khMidWarriorTrial&&!c.khRaidTrial))throw Error('这份存档已领取过三系战士，请在选角页查看。');
  if(khFreeCharSlots(SAVE.chars)<=0)throw Error('角色栏已满，未替换任何角色。');
  const match=SAVE.chars.filter(c=>c.cls==='mage'&&c.lv===40&&c.name===owner);
  if(match.length!==1)throw Error('请核对存档中是否只有一名对应的 40 级法师。');
  return match[0]
}
function khReadWarriorCard(raw){
  const bad=()=>{throw Error('战士角色文件不完整或与本版本不兼容。')};
  if(typeof raw!=='string'||raw.length>16384)bad();
  let card;try{card=JSON.parse(raw)}catch{bad()}
  if(card?.type!=='kh05.warrior.v1'||typeof card.owner!=='string'||typeof card.name!=='string'||
    Object.keys(card).length!==4||!Array.isArray(card.fits)||card.fits.length!==3)bad();
  return khWarriorFromFits(card,khWarriorDestination(card.owner))
}
function khWarriorFromFits(card,host){
  const bad=()=>{throw Error('战士配装与当前版本不兼容。')};
  if(!card.name.trim()||card.name!==khPlain(card.name).trim()||card.name.length>6)bad();
  const name=khTrialName(card.name);
  if(!name)throw Error('同名角色已存在，未修改原角色。');
  const race=host.fac==='star'?'kuafu':'human';
  const hero=newChar(host.fac,race,'warrior',name),owned=new Set();
  hero.lv=40;hero.khWarriorTrial=1;
  for(const [i,eq] of card.fits.entries()){
    if(!eq||typeof eq!=='object'||Array.isArray(eq)||Object.keys(eq).length!==SLOTS.length)bad();
    hero.eq={};
    for(const slot of SLOTS){
      const id=eq[slot];
      if(typeof id!=='string'||!Object.hasOwn(ITEM,id)||!khCanSlot(hero,ITEM[id],slot))bad();
      hero.eq[slot]=id;owned.add(id)
    }
    if(!khFitSave(hero,i,TREE.warrior[i].n)||!khWarriorTrain(hero,i))bad();
    hero.khFits[i].khWarrior=i+1;
    const st=charStats(hero);
    if(st.flags.khOrange!=='warrior'+i||khLegendWorn(hero)!=='warrior'+i||st.flags.khSu6!==3||
      ITEM[hero.eq.weapon].il!==61||st.il!==60.1||SLOTS.some(s=>{const it=ITEM[hero.eq[s]];return !it.khOrange&&!it.heroic}))bad();
  }
  if(owned.size!==18||!khWarriorTrain(hero,0))bad();
  hero.eq={...hero.khFits[0].eq};
  const worn=new Set(Object.values(hero.eq));
  hero.bag=[...owned].filter(id=>!worn.has(id));
  for(const id of owned)khRemember(hero,id,{source:'战士兑换装备'});
  return {hero,host}
}
function khValidateTrialAddition(hero,flag){
  if(!khFreeCharSlots(SAVE.chars))throw Error('角色栏已满，未替换任何角色。');
  if(SAVE.chars.some(c=>c.id===hero.id||c.name===hero.name))throw Error('角色已存在，未替换原角色。');
  const preview={...SAVE,chars:[...SAVE.chars,hero],[flag]:1,t:Date.now()};
  khCheckImport(JSON.parse(khSerialize(preview)));
}
function khPreviewWarriorCard(raw){
  khDraft=null;
  const {hero,host}=khReadWarriorCard(raw);
  khValidateTrialAddition(hero,'khWarriorImported');
  khDraft={warrior:hero,host,original:SAVE,revision:SAVE.khRev};
  $('#khReviewTitle').textContent='添加战士 · 保留现有角色';
  $('#khLocalDetail').textContent=khProfile(SAVE);
  $('#khIncoming').textContent=khHeroLine(hero)+'\n装等 '+charStats(hero).il+' · 铁壁 / 破阵 / 狂澜';
  $('#khWarnings').textContent='仅新增一名战士，占用一个空位。原角色、公会和云存档绑定均保留。';
  $('#khAccept').textContent='添加战士';
  khVaultPage('Review','已检查三套配装。取消不会更改存档。');
}
async function khConfirmWarriorCard(draft){
  if(KC.busy)await KC.busy;
  if(KC.active)kcValid();
  const {warrior:hero,host}=draft;
  if(khDraft!==draft||SAVE!==draft.original||SAVE.khRev!==draft.revision||khWarriorDestination(host.name)!==host)
    throw Error('当前存档已变化，请重新打开角色文件。');
  khAppendTrial(hero,'khWarriorImported');
  khDraft=null;SEL=SAVE.chars.length-1;
  toTitle();
}
// 文件和主城兑换共用追加流程。保持当前角色、原角色时间和现有云端绑定。
function khAppendTrial(hero,flag){
  hero.last=Date.now();
  // 预设最后会调整穿戴和背包。写入前在新角色本人身上补齐实物，避免以后每次序列化另配编号。
  khGearEnsure(hero);
  khValidateTrialAddition(hero,flag);
  const before=SAVE.t;
  SAVE.chars.push(hero);SAVE[flag]=1;SAVE.t=hero.last;
  let written=false;
  try{written=khWriteDisk()}catch{}
  if(!written){
    SAVE.chars.pop();delete SAVE[flag];
    if(before===undefined)delete SAVE.t;else SAVE.t=before;
    throw Error('保存失败，原角色已保留，请检查本机空间。')
  }
}
