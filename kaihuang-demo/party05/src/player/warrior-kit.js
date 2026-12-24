// 仅给标有体验方案的战士重排天赋和两套技能栏。先在独立对象上点满，失败时保留原技能。
function khWarriorTrain(ch,ti){
  if(ch?.khWarriorTrial!==1||ch.cls!=='warrior'||ch.lv!==LV_CAP||![0,1,2].includes(ti))return false;
  const c={cls:ch.cls,lv:ch.lv,tal:{},bar:CLS.warrior.sk.concat(''),barSet:0};
  lvLearn(c);
  // 主系 22 点，副系 9 + 8 点。输出系优先另一输出系，保留盾击和打断。
  for(const branch of [[0,1,2],[1,2,0],[2,1,0]][ti]){
    for(const t of TREE.warrior[branch].t)while(talAdd(c,t.id)){}
  }
  if(talLeft(c)!==0||!khMainSet(c,ti)||khSpec(c)?.ti!==ti)return false;
  khMainBarRefresh(c);
  // 铁壁副本栏带冲锋，两个输出主修保留裂锋。
  selectSkillBar(c,1);
  if(ti===0&&!barSwap(c,c.bar.indexOf('w_reflect'),'w_charge'))return false;
  selectSkillBar(c,0);
  const core=['w_bash',...khMainSkills(c,khSpec(c))];
  if(!khBurstId(c)||!c.otherBar.bar.includes(ti===0?'w_wall':'w_rend')||
    [c.bar,c.otherBar.bar].some(bar=>bar.includes('')||new Set(bar).size!==SK_SLOTS||!core.every(id=>bar.includes(id))))return false;
  Object.assign(ch,{tal:c.tal,khMain:ti,khWarriorBarV:2,tv:TAL_VER,barSet:0,otherBar:c.otherBar},skillBarCopy(c));
  return true
}


// 已领取的旧版战士只迁移原样的副本预设。任何自定义位置、手动取下技能的标记均保留。
function khMigrateWarriorBar(ch){
  if(ch.khWarriorTrial!==1||ch.cls!=='warrior'||ch.khWarriorBarV===2)return;
  ch.khWarriorBarV=2;
  const ti=khSpec(ch)?.ti;
  if(![1,2].includes(ti)||ch.khFits?.[ti]?.khWarrior!==ti+1||!ch.otherBar)return;
  const daily=ch.barSet?ch.otherBar:ch,dungeon=ch.barSet?ch:ch.otherBar;
  const tail=ti===1?['w_army','w_cleave']:['w_bloodblade','w_rage'];
  // talFix 可能已把原日常栏的震地换成撕裂。先恢复旧副本栏的裂锋，再按同一规则补撕裂。
  const original=(bar,skill)=>bar.bar.join()===['w_slash','w_charge','w_bash',skill,
    ti===1&&bar.bar[4]==='w_tear'?'w_tear':'w_quake',...tail].join();
  if(!original(daily,'w_rend')||!original(dungeon,'w_wall')||
    daily.tkOff||dungeon.tkOff||Object.keys(daily.lvOff||{}).length||
    Object.keys(dungeon.lvOff||{}).length!==1||!dungeon.lvOff.w_rend)return;
  dungeon.bar[3]='w_rend';delete dungeon.lvOff.w_rend;
  if(ti===1)khWarBar({...dungeon,tal:ch.tal},true);
}
