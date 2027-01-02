'use strict';
// node tests/talent-alt-test.cjs [index.html]。惩戒、咒主修点坦克、治疗系天赋另得的那一句（data/talents.js 的 alt）。
// 坦克、治疗主修一点不变，惩戒、咒的秒伤一点不变，只多保命和回蓝。临时角色，不碰存档。
const sandbox=require('./world-sandbox.cjs');
async function run(){
  Math.random=MRND=mkRng(77);boot();SND_ON=false;
  const near=(a,b,d,why)=>assert(Math.abs(a-b)<=d,why+'：'+a+' 应为 '+b);
  const hero=(cls,ti,only)=>{
    const c=newChar('seal','human',cls,'试点');c.lv=40;c.tal={};
    for(const t of TREE[cls][ti].t)while(talCan(c,t.id)&&talAdd(c,t.id));
    for(const id of only||[])for(const t of [TAL[id]])for(let i=0;i<t.max;i++)c.tal[id]=i+1;
    assert(khMainSet(c,ti));c.eq=khGuildStarter({c:cls},40);return c
  };
  // 一、惩戒、咒够得着的副系天赋都有用：七个带 alt，圣壤、齐心原来就有用
  const L=['l11','l12','l13','l21','l22','l23','l25'],P=['p11','p12','p15','p21','p22','p23','p25'],alts=Object.keys(TAL).filter(id=>TAL[id].alt);
  assert.deepEqual(alts.sort(),[...L,...P].sort());
  for(const id of alts){
    const t=TAL[id],[flag,d]=t.alt;
    assert(flag.startsWith('t_a_')&&t.tree<2&&(t.row||0)<2,id);
    assert(d.startsWith(t.cls==='paladin'?'主修惩戒时':'主修咒时')&&!d.includes('。')&&d.length<=36,id+' 只写一句：'+d);
    assert.equal(d.includes('每点'),t.max>1,id+' 每点');
  }
  // 二、别的主修一点不变：把 alt 整个拿掉，面板一模一样
  const view=st=>JSON.stringify(st),strip=f=>{const keep=alts.map(id=>[id,TAL[id].alt]);for(const [id] of keep)delete TAL[id].alt;try{return f()}finally{for(const [id,a] of keep)TAL[id].alt=a}};
  for(const cls of CLS_LIST)for(const ti of [0,1,2]){
    const c=hero(cls,ti);for(const b of botTrees(cls,ti))for(const t of TREE[cls][b].t)while(talCan(c,t.id)&&talAdd(c,t.id));
    const now=charStats(c),old=strip(()=>charStats(c)),out=ti===2&&(cls==='paladin'||cls==='priest');
    assert.equal(view(now)===view(old),!out,cls+ti);
    assert.equal(Object.keys(now.flags).some(k=>k.startsWith('t_a_')),out,cls+ti);
    if(out){near(now.hpMax/old.hpMax,cls==='paladin'?1.06:1.04,.001,'生命');for(const k of ['pow','crit','dmgP','armor'])assert.equal(now[k],old[k],k)}
  }
  // 竞技场、战场不算：对战的面板和拿掉 alt 一样
  for(const cls of ['paladin','priest']){
    const c=hero(cls,2);for(const b of botTrees(cls,2))for(const t of TREE[cls][b].t)while(talCan(c,t.id)&&talAdd(c,t.id));
    assert.equal(view(charStats(c,true)),view(strip(()=>charStats(c,true))),cls+' 对战');
    assert.equal(view(arenaStats(c)),view(strip(()=>arenaStats(c))));
    const old=outfit=>view(strip(()=>outfit())),foe=()=>arenaFoe(c,mkRng(5),{cls,tree:2,tier:2}).ps;assert.equal(view(foe()),old(foe),cls+' 对手');
    const T=bgTeams(c,mkRng(5));for(const ps of [...T.a,...T.b].map(x=>x.ps||x))assert(!Object.keys(ps.flags||{}).some(k=>k.startsWith('t_a_')),'战场');
  }
  // 三、面板：仇恨反过来减，回蓝变快
  {
    const a=charStats(hero('paladin',2)),b=charStats(hero('paladin',2,['l12','l22']));
    near(b.thrK-a.thrK,-.2,1e-9,'威压');near(b.regenK-a.regenK,.2,1e-9,'省力');
    near(charStats(hero('paladin',0,['l12'])).thrK-charStats({...hero('paladin',0),tal:{...hero('paladin',0).tal,l12:0}}).thrK,.2,1e-9,'坦克照旧加仇恨');
  }
  // 四、实战。主角只点要测的那几个副系天赋
  const stage=(cls,only,kind='field')=>{
    const g=baseG(kind,91,{});g.khBasic=false;g.manual=true;g.calm=0;g.pull=true;g.led=ledNew();g.rnd=()=>.999;
    const u=mkHero(g,charStats(hero(cls,2,only)),0,0,true),m=mkHero(g,charStats(hero('warrior',0)),30,0,false),e=mkMob(g,'t_fei',40,40,0);
    e.combat=true;e.hp=e.hpMax=1e9;u.target=e.id;g.boss=e;g.party=[u,m];u.sec.leech=0;      // 装备吸血另算
    const go=id=>{u.res=u.resMax;u.cds={};u.gcd=0;doSkill(g,u,id,e)},heals=()=>g.ev.filter(x=>x.k==='heal');
    return {g,u,m,e,go,heals}
  };
  const gain=(x,who,f)=>{const h=who.hp;f();return (who.hp-h)/who.hpMax};
  {
    const x=stage('paladin',['l21','l23','l25']),{u,m,go}=x;
    u.hp=u.hpMax*.7;near(gain(x,u,()=>go('pl_strike')),.015,1e-3,'暖光');
    u.hp=u.hpMax*.3;near(gain(x,u,()=>go('pl_strike')),.03,1e-3,'快手');
    m.hp=m.hpMax*.2;u.hp=u.hpMax*.7;const was=u.hp;near(gain(x,m,()=>go('pl_judge')),.015,1e-3,'光蕴给血最少的');assert.equal(u.hp,was,'自己不回');
    m.x=m.px=2000;near(gain(x,u,()=>go('pl_judge')),.015,1e-3,'够不着就给自己');
    u.hp=u.hpMax;const n=x.heals().length;go('pl_strike');assert.equal(x.heals().length,n,'满血不跳数字');
    const y=stage('paladin',[]);y.u.hp=y.u.hpMax*.5;const h=y.u.hp;y.go('pl_strike');y.go('pl_judge');assert.equal(y.u.hp,h,'没点就没有');
  }
  {
    const {g,u}=stage('paladin',['l13']);u.hp=u.hpMax*.5;
    const sec=()=>{const h=u.hp;for(let i=0;i<30;i++)tal2Tick(g,u,1/30);return (u.hp-h)/u.hpMax};
    sec();near(sec(),0,1e-9,'没站在灼地里');
    g.fz.push({id:g.nid++,k:'holy',x:u.x,y:u.y,r:137,t:8,acc:0,dmg:1,thr:1,by:u.id});near(sec(),.01,1e-3,'燎原');
    g.fz[0].by=-5;near(sec(),0,1e-9,'别人的灼地不算');
  }
  {
    const x=stage('priest',['p11','p15','p21','p22','p25']),{g,u,m,e,go}=x;
    m.hp=m.hpMax*.5;u.hp=u.hpMax*.8;near(gain(x,m,()=>go('p_drain')),.03,1e-3,'妙手');
    near(u.shield,300*u.pow,1e-6,'厚盾');assert.equal(u.shU,u.id);
    u.shield=9999;go('p_drain');assert.equal(u.shield,9999,'身上有更厚的盾就不换');
    const a=tal2Taken(g,e,u,1000,{});u.shield=0;near(a/tal2Taken(g,e,u,1000,{}),.94,1e-6,'勤护');
    u.shield=10;u.armor=0;u.sec=null;const h=u.hp;dealDmg(g,e,u,500,{raw:1,nocrit:1});
    const lost=g.ev.filter(z=>z.k==='dmg'&&z.t===u.id).at(-1).v;near((u.hp-h+lost)/u.hpMax,.06,2e-3,'反哺');
    const h2=u.hp;dealDmg(g,e,u,500,{raw:1,nocrit:1});assert(u.hp<h2,'没盾可碎就不回');
    u.flags.t_leech=0;      // 饮魂也回血，先关掉
    u.hp=u.hpMax*.5;m.hp=m.hpMax*.5;const q=m.hp;near(gain(x,u,()=>go('p_soulburn')),.03,2e-3,'春意');near((m.hp-q)/m.hpMax,.03,1e-3,'春意给队友');
  }
  {
    const {g,u}=stage('priest',['p23']);u.hp=u.hpMax*.39;tal2Tick(g,u,1/30);
    near(u.shield,700*u.pow,1e-6,'余荫');near(u.hp/u.hpMax,.47,2e-3,'余荫照旧回 8%');assert(g.ev.some(x=>x.e==='altward'));
    u.shield=0;u.hp=u.hpMax*.2;tal2Tick(g,u,1/30);assert.equal(u.shield,0,'冷却里不再套');
    for(let i=0;i<45*30+2;i++)tal2Tick(g,u,1/30);assert(u.shield>0,'45 秒后又能套');
  }
  // 五、秒伤不变：同一场木桩，带不带这几句打出来差不到百分之一
  for(const cls of ['paladin','priest']){
    const c=hero(cls,2);for(const b of botTrees(cls,2))for(const t of TREE[cls][b].t)while(talCan(c,t.id)&&talAdd(c,t.id));
    const real=mobAI;mobAI=()=>{};
    const hit=ps=>{const g=baseG('field',45119,{auto:true});g.calm=0;g.pull=true;const u=mkHero(g,ps,0,0,true),e=mkMob(g,'t_fei',40,40,0);e.combat=true;e.hp=e.hpMax=1e10;u.target=e.id;g.boss=e;
      for(let i=0;i<90*30;i++){if(!(u.cds[u.sk[SK_SLOTS]]>0))g.input.press.push(SK_SLOTS);tickG(g);g.ev.length=0}return u.dmg};
    const a=hit(charStats(c)),b=hit(strip(()=>charStats(c)));mobAI=real;assert(b>0);near(a/b,1,.01,cls+' 秒伤');
  }
  // 六、电脑队友同一套：惩戒、咒队友身上也带着
  for(const cls of ['paladin','priest']){const f=charStats(khPartyChar({cls,lv:40,fac:'seal',race:'human',name:'甲'},2,{eq:khGuildStarter({c:cls},40)})).flags;assert(f.t_a_hp&&f.khBranch===3,cls+' 队友')}
  // 七、天赋页：正在主修时是绿字，没主修是灰字，坦克看不出自己变了
  {
    const c=hero('paladin',2);CH=c;const on=talAlt(TAL.l11,khSpec(c)),off=talAlt(TAL.l11,khSpec(hero('paladin',0)));
    assert(on.includes('class="ok"')&&off.includes('class="dim"')&&on.includes('最大生命 +2%')&&on.includes('对战不算'));assert.equal(talAlt(TAL.l15,khSpec(c)),'');
    CH=hero('priest',2);assert(talAlt(TAL.p21,khSpec(CH)).includes('能挡 '+Math.round(100*charStats(CH).pow)+' 伤害'),'写自己现在能挡多少');
  }
  console.log('通过 · 惩戒、咒主修的 14 个副系天赋各有一句用处，别的主修面板一模一样，秒伤不变，队友同一套')
}
sandbox(run).catch(e=>{console.error(e);process.exitCode=1});
