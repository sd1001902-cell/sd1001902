  // 老编号保留原物、知识、挂单和使用效果。新版每档列表按这里的次序生成。
  const legacy=Object.values(recipes);
  for(const r of legacy)Object.assign(r,{legacy:true,out:1,part:false});
  const modern=[],levels={},oldLevels={};
  for(const j of jobsList){
    levels[j]=[[],[],[],[],[]];oldLevels[j]=[[],[],[],[],[]]
  }
  for(const r of legacy)oldLevels[r.job][r.t].push(r);
  function add(job,id,name,art,materials,out,slot,minutes,description,effect={},charges=0){
    const t=Number(id.slice(-1)),part=slot==='半成品';
    const input=materials.split(' ').map(v=>{const [k,n]=v.split('*');return [k,Number(n||1)]});
    const total=input.reduce((s,[k,n])=>s+n*(khEco.catalog[k]?.price??recipes[k].cost),0);
    const r={id,key:id.slice(0,-1),job,name,t,art,input,out,slot,minutes,description,effect,charges,
      cost:Math.ceil(total/out),need:jobs[job].need[t-1],xp:part?1:Math.min(3,1+input.filter(([k])=>recipes[k]).length),
      legacy:false,part,uses:[]};
    for(const [k] of input)if(recipes[k])recipes[k].uses.push(id);
    recipes[id]=r;modern.push(r);levels[job][t].push(r)
  }
  const component=(job,id,name,art,materials,out)=>add(job,id,name,art,materials,out,'半成品',0,'');
  component('forge','rivet1','铜铆钉','fitting','mine1*2 wood1',3);
  component('forge','hoop2','青铁箍','plate','mine2*2 mine1',2);
  component('alchemy','dew1','草本凝露','tonic','herb1*2 fish1',3);
  component('alchemy','oil2','防水油','flask','herb2*2 fish2',2);
  component('leather','cord1','皮绳','grip','skin1*2 herb1',3);
  component('leather','strap2','韧皮带','tack','skin2*2 skin1',2);
  component('joinery','haft1','松木柄','grip','wood1*2 mine1',3);
  component('joinery','frame2','柳木架','camp','wood2*2 wood1',2);
  component('cook','fat1','鱼油','tonic','fish1*2 herb1',3);
  component('cook','glue2','鱼胶','dish','fish2*2 fish1',2);

  const forge=(...v)=>add('forge',...v);
  forge('edge1','开刃石','stone','mine1*2 wood1',2,'兵刃',15,'普通攻击伤害 +5%',{auto:5});
  forge('spike2','引敌盾刺','plate','mine2*3 wood2',1,'护具',20,'攻击产生的仇恨 +15%',{aggro:15});
  forge('pick3','凿岩钎','tool','mine3*2 wood3',1,'采矿',0,'采矿读条缩短 30%',{},5);
  forge('hook3','三棱鱼钩','grip','mine3*2 fat1 cord1',3,'钓钩',0,'成功提竿有 25% 机会多钓一条，适合高级以上鱼群',{},8);
  forge('wax3','养刃蜡','stone','mine3*2 oil2 strap2',2,'养护',0,'当前兵刃效果延长 8 分钟，每次涂装限一次');
  forge('bolt4','引雷钉','fitting','mine4*3 wood3',2,'雷引',.25,'下次对怪物的暴击额外造成 20% 伤害');
  forge('guard4','镇岳护板','plate','mine4*3 strap2 oil2',1,'护具',20,'首次超过生命上限 25% 的普通伤害降低 30%');
  forge('sun4','逐日刃油','draught','mine4*2 glue2 dew1',1,'兵刃',20,'攻击生命低于 20% 的怪物时伤害 +7%',{execute:7});

  const alchemy=(...v)=>add('alchemy',...v);
  alchemy('heal1','止血散','draught','herb1*2',2,'急救',0,'恢复 12% 最大生命，冷却 90 秒');
  alchemy('wake2','醒神露','tonic','herb2*2 fish2',2,'提神',0,'恢复 20% 法力或能量，冷却 90 秒');
  alchemy('light3','荧光药膏','tonic','herb3*2 fish2',1,'寻草',15,'高亮视野内已刷新的草药');
  alchemy('calm3','凝神药剂','flask','herb3*2 glue2 haft1',1,'药力',15,'治疗产生的仇恨降低 15%',{peace:15});
  alchemy('case3','双胆药匣','pack','herb3*4 frame2 strap2',1,'常备',0,'可设生命与法力阈值，自动消耗止血散或醒神露');
  alchemy('dawn4','破晓药水','draught','herb4*3 herb3',2,'爆发',.25,'攻击与施法急速 +10%，冷却 90 秒',{haste:10});
  alchemy('aid4','急救药囊','pack','herb4*2 strap2 fat1',1,'急救包',20,'生命首次低于 25% 时恢复 12%，与止血散共冷却');
  alchemy('pot4','百草药鼎','feast','herb4*3 hoop2 frame2',1,'药鼎',20,'摆在地上，全队每人一次：血低于 25% 时自动回 12%，离开场景失效');

  const leather=(...v)=>add('leather',...v);
  leather('glove1','渔夫手套','patch','skin1*2 herb1',1,'钓具',0,'抛竿至咬钩时间缩短 20%',{},10);
  leather('pad2','疾行鞍垫','tack','skin2*3 herb2',1,'马具',30,'野外骑乘速度 +8%',{ride:8});
  leather('pouch3','防水采药囊','pack','skin3*3 herb2',1,'采药',0,'每采两次额外获得一份止血草',{},44);
  leather('satchel3','远行背包','pack','skin3*4 rivet1 frame2',1,'背包',0,'行囊永久 +8 格，只保留最高扩容');
  leather('wrap3','护腕绑带','patch','skin3*2 rivet1',1,'护腕',0,'采药及伐木交互距离 +20%',{},8);
  leather('scale4','赤鳞护腿','patch','skin4*3 herb3',1,'护具',20,'普通持续伤害降低 8%，不减机制伤害',{dot:8});
  leather('membrane4','战鼓蒙皮','patch','skin4*2 frame2 oil2',2,'补鼓',0,'给战鼓补一面，最多装两面。带在身上，鼓面用完会自动换上');
  leather('drum4','夔牛战鼓','fitting','skin4*4 hoop2 frame2',1,'常备',0,'打着的时候也能敲，全队急速 +25% 持续 30 秒，一支队伍十分钟一次。附一面，敲一次用一面');

  const wood=(...v)=>add('joinery',...v);
  wood('torch1','松脂火把','grip','wood1*2 herb1',2,'探矿',10,'照亮视野内已刷新的矿点');
  wood('basket2','采药篓','pack','wood2*3 herb2',1,'采药',0,'采药成功时有 15% 机会额外获得同阶草药',{},10);
  wood('wheel3','伐木滑轮','fitting','wood3*3 mine2',1,'伐木',0,'每成功伐木三次额外获得一份当次木材',{},6);
  wood('bench3','随行工台','camp','wood3*4 hoop2 strap2',1,'常备',0,'野外脱战用榫钉架台，5 分钟内做 5 批初中级制品');
  wood('peg3','工台榫钉','tool','wood3*2 rivet1 dew1',2,'架台',0,'随行工台开工一次，换区收起');
  wood('compass4','探林罗盘','fitting','wood4*3 mine3',1,'探林',20,'在野外指向最近的可用树木');
  wood('pole4','轻便鱼竿','grip','wood4*3 cord1 oil2',1,'鱼竿',0,'钓鱼交互距离 +25%',{},12);
  wood('brazier4','野营火盆','camp','wood4*3 strap2 fat1',1,'营地',3,'清小怪赶路时用：全队脱战每秒额外恢复 2% 生命',{rest:2});

  const cook=(...v)=>add('cook',...v);
  cook('dry1','银鳞鱼干','ration','fish1*2',3,'进食',0,'脱战食用，5 秒恢复 40% 最大生命，移动或受伤中断');
  cook('sashimi2','青鲈刺身','dish','fish2*3 herb2',2,'餐食',20,'伤害与治疗暴击率 +2 个百分点',{crit:2});
  cook('roast3','猎户烤鱼','ration','fish3*3 wood2',1,'餐食',20,'从背后近战攻击时伤害提高 5%',{back:5});
  cook('steam3','清蒸泽鲈','dish','fish3*3 frame2',1,'餐食',20,'治疗半血以下队友时治疗量 +6%',{rescue:6});
  cook('box3','双层食盒','pack','fish3*3 frame2 strap2',1,'常备',0,'可指定两种个人餐食，副本脱战后缺餐时依序补吃');
  cook('cold4','赤尾鲤冷盘','dish','fish4*3 herb3',2,'餐食',20,'站定 3 秒后远程伤害提高 4%',{still:4});
  cook('soup4','百味暖锅','feast','fish4*3 strap2 hoop2',1,'宴席',30,'治疗吃紧时摆：全队受到的治疗提高 5%。和自己的饭不冲突',{welcome:5});
  cook('banquet4','山海大宴','feast','fish4*3 haft1 dew1 glue2',1,'宴席',30,'全队伤害和治疗 +3%。和自己的饭不冲突',{party:3});
  // 追加工具，不挪用旧商品、图纸、待领取凭据的编号或委托轮换位置。
  forge('repairkit3','个人修理箱','repairkit','mine3*12 frame2*4 strap2*4',2,'维修',0,'脱战后修理自己的装备，另付本人修理费');
  wood('repairbot4','团队修理机器人','repairbot','wood4*12 mine4*7 hoop2*2 oil2 glue2',1,'维修',0,'放置 5 分钟，每人自付修理费，不重复收取工具价');
  recipes.repairkit3.repairMode='box';
  recipes.repairbot4.repairMode='robot';
  for(const r of modern)if(r.part)r.description='可制'+r.uses.map(k=>recipes[k].name).join('、');
  const atTier=(j,t,old=false)=>(old?oldLevels:levels)[j][t];
