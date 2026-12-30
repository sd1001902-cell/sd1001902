// 岗位跟着建筑走。停靠位和摊位分列两侧，区域图、名牌和服务页共用同一条记录。
function khCityStations(zone){
  const staff=[];
  const add=(kind,name,person,area,cls,race,x,y,face)=>{
    staff.push(Object.freeze({id:kind,kind,name,person,area,cls,race,x,y,face,dx:40*face,dy:17,station:true}))
  };
  if(zone==='bell'){
    add('arena','竞技场','影刃','鸣锣台','rogue','elf',378,325,1);
    add('market','拍卖师','金秤','蓝帆集市','warrior','dwarf',491,530,1);
    add('dungeon','副本','星灯','星钟塔','mage','human',709,337,-1);
    add('battle','战场','铁盾','南军营','paladin','dwarf',1150,762,1);
    add('shop','杂货商','朵拉','蓝帆南街','hunter','dwarf',356,648,1);
    add('smith','铁匠','炉锤','巡守营铁铺','warrior','human',1005,491,-1);
    add('reforge','铸造大师','银砧','南街工坊','paladin','human',991,721,1);
    add('quarter','军需官','奥伦','东门岗哨','hunter','human',1239,385,1);
    add('style','幻化师','织雾','蓝帆北街','priest','elf',573,450,1);
    add('keystone','秘境使者','星钥','观星台','mage','elf',1025,333,-1);
  }else{
    add('arena','竞技场','银狐','演武台','rogue','qingqiu',487,362,1);
    add('market','拍卖师','闻钱','灯市西街','hunter','zhong',348,533,1);
    add('dungeon','副本','绯羽','东庭','mage','qingqiu',1127,460,-1);
    add('battle','战场','岩戈','战鼓营','paladin','kuafu',892,742,-1);
    add('shop','杂货商','阿禾','灯市南街','hunter','qingqiu',381,705,-1);
    add('smith','铁匠','赤砧','船坞西','warrior','kuafu',1013,773,-1);
    add('reforge','铸造大师','炎铸','东街工坊','paladin','zhong',1098,620,1);
    add('quarter','军需官','苍戈','东营','hunter','kuafu',1232,630,-1);
    add('style','幻化师','绫罗','演武台东','priest','qingqiu',647,365,-1);
    add('keystone','秘境使者','归潮','誓石台','mage','zhong',1301,364,-1);
  }
  return Object.freeze(staff)
}
