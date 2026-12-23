// 传说武器共用原有掉落、首次获得、升阶和背包编号。按角色主修生成只读展示和属性，不改写 ITEM。
const KH_LEGEND_FORMS={
  warrior:[
    ['不周山·镇天','剑盾','block vers','62777a 283138 f3c47c 81ecd4',KH_STORIES.warrior[1],KH_STORIES.warrior[2]],
    ['盘古·开天','双手巨斧','crit pen','805442 302733 f2c58a f88949','斧过山脊，岩缝里还留着开天时的火。','断岳命中带有至少 3 层自身破甲的敌人，裂地追加本击 15% 的伤害。目标生命不高于 30% 时改为 30%。周围 130 码内最多 3 个其他敌人各受一半追加伤害。'],
    ['蚩尤·双煞','双持战刃','crit haste','974143 321e2b e7a26c ef5657','左刃饮血，右刃听鼓。两刃齐鸣，战鼓便停了。','近战直接攻击暴击积 1 层战意，间隔超过 5 秒清空。满 3 层进入狂攻，6 秒内每次直接近战命中追加本击 10% 的伤害，冷却 14 秒。']
  ],
  paladin:[
    ['昊天·神御','锤盾','block mastery','446787 182f49 e7c17c 71cbe5','天门初开的那道光，至今仍锁在盾面的铜纹里。','累计受到相当于自身生命上限 40% 的伤害，在脚下展开持续 6 秒的守护领域。160 码内自身减伤 10%，队友减伤 5%，冷却 18 秒。'],
    ['扶桑·曙光','圣光权杖','haste mastery','e9ad54 863c23 fff1b1 ffd15b',KH_STORIES.paladin[1],KH_STORIES.paladin[2]],
    ['帝俊·天罚','双手战锤','crit mastery','a95b46 402439 f3c477 ff9247','帝俊落锤，十日应声。','审判引爆 3 层圣印时降下天罚，追加本击 20% 的伤害。周围 130 码内最多 3 个其他敌人各受一半追加伤害。']
  ],
  priest:[
    ['女娲·补天','五彩神杖','mastery mana','418978 1b4852 f6d796 91f4c8',KH_STORIES.priest[1],KH_STORIES.priest[2]],
    ['伏羲·八卦','八卦法杖','haste mastery','455f81 192a41 e7bf75 80dad5','八道卦纹藏在杖首，替执杖者守住八方。','庇护或群愈护盾累计吸收相当于自身生命上限 20% 的伤害，在受护者脚下展开八卦阵。160 码内友方减伤 8%，持续 6 秒，冷却 12 秒。'],
    ['冥河·噬魂','幽冥骨杖','crit haste','694577 291c38 c3936e bb89e1','杖首的火从不熄灭。那是冥河岸边最后一盏灯。','灼痕、灼魂每次造成持续伤害积 1 缕亡魂。满 8 缕触发噬魂，对最后一跳的目标追加这 8 跳总伤害的 16%。']
  ]
};
const KH_LEGEND_VIEWS=new WeakMap();
function khLegendFormView(it,ti){
  if(!it?.legend)return it;
  const base=ITEM[it.id]||it,cls=base.setCls,def=KH_LEGEND_FORMS[cls]?.[ti];
  if(!def)return it;
  let views=KH_LEGEND_VIEWS.get(base);
  if(!views){views=[];KH_LEGEND_VIEWS.set(base,views)}
  if(views[ti])return views[ti];
  const [name,shape,pair,colors,lore,effect]=def,affix=pair.split(' ');
  const points=Object.values(base.green);
  const green=Object.fromEntries(affix.map((k,i)=>[k,points[i]]));
  const rename=s=>s?.replace(KH_STORIES[cls][0],name);
  const legendText=effect+'（仅野外及副本）';
  return views[ti]={...base,khForm:cls+ti,formTi:ti,shape,n:rename(base.n),source:rename(base.source),
    affix,green,crit:(green.crit||0)/10,lore,d:lore,effect:legendText,legendText,
    look:{...base.look,pal:colors.split(' ').map(c=>'#'+c)}}
}
function khLegendView(it,ch){
  if(!it?.legend||!KH_LEGEND_FORMS[it.setCls]||!ch||ch.cls!==it.setCls)return it;
  const ti=ch.flags?.khForm?Number(ch.flags.khForm.slice(-1)):
    ch.flags?.khBranch?ch.flags.khBranch-1:khSpec(ch)?.ti??0;
  return khLegendFormView(it,ti)
}
