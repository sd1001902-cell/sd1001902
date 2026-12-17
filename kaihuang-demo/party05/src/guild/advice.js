/* 副本问答。频道提问、队员自己聊打法、公会团灭复盘共用同一套机制描述。
   由 67_party 的 crewRaidFinish 负责熟练度。这里只登记王庭的复盘提示。 */
const khAskBoss = (() => {
  const add = (id, chat, qa) => {
    SOC_MECH[id] = { qa, c: chat };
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
    ['浑沌乱舞怎么躲','乱舞连跳三拍，每拍找没起火的那一块，安全区会换。','乱舞|拍|起火|安全区']
  ]);
  add('t_yong',['颙睁眼的时候记得转身','颙这边泉眼快干了'],[
    ['颙的四目怎么躲',CREW_FIX.gaze,'四目|睁眼|转身|背对'],
    ['颙自号能断吗',CREW_FIX.scream,'自号|打断|读条|叫声'],
    ['颙的焦渴怎么消','一眼泉水只够喝三口，按焦渴层数排，层高的先喝。','大旱|焦渴|喝|泉|口渴']
  ]);
  add('t_taotie',['饕餮吞坦了副坦接一下','饕餮最后那段掉血越来越快了'],[
    ['饕餮吞坦怎么办',tips.t_taotie[0],'吞坦|吞了|吞掉|吃掉|吞进|副坦|主坦'],
    ['饕餮吸人怎么跑','吞噬时一直往外跑，最后阶段吸完还会点凶顽，互相散开。','吞噬|吸人|往外|凶顽'],
    ['饕餮反刍怎么分摊','中疫潮的先离开人群，其他人凑够五个站进喷泥的线里。','反刍|分摊|喷泥|疫潮|二阶段'],
    ['饕餮四目怎么躲',CREW_FIX.gaze,'四目|转身'],
    ['饕餮最后阶段怎么办','剩 35% 血后饥饿越拖越疼，留好爆发和群疗，吸完人分散。','最后|末段|三阶段|饥饿|饿疯']
  ]);

  // 王庭的读条、点名、停步时长与转阶段条件见 23_night.js。
  add('nt_gargoyle',['横移等锁线，别让石翼撞空','这次石甲破了，抢这几秒'],[
    ['双生石像鬼怎么破石皮','绕到石躯背后，让石翼瞄准你的线穿过石躯。锁线再侧闪，别提前跑。','石皮|破防|石躯|锁线|落地|引线'],
    ['石像鬼半血后为什么撞空','半血后石躯会横移，盯住线和本体一起走。对准后再等锁线。','半血|横移|撞空|偏线'],
    ['石像鬼的俯冲怎么躲','看见锁线再横移，挨到碎石会被击退，破甲时间也会变短。','俯冲|侧闪|红线|击退|碎石']
  ]);
  add('nt_wolf',['别回头，狼王正踩着你的脚印','幼狼扑后排了，先救治疗'],[
    ['蚀月狼王怎么引','依次穿过金色猎索，穿完继续跑。狼王跟上脚印触网会掉血。索没亮可以穿回来，别影步回狼身。','脚印|猎索|灯|网|追|停|冲|怎么引'],
    ['狼王的小狼怎么处理','被扑一次赶紧拉开，两次就会招幼狼。先帮治疗清掉，半血后记得再多穿一道索。','幼狼|小狼|狼群|后排|治疗|奶|被扑']
  ]);
  add('nt_count',['盯着红心那具棺走，别看旁边','伯爵藏起来的时候打他没用'],[
    ['猩红伯爵哪口棺是真的','先记住亮红心的石棺，跟着它换位，停稳再点。半血后会换四次。','石棺|棺材|真棺|红心|换位|藏|怎么找|点哪|选哪|哪个|真假'],
    ['伯爵为什么回血','第一次点错会掉血，可以补选。再错或拖到晚宴结束他就回一成血。一击猜中能反噬伯爵。','回血|吸血|汲血|晚宴|加血|补选']
  ]);
  add('nt_witch',['斜镜一转，光就折回去了','最后一面才是要转的'],[
    ['镜中女巫倒影怎么对','从光源开始，看光在哪面斜镜上拐错了，点它翻转。把光一路引到紫眼。','倒影|镜子|折光|晨光|镜面|斜镜|紫眼'],
    ['女巫封路了怎么办','折光失败会留下封路区，先绕开。后半场有三面镜，暗光灼伤后还有时间补转。','封路|治疗|护盾|奶|灼伤'],
    ['女巫碎镜怎么躲','被碎镜点名先离开红圈，别带着圈挤队友。','碎镜|红圈']
  ]);
  add('nt_rider',['无头骑士落马了，快转火','骑士落马那会儿我还在打马'],[
    ['无头骑士怎么打','横骑上下躲，纵骑左右躲。闸链亮金时点断绳，落马后立即选头颅集火，只有八秒。','集火|头颅|骑士之首|转火|起身|打谁|打不动|幽骑'],
    ['无头骑士不落马怎么办','第一闸没断好还有回马。躲过两轮幽骑，第一闸就绊倒他，撞闸还能额外伤他。','落马|下马|副坦|断绳|回马|闸链']
  ]);
  add('nt_siren',['先看日月星怎么亮，等她唱完','半血后最后一音要先弹'],[
    ['唱诗女妖音符怎么接','看日月星三扇彩窗。先顺序点三音，半血后倒着点四音，关了声音也能看。','音符|接光|彩窗|顺序|第几|怎么站|倒奏|回奏'],
    ['女妖失声怎么回事','第一次弹错看回闪，补对就能继续。第二次出错或超时会打断全队读条。','失声|漏音|打断|读条|沉默']
  ]);
  add('nt_king',['伪王把我的强化偷走了','空位留给深渊，王冠交给斩令'],[
    ['窃星伪王怎么反噬','点两枚棋子换位，泉能回血，盾能护人。最后让伪王落在斩令下。半血后还得把深渊留空。','王冠|反噬|偷|复制|强化|天赋|刻印|棋局|换位|深渊|斩令'],
    ['伪王为什么突然回血','漏掉治疗强化会给伪王回血，坦克强化会给它护盾，输出强化会伤到自己。','回血|护盾|治疗|血量|加血|套盾']
  ]);
  add('nt_dragon',['黑龙四塔还差一束光','黑龙的龙心只有十五秒，记得留爆发'],[
    ['永夜黑龙流程是什么','弩破颚鳞，借墙避息。分队逆风拉索，再截四束晨光，留爆发打龙心。','流程|顺序|开荒|注意什么'],
    ['永夜黑龙怎么破鳞','等准星进金槽再点发弩。每轮两发，左右颚鳞都击碎并且打到七成血后才能折翼。','颚鳞|破鳞|龙鳞|弩|一阶段|第一阶段|七成|70%'],
    ['黑龙吐息怎么躲','跑到任意一侧的断墙后等龙息结束。刚打碎的颚鳞能让同侧掩体更大。','龙息|吐息|喷火|吐火|断墙|避息'],
    ['黑龙折翼怎么过','断桥后一边五人，到本侧绞索逆风推摇杆，维持两侧绳力。风向会反转。折翼并压到 35% 血后转阶段。','折翼|龙翼|翅膀|合光|分队|绞索|绳力|风向|二阶段|第二阶段|35%'],
    ['黑龙四塔为什么灭团','45 秒内接满四束光并压到 10% 血。追第二、四束，漏了看补接提示。英雄前四束全接会让龙心额外易伤 15%。','四塔|钟|接光|晨光|三阶段|第三阶段|胸甲|10%|一成血'],
    ['黑龙的龙心怎么打','龙心露出来只有十五秒，提前把爆发留好，最后一束光接完别急着交。','龙心|心脏|爆发|四阶段|末阶段|狂暴|收尾|最后|15秒|十五秒'],
    ['黑龙引光时治疗怎么站','轮到自己也要追移动的晨光。每次接完准备群疗，龙心前尽量抬满全队。','治疗|奶|血盾']
  ]);

  // 优先完整名称，避免把鲲鹏识别成鲲。多首领战按同一个进度键算。
  const short = {
    golem:['碎星巨象','巨像'],qinpi:['双禽','钦丕','鵕鸟'],jiuweihu:['九尾狐','青丘妖狐'],
    kui:['流波雷兽','夔牛'],daxie:['巨蟹','大螃蟹'],kun:['归墟巨鲲','巨鲲'],
    t_fei:['疫主'],t_tuo:['小鼍','鼍鼓'],t_lei:['双首齐啄'],t_hundun:['混沌'],t_yong:['大旱之颙'],
    tq_chen:['三祝','潮祝','腥祝','沉祝'],tq_ge:['烬甲叔戈'],
    nt_gargoyle:['石像鬼','双生石翼'],nt_wolf:['狼王'],nt_count:['伯爵','蔷薇石棺'],
    nt_witch:['女巫'],nt_rider:['骑士之首'],nt_siren:['女妖'],nt_king:['伪王'],nt_dragon:['黑龙']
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
    [/龙心|颚鳞|四塔缺光|折翼|第十三响|两翼合光|避息/,'nt_dragon'],
    [/红心.*石棺|石棺.*红心|真假石棺/,'nt_count'],
    [/回奏|倒奏|漏音失声/,'nt_siren'],[/斩令|窃星棋局|王冠反噬/,'nt_king'],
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
function khChatParty({W,chn,x,dg,pool,now,target}){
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
  const L=old&&old.dg===dg&&old.ix===ix?old:{owner:CH,guild:chn==='g'?CH.guild:null,chn,dg,ix,ids:[],roles:[]};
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
  const why=dgWhy(L.dg);
  if(why||!dgOpen())return khChatNotice(chn,why||'先完成寻找遗迹入口的任务。');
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
    Object.assign(SOC,{q:[],gOn:null,run:null,lfg:null,brag:'',fresh:{},introT:0,partyNotice:null,pollT:0,nextW:0,nextG:0});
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
  let j=qa.findIndex(a=>a[2]&&new RegExp(a[2]).test(specific));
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
    const xp=b?crewRaidXP(p,b):0;
    if(asked&&a?.last?.id!==asked)return say(xp?'咱俩练过'+khTalkName(b)+'，我的熟练度 '+xp+'/8。':'我没记到咱俩一起打过'+khTalkName(b)+'。');
    const together=a?.runs?'咱俩一起通了 '+a.runs+' 次副本。':'';
    if(a?.last)return say(together+'上次一起打'+khTalkName(b)+(a.last.win?'，过了！':'，没过。')+(xp?'我的熟练度 '+xp+'/8。':''),{boss:b,j:-1});
    if(a?.complete)return say(together+'上次打的是'+DUNGEON[a.complete].n+'，我负责'+ROLE_N[a.role]+'。');
    if(xp)return say('咱们练过'+khTalkName(b)+'，熟练度 '+xp+'/8。');
    const old=CH.crewMem?.[p.n]?.n;
    if(old)return say('之前一起打完过 '+old+' 趟，具体那场记不清了。');
    return say('还没记到一起通关的记录，有空一起打一次？');
  }
  if(/公会|入会|加会/.test(x)){
    const g=socGuildOf(p);return say(g?.me?'我们都在「'+g.n+'」呀。':g?'我已经在「'+g.n+'」了。':'还没入会。点我的头像可以邀请我。');
  }
  if(/职业|几级|等级|专精|天赋|什么系|你玩|你是|能奶|能坦|位置|职责/.test(x)){
    const sp=botTree(p.c,p.n),tree=TREE[p.c][sp],jobs=[...new Set(TREE[p.c].map(t=>ROLE_N[t.role||'dps']))];
    return say('我是 '+socLv(W,p,now)+' 级'+clsN(p.c)+'，平时玩'+tree.n+'，可以打'+jobs.join('、')+'。')
  }
  if(/谢/.test(x))return say(type==='lurk'?'嗯。':type==='help'?'别客气，卡在哪一招再问我。':'没事，下次一起。');
  const line=({help:'在呢，哪位首领卡住了？',lurk:'在。你说。',chat:'来啦，聊配装还是聊打法？',show:'想看我这身装备？',vet:'在。问打法的话，告诉我首领名字。',moan:'在，刚想喘口气。',trade:'在啊，想问哪件装备？',new:'在！刚来没多久，请多关照。',chill:'在呢，慢慢来，不着急。'})[type];
  return say(a?.complete&&/你好|在吗|好久/.test(x)?'还记得咱们一起通的'+DUNGEON[a.complete].n+'，下次再约。':line||'在呢，你说。')
}

