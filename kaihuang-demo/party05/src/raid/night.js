/* 永夜王庭。地形、召唤物、读条和队员的动作共享战斗时钟。
   战区自行调度多个技能。cast 只描述当前需要避让的读条，不暂停首领常规 AI。 */
// 王庭路线和黑龙四阶段重做后，普通和英雄的远征手记各重显一次。
const NT_HERO_GUIDE='10',NT_GUIDE='9';
// 集合石开战、开荒册与收藏页共用同一套英雄职责提示。
const NT_HERO_DUTIES={
  t_fei:['稳住朝向，给队友留下清障通道','瘟风前进绿地，预留群疗','带疫云清枯地，瘟风回绿地'],
  t_taowu:['换坦接碎骨，调整距离轮换蓝金桩','凶顽四人脱印，碎骨护坦','拉红后转火铁链，蓝护坦金护团'],
  t_tuo:['守场心跟拍，回巢时拉开小鼍','红鼓保坦，三叠前铺盾','跟鼓点踩扇区，回巢先打最快的小鼍'],
  t_qiongqi:['被扑时嘲讽，腾空接住狡','没吃肉就分摊，缺员先补血','腾空杀狡，分摊缺人补杀追兵'],
  t_lei:['交剪双坦合接，齐啄别走散','风切前预铺，落地救岛外队友','看落点人数，压金羽后躲羽烬'],
  t_hundun:['开眼前副坦贴近，开眼后嘲讽','嗅血抬过七成，连窍留群疗','选边配对眼耳、鼻口，异窍连躲两招'],
  t_yong:['烈日引离水泉，锁定后横移','优先高焦渴，主坦缺水先送','每轮凑够七份水，自号停读条'],
  t_taotie:['强吞后副坦接手，踩金印撑颚','内外隔绝，入腹前抬血','腹内破胃结，外场断蚀骨涌酸'],
  nt_gargoyle:['双坦分拉，撞偏就拆甲，半血避余震','照看双坦，半血后躲碎岩余震','锁线侧闪再躲余震，撞偏速拆甲'],
  nt_wolf:['副坦接幼狼，猎索压不住幼狼合嚎','追猎前把血痕目标抬到八成血','被追者穿索跑远，其他人抢杀幼狼'],
  nt_count:['撕裂两层换坦，远离外圈血池','越过金线排池，盛宴逐次加重','越过金线排池，断虹吸，杀回巢血蝠'],
  nt_witch:['避开光路，金镜没破就打断回响','守住反伤血线，回响前抬血','引光穿金镜，双镜先转火无甲化身'],
  nt_rider:['躲开亮道，跟骑过桥，落马后接住亡兵','过桥时跟紧骑士，墓园里躲锁魂、照看坦克','横移躲冲锋，松开摇杆跟骑，落马后先清亡兵'],
  nt_siren:['打断祷词，半血后跟青圈拉修女','抬血过半，第二次伤害后跟圈走','杀修女，半血后跟圈扛住至少三次'],
  nt_king:['把伪王拖离影卫，拖近会加快献星','治疗技能被偷会让伪王回血，盯紧影卫','先亲自选中影卫，再打断、控制或击杀它'],
  nt_dragon:['引爪护柱，两层换坦，重咬前开减伤','焚血前开减伤，留群疗应对咆哮余震','转火龙爪救人，跟光 1.5 秒再躲余焰，留爆发打龙心']
};
const KH_RELAY_DUTIES={
  tq_xiqu:["拉正朝向，挑角后副坦接手","主震前铺盾，保住原坦","引冲锋撞树，锁线再侧移"],
  tq_kunpeng:["冰潮时两坦拉开145码","换翼后补两坦，留群疗给冰潮","金线同翼，青线分翼，先处理连线"],
  tq_xiangliu:["巨口朝外，齐发前开减伤","主坦守四成，失守补到七成","转火金色蛇头，再踩断颈"],
  tq_chen:["双坦145码，分拉两祝300码","分开照顾两坦，染血改群疗","先潮祝再腥祝，回流离坛"],
  tq_zhurong:["炎吐对熔核，沸腾前开盾","焚心到八成，坦克失守补到七成","借火铸兵，及时打断焚天"],
  tq_ge:["圈外护旗，双坦靠拢接斩","先保决斗者，合接前稳住双坦","上弩车破甲，决斗圈外护旗"],
  tq_chiyou:["绕到背后喝断，归阵换坦","盯住被追的人，归阵前护住原坦","夺兵溜住他，喝断就捅背"],
  tq_gonggong:["少层接柱，双坦贴近分伤","护住接柱坦，倒灌进圈","四人倒灌，先躲涡再补位"],
  nt_gargoyle:["双坦分拉，夹击时拉开110码","分开照顾双坦，碎岩前抬团血","侧闪后集合，撞偏先拆甲"],
  nt_wolf:["接住幼狼，反扑时换坦","追猎目标抬过八成，换坦保原坦","月痕离群避旧印，优先打幼狼"],
  nt_count:["两层换坦，远离血池","接两滴者抬至八成止血","血池排到金线外，接住自己那两滴血"],
  nt_witch:["镜子出来就拉远女巫，两坦合接反刺","盯住反伤，双坦合接前预铺","踩齐地上三片镜片，另两人守镜心"],
  nt_rider:["落马接兵，回斩换坦","先避封路，再保两坦","跟骑过桥，落马清兵，连躲两道"],
  nt_siren:["打断祷词，断音前开减伤","原坦抬过半血，留群疗给接唱","先杀修女，四人跟住领唱"],
  nt_king:["远离影卫，截星换坦","先稳原坦，留意被偷的治疗","选中影卫再打断，漏截星火进圈补位"],
  nt_dragon:["引爪护柱，两层换坦，分桥各守一边","保原坦，接光可选守护缓解咆哮","破爪救人，单坦三人合挡，留爆发打龙心"],
};
function khDutyNotes(id,heroic){
  if(heroic&&KH_RELAY_DUTIES[id])return KH_RELAY_DUTIES[id];
  return (heroic&&NT_HERO_DUTIES[id])||KH_DUTIES[id];
}
DG_TALK.night=2.25;
DG_TALD.night=[1.1,1.30];
// 坦克、治疗由玩家负责时，六个输出皆为 AI，补偿少一名手动爆发的差距。
const NT_HEART={dps:1.34,tank:1.60,heal:1.49};
const NT_PERFECT_BONUS=15;
const NT_CLOCK={
  nt_gargoyle:['双生石像鬼', 8,23,.215],
  nt_wolf:['蚀月狼王', 10,22,.235],
  nt_count:['猩红伯爵', 13,24,.255],
  nt_witch:['镜中女巫', 9,22,.275],
  nt_rider:['无头骑士', 8,24,.295],
  nt_siren:['唱诗女妖', 10,21,.25],
  nt_king:['窃星伪王', 25,25,.34],
  nt_dragon:['永夜黑龙', 6,16,.172]
};

// 每位首领独立注册。只改本场时钟，不替换共享模板及未启用的王庭战区。
const NT_PLANS=Object.create(null);
function ntPlan(id,o){
  NT_PLANS[id]=o;
  const area=o.area, start=area.start;
  area.start=(g,b,n)=>{
    if(o.remove)b.abil=b.abil.filter(ab=>!o.remove.includes(ab.a.n));
    start(g,b,n);
  };
  NT_HERO_DUTIES[id]=o.notes;
  const review={nt_siren:"hush",nt_rider:"chase",nt_wolf:"ring",nt_witch:"mirror",nt_count:"sip",nt_king:"king"}[id];
  if(review)KH_REVIEW[review]=o.fault;
  NT_TERROR.MOVES[id]=o.terror?.slice()||[];
  if(id==='nt_rider')NT_TERROR.MOVES[id].push('rideVolley','rideCross','rideBack');
  khPlan(id,o);
  const guide=SOC_MECH[id];
  for(const key of NT_TERROR.MOVES[id]){
    const name=NT_TERROR.NAME[key];
    guide.qa.unshift([name+'怎么躲',name+'，'+NT_TERROR.REVIEW[key][1]+'。',name])
  }
  // 具名匹配会遍历八个首领。通用词「躲、坦克、治疗」不能抢走后面的首领。
  guide.moves=guide.qa.slice(0,NT_TERROR.MOVES[id].length);
  const signature=guide.qa[guide.moves.length];signature[2]=o.name+(o.ask?'|'+o.ask:'');
  guide.moves.push(signature);
  CREW_RAID_TIPS[id]=guide.qa.map(q=>q[1]);
}
function ntWalkTo(g,u,p,r=9){
  dutyHold(u);u.mx=u.my=0;
  return moveTo(u,p.x,p.y,r)?2:1;
}
// 按事件和队员记一次反应，不能在渲染、每帧或技能冷却检查时重掷。
function ntReacts(g,u,event){
  const table=event.reacts??={};
  if(!table[u.id]){
    const d=table[u.id]={task:event,late:.22,forgot:false};
    if(u.kind==='bot')raidCrewDecision(g,u,d);
  }
  return table[u.id];
}
function ntPlanFail(g,key,msg,hard=true){
  if(hard&&g.bp)bpFail(g,g.player);
  khReviewFault(g,key);
  if(g.night){g.night.miss++;ntNote(g,false,msg)}
}
function ntPlanBrand(g,b,key){
  const n=g.night;if(!n||!b.alive)return;
  n.brand=Math.min(NT_BLOW.cap,(n.brand||0)+1);
  n.brandK=(g.heroic?NT_BLOW.heroic:NT_BLOW.normal).brand;
  ev(g,{k:'ntBrand',u:b.id,n:n.brand,faults:n.faults||0,key});
}
function ntDisk(c,p,r,col,fill,w=2){
  const [x,y]=W2S(p.x,p.y),a=r*VIEW.z;
  c.beginPath();c.ellipse(x,y,a,a*KY,0,0,TAU);
  if(fill){c.fillStyle=fill;c.fill()}
  c.lineWidth=w;c.strokeStyle=col;c.stroke();
}
function ntCanCount(id){
  const sk=SK[id];
  return !!sk&&!sk.burst&&!sk.buff&&!MOVE_SK[id]&&!sk.intr&&!/taunt|bash|counter|kick|hammer|silence/.test(id)&&(sk.gcd||sk.cast>0);
}
// 只在真实起手和正式结算时记账。拒绝施法、预按、读条中断不会让增强泄漏给下一招。
(()=>{
  const cast=castSk,release=releaseSkill,project=addProj;
  castSk=function(g,u,id,loud,basic=false){
    const n=g.night,o=n&&NT_PLANS[n.type];
    if(!o||u.team!==0)return cast(g,u,id,loud,basic);
    const blocked=o.block?.(g,u,id,loud,basic,n);
    if(blocked)return blocked;
    const r=cast(g,u,id,loud,basic);
    if(r==='ok'&&g.night===n)o.used?.(g,u,id,basic,n);
    return r;
  };
  releaseSkill=function(g,u,id,tg,basic,empowered=false){
    const n=g.night,o=n&&NT_PLANS[n.type];
    if(!o?.power||u.team!==0)return release(g,u,id,tg,basic,empowered);
    const old=n.firing;
    n.firing={src:u,k:o.power(g,u,id,basic,n)||1};
    try{return release(g,u,id,tg,basic,empowered)}
    finally{n.firing=old}
  };
  addProj=function(g,src,tg,kind,spd,data){
    const a=g.night?.firing;
    if(a&&a.src===src&&a.k!==1&&data?.dmg)data={...data,dmg:data.dmg*a.k};
    return project(g,src,tg,kind,spd,data)
  };
})();
function ntSpokenPower(g,b,s,src,tg,d){
  const m=g.night?.firing;return m&&m.src===src?d*m.k:d
}

function ntArea(id){
  if(NT_PLANS[id])return NT_PLANS[id].area;
  switch(id){
    case 'nt_gargoyle':case 'nt_wolf':return NT_BRIDGE;
    case 'nt_count':case 'nt_witch':return NT_MANOR;
    case 'nt_rider':case 'nt_siren':return NT_CHAPEL;
    case 'nt_king':case 'nt_dragon':return NT_THRONE;
  }
}
// 击杀可能发生在王庭机制结算前或后。两处清场共享同一死亡时刻，断面与尸身保留到结算。
function ntCrownFall(g){
  const n=g.night;
  if(n?.breach&&g.crownClimb?.phase==='ready'&&!g.crownFallen&&g.byId[n.b]?.alive===false)g.crownFallen={breach:n.breach,t:g.t};
}
function ntReset(g){
  const n=g.night;if(!n)return;
  ntCrownFall(g);
  const b=g.byId[n.b];
  if(b){
    ntArea(n.type)?.reset?.(g,b,n);
    b.ntPose='';
    for(const e of g.units)if(e.ntOwner===n.b&&e.alive)m7Gone(e);
  }
  for(const p of g.party)delete p.ntMuteUntil;
  g.night=null;
}
function ntMark(g,k,pos,r,title,dur,by,active=true){
  const m={kind:k,x:pos.x,y:pos.y,r,title,t0:g.t,until:g.t+dur,by:by?.id||0,active,hold:0};
  g.night.marks.push(m);return m;
}
function ntLine(g,a,b,col='#ffd477',solid=false){
  const l={x:a.x,y:a.y,ex:b.x,ey:b.y,col,solid};
  g.night.lines.push(l);return l;
}
function ntNear(b,x,y,pad=52) {
  const a=b.arena, dx=x-a.x,dy=y-a.y,d=len2(dx,dy);
  if(d>a.r-pad){x=a.x+dx*(a.r-pad)/d;y=a.y+dy*(a.r-pad)/d}
  return a.edges?ntRoomClip(a,{x,y},pad):{x,y};
}
function ntSpawn(g,b,key,p,extra){
  const q=mkMob(g,key,b.lv,p.x,p.y,Object.assign({sumBy:b.id},extra));
  q.combat=true;q.combatT=g.t;q.ntOwner=b.id;
  const tk=g.tanks.find(u=>u!==g.tank && u.alive)||g.tank;
  if(tk){q.target=tk.id;addThreat(q,tk,4500)}
  return q;
}
// 王庭一场原来要喊三四十句，没人读得完。同一句只说头两遍，成功只报一遍，之后看地上的圈、头顶的标记和状态条。
// 失误每次都说，队友复练也靠它。黑龙不走这里，保持原样。
function ntFresh(g,key,max=2){
  const n=g.night;
  if(!n||n.type==='nt_dragon')return true;
  const said=n.said??={};
  return (said[key]=(said[key]||0)+1)<=max;
}
{
  const call=khCall;
  khCall=function(g,task,text,status){
    if(status!==-1&&!ntFresh(g,task==='heroBolt'?task:text,status===1?1:2))return false;
    return call(g,task,text,status);
  };
}
function ntSay(g,text,time){
  const n=g.night;
  // 说过两遍就把位置让给状态条，倒数照走。
  n.goal=khCall(g,'night'+n.b,text)===false?'':text;n.until=time;
}
function ntNote(g,yes,text) {
  const n=g.night;
  if(yes)n.success=g.t;
  else{n.fail=g.t;n.failure||=text}
  khCall(g,'night'+n.b,text,yes?1:-1);
}
function ntWipe(g,why) {
  if(g.state!=='play')return;
  ntNote(g,false,why);
  g.night.reason=why; g.night.goal=why;
  for(const p of g.party)if(p.alive)kill(g,p,g.byId[g.night.b]);
}
// 英雄团中，玩家担任坦克或治疗时六个输出位全由队友承担，沿用原有反噬补偿。
// 玩家担任输出时，把更多伤害留给主动输出与破防爆发。猎索每道单列，提示与结算共用数值。
// 黑龙最后四塔和龙心有单独的职责补偿与限时，调整只到折翼为止。
const NT_HERO_RECOIL={
  nt_gargoyle:.68,nt_count:.88,nt_witch:.62,nt_rider:.80,
  nt_siren:.82,nt_king:.60,nt_dragon:.12
};
function ntRecoilK(g,b){
  const n=g.night;
  if(!g.heroic||b.mob==='nt_dragon'&&n.stage>=3)return 1;
  if(n?.hero!=='dps')return b.mob==='nt_dragon'?n.hero==='tank'?1:.55:1;
  return NT_HERO_RECOIL[b.mob]??1;
}
// 首领因自身招式受到的伤害只扣首领血量，不给任一队员增加仇恨、伤害统计或吸血。
function ntBacklash(g,b,pct){
  if(b.alive&&g.state==='play'&&pct>0)
    dealDmg(g,null,b,b.hpMax*(pct*ntRecoilK(g,b)),{raw:1,khEcho:1,nocrit:1,ntMirror:1});
}
function ntPulse(g,b,pct,name){
  for(const u of g.party)if(u.alive && g.state==='play')raidHit(g,b,u,pct,name);
}

// 召唤物借用已加载的原画和基础动作，始终归属本场首领，不写入掉落或周进度。
function ntMinion(g,b,key,p,base,name,extra){
  if(!MOB[key]){
    const template=MOB[base];
    MOB[key]={...template,n:name,boss:0,raid:0,art:template.art.slice()};
  }
  const e=ntSpawn(g,b,key,p,extra);
  e.def={...e.def,n:name};e.name=name;
  return e;
}
// 中改（2026-12-18）：关键失误不再分三段，预警 2.6 秒后一次重击，同时给全团叠一层永夜烙印（本场受到的伤害提高）。
// 英雄每场最多补救一两次，次数见 ntFaultCap。普通王庭同样重击、叠烙印，数值较轻，不会因失误团灭。
// 个人追击（本人被余震、折返幽骑、回斩、余焰、裂隙击中）只重击并叠烙印，不计入失误次数。
// 6.5 秒内的连锁失误只算一次。首领倒下、团灭或重开时 g.night 清空，次数和烙印一并清除。
const NT_HERO_FAULT={
  ring:['狼群破阵',.30],sip:['鲜血失守',.38],mirror:['漏收镜片',.30],
  chase:['骑士逃脱',.22],hush:['第四声',.08],
  stone:['石甲炸裂',.42],wolf:['狼群合嚎',.35],
  coffin:['鲜血失控',.38],witch:['镜阵反噬',.45],
  horse:['冲锋未挡',.46],note:['合唱失守',.42],
  king:['献星完成',.42],scale:['颚鳞未破',.37],
  bite:['三次追咬无人替挡',0],wing:['断桥坍塌',.36],bell:['晨光漏接',.34],
  rock:['碎岩余震命中',.39],returnRide:['折返幽骑命中',.44],
  slash:['回斩命中',.48],fire:['晨光余焰命中',.42],crack:['碎心裂隙命中',.48],
  terror:['压场招式失守',.40]
};
const NT_BLOW={
  normal:{hit:.9,second:1.7,floor:.62,brand:.10},
  heroic:{hit:1.3,second:2.4,floor:.82,brand:.15},
  cap:3
};
// 英雄卡点首领第二次关键失误就团灭，其余英雄首领第三次。普通王庭只重击、叠烙印，不会因失误团灭。
const NT_DEADLY=new Set(['nt_witch','nt_rider','nt_king','nt_dragon']);
const ntFaultCap=(g,n)=>!g.heroic?Infinity:NT_DEADLY.has(n.type)?2:3;
const NT_OWN_FAULT=new Set(['rock','returnRide','slash','fire','crack']);
function ntFaultWave(g,key,label){
  const n=g.night,rule=NT_HERO_FAULT[key];
  if(!n||!rule)return;
  const b=g.byId[n.b],d=g.khDuty,c=g.heroic?NT_BLOW.heroic:NT_BLOW.normal;
  if(!g.raid||!d||b?.id!==d.id||!b.alive||!b.combat||b.reset||g.state!=='play'||key!=='bite'&&(d.wave||d.waveCd>g.t))return;
  const [base,pct]=rule,own=NT_OWN_FAULT.has(key),reason=label||base;
  n.brand=Math.min(NT_BLOW.cap,(n.brand||0)+1);n.brandK=c.brand;
  if(!own)n.faults=(n.faults||0)+1;
  ev(g,{k:'ntBrand',u:b.id,n:n.brand,faults:n.faults||0,key});
  const cap=ntFaultCap(g,n);
  if(!own&&n.faults>=cap){ntWipe(g,reason+' · 第'+(cap===2?'二':'三')+'次失误，永夜吞没全团');return}
  const last=!own&&n.faults===cap-1,second=last&&cap===3;
  // 追咬已有龙牙震裂，照常记关键失误、烙印与次数上限，不再补一次重击。
  if(pct)khAftershock(g,b,reason+(last?' · 再错一次团灭':!own&&cap===3?' · 还能错一次':''),second?Math.max(c.floor,pct*c.second):last?Math.max(.6,pct*c.hit):pct*c.hit,1);
  khCall(g,'ntBrand','永夜烙印 '+n.brand+' 层 · 全团受伤 +'+Math.round(n.brand*c.brand*100)+'%'+(last?' · 再错一次团灭':''),-1);
}
// 普通和英雄王庭的玩家与队友都吃烙印，在 dealDmg 统一乘。
const ntBrandK=(g,u)=>g.night?.brand&&u.team===0?1+g.night.brand*g.night.brandK:1;
function ntResult(g,yes,text,key){
  const n=g.night;
  if(yes){n.won++;n.streak=0}
  else{
    n.miss++;n.streak++;
    if(key)khReviewFault(g,key);
    if(key!=='stone'&&key!=='wolf')ntFaultWave(g,key);
  }
  ntNote(g,yes,text);
}
function ntStart(g,b){
  if(g.rideQuest&&g.rideQuest.b!==b.id)rqReset(g);
  if(g.night)ntReset(g);
  const type=b.mob,def=NT_CLOCK[type];
  const n=g.night={type,b:b.id,t0:g.t,stage:1,title:def[0],hero:roleOf(g.player),
    goal:'',until:0,marks:[],lines:[],zones:[],cast:null,cycle:0,streak:0,
    won:0,miss:0,failure:'',success:-99,fail:-99,weak:0,armor:0,add:[],
    next:g.t+def[1],lights:0,shards:0,wing:0,final:0};
  ntArea(type).start(g,b,n);
}
function ntRest(g,e){
  const n=g.night;
  if(!n||e.id!==n.b&&e.ntOwner!==n.b)return false;
  return ntArea(n.type)?.rest?.(g,g.byId[n.b],n,e)||false;
}
function ntTarget(g,u,tg){
  const n=g.night,b=g.byId[n.b];
  if(!b?.alive)return null;
  const next=ntArea(n.type).target?.(g,b,n,u,tg);
  if(next?.alive)return next;
  return tg?.ntOwner===b.id&&!tg.alive?b:null;
}
function ntSteal(g,u,a) {
  const n=g.night;
  if(n.type!=='nt_king'||u!==g.player||!a?.info)return;
  // 只记录已消费的流派强化。用技能自身的倍率、层数和投入衡量可反噬的威力。
  const p=g.khPathState, rank=p?.rank||1;
  n.memory={name:a.info.name,skill:a.info.id,role:roleOf(u),path:u.cls+'.'+p?.ti,
    power:clamp((a.mult||1)*(.88+.12*rank)+.05*((a.stacks||1)-1),1,2.2),t:g.t};
}

function ntDamage(g,src,tg,d,o={}){
  const n=g.night,b=g.byId[n.b];
  if(!b?.alive||!d||tg!==b&&tg.ntOwner!==b.id)return d;
  const custom=ntArea(n.type).damage;
  if(custom)d=custom(g,b,n,src,tg,d,o);
  if(!(d>0)||!b.alive)return 0;
  if(tg===b&&n.type!=='nt_dragon'){
    if(n.weak>g.t&&!o.khEcho)d*=n.weakK||1.38;
    if(g.rideQuest?.b===b.id)d=rqDamage(g,b,d);
    if(n.armor>0){const absorbed=Math.min(n.armor,d);n.armor-=absorbed;d-=absorbed}
  }
  return Math.max(0,Math.round(d));
}
function ntBuddy(g,skip,side=0){
  const n=g.night;
  const pool=g.party.filter(u=>u.alive && u!==g.player && u!==skip && !(u.stun>0) &&
    (!side||n.split[side].includes(u.id)));
  return pool.find(u=>roleOf(u)==='dps'&&!CLS[u.cls]?.auto?.melee) || pool.find(u=>roleOf(u)==='dps') || pool[0];
}

function ntDuty(g,u,crew){
  const n=g.night,b=g.byId[n.b];
  if(!b?.alive||!u.alive)return 0;
  if(crew)crew.ntTask=n.cast||n;
  else{
    const dodge=NT_TERROR.duty(g,b,n,u);
    if(dodge)return dodge;
  }
  const duty=ntArea(n.type).duty?.(g,b,n,u,crew);
  if(duty)return duty;
  const m=n.cast?.orders?.[u.id];
  if(m&&!m.done){
    dutyHold(u);
    return moveTo(u,m.x,m.y,Math.max(8,m.r*.5))?2:1;
  }
  for(const z of n.zones){
    const d=dist(u,z);
    if(d>=z.r+8)continue;
    const dx=d?(u.x-z.x)/d:1,dy=d?(u.y-z.y)/d:0;
    const pos=ntNear(b,z.x+dx*(z.r+36),z.y+dy*(z.r+36),18);
    if(crew)crew.ntTask=z;
    dutyHold(u);return moveTo(u,pos.x,pos.y,6)?2:1;
  }
  return 0;
}
function ntJob(g,b,kind,dur) {
  const n=g.night;
  const j=n.cast={kind,t0:g.t,until:g.t+dur,orders:{},marks:[]};
  n.cycle++;n.until=j.until;n.goal='';
  return j;
}
function ntDrop(g) {
  const n=g.night;
  n.marks=n.marks.filter(m=>m.kind==='scar'||m.kind==='hazard'||m.kind==='head');
  n.lines.length=0;n.cast=null;n.lightId=0;n.clone=null;n.goal='';n.until=0;n.echoName='';
}
function ntHazard(g,b,p,r,title,dur=12){
  const n=g.night,z=ntMark(g,'hazard',p,r,title,dur);
  z.tick=g.t+.95;n.zones.push(z);
}
function ntZones(g,b,n){
  for(let i=n.zones.length-1;i>=0;i--){
    const z=n.zones[i];
    if(g.t>z.until){n.zones.splice(i,1);n.marks=n.marks.filter(m=>m!==z);continue}
    if(g.t>=z.tick){
      z.tick+=1;
      for(const p of g.party)if(p.alive && dist(p,z)<=z.r)raidHit(g,b,p,.12,z.title);
    }
  }
}
function ntDismiss(g,id){
  const e=g.byId[id];if(!e)return;
  if(e.alive)m7Gone(e);
  for(const p of g.party)if(p.target===id)p.target=g.night.b;
}

function ntTick(g,dt){
  const b=g.boss;
  if(!b?.alive||!b.combat||b.reset||!NT_CLOCK[b.mob]){
    if(g.night&&g.state==='play')ntReset(g);
    return;
  }
  if(g.night?.b!==b.id)ntStart(g,b);
  const n=g.night;
  if(!g.heroic&&b.enr&&g.t-b.combatT>b.def.enrage+8){
    ntWipe(g,'狂暴 · 永夜吞没全团');return;
  }
  if(n.until>0&&g.t>=n.until){n.until=0;n.goal=''}
  if(n.zones.length)ntZones(g,b,n);
  if(g.state!=='play')return;
  ntArea(n.type).tick(g,b,n,dt);
  if(g.night!==n||g.state!=='play')return;
  if(g.rideQuest?.b!==b.id||g.rideQuest.phase==='yard')NT_TERROR.tick(g,b,n);
  if(g.night!==n)return;
  for(let i=n.marks.length-1;i>=0;i--){
    if(n.marks[i].until<=g.t)n.marks.splice(i,1);
  }
}
