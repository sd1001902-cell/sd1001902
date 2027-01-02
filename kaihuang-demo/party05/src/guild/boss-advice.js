/* 首领怎么打，只写在 data/book 一处（用户 2027-01-02：问打法答的不是那回事，还教已经没有的招）。
   频道问答、队友支招、团灭复盘、开打第一句、开荒册的职责，全从那里取。以后改招只改介绍，这里不用动。 */
const khBookOf=id=>KH_BOSS_BOOK[id==='gu'?'qinpi':raidCrewId(id)]||null;
const khBookPlain=s=>String(s||'').replace(/\{([^{}]*)\}/g,'$1');
// 普通本不提英雄才有的打法，英雄本不提只对普通说的话。hero 不填是频道里随口问，按普通答。
const khBookSents=(s,hero)=>(khBookPlain(s).match(/[^。！？]+[。！？]?/g)||[]).filter(x=>hero?!/普通/.test(x):!/英雄/.test(x));
// 取开头几句，不超过 max 个字。第一句再长也给全。
function khBookLines(s,hero,max){
  const L=khBookSents(s,hero);let out=L[0]||'';
  for(const x of L.slice(1)){if(out.length+x.length>max)break;out+=x}
  return out
}
const khBookRole=(q,role,hero)=>khBookPlain(q[role])+(hero&&q[role+'H']?khBookPlain(q[role+'H']):'');
// 「总是打不过，先查这几条」拆成毛病和改法。
function khBookLose(id,hero){
  const q=khBookOf(id);if(!q)return null;
  return q.lose.map(khBookPlain).filter(s=>hero||!s.startsWith('英雄')).map(s=>{
    const k=s.indexOf('：'),fix=khBookSents(s.slice(k+1),hero).join('');
    return {why:s.slice(0,k),fix}
  }).filter(x=>x.fix)
}
const khBookMoveSay=(m,hero,max=80)=>m.n+'：'+khBookLines(m.act.join(''),hero,max);
// 招名里的每一个叫法。「拆角、拆腿、拆翅」问哪个都认得。
const khBookTokens=n=>n.replace(/[（(].*$/,'').split(/[、和]/).filter(Boolean);
const khBookRe=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
/* ---------- 问答 ---------- */
// 玩家常用、介绍里没有的叫法，对到哪一招。只补词，不写打法。
const KH_ASK_WORDS={
  badger:{啸聚:'打不动|猩猩|狌狌',追猎:'追|盯'},tusk:{冲撞:'撞|柱',震地:'金圈'},golem:{充能:'水晶|石台',扫场光束:'光',崩解:'裂片|核心'},
  bifang:{焚天:'柱',火引:'点名'},qinpi:{同命:'一起|站起来|复活',换羽:'护羽|打不动'},jiuying:{水幕:'火婴',九首连啼:'连啼|断',水火分界:'分界|站哪|烧'},
  gudiao:{掠食:'叼|抓',角羽:'羽|刺'},jiuweihu:{九尾幻身:'分身|幻|真',媚眼:'媚|迷|魅'},yayu:{不死药:'回血|药',桎梏:'锁|链',潜渊:'潜|钻|水'},
  kui:{雷环:'缺口|雷圈|顿地',雷骨:'发麻|传'},daxie:{缩壳:'反弹|反伤|软壳|停手',吐沫:'泡|困|救'},
  kun:{潮印:'金印|青印|同色|配对',涨潮:'水|退潮',归墟:'缩圈',摆尾:'尾巴|身后'},tg_dashe:{伏听:'咬|站住|不能动',循迹:'追踪|红线|点名|追我'},
  tg_longchi:{翻鳞:'鳞|打不动|伤害低|刮痧',镇龙符:'符|镇住'},tg_jiufeng:{涅槃:'活|复生|火茧|打不死|重生',九首环顾:'环顾|盯|能动',火迹:'火圈|满地'},
  nt_witch:{拾镜:'倒影(?!反刺)|影子|镜片|照镜',认真身:'真身|真假|哪个是真'},nt_count:{拦血:'血滴|接血|飞血'},
  nt_gargoyle:{俯冲:'对准|撞空|引撞|石化冲撞|拆石翼'},t_taowu:{铁链绷紧:'断链|铁链|红链'},t_tuo:{记鼓点:'鼓点|错拍'},tq_kunpeng:{坠海:'乘浪|掉海'},
  nt_rider:{断首归身:'断头|那个头|骑士的头',头身合体:'合体|碰面|碰到',魂线:'绿线|挡线|连线'},nt_siren:{哀歌:'躲哪|影子|绿影',三圈声浪:'缺口|声圈',石柱:'柱',无声祷词:'修女|打断'},
  nt_dragon:{'颚鳞、龙息':'破鳞|吐息|喷火|避息|守火柱',折翼:'翅膀|翼根|断桥|分队',晨光:'接光|四塔|胸甲|破甲','碎甲撕咬':'碎甲|重咬|换坦','灭世咆哮、焚血咆哮':'焚血|咆哮',龙心:'心脏|最后|收尾',镇压龙爪:'救人|龙爪','碎城重击、熔岩裂隙':'裂隙|裂缝'}
};
const KH_ASK_ROLE=[
  ['tank','坦克怎么站','坦克|主坦|副坦|拉怪|拉开|换坦|换T|要不要拉|怎么拉|朝向'],
  ['heal','治疗怎么看','奶|治疗|加血|抬血'],
  ['dps','输出注意什么','输出|爆发|打多少|伤害']
];
const KH_ADVICE_QA=new Map();
// 每行是 [问, 答, 认得的词]。第一行是最要紧的一句，随口问「怎么打」就答它。
function khBookQa(id,hero=false){
  const q=khBookOf(id);if(!q)return null;
  const key=id+(hero?'H':'');
  if(KH_ADVICE_QA.has(key))return KH_ADVICE_QA.get(key);
  const words=KH_ASK_WORDS[id==='gu'?'qinpi':raidCrewId(id)]||{},lose=khBookLose(id,hero);
  const moves=q.moves.map(m=>[m.n+'怎么应对',(m.only==='hero'&&!hero?'英雄才有。':'')+khBookMoveSay(m,hero||m.only==='hero'),
    [...khBookTokens(m.n).map(khBookRe),...(words[m.n]?[words[m.n]]:[])].join('|'),m]);
  const qa=[['{boss}怎么打',khBookSents(q.key,hero).join(''),''],
    ...KH_ASK_ROLE.map(([r,ask,re])=>['{boss}'+ask,khBookLines(khBookRole(q,r,hero),hero,hero?130:90),re]),
    ...lose.map(x=>['{boss}'+x.why+'怎么办',x.why+'：'+x.fix,'']),...moves];
  const plan=KH_PLANS[id];
  if(plan?.hardTip)qa.push(['{boss}的「'+plan.title+'」怎么拿',plan.hardTip,khBookRe(plan.title)+'|称号|挑战条件']);
  const out={qa,moves};
  KH_ADVICE_QA.set(key,out);
  return out
}
// 一句话问的是哪一行：先认招名，再认职责，再按字面看哪段最像，都不像就答最要紧的一句。
function khBookPick(id,x,hero=false){
  const M=khBookQa(id,hero);if(!M)return -1;
  const {qa,moves}=M,hit=(rows,f)=>{let best=null,n=0;for(const r of rows){const k=f(r);if(k>n){n=k;best=r}}return best};
  const name=hit(moves,r=>Math.max(0,...khBookTokens(r[3].n).filter(t=>x.includes(t)).map(t=>t.length)));
  if(name)return qa.indexOf(name);
  const rows=qa.slice(1),by=rows.find(r=>r[2]&&!r[3]&&new RegExp(r[2],'i').test(x))||moves.find(r=>r[2]&&new RegExp(r[2],'i').test(x));
  if(by)return qa.indexOf(by);
  const text=x.replace(new RegExp(['怎么打','怎么过','怎么办','怎么躲','怎么','如何','为什么','为啥','老是','总是','我们','有没有','机制','打法','攻略','[?？！!，,。 ]'].join('|'),'g'),' ');
  const grams=[];for(let i=0;i+1<text.length;i++){const g=text.slice(i,i+2);if(!/ /.test(g)&&!MOB[id].n.includes(g))grams.push(g)}
  // 差不多像的时候，先答「总是打不过」和招式，再轮到职责。
  const like=hit([...rows.filter(r=>!r[2]),...moves,...rows],r=>{const t=r[0]+r[1]+(r[3]?khBookPlain(r[3].see):'');return grams.filter(g=>t.includes(g)).length});
  return like?qa.indexOf(like):0
}
// 没说首领名字、只说了招名。两个首领重名的招不猜。
const khBookMoveBoss=(()=>{
  let table=null;
  return x=>{
    if(!table){
      const seen=new Map();
      for(const id in KH_BOSS_BOOK)for(const m of KH_BOSS_BOOK[id].moves)for(const t of khBookTokens(m.n))if(t.length>1)seen.set(t,seen.has(t)&&seen.get(t)!==id?'':id);
      table=[...seen].filter(([,id])=>id).sort((a,b)=>b[0].length-a[0].length)
    }
    return table.find(([t])=>x.includes(t))?.[1]||''
  }
})();
/* ---------- 团灭复盘 ---------- */
// 结算时记下的失误，去介绍里找哪一段。找不到就答「先查哪几条」的第一条。
// 左边认「先查哪几条」里的毛病，右边认招名。
const KH_FAULT_FIND={
  bolt:['英雄落雷'],interrupt:['没断|漏断'],purify:['疫潮','^疫潮$'],cloud:['疫云','疫云'],spread:['凶顽','凶顽'],split:['分摊','噬义'],gather:['坍缩'],brood:['小鼍','小鼍'],
  twin:['齐啄','齐啄'],shelter:['焚风','羽阵'],gaze:['四目','四目'],scream:['自号','自号'],ram:['触柱','触柱'],core:['熔核','^熔核$'],kindle:['焚心','焚心'],ball:['铁甲','铁甲'],
  neck:['断颈','断颈'],near:['连线','连线'],far:['连线','连线'],sea:['裂冰','坠海'],front:['正面','横扫|疫角'],gore:['抵角','抵角'],taunt:['碎骨','碎骨|碎甲撕咬'],
  stone:['撞空','俯冲'],ring:['漏守','结阵'],wolf:['群嚎','幼狼'],sip:['','拦血'],coffin:['血池','血池'],mirror:['拾镜','拾镜'],witch:['打错女巫','认真身'],
  chase:['挤在一起','骑阵|围猎|疾驰'],dirge:['站错','哀歌'],songRing:['声浪','声浪'],horse:['骑道','骑阵|围猎'],hush:['安魂|哀歌','安魂|哀歌'],note:['合唱|哀歌','合唱|哀歌'],king:['影卫','献星'],scale:['龙息','颚鳞'],breath:['龙息','颚鳞'],
  wing:['断桥','折翼'],bell:['','晨光'],prism:['','棱光'],rideVolley:['骑道','围猎|骑阵'],rideCross:['骑道','围猎|骑阵'],rideBack:['骑道','围猎|骑阵'],
  t_fei:['黑地','枯地'],t_taowu:['铁链','铁链'],t_tuo:['踩错拍子','记鼓点'],t_qiongqi:['分摊','噬义'],t_lei:['没落在羽岛','赤翅'],t_hundun:['凿窍','^凿窍'],t_yong:['焦渴','踩泉'],t_taotie:['胃结','入腹'],
  tq_xiqu:['抵角','抵角'],tq_kunpeng:['裂冰','坠海'],tq_xiangliu:['齐啸','齐啸'],tq_chen:['回流','回流'],tq_zhurong:['熔核','^熔核$'],tq_ge:['单挑','斩将'],tq_chiyou:['没捅出去','捅背'],tq_gonggong:['洪水','断柱'],
  nt_gargoyle:['撞空','俯冲'],nt_wolf:['漏守','结阵'],nt_count:['','拦血'],nt_witch:['拾镜','拾镜'],nt_rider:['挤在一起','头身合体'],nt_siren:['站错','哀歌'],nt_king:['影卫','献星']
};
function khBookFind(id,key,hero){
  const L=khBookLose(id,hero),q=khBookOf(id);if(!L?.length)return {};
  const [why,name]=KH_FAULT_FIND[key]||[khBookRe(NT_TERROR.NAME[key]||'#')];
  const row=why?L.find(x=>new RegExp(why).test(x.why)):null;
  const move=q.moves.find(m=>(hero||m.only!=='hero')&&new RegExp(name||why).test(m.n));
  return {row,move,first:L[0]}
}
// 一段话：先找毛病那条的改法，没有就照招式说，再没有就答第一条。
function khBookFix(id,key,hero){
  const {row,move,first}=khBookFind(id,key,hero);
  return row?row.fix:move?khBookMoveSay(move,hero):first?first.fix:''
}
// 队友头像卡、世界动态里只放一句：那一招怎么做的第一步。
function khBookFixShort(id,key,hero){
  const {row,move,first}=khBookFind(id,key,hero),say=s=>khBookSents(s,hero)[0]?.replace(/。$/,'')||'';
  return move?say(move.act[0]):say((row||first||{}).fix)
}
/* ---------- 开打第一句、开荒册 ---------- */
// 顺序是坦克、治疗、输出。英雄先说英雄多出来的那句，只报狂暴时间的不算。
function khDutyNotes(id,hero){
  const q=khBookOf(id);if(!q||!DUNGEON[socDgOfBoss(raidCrewId(id))]?.raid)return null;
  return ['tank','heal','dps'].map(r=>{
    const more=hero&&khBookLines(q[r+'H'],true,34);
    return (more&&!/狂暴/.test(more)?more:khBookLines(q[r],hero,34)).replace(/。$/,'')
  })
}
/* ---------- 登记到频道 ---------- */
for(const id in KH_BOSS_BOOK){
  const M=khBookQa(id),old=SOC_MECH[id]||{},raid=DUNGEON[socDgOfBoss(id)]?.raid,n=khTalkName(id);
  const qa=M.qa.map(r=>[r[0].replace('{boss}',n),r[1],r[2]]),moves=M.moves.map(r=>qa[M.qa.indexOf(r)]);
  // 五人本首领原来写好的抱怨和传闻留着，团本的改成从「总是打不过」里起头。
  SOC_MECH[id]={...old,qa,moves,c:raid||!old.c?khBookLose(id).map(x=>'打'+n+'那把，'+x.why):old.c}
}
SOC_MECH.gu=SOC_MECH.qinpi;
