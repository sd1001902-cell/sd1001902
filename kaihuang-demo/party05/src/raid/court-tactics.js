// 王庭沿途战斗。所有状态保存在本场敌群或单位上，不带进首领战。
// 目标选择不改动手动点选。两名坦克分别照看头领和漏网守军，优先处理威胁治疗的目标。
function ntColumnLoose(g,u,foes){
  let best,mark=-1;
  for(const e of foes){
    if(!e.courtKey||hasBuff(e,'taunt')||g.t-e.combatT<.45)continue;
    const victim=g.byId[e.target];
    if(!victim?.alive||isTank(g,victim))continue;
    const score=(victim.role==='heal'?5:1)+(e.courtElite?3:0)-dist(e,u)/730;
    if(score>mark){mark=score;best=e}
  }
  return best
}
function ntColumnAim(g,u,foes,tg){
  if(!foes.some(f=>f.courtKey))return tg;
  const tank=isTank(g,u),main=g.tanks.find(t=>t.alive);
  if(tank){
    const lost=ntColumnLoose(g,u,foes);
    if(lost)return lost;
    if(u===main){
      const leader=foes.find(e=>e.courtElite);
      if(leader)return leader;
    }else{
      const second=foes.find(e=>e.courtKey&&e.id!==main?.target&&!e.courtElite&&e.target===u.id);
      if(second)return second
    }
  }
  let top=-Infinity;
  for(const f of foes){
    const kind=f.def.chant?.key, casting=f.bc?.intr;
    const priority=(kind==='raise'?9:kind==='copy'?8:kind==='heal'?7:kind==='horn'||kind==='rally'?6:
      f.mob==='nt_crossbow'||f.mob==='nt_shade'?4:f.def.prio||1);
    const score=priority+(casting?4:0)+(f.hp<f.hpMax*.16?2:0)-(f.bc?.ab?.eff==='ntReflect'?10:0)
      -(f.courtElite&&f.courtElite!=='workshop'&&f.courtElite!=='crypt'?1:0);
    if(score>top){tg=f;top=score}
  }
  return tg
}
function ntColumnInterrupt(g,u,I,e,fr){
  // 优先把近战打断留在近战范围内使用。没能赶上时，留一个远程作后备。
  if(!ksReadyKick(u,e))return null;
  if(u===g.player)return fr>=(I.who==='player'?.36:.91)?e:null;
  const xp=khPartyFamiliarity(g,u);
  if(I.who==='player')return xp>=8&&fr>=.85?e:null;
  if(I.postLead===undefined){
    const choices=g.party.filter(p=>p!==g.player&&p.alive&&ksReadyKick(p,e)).sort((a,b)=>
      Number(SK[INTR_SK[b.cls]].range==='melee')-Number(SK[INTR_SK[a.cls]].range==='melee')||dist(a,e)-dist(b,e));
    I.postLead=choices[0]?.id||0;
  }
  const ready=u.id===I.postLead ? .34+.025*(12-xp) : xp>=7 ? .76 : .89;
  return fr>=ready ? e : null;
}
function ntColumnGuard(g,u,foes){
  if(u.stun>0||u.dash||u.cast||u.kb||u.queue||!isTank(g,u))return;
  const id=TANK_TAUNT[u.cls];
  if(!id||!u.sk.includes(id)||u.cds[id]>0)return;
  const lost=ntColumnLoose(g,u,foes);
  if(!lost||dist(lost,u)-lost.r>SK[id].range)return;
  const old=u.target;
  u.target=lost.id;castSk(g,u,id);u.target=old;
}
// 每个读条分开预警和结算。驱散、群晕、减伤、脱战与伤害都走通用战斗内核。
function ntPostWarning(g,e,text,delay,fn){
  const t=g.t+delay;
  e.postJob={t,text,fn};
  ntLifeNotice(g,text)
}
function ntPostHit(g,e,u,k,name){
  if(u?.alive&&g.state==='play')raidHit(g,e,u,(g.heroic?1.11:1)*k,name)
}
function ntPostLine(g,e,p,angle,name,width=90,delay=2){
  addZone(g,{kind:'line',n:name,x:e.x,y:e.y,a:datan2(p.y-e.y,p.x-e.x)+angle,len:630,w:width,
    t:delay,dmg:Math.round(g.party.find(v=>!isTank(g,v)).hpMax*(g.heroic?.65:.54)),s:e.id,courtShot:1})
}
function ntPostZone(g,e,p,r,name,delay=2.05){
  return addZone(g,{kind:'circle',x:p.x,y:p.y,n:name,r,t:delay,dmg:Math.round(p.hpMax*(g.heroic?.64:.53)),s:e.id,courtShot:1})
}
// 两名重甲头领的重锤会留下两次余劲，打晕头领可以中止后续攻击。
function ntPostHammer(g,e,state,tank,k,name){
  ntPostHit(g,e,tank,k,name);
  state.recoil={u:tank,at:g.t+1.65,n:2};
}
function ntPostSkill(g,e,state,alive){
  const id=e.pk.life,team=g.party.filter(u=>u.alive);
  if(!team.length)return;
  const tank=g.byId[e.target]?.alive?g.byId[e.target]:team[0];
  const ranged=team.filter(u=>!isTank(g,u)).sort((a,b)=>dist(b,e)-dist(a,e));
  const other=ranged[state.count%Math.max(1,ranged.length)]||tank;
  const line=(p,a,n,w,t)=>ntPostLine(g,e,p,a,n,w,t);
  const warn=(s,d,f)=>ntPostWarning(g,e,s,d,f);
  const splash=(pct,n)=>{for(const u of team)ntPostHit(g,e,u,pct,n)};
  if(e.pk.courtKind==='pack'){
    // 普通小队由当前领队发令。打掉领队能取消未出的指令，新领队须重新集结。
    if(['tower','hedge','patrol','optics'].includes(id)){
      for(const [i,v] of alive.slice(0,2).entries())ntPostLine(g,v,ranged[i]||tank,0,'交叉射击',99,2+i*.35);
      warn('交叉射击 · 离开箭道，保护后排',2.55,()=>ntPostHit(g,e,other,.46,'穿心箭'));
    }else if(['choir','cellar','undead','nest'].includes(id)){
      ntPostZone(g,e,other,96,'疫尘',2.7);
      warn('疫尘 · 散开，准备抬团血',2,()=>splash(.32+.055*Math.min(3,alive.filter(v=>v.alive).length),'疫尘爆发'));
    }else if(['snare','squire','hunt'].includes(id)){
      ntPostZone(g,e,other,88,'伏击',2.2);
      warn('猎群夹击 · 远离伏击，照顾坦克',2.45,()=>ntPostHit(g,e,tank,.50+.07*Math.min(2,alive.filter(v=>v.alive&&v!==e).length),'裂甲撕咬'));
    }else{
      warn('蓄力破盾 · 控住领队或开减伤',2.35,()=>ntPostHit(g,e,tank,.69,'破盾突击'));
    }
    return
  }
  switch(id){
    case 'marshal':{
      // 弩手在场会补射两翼。正面破盾重击按蓄力时的目标结算，坦克能提前减伤。
      for(const f of alive)if(f.mob==='nt_crossbow'){ntPostLine(g,f,other,0,'断桥穿甲箭');ntPostLine(g,f,tank,0,'断桥穿甲箭')}
      warn('断桥督军 · 护坦，晕断连锤',2.4,()=>ntPostHammer(g,e,state,tank,.72,'碎盾重锤'));
      break;
    }
    case 'camp':{
      // 狼群越多，围猎附带的流血越重。先杀幼狼能控制团队压力。
      const wolves=alive.filter(f=>f.mob==='nt_whelp');
      for(const [i,w] of wolves.entries())ntPostLine(g,w,ranged[i]||tank,0,'围猎扑杀',100,1.9+i*.23);
      warn('逐月围猎 · 先杀幼狼，避开扑击',2.55,()=>{
        splash(.29+.103*wolves.filter(w=>w.alive).length,'群狼长嗥');
      });
      break;
    }
    case 'vicar':{
      // 记录落点，不能再以施法者或移动后的队员位置代替酒池。
      const pools=ranged.slice(0,2).map(u=>ntPostZone(g,e,u,102,'血宴酒池',2.1));
      warn('血窖 · 离开酒池，被吞噬的血会治疗勋爵',2.1,()=>{
        const pre=e.hp;
        for(const u of team)if(u.alive&&pools.some(z=>inZone(z,u.x,u.y,0))){
          const amount=dealDmg(g,e,u,u.hpMax*.29,{raw:1,khN:'血窖汲取'});
          if(amount>0)e.hp=Math.min(e.hpMax,pre+Math.round(e.hpMax*.015),e.hp+Math.min(amount*1.6,Math.round(e.hpMax*.005)))
        }
        if(e.hp>pre)ev(g,{k:'mheal',t:e.id,v:e.hp-pre})
      });break
    }
    case 'workshop':
      line(other,-.25,'折光',83,2.15);line(other,.25,'折光',83,2.15);
      line(other,0,'镜像追射',90,3.3);
      warn('折光 · 先躲两侧，再离开中央',2.3,()=>splash(.32,'碎镜震荡'));break;
    case 'crypt':{
      const fallen=alive.filter(u=>u.mob==='nt_fallen');
      for(const v of fallen)ntPostZone(g,e,v,100,'亡兵殉葬',2.25);
      warn('安息堂 · 打断复生，清掉亡兵',2.45,()=>{
        const n=fallen.filter(v=>v.alive).length;
        splash(.36+.11*Math.min(3,n),'招魂挽歌')
      });break
    }
    case 'warden':
      // 正面斩击锁定后不再转向。半血后多一道横斩，坦克重击仍需照看。
      line(tank,0,'断头斩',140,2.1);
      if(e.hp<e.hpMax*.5)line(other,0,'追刑',118,3.65);
      warn('执刑官 · 躲斩击，晕断连锤',2.85,()=>ntPostHammer(g,e,state,tank,.78,'处决重锤'));break;
    case 'checkpoint':
      if(g.ntLife.flags.alarm||!g.ntLife.flags.rescued)line(other,0,'商路齐射',120);
      else{state.rescued=true;state.next=Infinity;return}
      line(tank,0,'商路齐射',120);break;
    case 'barracks':{
      // 军旗随教官移动，进入其近身半径可以夺旗；在远处拖打会给巡骑留出支援窗口。
      warn('军营夺旗 · 贴近教官，至少两人压住军旗',3,()=>{
        if(team.filter(v=>v.alive&&dist(v,e)<142).length>=2){
          state.broken=g.t+9;ntLifeNotice(g,'军旗失守 · 守军易伤 9 秒',1);
        }else{splash(.45,'军旗鼓舞');ntLifeReinforce(g,'patrol')}
      });break
    }
    case 'palace':{
      // 禁卫连盾会保护祭司。优先分离双卫或打断治疗。
      for(const f of alive)if(f.mob==='nt_sentinel')ntPostLine(g,f,tank,0,'禁卫方阵',110,2.4);
      warn('王宫破阵 · 禁卫相邻时优先击破盾牌',2.45,()=>{
        const sent=alive.filter(v=>v.alive&&v.mob==='nt_sentinel');
        if(sent.length>=2&&dist(sent[0],sent[1])<190)splash(.48,'合盾震击')
        else if(sent.length){state.broken=g.t+9;ntLifeNotice(g,'阵型已破 · 守军易伤 9 秒',1)}
      });break
    }
  }
}
function ntCourtSkirmish(g){
  if(!g.courtMarch||g.seal||g.night||g.state!=='play')return;
  for(const pk of g.courtMarch.post){

    const group=g.ntLife.groups[pk.life];
    if(!group)continue;
    const e=group.find(v=>v.alive&&v.combat&&v.courtKey);
    if(!e)continue;
    if(pk.courtKind==='elite'&&!e.courtElite)continue;
    if(!pk.drill||pk.drill.owner!==e.id||pk.drill.pull!==e.combatT){
      pk.drill={owner:e.id,pull:e.combatT,next:g.t+7.25,count:0};
      e.postJob=null
    }
    const drill=pk.drill;
    if(drill.recoil){
      const h=drill.recoil;
      if(e.stun>0||e.reset||!h.u.alive)drill.recoil=null;
      else if(g.t>=h.at){
        ntPostHit(g,e,h.u,.46,'重锤余劲');
        if(!--h.n)drill.recoil=null;else h.at=g.t+1.65
      }
    }
    if(e.postJob&&e.postJob.t<=g.t){
      const fn=e.postJob.fn;e.postJob=null;
      if(!e.reset&&!(e.stun>0))fn()
    }
    if(g.t<drill.next||e.stun>0||e.postJob||e.bc||e.reset)continue;
    ntPostSkill(g,e,drill,group.filter(v=>v.alive&&v.combat));
    drill.count++;if(Number.isFinite(drill.next))drill.next=g.t+(e.hp<e.hpMax*.45?12.4:16.5);
  }
}
function ntPostDefense(g,e){
  const pk=e.pk;
  if(pk?.drill?.broken>g.t)return 1.28;
  if(pk?.life==='palace'&&e.mob==='nt_chaplain'){
    const a=g.ntLife.groups.palace?.filter(v=>v.alive&&v.mob==='nt_sentinel');
    if(a?.length>=2&&dist(a[0],a[1])<190)return .32;
  }
  return 1
}

// 只计算王庭守军与前七王的破甲收益。先扣掉常规装等已经给过的强度，取更高者，
// 防止重复叠乘。高过护甲档位后穿透的边际收益趋缓，属性、套装和通用压制继续成长。
// 只看出手者实穿。不改面板、治疗、黑龙和任何敌人的生命、阶段门槛或时间。
function ntCourtPierce(il,heroic,post=false){
  const ref=KH_RAID_GEAR.night[1]+(heroic?KH_HERO_IL_BONUS:0),gap=(il||0)-ref;
  if(gap<=0)return 1;
  const base=khRaidGrowth('night',ref).power;
  // 只调整沿途守军的额外穿透。原始装等、面板与首领穿透保持不变。
  // 守军的常规加成和穿透合并为一档递增收益，超过折点仍保留面板成长。
  const power=khRaidGrowth('night',il).power;
  if(post)return base*(1+Math.min(.25,.19*gap))/power;
  return Math.max(1,base*(1+Math.min(.52,.19*gap))/power)
}
function ntCourtPower(g,src,tg,o){
  if(!g.courtMarch||g.night?.drake||g.night?.type==='nt_dragon'||!src||src.team!==0||tg.team!==1||o.khEcho||o.t2r||o.khReflected)return 1;
  if(!tg.courtKey&&(!g.night||g.night.type==='nt_dragon'||!g.night.court))return 1;
  const il=src.gear?.il||src.il;
  if(!il)return 1;
  if(src.postIL!==il||src.postHard!==g.heroic){
    src.postIL=il;src.postHard=g.heroic;src.postPierce=ntCourtPierce(il,g.heroic);src.postGuardPierce=ntCourtPierce(il,g.heroic,true);
  }
  return tg.courtKey?src.postGuardPierce:src.postPierce
}

// 与首领条分时显示。短读条优先于行军信息，军旗以实际判定半径投影。
function ntCourtStrip(c,g){
  let next,active=0;
  for(const e of g.units){
    if(!e.courtKey||!e.alive||!e.combat)continue;
    active++;
    if(e.postJob&&(!next||e.postJob.t<next.postJob.t))next=e;
  }
  if(!active)return;
  c.save();
  if(next?.pk.life==='barracks'){
    const [x,y]=W2S(next.x,next.y),r=142*VIEW.z;
    const num=g.party.filter(u=>u.alive&&dist(u,next)<142).length;
    c.beginPath();c.ellipse(x,y,r,r*KY,0,0,TAU);
    c.strokeStyle=num>=2?'#69ffd2':'#ffc457';c.lineWidth=2;c.stroke();
    txt(c,'夺旗 '+num+'/2',x,y-r*KY-4,'700 11px '+FONT,c.strokeStyle,'center',2);
  }
  if(!FX.banner){
    const text=next?next.postJob.text+'  '+Math.max(0,next.postJob.t-g.t).toFixed(1)+'s':
      '交战 '+active+' 人  ·  具名精英 '+(g.courtProgress?.elite?.size||0)+'/6  ·  '+({careful:'稳扎稳打',standard:'常规推进',bold:'激进推进'}[g.courtPace]||'常规推进');
    c.font='600 12px '+FONT;
    khRaidNote(c,text,41+(HUD.stH||0),next?'#ffe093':'#e4d4b7');
  }
  c.restore()
}
