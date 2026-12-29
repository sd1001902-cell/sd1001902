'use strict';
// live-atlas-weekly 的流波手动输入样本。与全自动共用装备、周序、种子、完整计时和结算。
// 炎法复用原 ks-pilot，其余主控按实际技能栏每 4 帧决定一次。全程不读未来随机数。
module.exports=function liuboPilot(g,r){
  const p=g.player,I=g.input,q=g.tw,a=khAtlas(g),b=q.bossGroups;
  const mage=p.cls==='mage'?ksPilot(g,r):null;
  const info=r.inputs||={select:0,press:0,potion:0,kicks:0,bursts:0,movingTicks:0,casts:{},bar:p.sk.slice()};
  r.route=[];r.clicks=0;
  r.marks={rounds:0,hurt:0,mixed:0,lone:0};
  assert.equal(g.dgId,'liubo');
  assert.deepEqual([b[7],b[12],b[15]],[18,19,20]);
  // 夔先走西线，再过海螺窟与沉船。蟹先走东线，穿回龟背礁。沿路截击计入总分。
  const plan=r.first==='kui'?[3,1,5,b[7],8,2,11,b[12],16,b[15]]:[3,1,10,11,b[12],2,5,b[7],8,b[15]];
  const gap=e=>dist(p,e)-e.r;
  const alive=e=>a.canPull(g,e)&&!e.combat;
  const closest=list=>list.filter(alive).sort((x,y)=>dist(p,x)-dist(p,y))[0];
  const seen=new Set();
  let nextClick=0,nextAct=0;
  function navigate(){
    I.mx=I.my=0;
    if(q.aim||q.destination||p.cast||g.t<nextClick||g.proj.some(x=>x.s===p.id&&g.byId[x.tid]?.team===1))return;
    const i=plan.find(j=>!q.beaten[j]&&(!groups[j][3]||g.ks.sup<KS_NEED));
    const goal=i!=null?closest(q.packs[i]):g.ks.sup<KS_NEED&&closest(q.packs.flat());
    if(goal){a.target(goal);nextClick=g.t+.5;r.clicks++}
  }
  function event(e){
    if(e.k==='m5markBoom'){
      r.marks.rounds++;r.marks.hurt+=e.bad;r.marks.mixed+=e.mix;r.marks.lone+=e.lone;
    }
    if(mage)mage.event(e);
    else{
      if(e.k==='intr'&&e.by===p.id)info.kicks++;
      if(e.k==='khBurst'&&e.u===p.id)info.bursts++;
      if(e.k==='sk'&&e.u===p.id)info.casts[e.id]=(info.casts[e.id]||0)+1;
    }
    if(e.k==='clear'||e.k==='ksSup'||e.k==='ksDone'||e.k==='kill')for(const [i,done] of q.beaten.entries()){
      if(!done||seen.has(i))continue;
      seen.add(i);r.route.push(i);
    }
  }
  const melee=!!CLS[p.cls].auto?.melee,reach=melee?p.r+MELEE_R:CLS[p.cls].rng;
  const sight=t=>twFree(g,...plane(p),...plane(t));
  const hp=u=>u.hp/u.hpMax;
  function choose(foes){
    const foam=mech5Target(g,p,null,foes);
    if(foam&&foes.includes(foam))return foam;
    const score=e=>(e.ksKun?18:0)+(e.mob==='lb_jiao'?8:e.mob==='lb_ran'?6:e.twGuard?4:0)+
      (e.id===p.target?3:0)+(gap(e)<=reach&&sight(e)?7:0)-hp(e)-gap(e)/200;
    return foes.sort((x,y)=>score(y)-score(x))[0];
  }
  function move(t,low){
    // 与 ks-pilot 相同，向独立角色副本查询站位，仅向游戏发送摇杆方向。
    const u={...p,ai:{...p.ai},cds:{...p.cds},pet:p.pet&&{...p.pet},mx:0,my:0};
    const view=Object.create(g);
    view.rnd=()=>{throw Error('走位不得读取战斗随机数')};
    view.player=u;view.byId=Object.create(g.byId);view.byId[p.id]=u;
    view.party=g.party.map(m=>m===p?u:m);
    if(g.m5?.mark){view.auto=true;view.manual=false}
    const high=g.boss?.twHigh?.cast;
    if(high){
      const spot=twHighSpot(g,p,high);
      if(spot)twMove(view,u,...plane(spot),8);
    }else if(!mech5Duty(view,u)){
      const pool=ksInPool(g,p),fire=g.ks.fire?.u===p.id&&g.party.some(m=>m!==p&&m.alive&&dist(p,m)<120);
      const z=g.zones.find(z=>z.team===0&&z.kind!=='soak'&&inZone(z,p.x,p.y,13));
      if(z)escapeZone(view,u,z);
      else if(pool){
        const d=dist(p,pool)||1;
        ksEvade(view,u,pool,(p.x-pool.x)/d,(p.y-pool.y)/d,pool.r+p.r+25,3);
      }else if(fire)twMove(view,u,...plane(fleeSpot(view,u,155)),6);
      else if(low&&hp(low)<.65&&dist(p,low)>HEAL_RANGE-20)twMove(view,u,...plane(low),330);
      else if(t&&(gap(t)>reach-(melee?8:30)||!sight(t)))twMove(view,u,...plane(t),melee?t.r+p.r+8:365);
    }
    I.mx=u.mx;I.my=u.my;
  }
  const ready=id=>p.sk.includes(id)&&!(p.cds[id]>0)&&p.res>=khSkillCost(g,p,id);
  function press(id,ally){
    if(!ready(id))return false;
    if(ally&&p.ftarget!==ally.id)I.ftarget=ally.id;
    I.press.push(p.sk.indexOf(id));info.press++;return true;
  }
  function aim(t){if(t.id!==p.target){I.target=t.id;info.select++}}
  function act(){
    if(g.state!=='play'||!p.alive){I.mx=I.my=0;return}
    assert(khMode(g)===0&&khPlayerControl(g),'测试中途切换模式');
    if(!g.pull)return navigate();
    if(mage)return mage.act();
    if(I.mx||I.my)info.movingTicks++;
    if(g.tick<nextAct)return;
    nextAct=g.tick+4;
    if(p.stun>0||p.dash||p.kb||p.swal>0)return;
    if(hp(p)<.48&&p.pot>0&&!(p.potCd>0)){I.pot=1;info.potion++}
    const foes=g.units.filter(e=>e.team===1&&e.combat&&khOrFoe(e)&&!e.def?.sunk);
    const healer=roleOf(p)==='heal',allies=healer?g.party.filter(u=>u.alive).sort((x,y)=>hp(x)-hp(y)):[];
    const t=choose(foes),low=allies[0];
    move(t,low);
    if(!t)return;
    const kick=p.sk.find(id=>SK[id].intr);
    const interrupt=kick&&ready(kick)&&foes.find(e=>e.bc?.intr&&e.bc.t>.32&&sight(e)&&
      gap(e)<=(SK[kick].range==='melee'?reach:SK[kick].range));
    if(interrupt){aim(interrupt);press(kick);return}
    aim(t);
    const close=gap(t)<=reach&&sight(t),moving=I.mx||I.my,big=t.kind==='boss'||foes.length>1||t.twGuard;
    const busy=p.queue||Math.max(p.gcd,p.cast?p.cast.dur-p.cast.t:0)>.18;
    if(healer){
      const n=allies.filter(u=>hp(u)<.78&&dist(p,u)<=HEAL_RANGE).length;
      const urgent=hp(low)<.50||n>1;
      if(urgent&&!khBurstLeft(g)&&press('pl_beacon'))return;
      if(urgent&&!low.shield&&press('pl_ward',low))return;
      if(urgent&&!khBurstLeft(g)&&press('pl_corona'))return;
      if(busy)return;
      if(n>=2&&press('pl_dawn'))return;
      if(hp(low)<.82&&press('pl_ground',low))return;
      if(hp(low)<.88&&(!moving||khReady(g,'pl_light')||khBurstKey(g,p)==='pl_beacon'||hasBuff(p,'t_corona'))&&press('pl_light',low))return;
      if(close&&!g.m5?.shell&&p.res>.5*p.resMax)press('pl_strike');
      return;
    }
    if(g.m5?.shell)return;
    if(close&&big&&!khBurstLeft(g)&&hp(t)>.08&&press(p.sk[SK_SLOTS]))return;
    if(busy)return;
    if(p.cls==='hunter'){
      if(!close)return;
      if(khReady(g,'h_pierce')&&press('h_pierce'))return;
      if((foes.length>1||p.res>80)&&press('h_rain'))return;
      if(!moving&&p.steady&&press('h_aim'))return;
      if(press('h_quick'))return;
      if(!moving&&foes.length>1&&press('h_pierce'))return;
      if(!moving)press('h_aim');
      return;
    }
    const safe=!g.m5?.mark&&!g.m5?.ring&&!g.boss?.twHigh?.cast&&!g.zones.length&&sight(t);
    if(p.cls==='warrior'){
      if(!close){if(safe&&gap(t)>80&&gap(t)<460)press('w_charge');return}
      if(khWarSudden(g,p)&&press('w_rend'))return;
      if(khReady(g,'w_cleave')&&press('w_cleave'))return;
      if(big&&safe&&press('w_army'))return;
      if(!hasBuff(t,'w_tear',p.id)&&press('w_tear'))return;
      if(((hasBuff(t,'sunder',p.id)?.n||0)>=3||hp(t)<.30||hasBuff(p,'t_army'))&&press('w_cleave'))return;
      if(!press('w_slash'))press('w_rend');
      return;
    }
    assert.equal(p.cls,'rogue');
    if(hp(p)<.7&&press('r_evade'))return;
    if(safe&&gap(t)<300&&!khReady(g,'r_step')&&press('r_step'))return;
    if(gap(t)<290&&sight(t)&&press('r_cloud'))return;
    if(!close)return;
    const poison=hasBuff(t,'poison',p.id),full=poison&&(poison.n||1)>=t2pcap(p);
    if(khReady(g,'r_poison')&&press('r_poison'))return;
    if(p.cp>=(full?1:4)){press('r_exec');return}
    if((!full||poison.t<2)&&press('r_poison'))return;
    press('r_cut');
  }
  function check(){
    assert.equal(r.clears[0],r.first);
    assert.ok(r.clicks&&info.press&&Object.keys(info.casts).length&&info.movingTicks,'主动输入未生效');
    assert.ok(Object.keys(info.casts).every(id=>p.sk.includes(id)||id==='w_execute'&&p.sk.includes('w_rend')));
  }
  return {act,event,check};
};
