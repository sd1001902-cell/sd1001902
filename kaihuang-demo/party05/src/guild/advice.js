/* 副本问答。频道提问、队员自己聊打法、公会团灭复盘共用同一套机制描述。
   由 67_party 的 crewRaidFinish 负责熟练度。这里只登记王庭的复盘提示。 */
const khAskBoss = (() => {
  const add = (id, chat, qa) => {
    const moves=(NT_TERROR.MOVES[id]||[]).map(key=>{
      const name=NT_TERROR.NAME[key];
      return [name+'怎么躲',name+'，'+NT_TERROR.REVIEW[key][1]+'。',name+(key==='stoneRain'?'|石雨':'')];
    });
    qa.push(...moves);
    SOC_MECH[id] = { qa, c: chat, moves };
    if (id.startsWith('nt_')) CREW_RAID_TIPS[id] = qa.map(row => row[1]);
  };
  add('kui',['夔的雷环缺口还会转啊','拿着雷骨找不到人传，差点炸了'],[
    ['夔的雷环怎么躲','每圈都找缺口，三圈的缺口会转，别站着等第二圈。','雷环|缺口|雷圈|顿地'],
    ['夔的雷骨传给谁','拿够一秒就碰没发麻的队友，坦克不接，六秒不传就炸。','雷骨|发麻|传球|传给|炸']
  ]);
  add('daxie',['大蟹缩壳那下把我弹残了','大蟹又吐泡泡追我了'],[
    ['大蟹缩壳还能打吗','缩壳七秒会反伤，先停手，等它出来再打六秒软壳。','缩壳|反弹|反伤|软壳|掉血|停手'],
    ['大蟹吐泡泡怎么救人','泡泡追来的路上就能打破，困住人了也先转火泡泡。','泡|困|救|吐沫']
  ]);
  add('kun',['鲲的潮印我又找错颜色了','鲲到最后怎么不退潮了'],[
    ['鲲的潮印怎么站','金印找金印，青印找青印。两组隔开，别让同色的队友落单。','潮印|金印|青印|同色|异色|配对'],
    ['鲲的水怎么不退了','涨潮就往中间收，剩 35% 血进归墟，外圈的水不再退。','水|涨潮|退潮|归墟|缩圈'],
    ['鲲的摆尾怎么躲','从尾巴后面绕到侧面，别留在它身后的扇形里。','尾巴|摆尾|身后']
  ]);
  add('tg_dashe',['巴蛇伏听时我多走一步就被咬了','巴蛇循迹那条线别往人堆带'],[
    ['巴蛇伏听怎么办','伏听读条结束前站稳，等它听完再走，挪一步都会被咬。','伏听|咬|站住|不能动'],
    ['巴蛇循迹要往哪跑','被循迹点名就往空地跑，它会沿着你刚走过的路冲，队友让开红线。','循迹|追踪|路线|红线|点名|追我']
  ]);
  add('tg_longchi',['龙螭一翻鳞我就打不动了','龙螭踩上镇龙符再开爆发啊'],[
    ['龙螭打不动怎么办','开场先打背后的鳞缝，翻鳞后看指示，绕到新露出的那面。','鳞|打不动|伤害低|刮痧|背后'],
    ['龙螭的镇龙符谁踩','坦克走到符的另一边，把龙螭引上去。它会晕六秒，留爆发打。','镇龙符|镇住|符|晕|坦克'],
    ['龙螭的龙吟能断吗','龙吟能断，读条一出留心交打断，别让全队一起掉血。','龙吟|打断|读条']
  ]);
  add('tg_jiufeng',['九凤化火茧了快打','九凤的火迹越铺越多了'],[
    ['九凤怎么又活了','给涅槃留爆发，十五秒内打碎火茧，拖久了它会复活。','活|复生|涅槃|火茧|打不死|重生|打不完'],
    ['九凤环顾时能动吗','环顾前先走出脚下的火，等九个头看完再动。','环顾|盯|能动|不动'],
    ['九凤的火迹怎么处理','坦克别一直原地拉，脚下起火就把它牵到干净的地方。','火迹|火圈|满地|坦克']
  ]);

  // 幽都已有复盘文字。按机制拆开，让追问能直接得到相关的那一条。
  const tips = CREW_RAID_TIPS;
  add('t_fei',['蜚的疫云刚好落在脚下','蜚的疫角又扫到后排了'],[
    ['蜚的疫潮怎么办',tips.t_fei[0],'疫潮|疫云|驱散|解毒|解掉'],
    ['蜚的疫角打谁',tips.t_fei[1],'疫角|站哪|正面|坦克']
  ]);
  add('t_taowu',['梼杌碎骨叠到三层了','梼杌震狱那几下真疼'],[
    ['梼杌碎骨几层换坦',tips.t_taowu[0],'碎骨|几层|换坦|嘲讽'],
    ['梼杌凶顽怎么躲',tips.t_taowu[1],'凶顽|震狱|散开|脚下|治疗']
  ]);
  add('t_tuo',['鼍泡在泥里又回满了','鼍鼓一响先看小怪'],[
    ['鼍怎么一直回血',tips.t_tuo[0],'沉泥|泥潭|回血|打不动|减伤'],
    ['鼍喷泥要躲吗',tips.t_tuo[1],'喷泥|泥线|分摊|几个人'],
    ['鼍鼓一响先打谁',CREW_FIX.brood,'小鼍|鼍鼓|小怪|小的']
  ]);
  add('t_qiongqi',['穷奇的噬义有一边人不够','穷奇落地那下差点没躲开'],[
    ['穷奇噬义怎么分',tips.t_qiongqi[0],'噬义|分摊|圈|分组'],
    ['穷奇飞起来打谁',tips.t_qiongqi[1],'飞|腾空|落地|小怪|转火'],
    ['穷奇的风旋往哪躲','看从墙边过来的旋风，提前往侧面让，别往退路上引怪。','风旋|旋风']
  ]);
  add('t_lei',['鸓那根御火羽站满了','鸓振翅把我吹墙上去了'],[
    ['鸓的焚风怎么躲',tips.t_lei[0],'焚风|羽|护住|几个人'],
    ['鸓的双首齐啄怎么接',tips.t_lei[1],'齐啄|双首|振翅|吹|撞墙|坦克']
  ]);
  add('t_hundun',['浑沌噬心一出咱们分开奶','浑沌乱舞最后一拍又踩火了'],[
    ['浑沌的噬心怎么奶',tips.t_hundun[0],'噬心|盾|吸收|加血|治疗|奶'],
    ['浑沌坍缩怎么站',CREW_FIX.gather,'坍缩|分摊|集合|点名'],
    ['浑沌乱舞怎么躲','乱舞连跳四拍，每拍找没起火的那一块，安全区会换。','乱舞|拍|起火|安全区']
  ]);
  add('t_yong',['颙睁眼的时候记得转身','颙这边泉眼快干了'],[
    ['颙的四目怎么躲',CREW_FIX.gaze,'四目|睁眼|转身|背对'],
    ['颙自号能断吗',CREW_FIX.scream,'自号|打断|读条|叫声'],
    ['颙的焦渴怎么消','一眼泉水只够喝三口，按焦渴层数排，层高的先喝。','大旱|焦渴|喝|泉|口渴']
  ]);
  add('t_taotie',['饕餮吞坦了副坦接一下','饕餮最后那段掉血越来越快了'],[
    ['饕餮吞坦怎么办',tips.t_taotie[0],'吞坦|吞了|吞掉|吃掉|吞进|副坦|主坦'],
    ['饕餮吸人怎么跑','吞噬时一直往外跑，最后阶段吸完还会点凶顽，互相散开。','吞噬|吸人|往外|凶顽'],
    ['饕餮反刍怎么分摊','中疫潮的先离开人群，其他人全部站进喷泥的线里。','反刍|分摊|喷泥|疫潮|二阶段'],
    ['饕餮四目怎么躲',CREW_FIX.gaze,'四目|转身'],
    ['饕餮最后阶段怎么办','剩 35% 血后饥饿越拖越疼，留好爆发和群疗，吸完人分散。','最后|末段|三阶段|饥饿|饿疯']
  ]);

  // 永夜王庭按长桥、内庭、教堂、王座分区。首条答复用于玩家没有点名招式时。
  add('nt_gargoyle',['我先绕到石像后面，你们让开冲撞线','石甲碎了，爆发全开！'],[
    ['双生石像鬼怎么破甲','被盯上就绕到石化那只背后，让冲撞线穿过它，锁线再侧闪。近战输出不会被盯上。英雄半血后接着躲余震，站稳再开爆发。','怎么破甲|破石|冲撞|锁线|侧闪|石化'],
    ['两只石像鬼要拉在一起吗','双坦一人拉一只，离得太近会共鸣。它们共用血量，别让正面扫到人群。','坦|分拉|共鸣|一起|两只|朝向|血量'],
    ['石像鬼撞偏了怎么办','赶紧打碎带甲那只的石甲。英雄连续撞偏会加厚石甲，最多三层，成功相撞就清空。半血后跟着横移的石躯调整冲撞线。','撞偏|撞空|石甲|补救|半血|崩石|碎石|余震']
  ]);
  add('nt_wolf',['狼王跟着我跑，你们先清幼狼','血痕点我了，帮我把血抬过八成'],[
    ['蚀月狼王怎么引','被追就顺着箭头穿过两道金索，再往前跑，让狼王踩着脚印入网。半血后有第三道，别急着折返。近战输出不会被追。','猎索|金索|追|脚印|半血|怎么引|折返|入网'],
    ['狼王的血痕怎么消','治疗尽快把被点名的人抬到八成血，没止住血会多来一只幼狼。','血痕|流血|止血|治疗|点名|奶'],
    ['狼王嚎叫为什么这么疼','副坦拉住幼狼，输出优先清掉，活着的幼狼越多嚎叫越疼。英雄里猎索只能压住狼王，剩下的幼狼照样会合嚎。','嚎叫|幼狼|小狼|副坦|狼群']
  ]);
  add('nt_count',['血池放外圈，我把伯爵拉走','血蝠要飞回去了，先杀它！'],[
    ['猩红伯爵怎么打','撕裂两层就换坦。鲜血沸腾点你就去场边放池。英雄要越过金线，否则伯爵会回血、涨血能。坦克也要把它拉离血池。','撕裂|几层|换坦|血池|沸腾|汲血|站位|金线|排池'],
    ['血蔷薇要站进去吗','血蔷薇的红圈要躲开。蔷薇血宴才需要进金圈分担。','血蔷薇'],
    ['伯爵的血蝠要先杀吗','伯爵剩七成血就会放出血蝠。它吸完后排的血会飞回去给伯爵回血，赶在回巢前杀掉还能降血能。','蝙蝠|血蝠|回巢|转火|后排|七成|回血'],
    ['伯爵放血月盛宴怎么保命','血能满后，赶在盛宴读条结束前打断虹吸或击杀血蝠，压下血能。英雄盛宴会逐次加重，提前抬满全团，开减伤。','虹吸|打断|血能|盛宴|血月|35%|减伤']
  ]);
  add('nt_witch',['化身还在，别打女巫本体','贯镜光对准了，锁线就躲'],[
    ['镜中女巫为什么反伤','场上有银镜化身时打本体会反伤，先集火化身。半血后有两面镜。英雄被点名的人引光穿金镜，其他人先打无甲的银镜，再躲碎片。','化身|反伤|掉血|本体|转火|半血|碎片|封路'],
    ['碎镜怎么躲','离开脚下的红圈。如果是裂镜齐落点名，和队友拉开距离。','碎镜'],
    ['女巫的贯镜光怎么躲','引光穿过化身，锁线再侧闪。英雄要穿金镜。引偏了补打化身、打断回响，下次穿金镜能消掉女巫的盾。','贯镜光|点名|锁线|光路|穿镜|侧闪|引光|金镜|镜盾'],
    ['女巫的万镜回响要打断吗','要。活着的化身会追加全团伤害，打断回响还能趁镜甲开裂打一轮爆发。','回响|打断|镜甲|爆发|群伤']
  ]);
  add('nt_rider',['骑阵分两波，先躲亮的道','骑士落马了，别再打马，打头！'],[
    ['无头骑士怎么打下马','冲锋点你时绕到金柱背后，让柱子挡在你和骑士之间。等冲锋锁定再侧闪，撞空了还能趁回马补一次。近战输出不会被点。英雄难度撞柱还会反伤骑士。','冲锋|落马|下马|回马|柱|撞空|点名'],
    ['无头骑士倒下后要换目标吗','撞柱后立刻转火头颅。只有八秒，打头能造成 2.4 倍伤害，别把爆发浪费在身体上。','集火|头颅|骑士之首|转火|换目标|打谁|打不动|几秒|爆发'],
    ['无头骑士的幽骑怎么躲','整个场地切成十来条道，幽骑分两波冲过去：先亮红的道先冲，紫色的是下一波。站在没亮的道里，第一波冲过去马上挪进刚踩过的道。半血后先横后竖，英雄再补一波斜冲，要找横竖都不亮的格子。落马后的折返也是全场两波，边躲边打头，被撞会断读条。','幽骑|横冲|纵冲|红道|半血|夹击|折返']
  ]);
  add('nt_siren',['我来断祷词，先杀修女','合唱要来了，进青圈！'],[
    ['唱诗女妖的合唱怎么躲','先打断修女的祷词，再杀掉她。修女倒下会留下青色静音区，合唱时站进去。英雄半血后第二次伤害一过，按箭头跟紧青圈，最后两次在圈外会多受伤害。','合唱|静音|青圈|怎么躲|站位|脉冲|跟圈'],
    ['女妖为什么让我失声','在青圈外挨到合唱，血量不足一半就会额外受伤、短暂失声。治疗提前把伤者抬过半血，别等合唱结束。','失声|沉默|治疗|抬血|奶|低血'],
    ['女妖半血后先打谁','半血后会有两名修女，合唱也多一轮。先集火杀一名，坦克把另一名拖进静音区也能打断祷词。','半血|先打谁|修女|祷词|打断|转火'],
    ['英雄女妖怎么触发反噬','清掉修女，或把剩下的都拉进青圈。自己要在圈里扛住至少两次歌声，双重合唱时至少三次。漏断祷词会降低反噬伤害。','反噬|反伤|英雄']
  ]);
  add('nt_king',['影卫在献星，谁还有打断？','斩星对着我，我去影卫后面'],[
    ['窃星伪王怎么反噬','九秒内击杀、打断、击晕或定身影卫，也可引斩星劈中它。英雄可进影卫脚下的圈破印，让全队集火，前半场你直接攻击也能破印。','影卫|献星|偷|复制|反噬|打断|控制|定身|击晕|王印|金圈'],
    ['伪王的斩星怎么躲','先站到影卫背后，让斩星的红线穿过它，锁定再横移。斩中影卫也能破招。英雄半血后提前破招也要提防影卫脚下的回斩，横移躲开。','斩星|王斩|斩痕|站位|半血|两刀|锁线|回斩'],
    ['伪王为什么突然回血','没拦住献星时要看被复制的强化。治疗强化给伪王回血，坦克强化给它护盾，输出强化会重创你。','回血|护盾|加血|套盾|强化|重创']
  ]);
  add('nt_dragon',['落鳞那边有掩体，快进圈！','龙心只有十五秒，留好爆发'],[
    ['永夜黑龙流程是什么','先打颚鳞，躲过吐息，再分队打翼根。接完四束晨光、打破胸甲后，龙心露出来再开爆发。','流程|顺序|开荒|注意什么'],
    ['永夜黑龙怎么破鳞','左颚鳞、右颚鳞会先后出现，直接转火打碎。两片都破了，再把黑龙打到七成血，就会升空断桥。','颚鳞|破鳞|龙鳞|一阶段|第一阶段|七成|70%'],
    ['黑龙吐息怎么躲','进落鳞旁的避息圈。没打碎颚鳞就去另一侧残墙找掩体。吐息一结束就跑开，别踩熔鳞。','龙息|吐息|喷火|吐火|残墙|避息|落鳞|熔鳞'],
    ['黑龙断桥后怎么折翼','断桥后两队各打本侧翼根，看到风刃先躲。两翼都断了，趁黑龙坠地把血量压到 35%。','折翼|龙翼|翅膀|翼根|分队|风刃|断桥(?!余震)|二阶段|第二阶段|35%'],
    ['黑龙的断桥余震怎么躲','破完颚鳞和折翼落地后都要看脚下。两道裂缝错开出现，躲开第一道再看第二道，别急着站定读条。','断桥余震|余震|裂缝'],
    ['黑龙四塔为什么灭团','45 秒内要接满四束光并压到一成血。队友接一、三束，你追二、四束。漏了补第五束，英雄前四束全接能让龙心额外易伤 15%。','四塔|四钟|接光|晨光|三阶段|第三阶段|胸甲|10%|一成血|第十三响'],
    ['黑龙的龙心怎么打','龙心只露十五秒，等它出现再开爆发。前四束光全接住，还能让晨光帮你打龙心。英雄龙心会在第 2 秒和第 8 秒瞄准你，横移躲开裂隙。','龙心|心脏|爆发|碎心裂隙|四阶段|末阶段|狂暴|收尾|最后|15秒|十五秒'],
    ['黑龙引光时治疗怎么站','接第二、四束，准备群疗。英雄要跟着光圈蓄满一秒，接完先躲余焰，再补群疗。第五束补光只要半秒。','治疗|奶|血盾|余焰|蓄满']
  ]);

  // 优先完整名称，避免把鲲鹏识别成鲲。多首领战按同一个进度键算。
  const short = {
    golem:['碎星巨象','巨像'],qinpi:['双禽','钦丕','鵕鸟'],jiuweihu:['九尾狐','青丘妖狐'],
    kui:['流波雷兽','夔牛'],daxie:['巨蟹','大螃蟹'],kun:['归墟巨鲲','巨鲲'],
    t_fei:['疫主'],t_tuo:['小鼍','鼍鼓'],t_lei:['双首齐啄'],t_hundun:['混沌'],t_yong:['大旱之颙'],
    tq_chen:['三祝','潮祝','腥祝','沉祝'],tq_ge:['烬甲叔戈'],
    nt_gargoyle:['石像鬼','双生石翼'],nt_wolf:['狼王'],nt_count:['伯爵','血蝠'],
    nt_witch:['女巫','银镜化身'],nt_rider:['骑士之首'],nt_siren:['女妖','缄默修女'],nt_king:['伪王','窃星影卫'],nt_dragon:['黑龙']
  };
  const byName=[],one=[],byDungeon=[];
  for(const dg of DG_LIST){
    const ids=socBosses(dg);
    const abbr={night:['王庭','永夜'],youdu:['幽都'],tianqing:['天倾'],liubo:['流波'],tiangui:['天柜'],xuangong:['玄宫']};
    for(const n of [DUNGEON[dg].n,...(abbr[dg]||[])])byDungeon.push([n,ids]);
    for(const id of ids){
      for(const n of new Set([socBossName(id),MOB[id].n.replace(/[ ·]/g,''),...(short[id]||[])])){
        if(n.length>1)byName.push([n,id]);
        else if(n)one.push([n,id]);
      }
    }
  }
  byName.sort((a,b)=>b[0].length-a[0].length);
  const mechanics=[
    [/九首连啼|水火分界/,'jiuying'],[/媚眼|九点狐火/,'jiuweihu'],
    [/断颈|封颈/,'tq_xiangliu'],[/焚心|熔核/,'tq_zhurong'],[/斩将单挑|叛将铁甲/,'tq_ge'],
    [/天倾.*滑|触柱/,'tq_gonggong'],[/指南车|五兵/,'tq_chiyou'],
    [/噬义/,'t_qiongqi'],[/焦渴|四目|自号/,'t_yong'],[/噬心|坍缩/,'t_hundun'],
    [/裂岩翼|石化冲撞|双翼共鸣|碎岩余震/,'nt_gargoyle'],[/血痕|猎索|金索|幼狼/,'nt_wolf'],
    [/血蔷薇|鲜血沸腾|鲜血虹吸|撕裂之爪|血月盛宴|血池|越线排池/,'nt_count'],[/碎镜|贯镜光|万镜回响|银镜|金镜|镜盾/,'nt_witch'],
    [/夺首冲锋|撞金柱|幽骑/,'nt_rider'],[/静音区|祷词|修女|合唱/,'nt_siren'],
    [/窃星令|斩星|献星|影卫|王印|回斩/,'nt_king'],[/龙心|颚鳞|四塔缺光|折翼|第十三响|翼根|避息|断桥余震|晨光余焰|碎心裂隙/,'nt_dragon'],
    [/雷环|雷骨/,'kui'],[/镇龙符/,'tg_longchi'],[/九首环顾/,'tg_jiufeng'],
    [/伏听|循迹/,'tg_dashe'],[/潮印/,'kun'],[/御火羽/,'t_lei']
  ];
  return text => {
    const x=String(text||'').replace(/【[^】]*】/g,'').replace(/[@＠][^\s，,：:？?]+[\s，,：:]+/g,'').replace(/[\s·]/g,'');
    if(!x)return '';
    for(const [n,id] of byName)if(x.includes(n))return id;
    for(const [n,ids] of byDungeon){
      const at=x.indexOf(n);if(at<0)continue;
      const next=x.slice(at+n.length),match=next.match(/^(?:的)?(?:老([一二三四五六七八1-8])|第?([一二三四五六七八1-8])(?:号|王|个|只|首领|boss))/i);
      if(/^(?:的)?(?:尾王|尾领|最后(?:一个|一只|的|个)?(?:王|首领|boss))/i.test(next))return ids.at(-1)||'';
      if(match){const a=match[1]||match[2];return ids[(Number(a)||'一二三四五六七八'.indexOf(a)+1)-1]||''}
    }
    for(const id of Object.keys(NT_TERROR.MOVES))if(socNamedMove(SOC_MECH[id],x))return id;
    for(const [n,id] of one){
      const at=x.indexOf(n);if(at<0)continue;
      const tail=x.slice(at+1);
      if(!tail||/^(?:的|[?？,，。！!吗啊呢呀]|怎么|咋|如何|为啥|为什么|打不|能打|要|会|好难|第|几级|打法|攻略|卡住)/.test(tail) ||
         SOC_MECH[id]?.qa.some(q=>q[2]&&new RegExp(q[2]).test(tail)))return id;
    }
    if(/[?？]|怎么|如何|打法|攻略|为啥|为什么|咋|哪|几秒|几层|几人|几次|谁接|怎样|啥意思/.test(x)){
      for(const [pattern,id] of mechanics)if(pattern.test(x))return id;
    }
    return '';
  };
})();

// 频道约队。约定只在当前角色的会话里，点「去组队」后才写入集合石的候选阵容。
// 不改已占的格子。实际装备、技能、出发条件仍由集合石结算。
function khChatAvailable(W,p,chn,dg,now){
  return !!(p && W.P[p.i]===p && p.f===CH.fac && p.n!==CH.name &&
    (chn!=='g'||khGuildOwn(CH,p)) && !(p.kd===socDayN(now)&&p.kick>0) &&
    socOnline(W,p,now) && socLv(W,p,now)>=(DUNGEON[dg].min||DUNGEON[dg].lv));
}
function khChatLfg(chn){
  const L=SOC.lfg, W=SAVE.soc, now=socNow();
  if(!L||!CH||!W)return null;
  if(L.owner!==CH||L.until<=now||!DUNGEON[L.dg]||L.guild&&L.guild!==CH.guild){
    SOC.lfg=null;return null;
  }
  if(chn&&chn!==L.chn)return null;
  for(let j=L.ids.length-1;j>=0;j--){
    if(khChatAvailable(W,W.P[L.ids[j]],L.chn,L.dg,now))continue;
    L.ids.splice(j,1);L.roles.splice(j,1);
  }
  if(!L.ids.length){SOC.lfg=null;return null}
  return L;
}
function khChatNotice(chn,text){
  const now=socNow(), old=SOC.partyNotice;
  if(!old||old.ch!==CH||old.chn!==chn||old.text!==text||now-old.at>=4000){
    SOC.partyNotice={ch:CH,chn,text,at:now};
    if(chn==='g'){if(CH.guild)socGSay(CH.guild,-2,text,now)}
    else socSay(SAVE.soc,CH.fac,-2,text,now);
  }
  return true;
}
function khChatSpec(p,r){
  const i=botTree(p.c,p.n), T=TREE[p.c];
  return (T[i].role||'dps')===r?i:T.findIndex(t=>(t.role||'dps')===r);
}
// 点名邀请只保存在当前会话，按频道隔离，时间到或角色改变即失效。
const khChatIsKey=x=>/[+＋]\s*\d+|秘境|镇石|冲层|\d+\s*层/.test(x);
function khChatKeyLevel(x){
  const m=x.match(/[+＋]\s*(\d+)|(\d+)\s*层/);
  return m?+(m[1]||m[2]):null;
}
function khChatInvite(W,chn,m){
  const ch=CH,p=W?.P[m.s],x=m.x;
  if(!ch||!p||p.f!==ch.fac||p.n===ch.name||!x||typeof x!=='string'||!x.includes('@'+ch.name)&&!x.includes('＠'+ch.name))return;
  const tail=x.split('@'+ch.name).pop().split('＠'+ch.name).pop();
  if(!/^(?:[\s，,!！：:+＋]|来|走|缺|求|带|打|组|要|一起|开|你|我)/.test(tail)||!/来|走|缺|开|一起|带|冲层|组队|打本/.test(x))return;
  const key=khChatIsKey(x),own=/求带|带我|你开|你的镇石|带带/.test(x);
  const dg=DG_LIST.find(id=>x.includes(DUNGEON[id].n))||(key&&own&&ch.keystone?.dg);
  if(!dg||key&&!KS_DG.includes(dg))return;
  const lv=key&&(khChatKeyLevel(x)??(own?ch.keystone?.lv:null));
  if(key&&!(lv>=KS_MIN&&lv<=KS_TOP))return;
  const a={owner:ch,guild:chn==='g'?ch.guild:null,i:p.i,p,dg,t:m.t,until:m.t+5*60e3};
  if(key)a.ks={dg,lv,own};
  (SOC.invited||={})[chn]=a;
}
function khChatAccept({W,chn,x,now,target}){
  if(!/^(?:来|好|行|走|1)[！!。.,，~～\s]*$/.test(x.trim()))return false;
  const a=SOC.invited?.[chn];
  if(!a||target&&a.p!==target)return false;
  delete SOC.invited[chn];
  if(a.owner!==CH||a.p!==W.P[a.i]||a.guild&&CH.guild!==a.guild||now<a.t||now>=a.until)return false;
  if(!khChatAvailable(W,a.p,chn,a.dg,now))return khChatNotice(chn,'对方现在不能组队，稍后再约。');
  if(a.ks){
    if(!ksOpen(CH)||socLv(W,a.p,now)<LV_CAP||!ksNeedRoles().includes(ksRoleP(a.p)))return khChatNotice(chn,'当前等级或职责不能加入这辆车。');
    if(a.ks.own&&(a.dg!==CH.keystone?.dg||a.ks.lv!==CH.keystone.lv))return khChatNotice(chn,'镇石已变，按现在的本和层数重新约一次吧。');
  }else if(!khLetterAllowed(a.dg,now))return khChatNotice(chn,dgWhy(a.dg)||'请先确认副本条件和本周进度。');
  const role=a.ks?ksRoleP(a.p):TREE[a.p.c][botTree(a.p.c,a.p.n)].role||'dps';
  SOC.lfg={owner:CH,guild:a.guild,chn,dg:a.dg,ks:a.ks,invited:true,ids:[a.i],roles:[role],until:a.until};
  return khTalkReply(chn,a.p,'来啦，'+(a.ks?'+'+a.ks.lv+' ':'')+DUNGEON[a.dg].n+'，点「去组队」！');
}
function khChatKeyAnswer({W,chn,x,now,pool,target}){
  if(!/词缀|周宝箱|每周宝箱|镇石|升层|冲层|秘境/.test(x))return false;
  const ask=/哪|怎么|咋|为什么|如何|啥|什么|几层|领取|怎么领|能领|在哪|多久|谁懂|请问|[?？]/.test(x);
  let body='';
  if(/词缀/.test(x)&&(ask||/这周|本周/.test(x)))body='这周是'+ksAffixes(2,now).map(id=>KS_AFF[id].n).join('、')+'，5 层起再加'+KS_AFF[ksAffixes(5,now)[1]].n+'。';
  else if(/周宝箱|每周宝箱/.test(x)&&ask)body='上周打完秘境，回主城点秘境碑，打开周宝箱选部位。';
  else if(/升层|冲层|镇石.*升|秘境.*升/.test(x)&&ask)body='用自己的镇石限时过本升 1 层，用时不超过八成升 2 层，六成内升 3 层。';
  else if(/镇石/.test(x)&&/怎么来|怎么拿|哪.*[来拿领获出找]|获得|掉落|获取|没镇石|咋来|怎么得|怎么领/.test(x))body='满 '+LV_CAP+' 级回主城会拿到 2 层镇石，在集合石选「秘境」。';
  else if(/秘境/.test(x)&&/怎么开|哪.*进|在哪|几级|多少级/.test(x))body='满 '+LV_CAP+' 级回主城，点秘境碑或集合石里的「秘境」。';
  if(!body)return false;
  if(!KS_ON)body='秘境暂时还没开放。';
  const p=target||pool.find(p=>socLv(W,p,now)>=LV_CAP)||pool[0];
  return p?khTalkReply(chn,p,body):khChatNotice(chn,body);
}
function khChatKeyParty({W,chn,x,dg,pool,now,target}){
  const note=t=>khChatNotice(chn,t);
  if(!ksOpen(CH))return note('满 '+LV_CAP+' 级开放秘境。');
  if(!/缺|来|喊|走|打|开|带|组|冲|约|补|找|求|上车|一起/.test(x))return note('说一下秘境名字、层数和缺什么位置吧。');
  ksSync(CH);
  const own=!/求带|带我|求组|求车|蹭车|上车|你开/.test(x);
  const key=CH.keystone,lv=khChatKeyLevel(x)??key?.lv;
  dg=dg||key?.dg;
  if(!KS_DG.includes(dg)||!(lv>=KS_MIN&&lv<=KS_TOP))return note('请核对秘境名字与层数，镇石从 '+KS_MIN+' 层开始。');
  const title='+'+lv+' '+ksDgN(dg);
  if(own&&(!key||key.dg!==dg||key.lv!==lv))return note('没有对应的 '+title+' 镇石。想坐别人的车，可以喊「求组 '+title+'」。');
  const need=ksNeedRoles(),kicked=ksSocOf(CH,now),wk=ksWeekN(now);
  const job=/治疗|奶|加血|heal/i.test(x)?'heal':/坦|[Tt]|拉怪/.test(x)?'tank':/输出|打手|dps/i.test(x)?'dps':'';
  const ready=p=>khChatAvailable(W,p,chn,dg,now)&&socLv(W,p,now)>=LV_CAP&&need.includes(ksRoleP(p))&&!ksKickedNow(kicked,p.i,wk);
  let p;
  if(own)p=(target?[target]:pool).find(q=>ready(q)&&(!job||ksRoleP(q)===job));
  else{
    const group=ksGroups(now).find(gr=>gr.dg===dg&&gr.lv===lv&&gr.miss.includes(roleOfChar(CH))&&
      (!target||gr.lead===target.i)&&ready(W.P[gr.lead])&&ksApplyTo(gr).ok);
    if(group)p=W.P[group.lead];
  }
  if(!p)return note(title+' 现在没有合适的'+(own?job?ROLE_N[job]:'队友':'车')+'，过会儿再试。');
  SOC.lfg={owner:CH,guild:chn==='g'?CH.guild:null,chn,dg,ks:{dg,lv,own},ids:[p.i],roles:[ksRoleP(p)],until:now+5*60e3};
  return khTalkReply(chn,p,own?'我打'+ROLE_N[ksRoleP(p)]+'，'+title+' 算我一个！':'来我这辆 '+title+'，位置留好了！');
}
function khChatParty({W,chn,x,dg,pool,now,target}){
  if(khChatIsKey(x))return khChatKeyParty({W,chn,x,dg,pool,now,target});
  const s=x.toLowerCase().replace(/\s+/g,'').replace(/【[^】]*】/g,'');
  if(/一起打过|打过几|上次|还记得|缺什么|缺啥/.test(s))return false;
  const wantStart=s.search(/(?:缺|找|求|喊|来|招|有没有|组|补|还要)(?:[一两二三俩123个名位只]+)?(?:坦|[主副]坦|防骑|盾战|t|奶|治疗|加血|拉怪|抗怪|heal|输出|打手|dps|战士|猎人|刺客|圣骑|牧师|法师)/);
  const spec=wantStart<0?s:s.slice(wantStart);
  const need=[];
  if(/坦|防骑|盾战|(?:^|[^a-z])t(?![a-z0-9])|tank|拉怪|抗怪/.test(spec))need.push('tank');
  if(/奶|治疗|加血|heal/.test(spec))need.push('heal');
  if(/输出|打手|dps/.test(spec))need.push('dps');
  const cls=CLS_LIST.find(c=>spec.includes(clsN(c,CH.fac)))||(/奶骑|防骑|圣骑/.test(spec)?'paladin':'');
  // 只识别主动招募，避免「指南车」「治疗量」「装备哪里找」等问题被判成约队。
  const ask=/来人|组队|开组|组个|开本|带我|一起打|组我|求组|上车|缺人|来打|约人/.test(s);
  const job=(need.length||cls)&&wantStart>=0;
  const wants=ask||job||target&&/一起|来吗|来不来|走不走|要不要打|跟我打/.test(s);
  if(!wants||!(dg||job||/本|组队|开组/.test(s))||/招人入会|公会招|怎么组队|如何组队|不会组队|去哪组队|不缺|不用来|不组队|治疗量|输出量|装备哪里|哪里找/.test(s))return false;
  const note=t=>khChatNotice(chn,t), old=khChatLfg(chn);
  if(!dg){
    const valid=id=>DUNGEON[id]&&(!/团本|十人|10人/.test(s)||DUNGEON[id].raid)&&(!/五人|5人/.test(s)||!DUNGEON[id].raid)&&!dgWhy(id);
    dg=[old?.dg,G?.dgId,CH.meetStone?.last,...DG_LIST.slice().reverse()].find(valid);
  }
  if(!dg||!dgOpen())return note(!dgOpen()?'先完成寻找遗迹入口的任务，8 级开放副本。':'暂时没有能进入的对应副本。');
  const D=DUNGEON[dg], why=dgWhy(dg);
  if(why)return note(D.n+' · '+why);
  const {ix,S,B}=MEET.chatSlots(dg), team=ix?'乙队':'甲队';
  const L=old&&!old.invited&&!old.ks&&old.dg===dg&&old.ix===ix?old:{owner:CH,guild:chn==='g'?CH.guild:null,chn,dg,ix,ids:[],roles:[]};
  const members=new Set(B.filter(Boolean).map(m=>m.n));
  const open=S.filter((r,i)=>!B[i]).map(r=>r.r);
  if(!open.length){if(L===old)SOC.lfg=null;return note(team+'已满，可在集合石切队或调整人选。')}
  // 保留上次喊人后仍在线且还有位置的队友，连续约不同职责时不覆盖先前的约定。
  for(let j=0;j<L.ids.length;){
    const p=W.P[L.ids[j]], at=open.indexOf(L.roles[j]);
    if(at<0||members.has(p.n)){
      L.ids.splice(j,1);L.roles.splice(j,1);
    }else{members.add(p.n);open.splice(at,1);j++}
  }
  if(target&&members.has(target.n))return note(target.n+' 已在阵容或应约名单里。');
  const count=/[两二俩2](?:个|位)?(?:t|坦|输出|奶|治疗|打手|dps)/.test(s)?2:1;
  const want=need.length?need.flatMap(r=>Array(Math.min(count,open.filter(a=>a===r).length)).fill(r)):open;
  if(!want.length)return note(team+'的'+(need.map(r=>ROLE_N[r]).join('或')||'队伍')+'位置都已约满。');
  const available=(target?[target]:pool).filter(p=>!members.has(p.n)&&(!cls||p.c===cls)&&khChatAvailable(W,p,chn,dg,now));
  const together=B.map(m=>m&&!m.self&&khGuildPerson(m.id,m.n,m.c)).concat(L.ids.map(i=>W.P[i])).filter(Boolean);
  const ranked=available.map(p=>{
    const h=CH.crewMem?.[p.n], xp=h?.master?socBosses(dg).reduce((v,k)=>v+(h.master[k]||0),0):0;
    const score=3*khGuildOwn(CH,p)+Math.min(2,(h?.n||0)*.45)+Math.min(1.5,xp*.12)+socRepV(p)+khLifeWeight(p,together,D.raid);
    return {p,score};
  });
  // 每次最多三名应答者。每种职责只需考虑前三人，优先填更多空位，再比较默契。
  // 例如战士和圣骑士都在线时，缺坦克与治疗就让战士扛、圣骑士治疗。
  const max=(target||cls&&!need.length)?1:Math.min(3,want.length);
  const rows=[];
  for(const r of new Set(want)){
    const list=ranked.filter(a=>khChatSpec(a.p,r)>=0).map(a=>{
      const p=a.p,sp=khChatSpec(p,r);
      return {p,sp,r,v:a.score+(sp===botTree(p.c,p.n)?1.3:0)};
    }).sort((a,b)=>b.v-a.v).slice(0,max+(max>1&&CH.guild?.khBonds?2:0));
    if(!list.length)continue;
    const n=Math.min(max,list.length,want.filter(k=>k===r).length);
    for(let j=0;j<n;j++)rows.push({list,bonus:!need.length&&max>1?(j?0:6)+(r==='dps'?0:1):0});
  }
  let choices=[],best=-Infinity;
  function choose(i,group,value){
    if(group.length>choices.length||group.length===choices.length&&value>best){
      choices=group;best=value;
    }
    if(i===rows.length||group.length>=max||group.length+rows.length-i<choices.length)return;
    const row=rows[i];
    for(const a of row.list){
      if(!group.some(m=>m.p===a.p))choose(i+1,[...group,a],value+a.v+row.bonus+khBondBonus(CH.guild,a.p,group.map(v=>v.p)));
    }
    choose(i+1,group,value);
  }
  choose(0,[],0);
  for(const [j,{p,sp,r}] of choices.entries()){
    const sn=TREE[p.c][sp].n;
    L.ids.push(p.i);L.roles.push(r);
    const familiar=khShared(CH,p)?.runs||CH.crewMem?.[p.n]?.n;
    const plan=(sp===botTree(p.c,p.n)?'用':'切')+sn,job=ROLE_N[r],style=SOC_PERS[p.p].k;
    const mate=khBondList(CH.guild,p).find(x=>x.score>=4&&L.ids.includes(x.p.i));
    const line=mate?mate.p.n+'也来？我'+plan+'补'+job+'，一起走。':familiar?'老搭档，我'+plan+'补'+job+'！':
      style==='lurk'?'1，'+sn+'，'+job+'。':
      style==='new'?'我'+plan+'打'+job+'，有事提醒我一声。':
      [D.n+'我'+plan+'，补'+job+'位。',job+'交给我吧，我'+plan+'。','我'+plan+'来打'+job+'，集合石见。'][(p.i+j)%3];
    SOC.q.push({t:now+1250+j*1460+SOC.rnd()*420,chn,f:p.f,s:p.i,x:line,check:()=>khChatLfg(chn)===L&&L.ids.includes(p.i)});
  }
  if(!choices.length){
    if(!L.ids.length&&L===old)SOC.lfg=null;
    const role=need.map(r=>ROLE_N[r]).join('或'), what=role||(cls&&clsN(cls,CH.fac))||'队友';
    return note(target?target.n+' 目前不能补这个位置。':(chn==='g'?'公会':'本频道')+'暂无符合等级和空位的在线'+what+'。');
  }
  L.until=now+12*60e3;SOC.lfg=L;return true;
}
function khChatGo(chn){
  const L=khChatLfg(chn);
  if(!L)return khChatNotice(chn,'应约已到期或队友已下线，请重新喊人。');
  if(G)return khChatNotice(chn,'回主城后就能去集合石组队。');
  if(L.ks){
    const m={i:L.ids[0],dg:L.dg,ks:L.ks,state:'go',until:L.until};
    return khPalKeyAction(m,'go',()=>openSoc(chn));
  }
  const why=dgWhy(L.dg);
  if(why||!dgOpen())return khChatNotice(chn,why||'先完成寻找遗迹入口的任务。');
  if(L.invited){
    const plan=khLetterPlan(SAVE.soc.P[L.ids[0]],L.dg,true);
    if(!plan)return khChatNotice(chn,'阵容或进度变了，请重新约队。');
    MEET.open(L.dg,()=>openSoc(chn),plan);return true;
  }
  MEET.open(L.dg,()=>openSoc(chn),L);
}
function khChatSeat(q,L){
  if((L.book?L.owner!==CH||L.guild!==CH.guild:khChatLfg(L.chn)!==L)||q.id!==L.dg||q.ix!==L.ix){
    q.hint='约队已变动，请重新确认';return -1;
  }
  let first=-1,n=0;
  for(let j=0;j<L.ids.length;j++){
    const p=SAVE.soc.P[L.ids[j]],r=L.roles[j],sp=khChatSpec(p,r);
    const i=q.S.findIndex((s,i)=>s.r===r&&!s.self&&!q.B[i]);
    if(i<0||sp<0||q.B.some(m=>m&&(m.n===p.n||m.id===p.i)))continue;
    q.B[i]={id:p.i,n:p.n,c:p.c,r:p.r,x:socSkill(p),o:0,sp,rep:socRep(p),src:khGuildOwn(CH,p)?'guild':'world'};
    if(first<0)first=i;n++;
  }
  q.hint=n?n+' 人应约 · 检查后保存或出发':'阵容已变化，未替换队员';
  return first;
}

// 对话只访问本机数据。一次提问才查阅装备、实战和熟练度，主循环不轮询名册。
let khTalkOwner=null,khTopics={};
function khTalkSession(ch){
  if(khTalkOwner===ch)return;
  if(khTalkOwner){
    Object.assign(SOC,{q:[],invited:{},gOn:null,run:null,lfg:null,brag:'',fresh:{},introT:0,partyNotice:null,pollT:0,nextW:0,nextG:0});
    if(typeof SOCU!=='undefined'){SOCU.folk=null;SOCU.tab='w';SOCU.gv='';SOCU.pendingMember=null;SOCU.lineC={}}
  }
  khTalkOwner=ch;khTopics={};
}
// 按社交编号与当前角色保存最近一次有效首领尝试、同行情况。仅在结算时更新。
function khShared(ch,p){
  const a=ch.khShared?.[p.i];
  return a&&a.n===p.n&&a.c===p.c?a:null;
}
function khSharedUnit(g,u){
  if(!CH||!DUNGEON[g.dgId]||u.kind!=='bot'||!Number.isInteger(u.soc))return null;
  const p=khGuildPerson(u.soc,u.name,u.cls);if(!p)return null;
  const all=CH.khShared||(CH.khShared={});
  const a=khShared(CH,p)||(all[p.i]={n:p.n,c:p.c,runs:0});
  a.role=roleOf(u);a.dg=g.dgId;return a
}
function khRecallFight(g,u,id,win){
  const a=khSharedUnit(g,u);if(!a)return;
  a.last={id,win:!!win};
}
function khRecallRun(g,u){
  const a=khSharedUnit(g,u);if(!a)return;
  a.runs++;a.complete=a.dg;
  if(!g.raid)delete a.last;
}
function khTalkTarget(W,x,chn){
  if(!/^[@＠]/.test(x))return {p:null,body:x};
  const rest=x.slice(1).trimStart();
  const found=W.P.filter(p=>p.f===CH.fac&&rest.startsWith(p.n)).sort((a,b)=>b.n.length-a.n.length);
  const p=found[0],body=p?rest.slice(p.n.length).replace(/^[\s，,:：]+/,''):'';
  const stop=text=>{khChatNotice(chn,text);return {stop:true}};
  if(!p||chn==='g'&&!khGuildOwn(CH,p))return stop('频道里找不到这个人。点头像可以直接 @ 对方。');
  if(!socOnline(W,p,socNow()))return stop(p.n+' 现在离线，暂时无法回复。');
  return {p,body};
}
function khTalkReply(chn,p,body,extra={}){
  const ch=CH, guild=ch.guild,W=SAVE.soc,now=socNow();
  const t=Math.max(now+1050+SOC.rnd()*750,...SOC.q.filter(m=>m.dialog&&m.s===p.i&&m.chn===chn).map(m=>m.t+650));
  const check=()=>CH===ch&&W===SAVE.soc&&W.P[p.i]===p&&socOnline(W,p,socNow())&&(chn!=='g'||ch.guild===guild&&khGuildOwn(ch,p));
  SOC.q.push({dialog:1,check,t,chn,f:p.f,s:p.i,x:body});
  khTopics[chn]={p,t:now,...extra};return true;
}
function khTalkThread(chn,p,now){
  const a=khTopics[chn];
  return a&&now-a.t>=0&&now-a.t<90000&&(!p||a.p===p)?a:null;
}
function khTalkName(id){return MOB[id]?.n.split('·').pop().trim()||socBossName(id)}
function khGuideRank(p,b){
  const style=SOC_PERS[p.p]?.k;
  return (crewRaidXP(p,b)||0)*8+2*+(khShared(CH,p)?.dg===socDgOfBoss(b))+
    (style==='vet'?3:style==='help'?2:style==='chat'?1:0)+socRepV(p);
}
function khTalkGuide({W,x,chn,target,asked,dg,pool,now}){
  const last=khTalkThread(chn,target,now);
  const follow=last?.boss&&(!asked||asked===last.boss)&&(!dg||socDgOfBoss(last.boss)===dg)&&
    !/你几级|装等|你穿|你缺|你玩|什么位置|职责|项链|戒指|饰品|披风|武器|上次|入会|公会|咱们/.test(x)&&
    (/^(那|然后|还要|还有|再讲|接着|第二|下一|接下来)|怎么办|怎么躲|怎么走|打断|怎么站|怎么处理/.test(x)||SOC_MECH[last.boss]?.qa.some(a=>a[2]&&new RegExp(a[2]).test(x)));
  const boss=asked||(follow?last.boss:'');
  if(!boss||!SOC_MECH[boss]||/一起打过|上次|还记得|装备|装等|熟练|缺个|组队|来人|掉落|几级能进|缺奶|缺治疗|缺坦|求组|找人|来个|来位/.test(x))return false;
  if(!follow&&!/[?？]|怎么|咋|打法|如何|机制|攻略|卡住|总灭|打不过|过不了|为啥|为什么|哪|教教|求教|谁接|几层|要不要|怎么办|吗|呢|啥|几秒|几次|几人|多久|多长|多少|第几|几束|谁来|能不能|站位/.test(x))return false;
  const id=raidCrewId(boss),qa=SOC_MECH[boss].qa;
  if(!qa?.length)return false;
  let p=target||(follow&&pool.includes(last.p)?last.p:null);
  if(!p){
    let score=-Infinity;
    for(const candidate of pool){
      const v=khGuideRank(candidate,boss);
      if(v>score){p=candidate;score=v}
    }
  }
  if(!p)return khChatNotice(chn,'目前没有在线的伙伴可以答疑。');
  const specific=x.replace(/怎么打|怎么过|如何打|怎么躲|怎么办|打不动|怎么处理|打法|机制|攻略/g,'');
  let j=qa.indexOf(socNamedMove(SOC_MECH[boss],x));
  if(j<0)j=qa.findIndex(a=>a[2]&&new RegExp(a[2]).test(specific));
  if(j<0)j=qa.findIndex(a=>a[2]&&new RegExp(a[2]).test(x));
  if(j<0)j=follow?(last.j+1)%qa.length:0;
  const xp=crewRaidXP(p,id),name=khTalkName(boss);
  const extra=khShared(CH,p),experienced=xp>0||extra?.last?.id===id;
  let prefix=follow?'':experienced?'咱们一起打过'+name+'。':SOC_PERS[p.p].k==='help'?'我说个关键点。':'';
  return khTalkReply(chn,p,prefix+qa[j][1].replace(/\{boss\}/g,name),{boss,j});
}
function khAskedSlots(x){
  const aliases={head:/头部|头盔|头甲|帽子|头冠/,shoulder:/肩甲|护肩|肩膀/,chest:/胸甲|上衣|衣服/,hands:/手套|护手/,legs:/腿甲|裤子|护腿/,feet:/鞋子|鞋|靴子|靴/,wrist:/护腕|腕甲/,back:/披风|斗篷/};
  for(const k of ['ring','trinket']){
    const word=k==='ring'?'戒指':'饰品';
    if(!x.includes(word))continue;
    if(/Ⅱ|二号|第二|2/.test(x))return [k+'2'];
    if(/Ⅰ|一号|第一|1/.test(x))return [k];
    return [k,k+'2']
  }
  return SLOTS.filter(k=>x.includes(SLOT_N[k])||aliases[k]?.test(x));
}
function khTalkEquipment(p,W,x,slots){
  const lv=socLv(W,p,socNow()),mine=khGuildOwn(CH,p),kit=mine?khGuildKit(p,lv):null;
  const eq=kit?.eq||socEq(p,lv);
  const last=kit?.log?.find(a=>ITEM[a.id]&&a.by==='gift'&&(!a.giver||a.giver===CH.id)),latest=kit&&[kit.log.find(a=>ITEM[a.id]),p.train?.gear?.find(a=>ITEM[a.id])].filter(Boolean).sort((a,b)=>b.t-a.t)[0];
  const title=s=>ITEM[eq[s]]?'【'+ITEM[eq[s]].n+'】（'+ITEM[eq[s]].il+'）':'空着';
  if(/送|分给|给你|分配|上次|拿了|换了|分的|分过/.test(x)){
    const a=/送|给你|分给|分配|分的|分过/.test(x)?last:latest;
    if(!a)return mine?'近期没记到这次换装。':'我这边没有你分装备的记录。';
    const who=a.by==='gift'?(a.giver===CH.id?'你分给我的':'会长分给我的'):a.by==='roll'?'我掷点拿的':'我自己刷到的';
    return who+'【'+ITEM[a.id].n+'】'+(eq[a.slot]===a.id?'还穿着呢。':'后来换下来了。')+'现在装等 '+khGuildIl(eq)+'。'
  }
  if(slots.length)return '我的'+slots.slice(0,3).map(s=>SLOT_N[s]+(ITEM[eq[s]]?'是':'还')+title(s)).join('，')+'。';
  const weak=SLOTS.slice().sort((a,b)=>(ITEM[eq[a]]?.il||0)-(ITEM[eq[b]]?.il||0))[0];
  const lead=SOC_PERS[p.p].k==='show'?'给你看看，':'';
  return lead+'我现在装等 '+socIl(p,lv)+'，最想换'+SLOT_N[weak]+'，'+(ITEM[eq[weak]]?'还在用':'这格还')+title(weak)+'。';
}
function khTalkDirect({W,chn,x,dg,target,pool,asked,now}){
  const last=khTalkThread(chn,target,now);
  const slots=khAskedSlots(x),gear=slots.length>0||/装等|装备|穿的|穿着|缺什么|缺啥|换什么|想换|分给|我送|给你的|拿了什么|分的|你缺什么|分过|想要什么|武器|头盔|护肩|胸甲|手套|披风/.test(x);
  const shared=/上次|咱们打过|一起打过|跟我打过|记得我|认识我|打过几|熟练|一起刷过|同行|还记得/.test(x);
  const follow=last&&(shared||gear||/^(那你|你呢|谢谢|多谢|谢啦|然后呢|还有呢)/.test(x));
  const p=target||(follow&&pool.includes(last.p)?last.p:null);
  if(!p)return false;
  const a=khShared(CH,p),type=SOC_PERS[p.p].k;
  const say=(m,extra)=>khTalkReply(chn,p,m,extra);
  if(dg&&/怎么进|几级|门槛|在哪|哪儿/.test(x)&&!gear)return say(DUNGEON[dg].n+' '+(DUNGEON[dg].min||DUNGEON[dg].lv)+' 级起，'+(dgWhy(dg)||'主城点副本就能去。'));
  if(gear)return say(khTalkEquipment(p,W,x,slots),{topic:'gear'});
  if(shared){
    const b=asked||a?.last?.id||last?.boss;
    const xp=b?crewRaidXP(p,b):0, level=crewMasterLabel(xp);
    if(asked&&a?.last?.id!==asked)return say(xp?'咱俩练过'+khTalkName(b)+'，我的熟练度 '+level+'。':'我没记到咱俩一起打过'+khTalkName(b)+'。');
    const together=a?.runs?'咱俩一起通了 '+a.runs+' 次副本。':'';
    if(a?.last)return say(together+'上次一起打'+khTalkName(b)+(a.last.win?'，过了！':'，没过。')+(xp?'我的熟练度 '+level+'。':''),{boss:b,j:-1});
    if(a?.complete)return say(together+'上次打的是'+DUNGEON[a.complete].n+'，我负责'+ROLE_N[a.role]+'。');
    if(xp)return say('咱们练过'+khTalkName(b)+'，熟练度 '+level+'。');
    const old=CH.crewMem?.[p.n]?.n;
    if(old)return say('之前一起打完过 '+old+' 趟，具体那场记不清了。');
    return say('还没记到一起通关的记录，有空一起打一次？');
  }
  if(/公会|入会|加会/.test(x)){
    const g=socGuildOf(p);return say(g?.me?'我们都在「'+g.n+'」呀。':g?'我已经在「'+g.n+'」了。':'还没入会。点我的头像可以邀请我。');
  }
  if(/职业|几级|等级|主修|专精|天赋|什么系|你玩|你是|能奶|能坦|位置|职责/.test(x)){
    const sp=botTree(p.c,p.n),tree=TREE[p.c][sp],jobs=[...new Set(TREE[p.c].map(t=>ROLE_N[t.role||'dps']))];
    return say('我是 '+socLv(W,p,now)+' 级'+clsN(p.c)+'，平时玩'+tree.n+'，可以打'+jobs.join('、')+'。')
  }
  if(/谢/.test(x))return say(type==='lurk'?'嗯。':type==='help'?'别客气，卡在哪一招再问我。':'没事，下次一起。');
  const line=({help:'在呢，哪位首领卡住了？',lurk:'在。你说。',chat:'来啦，聊配装还是聊打法？',show:'想看我这身装备？',vet:'在。问打法的话，告诉我首领名字。',moan:'在，刚想喘口气。',trade:'在啊，想问哪件装备？',new:'在！刚来没多久，请多关照。',chill:'在呢，慢慢来，不着急。'})[type];
  return say(a?.complete&&/你好|在吗|好久/.test(x)?'还记得咱们一起通的'+DUNGEON[a.complete].n+'，下次再约。':line||'在呢，你说。')
}

