// 单项停做：让指定的人在某个机制上什么都不做，别的照常。abl={m:'首领.机制',who:'me|b1|b2|crew|all'}
let ABSET=null,ABU=new Set(),ABN=0,ABT=0,ABP=false,ABX={},ABM=null;
const ABJ=(s,n)=>s?.landPlan?.cadence?.job||null;
const relayOn=(g,s)=>{const a=s?.landPlan;if(!a)return false;const q=a.cadence?.job,f=a.rupture,k=a.sky?.job;return !!(q?.relay&&!q.relay.done||f||k)};
const relayMode=(s)=>{const a=s?.landPlan;return a?.cadence?.job?.relay?.mode||a?.rupture?.r?.mode||a?.sky?.job?.mode||''};
const trial=(n,m)=>n?.court?.trial&&(!m||n.court.trial.mode===m);
const landEvent=(g,b,s)=>!!s?.landPlan?.event;
// 每条：t 停做方式（duty 站位，taunt 嘲讽，wall 减伤，focus 转火，intr 打断，cure 净化，terror 压场招，zone 躲圈，hush 限声），f 何时算在场，role 玩家该当什么
const AB={
 t_fei:{'枯地':['duty',(g,b,s,u)=>!s.purge&&!hasBuff(u,'dot')?.fei&&ydFeiCover(s,u,u.r*.5,true)],'疫云':['duty',(g,b,s,u)=>!!hasBuff(u,'dot')?.ydJob],'疫潮':['cure',(g,b,s,u)=>g.party.some(p=>hasBuff(p,'dot')?.fei),'heal'],
  '瘟风':['duty',(g,b,s,u)=>!!s.purge],'孢潮':['duty',landEvent],'腐蹄':['taunt',(g,b,s,u)=>relayOn(g,s),'tank'],'疫角':['zone',/疫角/]},
 t_taowu:{'铁链':['focus',(g,b,s,u)=>!!s.link],'拉链':['duty',(g,b,s,u)=>!!s.post&&isTank(g,u),'tank'],'碎骨':['taunt',(g,b,s,u)=>true,'tank'],'凶顽':['duty',(g,b,s,u)=>!!g.r3.spread],'铁桩回弹':['duty',landEvent],'断骨':['wall',(g,b,s,u)=>relayOn(g,s),'tank']},
 t_tuo:{'记鼓点':['duty',(g,b,s,u)=>!!s.drum],'红鼓':['wall',(g,b,s,u)=>!!s.drum,'tank'],'小鼍':['focus',(g,b,s,u)=>!!s.brood],'回鼓':['duty',landEvent],'鼓槌回扫':['taunt',(g,b,s,u)=>relayOn(g,s),'tank']},
 t_qiongqi:{'恶赏':['duty',(g,b,s,u)=>!!s.wave&&!s.wave.parties],'扑食':['taunt',(g,b,s,u)=>!!s.pounce,'tank'],'噬义':['duty',(g,b,s,u)=>!!s.wave?.parties],'换圈':['duty',(g,b,s,u)=>!!s.wave?.movers?.includes(u)],'狡':['focus',(g,b,s,u)=>!!s.chase],'嗅血':['duty',landEvent],'狩猎反扑':['taunt',(g,b,s,u)=>relayOn(g,s),'tank']},
 t_lei:{'乘风':['duty',(g,b,s,u)=>!!s.wind],'双首齐啄':['duty',(g,b,s,u)=>!!g.yd?.twin,'tank'],'羽烬':['duty',landEvent],'交剪':['duty',(g,b,s,u)=>relayOn(g,s)&&isTank(g,u),'tank']},
 t_hundun:{'凿窍':['duty',(g,b,s,u)=>!!s.dig],'怒视':['duty',(g,b,s,u)=>s.cast?.k==='eye'],'闻声':['duty',(g,b,s,u)=>s.cast?.k==='ear'],'张口':['duty',(g,b,s,u)=>s.cast?.k==='mouth'],'窍震':['duty',landEvent],'裂窍':['taunt+duty',(g,b,s,u)=>relayOn(g,s)&&isTank(g,u),'tank']},
 t_yong:{'端水':['duty',(g,b,s,u)=>!!s.wave&&!g.yd?.gaze&&!g.yd?.scream&&!s.scorch],'四目':['duty',(g,b,s,u)=>!!g.yd?.gaze],'自号':['duty',(g,b,s,u)=>!!g.yd?.scream],'烈日':['duty',(g,b,s,u)=>!!s.scorch],'蒸泉':['duty',landEvent],'烙印':['wall',(g,b,s,u)=>relayOn(g,s),'tank']},
 t_taotie:{'入腹':['duty',(g,b,s,u)=>!!s.go],'胃结':['focus',(g,b,s,u)=>!!u.belly],'涌酸':['intr',(g,b,s,u)=>!!s.belly?.acid],'撑颚':['duty',(g,b,s,u)=>s.belly?.hold?.u===u,'tank'],'反刍·鼓点':['duty',(g,b,s,u)=>!!s.drum],'反刍·乘风':['duty',(g,b,s,u)=>!!s.wind],'反刍·疫潮':['cure',(g,b,s,u)=>g.party.some(p=>hasBuff(p,'dot')?.fei),'heal'],'反刍·自号':['duty',(g,b,s,u)=>!!g.yd?.scream],'空腹震':['duty',landEvent],'咀嚼':['wall',(g,b,s,u)=>relayOn(g,s),'tank']},
 tq_xiqu:{'抵角':['duty',(g,b,s,u)=>!!s.ram],'倒树':['duty',(g,b,s,u)=>!!s.fall],'踏林':['duty',landEvent],'林海震荡':['taunt+duty',(g,b,s,u)=>relayOn(g,s)&&isTank(g,u),'tank'],'顶角':['zone',/顶角/]},
 tq_kunpeng:{'坠海':['duty',(g,b,s,u)=>!!s.dive],'碎冰溺水':['duty',(g,b,s,u)=>!!s.drift[u.id]],'连线':['duty',(g,b,s,u)=>!!s.chain],'抖翅':['duty',(g,b,s,u)=>!!s.shake],'潮汐回卷':['duty',landEvent],'断翼冰潮':['duty',(g,b,s,u)=>relayOn(g,s)&&isTank(g,u),'tank']},
 tq_xiangliu:{'封断颈':['duty',(g,b,s,u)=>s.necks.length>0&&!s.spits.some(q=>dist(u,q)<q.r+9)],'领唱':['focus',(g,b,s,u)=>!!s.song],'毒涎':['duty',(g,b,s,u)=>s.spits.some(q=>dist(u,q)<q.r+9)],'噬咬首':['duty',(g,b,s,u)=>!!s.guard&&isTank(g,u)&&u.id!==b.target,'tank'],'毒脉':['duty',landEvent],'万毒齐发':['wall',(g,b,s,u)=>relayOn(g,s),'tank']},
 tq_chen:{'回流':['duty',(g,b,s,u)=>!!s.back],'沉水':['duty',(g,b,s,u)=>!!s.deep],'染血':['red',(g,b,s,u)=>!!s.red,'heal'],'同源分拉':['council',(g,b,s,u)=>isTank(g,u),'tank'],'逆流滩':['duty',landEvent],'三坛共鸣':['duty',(g,b,s,u)=>relayOn(g,s)&&isTank(g,u),'tank'],'击杀顺序':['focus',(g,b,s,u)=>true]},
 tq_zhurong:{'熔核':['duty',(g,b,s,u)=>g.m7?.cores.length>0&&isTank(g,u)&&!(relayOn(g,s)),'tank'],'砧台':['duty',(g,b,s,u)=>s.forges.some(q=>q.ready>0)],'焚天':['intr',(g,b,s,u)=>true],'焚心':['noheal',(g,b,s,u)=>g.party.some(p=>p.m7kin),'heal'],'熔核余烬':['duty',landEvent],'熔炉沸腾':['wall',(g,b,s,u)=>relayOn(g,s),'tank']},
 tq_ge:{'斩将':['duty',(g,b,s,u)=>s.duel?.id===u.id],'铁甲弩车':['duty',(g,b,s,u)=>!!b.m7arm],'护旗':['duty',landEvent],'裂阵斩':['duty',(g,b,s,u)=>relayOn(g,s)&&isTank(g,u),'tank'],'断戟':['zone',/断戟/]},
 tq_chiyou:{'跟车':['duty',(g,b,s,u)=>!!s.fog&&s.fog.by!==u],'夺兵器':['duty',(g,b,s,u)=>s.fog?.by===u],'雾散伏兵':['duty',landEvent],'归车位':['duty',(g,b,s,u)=>!!s.cart&&!s.fog],'百兵归阵':['taunt+duty',(g,b,s,u)=>relayOn(g,s)&&isTank(g,u),'tank']},
 tq_gonggong:{'触柱':['duty',(g,b,s,u)=>!!s.ram&&isTank(g,u),'tank'],'放柱':['duty',(g,b,s,u)=>!!s.ram&&!isTank(g,u)],'水涡':['duty',(g,b,s,u)=>!!s.eddy&&dist(u,s.eddy)<s.eddy.r+8],'换边浪':['duty',(g,b,s,u)=>!!s.wave],'倒灌':['duty',landEvent],'避洪水':['duty',(g,b,s,u)=>s.count>0&&!s.ram&&!s.wave&&!s.eddy&&!s.landPlan?.event&&!relayOn(g,s)],'倒卷天河':['duty',(g,b,s,u)=>relayOn(g,s)&&isTank(g,u),'tank']},
 nt_gargoyle:{'俯冲':['duty',(g,b,s,u,n)=>n?.cast?.kind==='stone'],'碎岩共振':['duty',(g,b,s,u,n)=>n?.court?.event?.k==='stone'],'石翼风暴':['terror','stoneGale'],'石甲':['focus',(g,b,s,u,n)=>!!n?.shell],'石翼夹击':['duty',(g,b,s,u,n)=>!!trial(n,'split')&&isTank(g,u),'tank'],'双坦分拉':['duty',(g,b,s,u,n)=>isTank(g,u)&&!n?.cast&&!trial(n),'tank']},
 nt_wolf:{'结阵':['duty',(g,b,s,u,n)=>n?.cast?.kind==='ring'],'追猎':['duty',(g,b,s,u,n)=>n?.cast?.kind==='wolf'],'幼狼':['focus',(g,b,s,u,n)=>n?.pack?.some(i=>g.byId[i]?.alive)],'月痕':['duty',(g,b,s,u,n)=>n?.court?.event?.k==='wolf'],'嗜血反扑':['taunt',(g,b,s,u,n)=>!!trial(n,'swap'),'tank'],'残月旧印':['zone',/残月追猎/]},
 nt_count:{'拦血':['duty',(g,b,s,u,n)=>n?.manor?.drops?.length>0],'血池':['duty',(g,b,s,u,n)=>n?.manor?.burn?.some(a=>a.u===u)],'撕裂换坦':['taunt',(g,b,s,u,n)=>!trial(n),'tank'],'虹吸':['intr',(g,b,s,u,n)=>true],'逆流':['noheal',(g,b,s,u,n)=>n?.court?.event?.k==='blood'||n?.court?.support?.kind==='blood','heal'],'猩红追刺':['taunt',(g,b,s,u,n)=>!!trial(n,'swap'),'tank']},
 nt_witch:{'拾镜片':['duty',(g,b,s,u,n)=>n?.cast?.kind==='mirror'&&n.cast.owner===u.id],'守镜心':['duty',(g,b,s,u,n)=>n?.court?.support?.kind==='mirror'],'万镜回响':['intr',(g,b,s,u,n)=>true],'棱光':['terror','prism'],'银镜':['focus',(g,b,s,u,n)=>n?.manor?.adds?.some(a=>a.u.alive)],'镜片残像':['zone',/镜片残像/],'倒影反刺':['duty',(g,b,s,u,n)=>!!trial(n,'pair')&&isTank(g,u),'tank']},
 nt_rider:{'幽骑冲锋':['duty',(g,b,s,u,n)=>g.rideQuest?.phase==='yard'],'锁魂':['duty',(g,b,s,u,n)=>!!g.rideQuest?.danger],'亡兵':['focus',(g,b,s,u,n)=>g.rideQuest?.phase==='grave'],'亡骑横贯':['zone',/亡骑横贯|亡骑回马/],'亡骑回斩':['taunt',(g,b,s,u,n)=>!!trial(n,'swap'),'tank']},
 nt_siren:{'安魂':['hush',(g,b,s,u,n)=>n?.cast?.kind==='hush'],'合唱':['duty',(g,b,s,u,n)=>n?.cast?.kind==='note'],'修女':['focus',(g,b,s,u,n)=>n?.cast?.kind==='note'],'祷词':['intr',(g,b,s,u,n)=>true],'接唱':['duty',(g,b,s,u,n)=>n?.court?.event?.k==='song'],'断音':['noheal',(g,b,s,u,n)=>!!trial(n,'heal'),'heal']},
 nt_king:{'影卫':['duty+focus+intr',(g,b,s,u,n)=>n?.cast?.kind==='king'],'截星':['duty',(g,b,s,u,n)=>n?.court?.event?.k==='seal','tank'],'补截':['duty',(g,b,s,u,n)=>n?.court?.support?.kind==='seal'],'窃星回响':['zone',/窃星回响/],'篡位':['taunt',(g,b,s,u,n)=>!!trial(n,'swap'),'tank'],'拉离影卫':['duty',(g,b,s,u,n)=>n?.cast?.kind==='king'&&u===g.tank,'tank']},
 nt_dragon:{'引爪':['duty',(g,b,s,u,n)=>n?.drake?.bait?.by===u.id],'爪击横扫':['duty',(g,b,s,u,n)=>!!(n?.strike?.zone&&!n.strike.resolved)],'龙息':['duty',(g,b,s,u,n)=>n?.cast?.kind==='breath'],'颚鳞':['focus',(g,b,s,u,n)=>n?.cast?.kind==='scale'],'碎甲换坦':['taunt',(g,b,s,u,n)=>true,'tank'],'翼根':['focus',(g,b,s,u,n)=>n?.cast?.kind==='wing'],'拉锁链':['duty',(g,b,s,u,n)=>!!n?.breach?.chain&&n.breach.chain.by===u.id],'黑焰':['duty',(g,b,s,u,n)=>n?.drake?.fires?.some(f=>f.by===u.id)],'救人':['focus',(g,b,s,u,n)=>!!n?.drake?.grip],'接晨光':['duty',(g,b,s,u,n)=>n?.cast?.kind==='bell'],'裂隙':['zone',/裂隙|晨光余焰/]}
};
const AB_DUTY=mechDuty,AB_CAST=castSk,AB_BPT=bpTarget,AB_NTT=ntTarget,AB_INTR=wantIntr,AB_NEAR=escapeNear,AB_TD=NT_TERROR.duty,AB_HEAL=healU,AB_CURE=khLightDue;
const abHas=k=>ABM&&ABM[0].split('+').includes(k),abFn=()=>typeof ABM?.[1]==='function'?ABM[1]:()=>true;
const abHit=(g,u,k)=>{if(!ABM||!ABU.has(u.id)||!abHas(k))return false;const s=g.bp,b=s?.boss||g.byId[g.night?.b]||g.boss;if(!b?.alive||!b.combat)return false;let r=false;try{r=!!abFn()(g,b,s||{},u,g.night)}catch(e){ABX.err=String(e).slice(0,120)}if(r)ABN++;return r};
{mechDuty=function(g,u){if(ABM&&!g.skD&&abHit(g,u,'duty')){u.mx=u.my=0;return 0}return AB_DUTY.apply(this,arguments)};
 castSk=function(g,u,id){if(ABM&&u?.team===0&&ABU.has(u.id)){if(/taunt/.test(id)&&abHit(g,u,'taunt'))return 'cd';if((id==='w_wall'||id==='pl_ward'||id==='p_ward'&&false)&&abHit(g,u,'wall'))return 'cd';if((id==='p_purify'||id==='pl_light')&&abHas('cure')&&abHit(g,u,'cure'))return 'cd';if(CLS[u.cls]&&roleOf(u)==='heal'&&/^(p_mend|p_hot|p_ward|p_prayer|p_tide|p_bloom|pl_light|pl_dawn|pl_ward|p_bell)$/.test(id)&&abHas('noheal')&&abHit(g,u,'noheal'))return 'cd'}return AB_CAST.apply(this,arguments)};
 bpTarget=function(g,u,tg,foes){if(ABM&&abHit(g,u,'focus')&&!isTank(g,u)){const s=g.bp,b=s?.boss;if(s?.id==='tq_chen'){const v=s.all.filter(m7Live).sort((x,y)=>dist(x,u)-dist(y,u))[0];return v||tg}if(b?.alive)return b}return AB_BPT.apply(this,arguments)};
 ntTarget=function(g,u,tg){if(ABM&&g.night?.type==='nt_dragon'&&abHit(g,u,'focus')&&!isTank(g,u)){const b=g.byId[g.night.b];if(b?.alive)return b}return AB_NTT.apply(this,arguments)};
 wantIntr=function(g,u){if(ABM&&abHit(g,u,'intr'))return null;return AB_INTR.apply(this,arguments)};
 escapeNear=function(g,u,z){if(ABM&&abHas('zone')&&ABU.has(u.id)&&ABM[1].test(z.n||'')){ABN++;u.mx=u.my=0;return true}return AB_NEAR.apply(this,arguments)};
 NT_TERROR.duty=function(g,b,n,u){if(ABM&&abHas('terror')&&ABU.has(u.id)&&n?.tr?.list?.some(w=>w.key===ABM[1])){ABN++;return 0}return AB_TD.apply(this,arguments)};
 khLightDue=function(g,u){if(ABM&&abHas('cure')&&ABU.has(u.id))return null;return AB_CURE.apply(this,arguments)};
 const bl=NT_PLANS.nt_siren.block;NT_PLANS.nt_siren.block=function(g,u,id,loud,basic,n){if(ABM&&abHas('hush')&&ABU.has(u.id)&&n?.cast?.kind==='hush'){ABN++;return}return bl.apply(this,arguments)};
}
let ABO=null,ABTX={};
function abStart(g,b,o){ABO=o;ABTX={};
 ABM=null;ABN=0;ABT=0;ABP=false;ABX={};ABU=new Set();const a=o.abl;if(!a)return;
 const [id,k]=a.m.split('.');ABM=AB[id]?.[k];if(!ABM)throw Error('没有这个机制 '+a.m);
 const p=g.player,bots=g.party.filter(u=>u!==p),role=ABM[2],pool=role==='tank'?bots.filter(u=>isTank(g,u)):role==='heal'?bots.filter(u=>roleOf(u)==='heal'):bots.filter(u=>roleOf(u)==='dps');
 const set=a.who==='me'?[p]:a.who==='b1'?pool.slice(0,1):a.who==='b2'?pool.slice(0,2):a.who==='crew'?bots:a.who==='all'?g.party:[];
 for(const u of set)ABU.add(u.id)
}
const AB_EVK={ydRelay:e=>e.ok?'接稳':'失守',bpWipe:e=>'炸团',khShockWarning:e=>'震波',ntBrand:e=>'烙印',taunt3:()=>'嘲讽',intr:()=>'打断',khUnstopped:()=>'漏断',plagueSpread:()=>'疫气传染',m7kindleBoom:()=>'焚心炸',m7coreBoom:()=>'熔核炸',ntTerrorEnd:e=>e.bad?'压场失守':'',enrage:()=>'狂暴',danceBeat:e=>'',m7armorEnd:()=>'铁甲没破',m7ballista:()=>'破甲'};
function abEv(g,b,e){if(ABO?.tx&&e.k==='khDuty'&&(e.u===undefined||e.u===g.player.id)){const t=String(e.text||'').replace(/[\d.]+/g,'#'),q=ABTX[t]||(ABTX[t]=[0,Math.round(g.t-(b.combatT||g.t)),e.bad?-1:e.ok?1:0,String(e.text||'').slice(0,60)]);q[0]++}const f=AB_EVK[e.k];if(f){const k=f(e);if(k)ABX[k]=(ABX[k]||0)+1}}
function abTick(g,b,o){if(!ABM||typeof ABM[1]!=='function')return;const s=g.bp,n=g.night;let on=false;try{on=g.party.some(u=>u.alive&&ABM[1](g,b,s||{},u,n))}catch(e){}if(on&&!ABP)ABT++;ABP=on;if(o.kill&&!g.xk&&g.t-b.combatT>=o.kill.at){g.xk=1;const L={off:[g.tanks.find(u=>u.alive&&u.id!==b.target)],main:[g.byId[b.target]],both:g.tanks,heal1:[g.heals[0]],heals:g.heals,me:[g.player],dps3:g.party.filter(u=>u!==g.player&&roleOf(u)==='dps').slice(0,3)}[o.kill.who]||[];for(const v of L)if(v?.alive)kill(g,v,b)}}
{const t0=abTick;abTick=function(g,b,o){t0(g,b,o);if(o.kill&&!g.xk&&g.t-b.combatT>=o.kill.at){g.xk=1;const L={off:[g.tanks.find(u=>u.alive&&u.id!==b.target)],main:[g.byId[b.target]],both:g.tanks,heal1:[g.heals[0]],heals:g.heals,me:[g.player],dps3:g.party.filter(u=>u!==g.player&&roleOf(u)==='dps').slice(0,3)}[o.kill.who]||[];for(const v of L)if(v?.alive)kill(g,v,b)}}}
const abStats=(g)=>{const s=g.bp,o={};for(const k of ['front','depthStats'])if(s?.[k])Object.assign(o,s[k]);return o};
let ABF=null;
function abOut(g,b,r){return {tx:ABO?.tx?ABTX:undefined,abl:ABSET||undefined,an:ABN,at:ABT,ax:ABX,af:ABF||undefined}}

{const k1=kit;kit=function(key,c,sp){const u=k1(key,c,sp);if((key==='T3'||key==='H3')&&!/^set3/.test(u.eq.weapon)){const w='set3_'+c+'_weapon';u.eq.weapon=key==='H3'&&ITEM[w].from!=='nt_dragon'?khHeroItemId(w):w}return u}}
{const k0=kit;kit=function(key,c,sp){if(key!=='H1'&&key!=='H2')return k0(key,c,sp);const u=outfit('T'+key[1],c,sp);for(const s in u.eq){const id=khHeroItemId(u.eq[s]);if(ITEM[id])u.eq[s]=id}return u}}
// 难度量法：玩家按 err 的概率整招漏做机制（真人），其余照常打。接在 raid.js 后面
// ARG={com:{},cells:[{dg,boss,gear,heroic,cls,ti,n:[a,b],core,comt,master,err,tag}]}
loadGame();const A8=JSON.parse(ARG),DISK8=[...disk.entries()];
const clean8=()=>{disk.clear();for(const [k,v] of DISK8)disk.set(k,v);reseed(4111);loadGame();G=null};
let ERR8=0,R8=()=>0,MIS8=new WeakMap(),WHO8=null;
let SKIP=null;const kd=t=>t&&(t.kind||t.k);
{const r0=ntReacts;ntReacts=function(g,u,e){const d=r0.apply(this,arguments);if(SKIP&&u===WHO8&&SKIP.includes(kd(e))){d.forgot=true;d.late=99}return d};
 const m0=mechDuty;mechDuty=function(g,u){if(SKIP&&u===WHO8&&g.night){const n=g.night,j=n.cast,e=n.court?.event,s=n.strike;
   if(j&&SKIP.includes(kd(j))||e&&SKIP.includes(e.k)||s&&!s.resolved&&SKIP.includes(s.kind)||n.drake?.bait?.by===u.id&&SKIP.includes('bait')||n.breach?.chain?.by===u.id&&SKIP.includes('chain')){WHY8[(kd(j)||e?.k||s?.kind||'')]=1;return 0}}return m0.apply(this,arguments)}}
let WHY8={};
{const m0=mechDuty;mechDuty=function(g,u){
  if(u!==WHO8||!ERR8||!g.raid)return m0.apply(this,arguments);
  if(g.night?.drake){const n=g.night,z=n.breach,c=n.cast,st=n.strike;   // 黑龙：读条、爪击、引爪、锁链都算一招
    const q=c&&!(c.kind==='bell'&&c.light?.by!==u.id)?c:n.drake.bait?.by===u.id?n.drake.bait:st&&!st.resolved&&st.zone?st:z?.chain?.by===u.id&&!z.chain.latched?z.chain:null;
    if(q){if(!MIS8.has(q))MIS8.set(q,R8()<ERR8);if(MIS8.get(q))return 0}
    return m0.apply(this,arguments)}
  const t=raidCrewTask(g,u);
  if(t&&typeof t==='object'){if(!MIS8.has(t))MIS8.set(t,R8()<ERR8*(g.bp?.id==='tq_ge'?2:1));if(MIS8.get(t))return 0}
  return m0.apply(this,arguments)};
 const r0=ntReacts;ntReacts=function(g,u,e){const d=r0.apply(this,arguments);if(u===WHO8&&ERR8&&!d.h8){d.h8=1;if(R8()<ERR8){d.forgot=true;d.late=9}}return d}}
drivePlayer=function(g,b,o){
  const p=g.player;if(!p.alive||!b.combat)return;
  {const j=g.night?.cast;if((ERR8||SKIP)&&j?.kind==='king'&&!j.h9){j.h9=1;if(R8()<ERR8||SKIP?.includes('king'))Object.defineProperty(j,'mine',{get:()=>false,set(){}})}}
  if(['wolf','stone'].includes(g.night?.cast?.kind))dutyHold(p);
  botAI(g,p,TICK);if(g.tick%30===0&&g.khDuty)khRaidActive(g);const n=g.night;
  if(g.t-b.combatT>1&&!(p.cds[p.sk[SK_SLOTS]]>0)&&(b.mob!=='nt_dragon'||roleOf(p)==='tank'||n?.stage===1&&b.hp>b.hpMax*.86||n?.stage===4))g.input.press.push(SK_SLOTS);
  if(o.play==='still'){p.mx=p.my=0;const R=CLS[p.cls].auto?.melee?p.r+MELEE_R-6:CLS[p.cls].rng-20;if(dist(p,b)-b.r>R&&!p.cast)moveTo(p,b.x,b.y,b.r+R-4)}
  g.input.mx=p.mx;g.input.my=p.my;
};
function one8(o){ABSET=o.abl||null;
  clean8();const {dg,boss,gear,heroic=true,cls='mage',ti=2,i,master=6,core=1,comt=1,err=.12,up=0}=o;
  reseed(1000+i*37);team(dg,{heroic,gear,crewGear:o.crew||gear,cls,ti});CH.crewMem={};delete CH.khReview;
  const a=khOrangeId(cls,ti),c=khOrangeComId(cls);CH.khOrT={};
  if(core){const s=khEquipSlot(CH,ITEM[a]);CH.eq[s]=a;CH.khOrT[a]=core}if(comt){const s=khEquipSlot(CH,ITEM[c]);CH.eq[s]=c;CH.khOrT[c]=comt}
  // up：队友也带进阶橙（毕业队）
  if(up){const W=SAVE.soc;for(const m of CH.meetStone['10_0'])if(m&&!m.self){const p=khBotProfile(CH,m.id,m.n,m.c,m.r,40),k=p.key?CH.khCrewGear[p.key]:p.p.kit;k.path={core:up,common:up>1?up-1:1}}}
  if(o.cup&&!up)for(const m of CH.meetStone['10_0'])if(m&&!m.self){const p=khBotProfile(CH,m.id,m.n,m.c,m.r,40),k=p.key?CH.khCrewGear[p.key]:p.p.kit;k.path={core:o.cup,common:0}}
  const seed=45119+i*1911;reseed(seed);const g=startRaid(dg,boss,seed,{heroic,master}),b=toBoss(g,boss);
  if(o.pace)g.landPace=o.pace;R8=mkRng(seed*7+3);MIS8=new WeakMap();WHO8=g.player;ERR8=err;SKIP=o.skip||null;WHY8={};
  if(o.press!=null){for(const id of ['youdu','tianqing','night'])for(const row of KH_RAID_BALANCE[id])for(const q in row)if(Array.isArray(row[q]))row[q][3]=o.press}
  if(o.hp){b.hpMax=Math.round(b.hpMax*o.hp);b.hp=b.hpMax}const K=o.k;if(K)for(const u of g.units)if(u.khRaidTune){u.khRaidTune=[u.khRaidTune[0],u.khRaidTune[1]*K[1],u.khRaidTune[2]*K[2]];if(K[0]!==1&&boss!=='nt_dragon'){u.hpMax=Math.round(u.hpMax*K[0]);u.hp=u.hpMax}}
  abStart(g,b,o);const LH=new Map(),KB={},DT={};const D0=new Map(g.party.map(u=>[u.id,u.dmg]));pull(g,b);for(let k=0;k<60&&!b.combat;k++){tickG(g);crewEvents(g);g.ev.length=0}
  if(o.rage&&g.khDuty?.rage)g.khDuty.rage.limit*=o.rage;
  let str=[],enr=0;const DL=[];const r=battle(g,b,{play:o.play||'bot',onTick:g=>{abTick(g,b,o);if(o.ord){const k9=g.khTips?.duty===g.khDuty&&g.khDuty?khTacticChoices(g)[0]:null;if(g.x9k!==k9?.ticket){g.x9k=k9?.ticket;g.x9at=g.t+(o.ord>1?.43:.43+R8()*1.2)}if(g.x9k&&g.t>=g.x9at&&khTacticUse(g,k9)){g.x9k=null;g.x9n=(g.x9n||0)+1}}const L9=g.bp?.landPlan;if(L9)g.x9=L9.stats;if(o.offdie&&!g.xd&&g.t-b.combatT>o.offdie){g.xd=1;const v=g.tanks.find(u=>u.alive&&u!==g.player&&u.id!==b.target)||g.tanks.find(u=>u!==g.player);if(v)kill(g,v,b)}},onEv:e=>{abEv(g,b,e);if(e.k==='dmg'&&g.byId[e.t]?.team===0){const nn=e.n||g.byId[e.s]?.mob||'普攻';LH.set(e.t,nn);if(g.t-b.combatT<(o.till||999))DT[nn]=(DT[nn]||0)+e.v/g.byId[e.t].hpMax/10}if(e.k==='die'&&g.byId[e.u]?.team===0){const q=LH.get(e.u)||'?';KB[q]=(KB[q]||0)+1}if(e.k==='die'&&g.byId[e.u]?.team===0&&DL.length<4)DL.push(Math.round(g.t-b.combatT)+(e.u===g.player.id?'我':'')+roleOf(g.byId[e.u])[0]+':'+(e.n||''));if(e.k==='khShockWarning'||e.k==='bpWipe')str.push((e.reason||e.why).split(' · ')[0]+'@'+Math.round(g.t-b.combatT))}});
  return {...abOut(g,b,r),tag:o.tag||'',b:boss,h:heroic?1:0,k:cls+ti,g:gear,i,m:master,w:r.win?1:0,t:r.t,hp:r.hp,d:r.deaths,why:r.reason==='团灭'&&g.bpWhy||r.reason,s:g.bp?.strikes||0,str:str.slice(0,4),dl:DL,sk:SKIP?Object.keys(WHY8).join():undefined,f:g.night?.faults,nm:g.night?.miss,ds:g.night?.drake?.stats,lp:g.x9||undefined,xd:g.xd,on:g.x9n,cn:g.party.filter(u=>u!==g.player&&u.flags?.khOrT>=1).length,kb:o.kb?KB:undefined,dt:o.kb?Object.fromEntries(Object.entries(DT).sort((x,y)=>y[1]-x[1]).slice(0,9).map(([k,v])=>[k,+v.toFixed(2)])):undefined,cs:g.night?.court?.stats,pd:r.pdead,left:Math.round((g.khDuty?.rage?.limit||0)-r.t),dead:r.dead.length,err:r.err||undefined,nan:r.nan||undefined,cil:+avg(g.party.filter(u=>u!==g.player).map(u=>u.il||0)).toFixed(1),dps:Math.round(g.party.reduce((s,u)=>s+u.dmg-D0.get(u.id),0)/Math.max(1,r.t)),hpM:b.hpMax,up:g.party.filter(u=>u.flags?.khOrT>=2).length};
}
for(const c0 of A8.cells){const c={...A8.com,...c0},[f,e]=c.n||[0,1];for(let i=f;i<e;i++){try{out(JSON.stringify(one8({...c,i})))}catch(x){out(JSON.stringify({tag:c.tag,b:c.boss,i,abl:c.abl,fail:String(x.stack||x).slice(0,600)}))}}}
