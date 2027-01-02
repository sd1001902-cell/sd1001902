// 南境场景只提供布怪、交战对象和任务结算。所有实体在当前 G 内，由 tickG 执行。
function PineFight(d,g,K) {
  const Y=d.KY||K, P=g.player, zone=d.zone, points=DT.maps[zone].points;
  const waste=zone==='waste',scale=DT.maps[zone].scale||1;
  const index=Object.create(null),heroes=[],mobs=[],nests=[],pending=[];
  const player=hero(d.ch,d.p,true,DT.maps[zone].start),rivals=[];
  let roaming={},nextRare=0;
  const quest=d.quest;
  const clock=()=>d.state.seconds??d.t;
  // 据点、驿站、副本门口和路口都不打架。村里不用这条，怪窝本来就离得远。
  const safe=h=>!waste||quest.refuge(h)||dDist(h,points.camp)<=87||dDist(h,points.ruins)<43||
    dDist(h,points.toPine)<43||dDist(h,points.toPeach)<43||dDist(h,points.toMarsh)<36;
  const war=h=>waste&&live(h)&&!h.mob&&h.lv>=5&&!safe(h)&&
    (h===player?(d.state.truce||0)<=clock():(h.protect||0)<=d.t);
  const hostile=(h,t)=>war(h)&&war(t)&&h.fac!==t.fac;
  const duel=(h,t)=>hostile(h,t)&&clear(h,t);
  const live=a=>!!(a?.u.alive&&!a.gone);
  const member=h=>h===player||!!h?.ally;
  const clear=(a,b)=>DT.clear(zone,a,b);
  const visible=(a,b,r)=>dDist(a,b)<r&&clear(a,b);
  const memberId=id=>member(index[id]);
  let ready=false;
  function wrap(u,area,more) {
    const a={id:u.id,area,kind:u.kind,mob:u.mob,cls:u.mob?'':u.cls,fac:u.fac,race:u.race,name:u.name,elite:!!u.elite,
      enemy:!!u.mob,until:0,think:0,story:false,claim:'',...more};
    Object.defineProperty(u,'pineActor',{value:a});
    Object.defineProperties(a,{
      u:{value:u},g:{value:g},
      x:{get:()=>u.x/K},y:{get:()=>u.y/Y},max:{get:()=>u.hpMax},hp:{get:()=>u.hp},lv:{get:()=>u.lv},
      focus:{get:()=>u.target},face:{get:()=>Math.cos(u.face)<0?-1:1,set:v=>{u.face=v<0?PI:0}},
      moving:{get:()=>!!(u.moving||u.mx||u.my),set:v=>{if(!v)u.moving=u.mx=u.my=0}},
      hit:{get:()=>u.hitT>0},chase:{get:()=>u.chase},pending:{get:()=>u.target&&committed(u.target)},
      attacking:{get:()=>u.act==='atk'||u.act==='shoot'||u.act==='skill'?Math.max(.37-u.actT,0):0},
      cast:{get:()=>{const c=u.cast||u.bc;return c?{id:c.id,name:c.n||SK[c.id]?.n,t:c.dur-c.t,dur:c.dur,interruptible:!!c.intr,x:a.x,y:a.y}:null}}
    });
    index[u.id]=a;
    return a;
  }
  function hero(ch,pos,me,area) {
    const u=me?P:mkHero(g,charStats(ch),pos.x*K,pos.y*Y,false);
    const h=wrap(u,area,{ch,born:pos,peace:0});
    if(!me){
      g.party.pop(); // mkHero 默认入队，路人只有接受邀请后才占席。
      let ally=false;
      Object.defineProperty(h,'ally',{get:()=>ally,set:on=>{
        if(ally===on)return;
        ally=on;
        if(on)g.party.push(u);
        else{
          const k=g.party.indexOf(u);
          if(k>0)g.party.splice(k,1);
          if(P.ftarget===u.id)P.ftarget=0;
        }
        u.ftarget=0;
      }});
    }
    heroes.push(h);return h;
  }
  function refresh(h) {
    if(h===player)refreshHero(g,charStats(h.ch));
    else khApplyHeroStats(g,h.u,charStats(h.ch));
  }
  function stats(){
    const lv=P.lv;
    refresh(player);g.bar=d.ch.bar;
    if(P.lv>lv){P.hp=P.hpMax;if(CLS[P.cls].res.start!==0)P.res=P.resMax}
    d.p.hp=P.hp;d.p.max=P.hpMax
  }
  function untarget(h) {
    const u=h.u;
    if(u.cast?.sk?.tg==='enemy')cancelCast(g,u);
    u.target=u.pick=0;u.chase=u.queue=null;u.mx=u.my=0;
    if(u.ai)u.ai.goal=null;
  }
  function select(h,a){
    if(!live(h)||!live(a)||!a.mob)return;
    if(h.focus!==a.id)untarget(h);
    h.u.target=h.u.pick=a.id;
  }
  function cancel(){P.chase=null;P.pick=0;g.input.target=0}
  // 队员能看见玩家已起手的读条或在途投射物。仅点选、取消施法时不替玩家开怪。
  function committed(id){
    return P.alive&&P.target===id&&(P.cast?.tid===id||g.proj.some(p=>p.s===P.id&&p.tid===id))
  }
  function canHit(u,v){
    const a=u?.pineActor,b=v?.pineActor;
    if(!a||!b||u===v)return true;
    if(!a.mob&&!b.mob&&a.fac!==b.fac){
      // 群伤不在任务途中无意开战。双方明确交手后，同队可支援。
      return duel(a,b)&&(a.focus===b.id||b.focus===a.id||a.duel===b.id||b.duel===a.id||
        a.ally&&player.duel===b.id||b.ally&&player.duel===a.id);
    }
    if(a.gone||b.gone)return false;
    if(!!a.mob===!!b.mob)return !!a.mob||member(a)&&member(b)&&clear(a,b);
    const e=a.mob?a:b,h=a.mob?b:a;
    if(e===b&&e.sealed)return false;
    if(e.story&&!member(h))return false;
    if(waste&&(safe(h)||safe(e)))return false;
    if(h.ally&&e.story&&!involved(e.u)&&!committed(e.id))return false;
    return clear(a,b);
  }
  function involved(e){
    if(!e?.combat||!e.alive||e.reset)return false;
    if(e.pineActor?.rival)return !!memberId(e.pineActor.duel);
    return !!(memberId(e.target)||g.party.some(h=>e.threat[h.id]>0));
  }
  function follow(a,q,step,stop=0) {
    // 只提供导航方向及最后一步幅度，位移仍走 unitUpdate、减速、定身和地形约束。
    const u=a.u,dist=dDist(a,q);
    if(dist<=stop+.01||!u.spd)return;
    const x=(q.x-a.x)*K,y=(q.y-a.y)*Y;
    const k=Math.min(1,step/dist,1-stop/dist,u.spd*TICK/Math.hypot(x,y))/(u.spd*TICK);
    u.mx=x*k;u.my=y*k;
  }
  function navigate(a,q){
    if(!a.route?.length||!clear(a,a.route[0])||dDist(q,a.dest)>20&&a.redo<d.t){
      a.route=DT.path(zone,a,q);a.dest={x:q.x,y:q.y};a.redo=d.t+.4;
    }
    while(a.route.length&&dDist(a.route[0],a)<.6)a.route.shift();
    if(a.route.length)follow(a,a.route[0],Infinity);
  }
  function spawn(spec){
    const {id,lv,area,at,rare,story,event,name}=spec;
    const u=mkMob(g,id,lv,at.x*K,at.y*Y,{dmgK:FIELD_DMG*(spec.dmgK||1),sumBy:spec.sumBy,hpK:spec.hpK||(rare&&id==='xingxing'?1.45:1)});
    if(rare||spec.job)u.elite=1;
    if(name)u.name=name;
    const a=wrap(u,area,{home:at,story:!!story,rare:!!rare,event,job:spec.job,nest:spec.nest,track:spec.track,way:0,score:{},aids:{},spec});
    mobs.push(a);return a;
  }
  function retire(a) {
    if(!a||a.gone)return;
    // 任务撤退时收走同源预警和投射物，不能在过场结束后再打到人。
    if(a.story){
      for(let i=g.zones.length-1;i>=0;i--)if(g.zones[i].s===a.id)g.zones.splice(i,1);
      for(let i=g.proj.length-1;i>=0;i--)if(g.proj[i].s===a.id)g.proj.splice(i,1)
    }
    a.gone=true;
    const u=a.u;
    if(u.alive){u.alive=false;u.hp=0;u.deadT=7;u.combat=false;u.bc=u.swing=null}
    for(const h of heroes)if(h.focus===a.id)untarget(h);
    const j=mobs.indexOf(a);if(j>=0)mobs.splice(j,1);
    delete index[a.id];
  }
  // 三头精英。任务里打过以后，隔一阵会回到老地方，谁都能抢。
  const LAIRS={wolves:['greymane',3,'camp4'],pit:['hook',6,'river5'],crystal:['shardmom',7,'arch5']};
  function pickSpawn(q,dx,dy,gap=13,patrol=false){
    let opt=q,best=Infinity;
    const aim={x:q.x+dx,y:q.y+dy},radius=Math.max(gap,Math.hypot(dx,dy));
    for(let i=0;i<35;i++){
      const ang=i*2.399963+Math.atan2(dy,dx),r=radius*(1-i%6*.12);
      const t=DT.snap(zone,q.x+Math.cos(ang)*r,q.y+Math.sin(ang)*r);
      if(!clear(q,t)||dDist(q,t)<gap)continue;
      const badGround=patrol&&(safe(t)||!visibleGround(t));
      const rank=dDist(t,aim)+(mobs.some(a=>live(a)&&dDist(a,t)<gap)?80:0)+(badGround?160:0);
      if(rank<best){opt=t;best=rank}
      if(rank<1)break;
    }
    return {x:opt.x,y:opt.y}
  }
  // 巢穴远离村内任务和驿站。保留觅食小径，巡逻时不会隔岸瞬移。
  function visibleGround({x,y}){
    const terrain=SouthLayouts.get(zone,points);
    return !terrain.wet(x,y,7)&&!terrain.objects.some(o=>
      Math.abs(o.x-x)<(waste?o.w*.5+8:o.w*.49+5)&&y<o.y+14&&y>o.y-o.h-4)
  }
  function denGround(p){
    return DT.free(zone,p.x,p.y)&&!SouthLayouts.get(zone,points).nearRoad(p.x,p.y,6)&&visibleGround(p)
  }
  // 兽穴随地貌移动，怪物、玩家及战斗半径不变。逐圈筛选落脚点，给驿道、调查点和交战留白。
  const habitats=[];
  const overlooks=waste?[[172,692],[1307,433],[1218,327],[575,725],[373,324],[1229,212],[723,660],[511,899]]
    .map(([x,y])=>({x:x*scale,y:y*scale})):[];
  function habitat(x,y){
    const base={x:x*scale,y:y*scale};
    for(let r=0;r<=104;r+=8){
      const n=r?Math.ceil(r*.55):1;
      for(let j=0;j<n;j++){
        const ang=j*2*Math.PI/n+r*.17;
        const t={x:Math.round(base.x+r*Math.cos(ang)),y:Math.round(base.y+r*Math.sin(ang))};
        if(!denGround(t)||safe(t)||Object.values(points).some(p=>dDist(t,p)<61)||
          overlooks.some(p=>dDist(p,t)<53)||habitats.some(p=>dDist(p,t)<48))continue;
        habitats.push(t);return t
      }
    }
    return null
  }
  function den(row){
    const [x,y,label,id,lv,area,name]=row,at=waste?habitat(x,y):DT.snap(zone,x,y);
    if(!at)return;
    if(mobs.some(m=>dDist(at,m)<19)||Object.values(points).some(p=>dDist(p,at)<36)||waste&&safe(at))return;
    const nest={...at,name:label,rare:!!name},track=[at];nests.push(nest);
    for(const [dx,dy] of [[-7,-9],[8,7],[13,-4],[-8,5]]){
      const t={x:at.x+dx,y:at.y+dy};
      if(!denGround(t)||!clear(t,at)||!clear(track[track.length-1],t)||waste&&safe(t))continue;
      track.push(t)
    }
    const spec={id,lv,area,at,nest,track,name,rare:!!name};
    const wait=name&&(d.state[zone+'Rare']?.[id]||0)-clock();
    if(wait>0)pending.push({spec,at:d.t+wait,delay:0});else spawn(spec)
  }
  const lairs=[];
  function rares(){
    nextRare=d.t+1;
    for(const [area,at] of lairs){
      const [id,lv,job]=LAIRS[area];
      if(!at||roaming[area]||!quest.passed(job)||(d.state.eliteNext?.[area]||0)>clock()||dDist(player,at)<36)continue;
      roaming[area]=spawn({id,lv,area,at,rare:true})
    }
  }
  // 每项打怪任务一片怪窝，位置写在名册里。每只在窝边来回走几步，死了十几秒就补。
  function packs(){
    for(const {x,y,mob,lv,area} of quest.packs(zone)){
      const at={x,y},nest={...at,name:MOB[mob].n},track=[at];nests.push(nest);
      for(const [dx,dy] of [[-7,-9],[8,7],[13,-4],[-8,5]]){
        const t={x:x+dx,y:y+dy};
        if(DT.free(zone,t.x,t.y)&&visibleGround(t)&&clear(t,at)&&clear(track.at(-1),t))track.push(t)
      }
      spawn({id:mob,lv,area,at,nest,track})
    }
  }
  // 路边零散的野兽和稀有猎物，和任务无关。
  function populate(){
    packs();
    if(zone==='pine')return populatePine();
    if(zone==='peach'){
      [[552,205,'堰西花甸','juru',1,'dam'],[727,272,'水蛇石窝','huashe',2,'dam'],[881,278,'东堰龟滩','xuangui',2,'dam'],
        [1165,449,'东溪鸟巢','shengyu',3,'grove','花翎胜遇']].forEach(den);
      return
    }
    if(!waste)return;
    lairs.push(['wolves',habitat(108,609)],['pit',habitat(268,434)],['crystal',habitat(1387,349)]);
    [[149,798,'西坡枯草','wolf',3,'west'],[200,818,'西坡岩缝','juru',3,'west'],
      [1365,717,'东崖剥落层','shard',7,'east'],[1407,656,'东崖碎晶','cboar',7,'east'],
      [440,134,'北汊石滩','xuangui',9,'far'],[494,120,'北汊浅湾','d_shuima',9,'far']].forEach(den);
    // 敌对阵营的冒险者各守一处偏僻地方，离据点和新手怪窝都远。
    const side=d.ch.fac==='seal'?'star':'seal';
    for(const [name,cls,lv,x,y] of [
      ['猎星客','rogue',5,735,575],['逐云','hunter',6,330,725],['问矿','mage',7,1960,900],['横笛','warrior',8,1890,560],['照海','paladin',9,1330,150]
    ]){
      const ch=newChar(side,FAC[side].races[lv%3],cls,name===d.ch.name?name+'儿':name);
      ch.lv=lv;
      for(const slot of ['weapon','hands','chest','legs']){
        const item=greenFor(cls,slot,Math.max(0,tierOf(lv)-1));
        if(ITEM[item]&&mayEquip(ch,ITEM[item]))ch.eq[slot]=item
      }
      eachSkillBar(ch,lvLearn);
      const post=DT.snap(zone,x,y),pos=pickSpawn(post,0,0,16,true),h=hero(ch,pos,false,'rival');
      h.rival=h.enemy=true;h.protect=0;h.pause=d.t+2;h.u.def={art:['human','plain']};h.u.threat={};
      h.next=d.t+3;h.patrol=[pos,pickSpawn(post,60,18,16,true),pickSpawn(post,-52,30,16,true),...mobs.filter(m=>m.lv>=7&&m.lv<=lv+1&&dDist(m.home,pos)<174).map(m=>m.home)];
      h.patrolIndex=0;rivals.push(h);warStatus(h)
    }
    rares()
  }
  // 原生召唤物加入统一队列，受同一套寻路、地形、伤害和任务怪归属约束。
  function adds(e,a){
    const parent=e.pineActor;if(!parent)return false;
    for(let i=0;i<a.cnt;i++){
      const angle=e.face+Math.PI+(i-(a.cnt-1)/2)*1.15;
      const at=pickSpawn(parent,Math.cos(angle)*37,Math.sin(angle)*24);
      const child=spawn({id:a.mob,area:parent.area,lv:e.lv,at,story:parent.story,sumBy:e.id,hpK:a.hpK,dmgK:parent.spec.dmgK});
      child.sum=true;child.tag=parent.tag;
      const u=child.u;u.sumBy=e.id;u.idx=i;u.stun=.9;u.prio=2;
      const tg=index[e.target]||player;
      if(live(tg)){u.combat=true;u.combatT=g.t;addThreat(u,tg.u,150)}
    }
    g.addsT=g.t;ev(g,{k:'adds',by:e.id});return true
  }
  // 敌对角色仍是原版职业。仅在其决策与出招时切换观察方向，保存真实技能和资源。
  function asRival(h,t,fn){
    const u=h.u,enemy=t&&!t.mob?t.u:null,old=u.team,other=enemy?.team,combat=enemy?.combat;
    u.team=0;
    if(enemy){enemy.team=1;enemy.combat=true}
    try{return fn()}finally{u.team=old;if(enemy){enemy.team=other;enemy.combat=combat}}
  }
  function endDuel(h){
    const o=index[h.duel];
    h.duel=0;h.u.combat=false;
    if(o?.duel===h.id){o.duel=0;o.u.combat=false;if(o.focus===h.id)untarget(o)}
    if(h.focus&&index[h.focus]&&!index[h.focus].mob)untarget(h)
  }
  function duelStart(h,t){
    if(!h||!t||!duel(h,t))return false;
    const foe=h.rival?h:t;
    if(!foe.rival||player.duel&&player.duel!==foe.id)return false;
    if(foe.duel!==player.id&&!player.duel)d.toast(foe.name+' · 野外交战');
    const now=d.t+4;
    h.until=t.until=now;
    foe.duel=player.id;player.duel=foe.id;
    foe.u.combat=true;P.combat=true;
    if(foe.focus!==player.id){untarget(foe);foe.u.target=player.id}
    g.calm=0;return true
  }
  function duelHit(src,tg,amt,o){
    const a=src.pineActor,b=tg.pineActor;
    if(!duelStart(a,b))return 0;
    // 同一竞技场伤害函数处理两个方向的伤害、免疫、护甲和资源，保留野外复活。
    return arenaDmg(g,src,tg,amt,o)
  }
  function warStatus(h){
    if(!live(h))return;
    h.u.team=hostile(player,h)?1:0;
    if(h.duel){
      if(!duel(player,h)||dDist(player,h)>149||dDist(h,h.born)>214||player.duel!==h.id){
        endDuel(h);h.pause=d.t+5
      }else g.calm=0
    }
    if(!h.u.team&&P.target===h.id)untarget(player)
  }
  function exchange(h,t){
    const u=h.u,q=t.u,range=CLS[u.cls].auto?.melee?u.r+MELEE_R-6:CLS[u.cls].rng-42;
    if(!duel(h,t))return;
    u.mx=u.my=0;
    if(dist(u,q)-q.r>range){follow(h,t,Infinity);return}
    if(u.stun>0||u.dash)return;
    const party=g.party,units=g.units;
    g.party=h.rival?[u]:party;g.units=[...g.party,q];
    try{botAct(g,u,q,[q],true)}finally{g.party=party;g.units=units}
  }
  function rivalTick(h){
    const u=h.u;
    // 读条和已出手箭矢也会引起警觉，不等第一发落地才转身。
    if(!h.duel&&committed(h.id)&&duel(player,h))duelStart(h,player);
    if(h.duel){
      if(!duel(h,player)){endDuel(h);return}
      u.target=P.id;return asRival(h,player,()=>exchange(h,player))
    }
    if(dDist(h,player)>340)return;
    const old=index[h.focus];
    if(h.think<=d.t){
      h.think=d.t+.27;
      if(!player.duel&&h.pause<=d.t&&!d.trip&&!P.moving&&h.hp>h.max*.62&&
          Math.abs(h.lv-player.lv)<=2&&dDist(player,h)<33&&duel(h,player)&&
          !mobs.some(a=>a.story&&live(a)&&dDist(player,a)<105)&&!old&&d.t-(h.lastFight||0)>3){
        duelStart(h,player);return
      }
      if(!live(old)||old.story||dDist(h,old)>128||old.u.reset||!clear(h,old)){
        if(old)untarget(h);
        const foes=mobs.filter(a=>!a.story&&live(a)&&!a.sum&&!a.u.reset&&dDist(a,h.born)<174&&
             dDist(a,h)<75&&h.hp>h.max*.48&&clear(h,a));
        foes.sort((a,b)=>Number(!!b.claim)-Number(!!a.claim)||dDist(h,a)-dDist(h,b));
        if(foes.length)select(h,foes[0])
      }
    }
    const a=index[h.focus];
    if(!live(a)||!a.mob||a.u.reset||!clear(h,a)){
      if(h.next<=d.t){h.patrolIndex=(h.patrolIndex+1)%h.patrol.length;h.next=d.t+6;h.route=null}
      if(dDist(h,h.patrol[h.patrolIndex])>5)navigate(h,h.patrol[h.patrolIndex]);return
    }
    h.until=d.t+2;h.lastFight=d.t;
    asRival(h,a,()=>{
      if(!a.u.combat)engage(g,a.u,u);
      const q=a.u,range=CLS[u.cls].auto?.melee?u.r+MELEE_R-6:CLS[u.cls].rng-42;
      if(dist(u,q)-q.r>range){follow(h,a,Infinity);return}
      const party=g.party,units=g.units;g.party=[u];g.units=[u,q];
      try{if(!(u.stun>0||u.dash))botAct(g,u,q,[q],true)}
      finally{g.units=units;g.party=party}
    })
  }
  // 任务精英和井下守兽由各自的标签回收，不走怪窝复活。带 job 的是据点任务的精英，照常掉落。
  function spawnTrial({id,lv,at,tag,name,hpK,dmgK,job}){
    if(!MOB[id]||!tag||!at||!Number.isFinite(at.x+at.y))return null;
    const q=DT.snap(zone,at.x,at.y);
    if(waste&&safe(q))return null;
    const a=spawn({id,lv,at:q,tag,name,hpK,dmgK,job,area:'trial:'+tag,story:true});
    a.tag=tag;a.face=a.x<player.x?1:-1;
    return a
  }
  function endTrial(tag){
    if(!tag)return;
    for(const a of [...mobs])if(a.tag===tag)retire(a)
  }
  function spawnEvent({id='boar',lv=1,x,y,name,event}){
    if(!MOB[id]||!event||!Number.isFinite(x+y))return null;
    const at=DT.snap(zone,x,y);
    if(dDist(at,{x,y})>16||zone==='pine'&&(PineLayout.wet(at.x,at.y,3)||PineLayout.nearRoad(at.x,at.y,2)))return null;
    return spawn({id,lv,area:'farm',at,name,event});
  }
  function endEvent(a){
    if(!a?.event||!live(a)||a.u.combat||a.focus||a.cast)return false;
    retire(a);return true;
  }
  function populatePine(){
    const dens=[
      [1411,267,'狌狌的岩坪','xingxing',2,'tracks','赤眉狌狌',[[-4,0]]],
      [476,73,'林间兽径','bibi',2,'copse'],
      [872,893,'南坡鸟巢','shengyu',2,'orchard'],
      [1090,621,'浅滩龟巢','xuangui',3,'shore','青苔旋龟'],
      [1352,642,'朱獳林地','zhuru',2,'wood']
    ];
    for(const [x,y,label,id,lv,area,name,members=[[0,0]]] of dens){
      const nest={...DT.snap('pine',x,y),name:label,rare:!!name};nests.push(nest);
      for(const [dx,dy] of members){
        const at=DT.snap('pine',nest.x+dx,nest.y+dy),track=[at];
        for(const [tx,ty] of [[11,12],[-3,17],[-12,-7],[4,-15]]){
          const q={x:at.x+tx,y:at.y+ty};
          if(!DT.free('pine',q.x,q.y)||PineLayout.nearRoad(q.x,q.y,6)||PineLayout.wet(q.x,q.y,9))continue;
          if(PineLayout.objects.some(o=>Math.abs(o.x-q.x)<o.w*.46+5&&o.y-q.y>-13&&o.y-q.y<o.h*.97+4))continue;
          if(clear(q,at)&&clear(track[track.length-1],q))track.push(q);
        }
        const spec={id,lv,area,at,track,nest,name,rare:!!name};
        const wait=name&&(d.state.pineRare?.[id]||0)-(d.state.seconds??d.t);
        if(wait>0)pending.push({spec,at:d.t+wait,delay:0});
        else spawn(spec)
      }
    }
  }
  function enter(){
    if(ready)return;
    ready=true;populate();
    d.friends?.enter({player,index,mobs,hero,refresh,live,select,untarget,follow});
  }
  // 交战范围只影响可见的队友和敌人名单。技能、施法、伤害、冷却及威胁仍由原游戏结算。
  function enemy(u,dt){
    const a=u.pineActor;
    if(!a){if(u.combat)g.calm=0;return mobAI(g,u,dt)}
    if(u.reset){
      if(a.score){a.score={};a.aids={};a.claim='';a.firstBy=a.credited=0}
      mobAI(g,u,dt);
      if(u.reset&&!clear(a,a.home))navigate(a,a.home);
      return;
    }
    if(!u.combat){
      u.mx=u.my=0;
      if(!P.alive||dDist(a,player)>350)return;
      // 自动寻路时不惹路边的怪。停下来或自己走近了才开打。
      const radius=a.job?(zone==='hollow'?12:40):P.lv-u.lv>=4?13:18;
      if(!a.event&&!d.trip&&visible(player,a,radius)&&(!waste||canHit(u,P)&&
        (d.state.grace<=clock()||!d.state.grace)&&(a.job||a.lv<=P.lv+2)))engage(g,u,P);
      if(!u.combat){
        if(a.track?.length>1){
          if(d.t>=(a.wait||0)&&dDist(a,a.track[a.way])<2){
            a.way=(a.way+1)%a.track.length;a.wait=d.t+1+g.rnd()*2
          }
          if(d.t>=a.wait)follow(a,a.track[a.way],12*dt);
        }
        return;
      }
    }
    const party=g.party;
    const candidates=heroes.filter(h=>live(h)&&(u.threat[h.id]>0||u.target===h.id)&&(!a.story||member(h))&&(!waste||!safe(h)));
    if(!candidates.length){mobReset(g,u);return}
    const mine=involved(u),calm=g.calm;
    if(mine)g.calm=0;
    for(const h of candidates)h.until=d.t+2;
    // 原版按 G.party 查找威胁目标。路人只有实际参战才能入选。
    g.party=candidates.map(h=>h.u);
    try{
      if(waste){
        // 仇恨目标和 AI 冒险者各有自己的阵营，在野怪视角都是可攻击的英雄。
        const op=candidates.filter(h=>h.rival&&h.u.team===1);
        for(const h of op)h.u.team=0;
        if(!candidates.includes(index[u.target]))u.target=0;
        try{mobAI(g,u,dt)}finally{for(const h of op)h.u.team=1}
      }else mobAI(g,u,dt)
    }finally{g.party=party}
    // 上面把参战的路人临时算成队伍，他挨打会把脱战时间清零。跟我没关系的那一架，不能拖住我的坐骑、回血和采集。
    if(!mine&&!involved(u))g.calm=calm;
    const target=index[u.target];
    if(live(target)&&!u.reset&&!u.cast&&!u.dash&&!u.bc&&!(u.stun>0)&&!clear(a,target))navigate(a,target);
  }
  function solo(u,dt){
    const units=g.units,o=g.autoOpt,prey=quest.prey(),waiting=quest.holding(),chief=quest.quarry();
    const boss=chief&&mobs.find(a=>a.job===chief&&live(a)&&!a.u.reset);
    let blocked=null,far=null,best=260;
    // 只打正在找的怪。路人自己拉的怪不能把自动中的玩家拖走。
    g.units=units.filter(e=>{
      if(e.team!==1)return g.party.includes(e);
      const a=e.pineActor;
      if(!a||!live(a)||e.reset)return false;
      // 大地图上先排除不能选中的目标，最后才沿整条视线逐格验障。手动点选和已参战目标照常检查。
      if(a.rival)return (involved(e)||e.id===u.pick)&&duel(player,a);
      const picked=e.id===u.pick;
      if(e.combat||picked){
        if(!picked&&!involved(e))return false;
        if(clear(player,a)&&!(waste&&safe(player)))return true;
        if(!blocked||picked||blocked.id!==u.pick&&dDist(player,a)<dDist(player,blocked))blocked=a;
        return false
      }
      // 等着说话、采东西、任务都做完了，都不另找野怪。
      if(a.event||a.story||waiting||boss)return false;
      const n=dDist(player,a);
      if(a.rare||a.sum||e.elite||(prey?!prey.includes(a.mob):a.lv>u.lv+2)||waste&&safe(a))return false;
      if(n<=36&&!(waste&&safe(player))&&clear(player,a))return true;
      // 以打开全自动的位置为中心找下一只。
      if(n<best&&(prey||a.lv>=u.lv-4)&&(!o||prey||len2(e.x-o.ax,e.y-o.ay)<=o.r)){far=a;best=n}
      return false
    });
    // 精英不在原版自动选怪的名单里，走到跟前由这里替玩家点上。
    if(boss&&!u.pick&&!u.combat&&u.hp>=u.hpMax*.85&&dDist(player,boss)<90&&clear(player,boss)){u.pick=boss.id;if(!g.units.includes(boss.u))g.units.push(boss.u)}
    try{
      const picked=blocked&&blocked.id===u.pick;
      if(u.pick&&!picked&&!g.units.includes(g.byId[u.pick]))u.pick=0;
      if(picked){u.mx=u.my=u.togo=0;u.target=u.pick}
      else soloAI(g,u,dt);
      if(!u.mx&&!u.my&&!u.cast&&!u.dash&&!(u.stun>0)&&!hasBuff(u,'root')){
        if(blocked&&(picked||!g.units.some(e=>e.team===1&&e.combat)))navigate(player,blocked);
        else if(far&&!o?.hold&&!d.trip&&!waiting&&!u.combat&&u.hp>=u.hpMax*.85&&!g.units.some(e=>e.team===1))navigate(player,far);
      }
    }finally{g.units=units}
  }
  function bot(u,dt){
    const h=u.pineActor;if(!h)return botAI(g,u,dt);
    // 原游戏每拍都移动单位。不要再用旧场景远处每 0.25 秒走一大步的节流。
    u.mx=u.my=0;
    if(u.target&&!live(index[u.target]))untarget(h);
    // 同行牧师走到跟前后会照看玩家。沿用职业技能的耗蓝、读条、距离、打断规则。
    if(h.rival)return rivalTick(h);
    if(h.ally&&u.cls==='priest'&&P.alive&&P.hp<P.hpMax*.68&&u.sk.includes('p_mend')&&
       dist(P,u)<=HEAL_RANGE&&clear(h,player)&&!u.stun&&!u.dash){
      if(u.cast?.id==='p_mend')return;
      if(!u.cast&&!(u.gcd>0)){
        u.ftarget=P.id;
        const result=castSk(g,u,'p_mend');
        u.ftarget=0;
        if(result==='ok')return;
      }
    }
    if(h.ally&&waste&&player.duel&&live(index[player.duel])&&duel(h,index[player.duel])&&dDist(player,h)<106){
      const t=index[player.duel];u.target=t.id;
      return exchange(h,t)
    }
    d.friends?.choose(h);
    const a=index[u.target];if(!live(a))return;
    if(!a.mob||!canHit(u,a.u)){
      untarget(h);h.think=0;
      // 队长和猎物在房屋另一侧时继续绕路，避免每拍重复选中同一不可见目标。
      if(h.ally&&P.alive&&!clear(h,player))navigate(h,player);
      return
    }
    if(!a.u.combat){
      if(h.ally){if(!committed(a.id))return}
      else engage(g,a.u,u);
    }
    h.until=d.t+2;
    const party=g.party,units=g.units,tank=g.tank;
    // 只将实际交战对象交给原版战斗 AI。共享原生战场，路人无权使用同行者的治疗。
    if(!h.ally)g.party=[u];
    g.units=[...g.party,a.u];
    g.tank=g.party.find(v=>roleOf(v)==='tank')||null;
    try{
      // 普通野兽遭遇时，远程在射程内没有预警就沿用野外原地出招，
      // 避免套用副本后排站位，反复中断读条、退到屋后。
      const hold=!CLS[u.cls].auto?.melee&&dist(u,a.u)<CLS[u.cls].rng-20&&
        !g.zones.some(z=>z.team===0&&inZone(z,u.x,u.y,u.r))&&!u.dash&&!(u.stun>0);
      if(hold){u.ai.goal=null;botAct(g,u,a.u,[a.u],true)}
      else botAI(g,u,dt);
      // 狭窄地形上远程后退站位可能落在建筑内，保留当前合法站位并继续正常施法。
      if(u.ai.goal&&!clear(h,{x:u.ai.goal.x/K,y:u.ai.goal.y/Y})&&dist(u,a.u)<CLS[u.cls].rng-15){
        u.ai.goal=null;u.mx=u.my=0;
        if(!u.cast&&!u.gcd)botAct(g,u,a.u,[a.u],true);
      }
    }finally{g.party=party;g.units=units;g.tank=tank}
  }
  function unit(u,dt){
    const h=u.pineActor;
    if(!h||h.ally)return unitUpdate(g,u,dt);
    const party=g.party,calm=g.calm;
    g.party=[u];g.calm=h.until>d.t?0:d.t-h.until;
    if(h.rival){
      try{return asRival(h,index[h.focus],()=>unitUpdate(g,u,dt))}
      finally{g.party=party;g.calm=calm}
    }
    try{unitUpdate(g,u,dt)}finally{g.party=party;g.calm=calm}
  }
  function awards(a){
    const groups=new Map(),list=[];
    const group=h=>member(h)?player:h;
    for(const h of heroes){
      if(!live(h)||dDist(h,a)>155)continue;
      const hit=a.score[h.id]||0;
      if(!hit&&!a.aids[h.id])continue;
      const owner=group(h);
      groups.set(owner,(groups.get(owner)||0)+hit);list.push(h)
    }
    if(a.story||!a.rare&&!waste)return list;
    let winner=group(index[a.firstBy]);
    for(const [owner,sum] of groups)if(sum>(groups.get(winner)||0))winner=owner;
    if(winner&&winner!==player&&list.includes(player))d.toast((a.rare?'稀有猎物归 ':'战利品归 ')+winner.name+' · 有效伤害领先');
    return list.filter(h=>group(h)===winner&&(groups.get(winner)||0)>0)
  }
  function defeated(a){
    if(a.gone)return;
    const list=awards(a),credited=list.includes(player)||a.story;
    if(a.sum){retire(a);return}
    if(a.rare){
      if(waste){(d.state.eliteNext||={})[a.area]=clock()+150;delete roaming[a.area]}
      else (d.state[zone+'Rare']||={})[a.mob]=clock()+150
    }
    if(waste&&credited&&!a.story&&a.claim&&a.claim!==player.fac){
      d.toast('夺回 '+a.name+' 的战利品')
    }
    for(const h of list)if(h.rival){
      onKill(h.ch,{mob:a.mob,lv:a.lv,elite:a.elite,sum:false},false);refresh(h);
    }
    if(a.nest)pending.push({at:d.t+(a.rare?150:16),spec:a.spec,delay:0});
    d.friends?.kill(a,a.hurtBy,list.filter(h=>h.villager));
    if(a.event)d.events?.kill(a,a.hurtBy,credited);
    if(credited){
      if(a.story&&!a.job)d.ch.kills++;
      else{
        // 任务精英的经验算在交任务里，这里只给掉落。
        const r=onKill(d.ch,{mob:a.mob,lv:a.lv,elite:a.elite,sum:false,quest:!!a.job,x:a.u.x,y:a.u.y},false,g);
        if(r.up)stats();
        if(r.xp||r.pending||r.gold)d.fx(a.x,a.y-21,(r.xp?'+'+r.xp+' 经验  ':'')+(r.pending?'待拾取':r.gold?'+'+r.gold+' 金币':''),'#ffe893');
        if(r.items.length)d.toast('拾取 · '+r.items.map(id=>ITEM[id].n).join('、'));
      }
      quest.kill(a);
    }
    retire(a);d.save()
  }
  function field(dt){
    for(const e of g.ev){
      const a=index[e.s||e.u||e.by],b=index[e.t];
      if(e.k==='pot'&&a){a.ch.pot=a.u.pot;if(a===player)d.save()}
      if(e.k==='sk'&&a===player)quest.casted();
      if(e.k==='dmg'&&a&&b){
        if(a.mob&&!b.mob&&e.v>0)a.aids[b.id]=true;
        if(!a.mob&&b.mob&&e.v>0){
          const hit=Math.min(e.v,Math.max(0,b.max-(b.credited||0)));
          b.credited=(b.credited||0)+hit;
          b.score[a.id]=(b.score[a.id]||0)+hit;
          b.firstBy||=a.id;b.claim||=a.fac;
        }
        b.hurtBy=a;
      }
      if(e.k==='heal'&&e.v>0&&a&&b&&a!==b&&member(a)&&member(b)){
        for(const m of mobs)if(m.u.combat&&(m.focus===b.id||m.score[b.id]||m.aids[b.id])&&dDist(a,m)<155)m.aids[a.id]=true;
      }
      if(e.k==='die'&&a){
        if(a.mob)defeated(a);
        else if(a.villager||a.rival){
          if(a.rival&&member(a.hurtBy)){
            d.state.pkWins=(d.state.pkWins||0)+1;d.toast('野外胜利 · 击败 '+a.name)
          }
          a.resp=d.t+23;endDuel(a);a.u.team=0;untarget(a);
        }else if(a===player&&waste){
          d.state.grace=clock()+12.5;d.state.truce=clock()+48.5;
          endDuel(player);d.save()
        }
      }
    }
    if(waste){if(d.t>=nextRare)rares();for(const h of rivals)warStatus(h)}
    for(const h of heroes){
      if(!(h.villager||h.rival)||live(h)||!h.resp||h.resp>d.t)continue;
      const u=h.u;h.resp=0;u.alive=true;u.act='';u.deadT=0;u.hp=u.hpMax;u.res=CLS[u.cls].res.start;
      u.x=u.px=h.born.x*K;u.y=u.py=h.born.y*Y;if(h.travel)h.travel.path=null;h.route=null;h.think=0;if(h.rival)h.protect=d.t+45;
    }
    for(let i=pending.length-1;i>=0;i--){
      const r=pending[i];if(r.at>d.t)continue;
      if(dDist(player,r.spec.at)<30&&r.delay++<3){r.at+=2;continue}
      spawn(r.spec);pending.splice(i,1)
    }
  }
  const battle=()=>P.alive&&(mobs.some(a=>involved(a.u))||!!player.duel);
  function info(){
    const units=mobs.concat(heroes).filter(a=>a!==player&&live(a)&&Math.abs(a.x-player.x)<340&&Math.abs(a.y-player.y)<220);
    const t=index[P.target];
    return {units,battle:battle(),target:live(t)?t:null,safe:safe(player),pk:war(player),protect:waste?Math.max(0,(d.state.truce||0)-clock()):0,dead:!P.alive,respawn:g.pdead||0,
      resource:P.res,cap:P.resMax,skills:P.sk,cd:P.cds,gcd:P.gcd,potCD:P.potCd,cast:player.cast,shield:P.shield};
  }
  function pick(x,y){
    const a=mobs.concat(rivals).filter(a=>live(a)&&Math.abs(a.x-x)<16&&Math.abs(y-a.y+10)<18&&(!a.rival||duel(player,a)))
      .sort((a,b)=>Math.hypot(a.x-x,a.y-y-10)-Math.hypot(b.x-x,b.y-y-10))[0];
    if(!a)return false;
    g.input.target=a.id;return true
  }
  function skill(id){const i=P.sk.indexOf(id);if(i<0)return false;g.input.press.push(i);return true}
  // 荒原的三只：任务做过以后才出来，倒下两分半再来
  const elites=()=>lairs.filter(([area,at])=>at&&quest.passed(LAIRS[area][2])).map(([area,at])=>{
    const [mob,lv]=LAIRS[area],a=roaming[area],left=a?0:Math.max(0,(d.state.eliteNext?.[area]||0)-clock());
    return {mob,lv,x:a?a.x:at.x,y:a?a.y:at.y,left,u:a?.u}
  });
  return {enter,elites,info,battle,safe,stats,spawnTrial,endTrial,spawnEvent,endEvent,cancel,enemy,solo,bot,unit,field,canHit,involved,
    killer:()=>index[g.ev.filter(e=>e.k==='dmg'&&e.t===P.id).at(-1)?.s]||player.hurtBy,
    adds,duelHit,duelStart,
    habitats:()=>nests,pick,skill,potion:()=>{g.input.pot=1}};
}
