/* 王庭散件与套装共用每个首领的装等。戒指、饰品和职业武器见 27_sets。 */
const KH_NIGHT_IL=[54,54,55,55,56,56,57,57];
if(DUNGEON.night){
  const relics=[
    ['钟楼','裂石坠饰','避雨斗篷','守夜人的印戒'],
    ['蚀月','银牙锁链','灰鬃披风','染血的猎哨'],
    ['蔷薇','猩红之吻','宴会礼服披巾','伯爵夫人的指环'],
    ['碎镜','七面水晶','镜后之纱','无声的八音盒'],
    ['断誓','旧约之链','无首者战旗','空鞍缰扣'],
    ['安魂','咏叹之珠','唱诗班的披肩','沉默誓戒'],
    ['窃星','失色的王徽','加冕披风','星盘残片'],
    ['烬翼','初曙之泪','黑龙翼膜','灰烬之心']
  ];
  DUNGEON.night.stages.forEach(({boss,bn},i)=>{
    const pool=DROP[boss]=DROP3[boss]=[],source=bn||MOB[boss].n;
    DROP_N[boss]=i===7?4:3;
    const [prefix,neck,back,token]=relics[i];
    const pal=['#504770','#1c1b35','#e5c37f',i===7?'#ff7853':'#b1ddff'];
    const add=(slot,n,at)=>pool.push(addItem({id:boss+'_'+slot+(at||''),slot,n,at,source,
      q:3,il:KH_NIGHT_IL[i],lv:40,minLv:40,from:boss,look:{pal}}));
    add('neck',neck);add('back',back);add([0,2,5].includes(i)?'ring':'trinket',token);
    if(i%2===0||i===7){
      add('wrist',prefix+'腕带','cloth');add('wrist',prefix+'护腕','leather');add('wrist',prefix+'腕甲','plate');
    }
  });
}
/* 只在载入装备表时建立一次物品。双戒指、双饰品共用各自物品类型。 */
{
  const mineral = '赤铜 霜银 刻纹 金缕 星陨 碧水 鸣沙 烟雨 青岚 碎玉 夜行 玄铁 青磷 鬼火 烛阴 戍边 蚩尤 风雷 逐日 兵主'.split(' ');
  const cloth = '粗麻 亚麻 灰布 细布 星纹 芦花 青藤 青鸟 双鱼 雨师 逐影 松烟 乌云 昏鸦 夜行 流沙 风纹 豹斑 苍山 逐鹿'.split(' ');
  const seal = '兽齿 羽符 香草 青玉 星图 芦笛 翠羽 双藕 方胜 莲花 木鱼 石灯 玄羽 鸣虫 星盘 战鼓 令牌 神铃 战旗 断角'.split(' ');
  for (let tier=0;tier<20;tier++) {
    const il=2*(tier+1), build=(id,n,slot,at)=>addItem({id:'g_'+id+'_'+tier,n,slot,at,q:1,il,tier});
    for(const at of ['cloth','leather','plate']){
      const mat=TIER_N[at][tier];
      build(at+'_shoulder',mat+(at==='cloth'?'披肩':at==='leather'?'护肩':'肩甲'),'shoulder',at);
      build(at+'_wrist',mat+(at==='cloth'?'腕带':'护腕'),'wrist',at)
    }
    build('neck',mineral[tier]+'项链','neck');
    build('back',cloth[tier]+'披风','back');
    build('ring2',mineral[tier]+'小指环','ring');
    build('trinket2',seal[tier]+'扣','trinket')
  }
  // 颜色与各关山川相应。外观与图标共用主色、暗面、包边、玉石四个色位。
  const cache = {
    ruins: ['716785 342d45 c4ab77 83dce4','赤足 血角 星屑'],
    xiong: ['427e7a 22383c d4b06f a5ecac','孤焰 比翼 九川'],
    xuangong:['3e6391 222843 a9c0dc 79efde','蛊音 青丘 潜渊'],
    liubo: ['315e75 1a2e43 e0bf7a 83e7fc','雷泽 断螯 云海'],
    tiangui:['596b8b 283354 d2e2eb 89d7fb','巴陵 寒螭 九霄'],
    youdu: ['674061 2d1e32 dcaf67 e6897c','蚀骨 囚魂 泥鳞 追风 归烬 混元 赤羽 无厌'],
    tianqing:['35637a 172b45 dfba7b 86ebe7','裂地 北冥 九曲 沉渊 祝融 青铜 兵主 天河']
  };
  const shape={
    shoulder:['披肩','护肩','肩甲'],
    wrist:['腕带','护腕','腕甲'],
    neck:['坠星链'],back:['披风'],ring:['玉指环'],trinket:['魂灯']
  };
  for(const [dg,[colors,legend]] of Object.entries(cache)){
    const d=DUNGEON[dg], names=legend.split(' '),raid=!!d.raid;
    d.stages.filter(st=>st.boss).forEach((st,i)=>{
      const boss=st.boss, list=DROP[boss], il=ITEM[list[0].id].il;
      const subs=raid?[['wrist'],['ring'],['neck'],['back'],['trinket'],['shoulder','neck'],['wrist','back'],['neck']][i]
        :[['wrist','neck'],['back'],['shoulder']][i];
      const pal=colors.split(' ').map(x=>'#'+x);
      for(const slot of subs){
        const parts=shape[slot];
        parts.forEach((sx,j)=>{
          const at=parts.length===3?['cloth','leather','plate'][j]:undefined;
          const item={id:'k6_'+boss+'_'+slot+'_'+j,n:names[i]+sx,slot,at,il,q:raid?3:2,
            from:boss,source:st.bn||MOB[boss].n.split(' · ').pop(),look:{pal}};
          addItem(item);list.push(item);
        })
      }
    })
  }
}

/* 方案存穿着的模板、单件编号、主修、天赋和两套技能栏，不额外储物。旧方案、兑换角色原始预设按模板匹配。 */
const KH_FIT_NAMES=['日常','副本','对战'];
function khFitProtected(ch,id){return !!id && !!ch?.khFits?.some(p=>p && SLOTS.some(s=>p.eq?.[s]===id))}
function khFitUid(p,slot){return !khFitBranch(p)&&p?.uids?.[slot]||''}
// 手动出售时只放行方案没有引用的副本，旧方案按模板至少留一件。
function khFitSpares(ch,id,bi){
  if(!khFitProtected(ch,id))return false;
  if(bi!==undefined){
    const piece=khGearEnsure(ch).bag[bi];
    if(piece?.id!==id||piece.pending||ch.khFits.some(p=>p&&SLOTS.some(s=>khFitUid(p,s)===piece.uid)))return false;
  }
  return SLOTS.some(s=>ch.eq[s]===id)||ch.bag.indexOf(id)!==ch.bag.lastIndexOf(id)
}
function khFitBranch(p){return p?.khWarrior||p?.khHunter||p?.khPaladin||p?.khRogue||p?.khPriest}
// 联动主修的预设只换核心橙装：预设里没写通用橙装，身上又穿着一件，那一格就保持不动。返回那一格，没有就是空
function khFitKeep(ch,p){
  const common=id=>!!ITEM[id]?.khOrange?.common;
  return khFitBranch(p)&&!SLOTS.some(s=>common(p.eq?.[s]))?SLOTS.find(s=>common(ch.eq[s]))||'':'';
}
// 方案里记着的主修和技能栏。早先存的方案没有，数据不对的当没有，只换装备
function khFitBuild(ch,p){
  const b=!khFitBranch(p)&&p?.build,map=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
  return map(b)&&b.tv===TAL_VER&&TREE[ch.cls]?.[b.ti]&&map(b.tal)&&Array.isArray(b.bar)?b:null;
}
// 只留这个角色现在会的招和认得的记号，空出来的格子补基础技能
function khFitBar(ch,b){
  const c={cls:ch.cls,lv:ch.lv,tal:ch.tal,khMain:ch.khMain,bar:Array.isArray(b.bar)?b.bar.slice(0,SK_SLOTS):[],tkOff:b.tkOff?1:0},at=i=>Number.isInteger(i)&&i>=-1&&i<SK_SLOTS;
  c.lvOff=Object.fromEntries((LV_SK[ch.cls]||[]).filter(id=>b.lvOff?.[id]).map(id=>[id,1]));
  if(Array.isArray(b.retSlots)&&b.retSlots.length===2&&b.retSlots.every(at)&&(b.retSlots[0]===-1||b.retSlots[0]!==b.retSlots[1]))c.retSlots=b.retSlots.slice();
  if(at(b.tearSlot))c.tearSlot=b.tearSlot;
  repairSkillBar(c);
  return skillBarCopy(c);
}
// 换上方案以后天赋和技能栏的样子，只算不改。主修一样就不动天赋，不花钱；换主修照存的那份点，多出来的点按推荐补满
function khFitTrain(ch,p){
  const b=khFitBuild(ch,p);if(!b)return null;
  const c=khTalDraft(ch),swap=khSpec(ch)?.ti!==b.ti,cost=swap&&talSpent(ch)?respecCost(ch):0;
  if(swap){
    if(cost)talReset(c);
    for(const id of Object.keys(b.tal).filter(id=>Object.hasOwn(TAL,id)).sort((x,y)=>talNeed(TAL[x])-talNeed(TAL[y])))
      for(let n=b.tal[id];n>0&&talAdd(c,id);n--);
    if(!khTalTop(c,b.ti))return null;
  }
  Object.assign(c,khFitBar(c,b));
  if(b.otherBar)c.otherBar=khFitBar(c,b.otherBar);else delete c.otherBar;
  c.barSet=b.barSet===1&&c.otherBar?1:0;
  return {kit:khTalCopy(c),cost,swap};
}
// 技能栏也和方案一样。标记不算，只看格子里的招
function khFitBars(ch,p){
  const t=khFitTrain(ch,p),line=c=>[c.barSet||0,c.bar,c.otherBar?.bar||0].join();
  return !t||line(t.kit)===line(ch);
}
function khFitMatch(ch,p){
  const linked=khFitBranch(p),keep=khFitKeep(ch,p),ti=linked?linked-1:khFitBuild(ch,p)?.ti;
  return !!p && (ti===undefined||khSpec(ch)?.ti===ti) && SLOTS.every(s=>s===keep||
    (p.eq?.[s]||'')===(ch.eq[s]||'')&&(!khFitUid(p,s)||ch.khGear?.eq?.[s]?.uid===khFitUid(p,s)));
}
function khFitSave(ch,index,name){
  if(!Number.isInteger(index)||index<0||index>2)return false;
  if(!Array.isArray(ch.khFits))ch.khFits=[null,null,null];
  const eq={};
  for(const s of SLOTS)if(ch.eq[s]&&ITEM[ch.eq[s]])eq[s]=ch.eq[s];
  if(!Object.keys(eq).length)return false;
  const clean=Array.from(khPlain(name||ch.khFits[index]?.name||'').trim()).slice(0,8).join('');
  const main=khSpec(ch),gear=khGearEnsure(ch);
  const uids=Object.fromEntries(Object.keys(eq).map(s=>[s,gear.eq[s].uid]));
  ch.khFits[index]={name:clean||KH_FIT_NAMES[index],eq,uids,...(main?{build:{tv:TAL_VER,ti:main.ti,...khTalCopy(ch)}}:{})};
  return true;
}
function khFitApply(ch,index) {
  const fail=reason=>({ok:false,reason});
  const p=Number.isInteger(index)&&index>=0&&index<3&&ch.khFits?.[index];
  if(!p?.eq||!Object.keys(p.eq).length)return fail('这套方案还没有保存');
  if(khGearLocked(ch))return fail('脱战后再换装');
  // 全部检查在副本里完成。已存单件即使缺失也不能偷偷换成另一件同款。
  const draft=khGearDraft(ch),gear=draft.khGear,bag=gear.bag,worn=SLOTS.map(s=>gear.eq[s]).filter(Boolean);
  const eq={},pieces={},keep=khFitKeep(ch,p);
  for(const slot of SLOTS){
    const id=slot===keep?ch.eq[slot]:p.eq[slot];if(!id)continue;
    const it=ITEM[id];
    if(!it || !khCanSlot({...ch,eq},it,slot))return fail((it?.n||SLOT_N[slot])+' 现在无法装备');
    const uid=khFitUid(p,slot),match=x=>x.id===id&&(!uid||x.uid===uid);
    const i=worn.findIndex(match),pool=i>=0?worn:bag,j=i>=0?i:bag.findIndex(match);
    if(j===-1)return fail('缺少「'+it.n+'」'+(uid?'，请重新保存方案':''));
    const piece=pool.splice(j,1)[0];
    if(piece.pending&&piece!==gear.eq[slot])return fail('请先确认洗练结果');
    piece.bound=true;
    pieces[slot]=piece;
    eq[slot]=id
  }
  if(worn.some(x=>x.pending))return fail('请先确认洗练结果');
  if(worn.length+bag.length>khBagCap(ch))return fail('需再腾出 '+(worn.length+bag.length-khBagCap(ch))+' 个背包格');
  // 仅兑换角色的原始预设联动主修，所有穿戴和背包检查通过后才写入。
  if(p.khWarrior){
    if(ch.khWarriorTrial!==1||p.khWarrior!==index+1)return fail('战士预设无效');
    if(G&&ch===CH){
      if(!canSetSkills())return fail('请在脱战后再切换主修');
      const role=TREE.warrior[index].role||CLS.warrior.role;
      if(G.kind==='dungeon'&&role!==roleOf(G.player))return fail('切换坦克和输出职责请先回城');
    }
    if(!khWarriorTrain(ch,index))return fail('未能切换战士主修，原方案已保留');
  }else if(p.khPaladin){
    if(ch.khPaladinTrial!==1||p.khPaladin!==index+1)return fail('骑士预设无效');
    if(G&&ch===CH){
      if(!canSetSkills())return fail('请在脱战后再切换主修');
      if(G.kind==='dungeon'&&TREE.paladin[index].role!==roleOf(G.player))return fail('切换骑士职责请先回城');
    }
    if(!khPaladinTrain(ch,index))return fail('未能切换骑士主修，原方案已保留');
  }else if(p.khPriest){
    if(ch.khPriestTrial!==1||p.khPriest!==index+1)return fail('牧师预设无效');
    if(G&&ch===CH){
      if(!canSetSkills())return fail('请在脱战后再切换主修');
      if(G.kind==='dungeon'&&TREE.priest[index].role!==roleOf(G.player))return fail('切换牧师职责请先回城');
    }
    if(!khPriestTrain(ch,index))return fail('未能切换牧师主修，原方案已保留');
  }else if(p.khRogue){
    if(ch.khRogueTrial!==1||p.khRogue!==index+1)return fail('刺客预设无效');
    if(G&&ch===CH&&!canSetSkills())return fail('请在脱战后再切换主修');
    if(!khRogueTrain(ch,index))return fail('未能切换刺客主修，原方案已保留');
  }else if(p.khHunter){
    if(ch.khHunterTrial!==1||p.khHunter!==index+1)return fail('猎人预设无效');
    if(G&&ch===CH&&!canSetSkills())return fail('请在脱战后再切换主修');
    if(!khHunterTrain(ch,index))return fail('未能切换猎人主修，原方案已保留');
  }else{
    const t=khFitTrain(ch,p),change=t&&!khFitBars(ch,p);
    if(t?.swap||change){
      if(G&&ch===CH){
        if(!canSetSkills())return fail('请在脱战后再换主修和技能栏');
        if(G.kind==='dungeon'&&roleOfChar({cls:ch.cls,...t.kit})!==roleOf(G.player))return fail('换职责请先回城');
      }
      if(ch.gold<t.cost)return fail('换主修要 '+t.cost+' 金，还差 '+(t.cost-ch.gold)+' 金');
      ch.gold-=t.cost;khTalPut(ch,t.kit);
    }
  }
  // 方案里没存通用橙装，原来穿着的那件会回背包，off 交给界面提醒
  const off=worn.find(x=>ITEM[x.id]?.khOrange?.common&&!khOrangeWorn({eq},true))?.id||'';
  gear.eq=pieces;gear.bag=bag.concat(worn);
  draft.eq=eq;draft.bag=gear.bag.map(x=>x.id);
  khGearAdopt(ch,draft);
  return {ok:true,reason:'',off};
}

