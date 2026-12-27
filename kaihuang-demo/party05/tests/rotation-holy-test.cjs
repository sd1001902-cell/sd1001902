'use strict';
// node tests/rotation-holy-test.cjs [index.html]。只在临时场景调用原始 botAct。
const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
function run(){
  function make(cls,ti) {
    const ch=Object.assign(newChar('seal','human',cls,'轮转'),{lv:40});
    for(const branch of botTrees(cls,ti))for(const t of TREE[cls][branch].t)
      for(let n=0;n<t.max;n++)if(!talAdd(ch,t.id))break;
    check(khMainSet(ch,ti));
    if(cls==='priest' && ti!==2)check(!knownSkills(ch).includes('p_drain'));
    const g=baseG('field',123,{}),p=mkHero(g,charStats(ch),0,0,true);
    const b=mkMob(g,'t_fei',40,45,0),mate=()=>mkHero(g,charStats(ch),0,10,false);
    g.manual=true;g.calm=0;g.boss=b;g.pull=b.combat=true;
    b.hp=b.hpMax=1e7;b.target=p.id;p.target=b.id;
    const act=(still=true)=>botAct(g,p,b,[b],still);
    const used=id=>g.ev.filter(e=>e.k==='sk' && e.u===p.id && e.id===id).length;
    return {g,p,b,mate,act,used};
  }
  {
    const {g,p,b,mate,act,used}=make('paladin',0);
    p.ftarget=mate().id;g.tank=p;
    check.equal(castSk(g,p,'pl_ground'),'ok');
    p.gcd=0;
    for(let i=0;i<5;i++)dealDmg(g,b,p,12,{raw:1});
    check(khReady(g,'pl_light')?.data.wall);
    p.hp=p.hpMax;act();check.equal(used('pl_light'),0);
    p.hp=p.hpMax*.7;p.gcd=0;act(false);
    check.equal(used('pl_light'),1);check(khPathWallNow(g,p)>0);
    check(!khReady(g,'pl_light'));
    // 怪打破光墙引出的反击记在天赋名下，伤害统计里没有「其他」
    g.led=ledNew();p.dmg=0;const hp=b.hp;
    dealDmg(g,b,p,khPathWallNow(g,p)*2,{raw:1});
    check(!khPathWallNow(g,p)&&p.dmg>0);check.equal(g.led.m[p.id].d.tal,p.dmg);
    check(!g.led.m[p.id].d.other);check.equal(hp-b.hp,p.dmg);
  }
  {
    const {g,p,mate,act,used}=make('paladin',1);
    const t=mate();p.ftarget=p.id;p.res=55;
    act();check.equal(p.res,55);check.equal(used('pl_ground'),0);
    t.hp=t.hpMax*.6;khHolyGrace(g,p,khPath(g,p));act(false);
    check.equal(used('pl_light'),1);check(t.hp>t.hpMax*.6);check.equal(p.ftarget,p.id);
  }
  // 疫潮：主修圣疗的圣疗落在谁身上就给谁解，每 5 秒一次，脚下照样冒疫云。守誓、惩戒不解，别的持续伤害仍归净化。
  for(const [ti,cures] of [[0,false],[1,true],[2,false]]){
    const {g,p,b,mate,act}=make('paladin',ti),a=mate(),c=mate(),ab=MOB.t_fei.abil.find(x=>x.k==='plague');
    if(!p.sk.includes('pl_light'))p.sk[0]='pl_light';
    const sick=(u,fei=b.id)=>addBuff(u,'dot',12,{pct:.04,acc:0,fei,a:ab});
    const heal=u=>{
      p.gcd=0;p.res=p.resMax;p.ftarget=u.id;check.equal(castSk(g,p,'pl_light'),'ok');
      if(p.cast){p.cast.t=p.cast.dur;finishCast(g,p)}
    };
    const clouds=()=>g.zones.filter(z=>z.khWave==='cloud').length;
    sick(a);heal(a);check.equal(!hasBuff(a,'dot'),cures);check.equal(clouds(),+cures);
    if(!cures)continue;
    sick(c);heal(c);check(hasBuff(c,'dot'),'5 秒内只解一次');
    g.t+=KH_LIGHT_CURE;heal(c);check(!hasBuff(c,'dot'));check.equal(clouds(),2);
    g.t+=KH_LIGHT_CURE;sick(a,0);heal(a);check(hasBuff(a,'dot'),'不是疫潮的不解');rmBuff(a,'dot');
    // 饕餮喷泥要挤在一起分摊，先不解
    g.khDuty={mob:'t_taotie'};g.yd={sludge:{}};sick(a);heal(a);check(hasBuff(a,'dot'));g.yd=g.khDuty=null;rmBuff(a,'dot');
    // 代打反应一两秒，满血的也去解
    for(const u of [p,a,c])u.hp=u.hpMax;
    sick(c);p.gcd=0;p.res=p.resMax;p.ftarget=p.id;act();check(!p.cast);
    g.t+=2.2;p.gcd=0;act();if(p.cast){check.equal(p.cast.tid,c.id);p.cast.t=p.cast.dur;finishCast(g,p)}      // 满溢时是瞬发
    check(!hasBuff(c,'dot'),'代打没有去解');
  }
  {
    // 圣印按人分开，自动循环只看自己叠的。队友的满印不算，照常先补印
    const {g,p,b,mate,act,used}=make('paladin',2),ally=mate(),mine=()=>hasBuff(b,'seal',p.id)?.n||0;
    addBuff(b,'seal',15,{by:ally.id,n:3});act();
    check.equal(used('pl_ray')+used('pl_judge'),0);check.equal(mine(),1);
    addBuff(b,'seal',15,{by:p.id,n:3});khHolyJudge(g,p);p.gcd=0;
    act();check.equal(used('pl_ray'),1);check.equal(used('pl_judge'),0);
    check.equal(mine(),3);p.gcd=0;act();
    check.equal(used('pl_judge'),1);check.equal(mine(),2);check.equal(hasBuff(b,'seal',ally.id).n,3);
    check(!khReady(g,'pl_judge'));
  }
  {
    const {g,p,b,act,used}=make('paladin',2);
    addBuff(b,'seal',15,{by:p.id,n:3});khHolyJudge(g,p);
    p.res=khSkillCost(g,p,'pl_judge')-1;act();
    check.equal(used('pl_strike'),0);check.equal(used('pl_ray'),0);
    p.res++;act();check.equal(used('pl_judge'),1);
  }
  {
    const {g,p,mate,act,used}=make('priest',0);
    for(let i=0;i<3;i++){const t=mate();t.hp=t.hpMax*.7}
    khOffer(g,p,{mult:1.25,data:{costK:.7}});
    act(false);check.equal(used('p_prayer'),1);check(!p.cast);
  }
  {
    const {g,p,mate,act,used}=make('priest',1);
    const low=mate();low.hp=low.hpMax*.7;
    khOffer(g,p,{reset:true,mult:1.3});
    act(false);check.equal(used('p_ward'),1);check(low.shield>0);
    check(!khReady(g,'p_ward'));
  }
  {
    // 祈愈不能带咒系深层灼魂。队友有伤先治疗，无伤缺蓝时保留法力。
    const {g,p,mate,act,used}=make('priest',0);
    const t=mate();g.auto=true;p.res=200;act();check.equal(p.res,200);
    p.res=p.resMax;t.hp=t.hpMax*.5;act();
    check.equal(used('p_drain'),0);check.equal(p.cast?.id,'p_mend');
    check.equal(p.cast.tid,t.id);
  }
  {
    const {g,p,b,act,used}=make('priest',2);
    addBuff(b,'sear',8,{by:p.id,dps:100,acc:0});
    act();check.equal(used('p_drain'),1);
    const first=hasBuff(b,'drain',p.id);
    p.gcd=0;act(false);check.equal(used('p_soulburn'),0);
    khHolyDual(g,b,first,3);check(khReady(g,'p_drain'));
    rmBuff(b,'drain',p.id);p.cds.p_drain=0;act();
    check.equal(used('p_drain'),2);check(hasBuff(b,'drain',p.id).khShatter);
    p.gcd=0;const cd=p.cds.p_drain;act();
    check.equal(used('p_soulburn'),1);check.equal(p.cds.p_drain,cd-2);
  }
  // 圣疗的圣光在玩家手动和全自动下同耗，队友和对战不变。
  for(const auto of [false,true]){
    const {g,p,mate}=make('paladin',1),bot=mate();g.auto=auto;
    const cost=tal2Cost(g,p,'pl_light');
    check.equal(khSkillCost(g,p,'pl_light'),Math.round(cost*.9));
    check.equal(khSkillCost(g,bot,'pl_light'),cost);
    g.kind='arena';check.equal(khSkillCost(g,p,'pl_light'),cost)
  }
  // 惩戒和咒的主修在野外、副本少耗法力，咒焰另按四十算。队友、竞技场、战场照原价，技能页写的和实战一样。
  for(const [cls,ids] of [['paladin',['pl_strike','pl_judge','pl_ground','pl_ray']],['priest',['p_smite','p_drain','p_soulburn','p_prayer']]]){
    const {g,p,mate}=make(cls,2),bot=mate(),k=KH_THRIFT[cls+3];check(k<1);
    // 流派说明第一条写的就是这两个数
    const step=khPathDef(cls,2).steps[0];check(step.includes('耗蓝降低 '+Math.round(100-100*k)+'%'),step);
    if(cls==='priest')check(step.includes('咒焰只耗 '+khSkillCost(g,p,'p_prayer')+' 点'),step);
    for(const id of ids){
      const full=tal2Cost(g,p,id),base=id==='p_prayer'?40:full,want=Math.round(base*k),label=SK[id].n;
      if(id==='p_prayer'){check(p.flags.t_hexflame);check.equal(full,70)}
      check.equal(khSkillCost(g,p,id),want,label);check.equal(khFireCost(p,id,skv(p,id,'cost')),want,label+' 技能页');
      check.equal(khSkillCost(g,bot,id),full,label+' 队友');
      for(const kind of ['arena','bg']){g.kind=kind;check.equal(khSkillCost(g,p,id),full,label+' '+kind);g.kind='field'}
    }
  }
  // 咒焰只在可同时命中第二名交战敌人时优先。玩家没带圣击时依旧可用来填充。
  for(const npc of [false,true])for(const pack of ['single','near','far','idle','noSmite']){
    const {g,p,b,mate}=make('priest',2),u=npc?mate():p;
    const other=mkMob(g,'t_fei',40,pack==='far'?400:80,0);other.combat=pack!=='idle';
    u.target=b.id;u.res=u.resMax;u.cds.p_drain=4;check(u.flags.t_hexflame);
    if(pack==='noSmite')u.sk[u.sk.indexOf('p_smite')]='';
    botAct(g,u,b,pack==='single'||pack==='noSmite'?[b]:[b,other],true);
    check.equal(u.cast?.id,pack==='near'||pack==='noSmite'?'p_prayer':'p_smite',pack+' npc='+npc)
  }
  {
    const {g,p,b,mate,act,used}=make('priest',2),npc=mate();
    for(const kind of ['arena','bg']){
      g.kind=kind;check.equal(khHolyAI(g,p,b,[b],true),false);
    }
    // 团本队友和五人本队友一样走主修循环，自己起手，不动玩家的读条和技能。
    g.kind='dungeon';npc.target=b.id;
    for(const raid of [true,false]){
      npc.gcd=0;npc.cast=null;npc.res=npc.resMax;npc.cds={};
      const n=used('p_drain')+used('p_smite');
      g.raid=raid;check.equal(khHolyAI(g,npc,b,[b],true),true,(raid?'团本':'五人')+'队友共用主修循环');
      check(npc.cast||npc.gcd>0,'队友要真的出手');check(!p.cast);check.equal(used('p_drain')+used('p_smite'),n);
    }
    g.auto=true;p.sk[p.sk.indexOf('p_drain')]='p_ward';
    addBuff(b,'sear',8,{by:p.id,dps:100,acc:0});p.res=100;
    act(false);check(!p.cast);check.equal(used('p_drain'),0);
    act();check.equal(p.cast?.id,'p_smite');
    // 玩家全自动保留暗牧主修，卸掉的主动技能仍不能施放。
    const path=khPath(g,p);
    check.equal(path.owner,p.id);check.equal(path.ti,2);check.equal(used('p_drain'),0);
    const other=khPath(g,npc);check(other&&other!==path);
    check.equal(other.owner,npc.id);check.equal(other.ti,2);
  }
}
const file=process.argv[2]||'index.html';
const js=fs.readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(js);
vm.runInNewContext(js.replace('/* party05-end */',()=> '('+run.toString()+')()'),{
  check:assert,window:{addEventListener(){}},document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}}},setInterval(){}
},{timeout:30000});
console.log('通过 · 圣骑士和牧师六主修循环、预留法力、惩戒和咒的耗蓝、走位、技能栏及对战隔离');
