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
  // 日常保留主修完整循环。副本栏带铁壁触发镇天，坦克可在盾反和冲锋之间切换。
  selectSkillBar(c,1);
  const slot=c.bar.indexOf(ti===0?'w_reflect':'w_rend');
  if(!barSwap(c,slot,ti===0?'w_charge':'w_wall'))return false;
  selectSkillBar(c,0);
  const core=['w_bash',...khMainSkills(c,khSpec(c))];
  if(!khBurstId(c)||!c.otherBar.bar.includes('w_wall')||
    [c.bar,c.otherBar.bar].some(bar=>bar.includes('')||new Set(bar).size!==SK_SLOTS||!core.every(id=>bar.includes(id))))return false;
  Object.assign(ch,{tal:c.tal,khMain:ti,tv:TAL_VER,barSet:0,otherBar:c.otherBar},skillBarCopy(c));
  return true
}

