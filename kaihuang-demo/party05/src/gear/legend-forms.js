// 传说武器共用原有掉落、首次获得、升阶和背包编号。按角色主修生成只读展示和属性，不改写 ITEM。
// 总开关 KH_LEGEND_ON 在 player/mounts.js。
const KH_LEGEND_FORMS={
  mage:[
    ['祝融·焚天','金乌焰杖','crit mastery','b53520 441322 ffd372 ff6233','赤鸟敛翼，日轮在杖尖越缩越小，直到一粒火种坠地。','炎弹直接命中积 1 点真火，炎爆积 2 点。集满 5 点，金乌俯冲，追加这轮累计直接伤害的 12%，周围 120 码内最多 3 个其他交战目标各受一半。多出的点数不保留。'],
    ['共工·覆海','冰潮三叉戟','haste mastery','2c7594 132d52 a1e5fc 62ecd9',KH_STORIES.mage[1],KH_STORIES.mage[2]],
    ['雷公·列缺','悬鼓雷杖','crit haste','7553ba 241b53 d0baff aeb1ff','两枚铜鼓隔空相扣，云层便裂作两半。','连环电首次命中主目标时劈下天雷，追加本击 65% 的伤害。命中时充能已满，再落一道同等伤害的天雷。弹跳不重复触发。']
  ],
  hunter:[
    ['后羿·落日','金乌长弓','crit haste','b94824 49221f ffd282 ffa53f',KH_STORIES.hunter[1],KH_STORIES.hunter[2]],
    ['白泽·同狩','兽骨反曲弓','crit mastery','426957 182f29 f9dda2 75e6ae','兽牙刻成弓梢，一声弦响，林中便有了回声。','契兽普通撕咬、呼应各积 1 道爪痕，扑咬直接命中积 2 道。集满 4 道，白泽撕击当前猎物，追加这轮撕咬总伤害的 35%。更换猎物重计，多出的爪痕不保留。'],
    ['毕方·流翎','青羽机弩','haste pen','297479 13283f f1cf81 45efdb','青羽藏在弩臂中，逆风而出，循毒而归。','速射出手积 1 羽，投出爆裂陷阱积 2 羽。每满 4 羽发射 3 枚追矢，各造成 65% 强度的物理伤害。目标带有你的毒时，每枚提高至 95%。']
  ],
  rogue:[
    ['九尾·无相','狐尾双匕','crit pen','755074 24182f f7d8b3 f3a6db',KH_STORIES.rogue[1],KH_STORIES.rogue[2]],
    ['相柳·蚀骨','蛇牙双刺','mastery haste','47902f 163326 c3ee63 87eb49','两条银蛇伏在腕下，每一滴毒都沿刃脊流向同一处。','你的毒伤每命中 6 次，相柳噬咬最后的目标，追加这 6 次毒伤总和的 18%。150 码内最多 2 个同样带有你的毒的其他交战目标各受一半追加伤害。'],
    ['烛阴·隙影','日月双轮','crit haste','5747a4 201a37 e8ddef a47bff','一轮追昼，一轮逐夜。两刃相交时，影子也会转身。','施放影步、无影或疾风后，双轮追击 4 秒，期间每次近战直接命中追加本击 16% 的伤害。从发动时起冷却 8 秒。']
  ],
  warrior:[
    ['不周山·镇天','剑盾','block vers','62777a 283138 f3c47c 81ecd4',KH_STORIES.warrior[1],KH_STORIES.warrior[2]],
    ['盘古·开天','双手巨斧','crit pen','805442 302733 f2c58a f88949','斧过山脊，岩缝里还留着开天时的火。','主目标带有至少 3 层你的破甲时，断岳裂地追加本击 15% 的伤害，斩杀裂地追加本击 30% 的伤害。周围 130 码内最多 3 个其他敌人各受一半追加伤害。'],
    ['蚩尤·双煞','双持战刃','crit haste','974143 321e2b e7a26c ef5657','左刃饮血，右刃听鼓。两刃齐鸣，战鼓便停了。','近战直接攻击（含斩杀）暴击积 1 层战意，间隔超过 5 秒清空。满 3 层进入狂攻，6 秒内每次直接近战命中追加本击 10% 的伤害，冷却 14 秒。']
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
// 封存只换展示：品质按史诗，效果换成一行说明，来源留空。白字、绿字、攻速和售价在建物品时已按橙色算好，不受影响。
if(!KH_LEGEND_ON)for(const it of Object.values(ITEM))if(it.legend)Object.assign(it,{q:3,effect:KH_SEAL_NOTE,legendText:KH_SEAL_NOTE,source:''});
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
  const legendText=KH_LEGEND_ON?effect+'（仅野外及副本）':KH_SEAL_NOTE;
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
// 身上这把本职业橙武的当前形态，如 'warrior1'。只看物品和主修，封存时照样认得。战斗标记由 khLegendEquip 给。
function khLegendWorn(ch){
  const it=ITEM[ch.eq.weapon];
  return ch.lv>=40&&it?.legend&&it.setCls===ch.cls&&khLegendView(it,ch).khForm||''
}
