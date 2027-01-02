'use strict';
// node tests/player-role-test.cjs [index.html]。玩家自己当坦克、当治疗时的提示和基础自动，首领支招只读介绍，普通伯爵两下重伤错开。
const sandbox=require('./world-sandbox.cjs');
function run(){
  const {ok,equal:eq}=assert;boot();loadGame();SND_ON=false;LW=CSSW=874;LH=CSSH=402;
  sceneRaidMap=sceneFiveMap=buildCity=()=>{};popup=()=>{};
  const hero=(cls,ti)=>{
    const c=newChar('seal','human',cls,'检查员');c.lv=LV_CAP;
    for(const b of botTrees(cls,ti))for(const t of TREE[cls][b].t)while(talAdd(c,t.id)){}
    CH=c;khMainSet(c,ti);addChar(c);CH=c;return c
  };
  const raid=(dg,id,heroic=false)=>{
    const L=raidBosses(dg),g=G=newDungeon(charStats(CH),dg,29,{from:0,done:L.slice(0,L.indexOf(id)),heroic});
    g.bar=CH.bar;const b=g.boss=g.bossU.find(u=>u.mob===id);b.combat=true;b.combatT=g.t;
    for(const u of g.party){u.x=b.x+50;u.y=b.y}
    khDutyStart(g,b);g.ev.length=0;return {g,b,p:g.player}
  };
  let n=0;
  /* 治疗的基础自动：低于七成先抬最低的，没人掉血才打怪。玩家锁定的队友、手按的技能都排在前面 */
  for(const [cls,ti,heal,hit] of [['priest',0,'p_mend','p_smite'],['priest',1,'p_mend','p_smite'],['paladin',1,'pl_light','pl_strike']]){
    hero(cls,ti);const {g,b,p}=raid('youdu','t_fei');
    eq(roleOf(p),'heal',cls+ti);ok(p.sk.includes(heal),cls+' 栏里有'+heal);
    const mates=g.party.filter(u=>u!==p),input=()=>applyInput(g,p,g.input);
    const clear=()=>{p.cast=p.queue=null;p.gcd=0;p.cds={};p.res=p.resMax;p.actId='';g.ev.length=0;for(const u of g.party)u.hp=u.hpMax};
    g.khBasic=true;g.auto=false;p.x=b.x+40;p.target=b.id;p.ftarget=0;
    clear();input();eq(p.cast?.id||p.actId,hit,'没人掉血就打怪');
    clear();mates[2].hp=mates[2].hpMax*.72;input();eq(p.cast?.id||p.actId,hit,'七成以上不抬');
    clear();mates[2].hp=mates[2].hpMax*.6;mates[4].hp=mates[4].hpMax*.4;input();
    eq(p.cast?.id,heal);eq(p.cast.tid,mates[4].id,'先抬最低的');eq(p.target,b.id,'不换玩家选的目标');eq(p.ftarget,0);
    // 读到一半有人更低，也不改口
    mates[6].hp=mates[6].hpMax*.2;const c=p.cast;input();eq(p.cast,c,'不打断正在读的条');
    clear();mates[2].hp=mates[2].hpMax*.6;mates[4].hp=mates[4].hpMax*.4;p.ftarget=mates[2].id;input();
    eq(p.cast.tid,mates[2].id,'玩家锁定的人低于七成就先抬他');eq(p.ftarget,mates[2].id);
    clear();mates[4].hp=mates[4].hpMax*.4;p.gcd=1;input();ok(!p.cast,'公共冷却里不动');
    clear();mates[4].hp=mates[4].hpMax*.4;g.input.mx=1;input();ok(!p.cast,'走动时不读条');g.input.mx=0;
    clear();mates[4].hp=mates[4].hpMax*.4;g.khBasic=false;input();ok(!p.cast,'手动档不替他抬');g.khBasic=true;
    clear();mates[4].hp=mates[4].hpMax*.4;p.sk[p.sk.indexOf(heal)]='';input();eq(p.cast?.id||p.actId,hit,'卸下治疗就照旧打怪');
    ok(khBasicHint().length<90);n++
  }
  for(const [cls,ti] of [['mage',1],['priest',2],['paladin',0]]){hero(cls,ti);const {p}=raid('youdu','t_fei');eq(khBasicHealId(p),'',cls+ti+' 不是治疗，基础自动不抬人')}
  /* 玩家当坦克：重击说「打你 · 开减伤」，减伤键套圈。待命 40 秒才撤，最后 10 秒在右下角倒数 */
  for(const [cls,wall] of [['warrior','w_wall'],['paladin','pl_ward']]){
    hero(cls,0);const {g,b,p}=raid('youdu','t_fei',true);
    eq(g.tank,p);eq(khHeavySay(g,p,'护住'),'打你 · 开减伤');
    const other=g.tanks.find(u=>u!==p);eq(khHeavySay(g,other,'护住'),' · 护住'+other.name);
    bpBegin(g,b);const a=g.bp.landPlan;ok(a,cls);
    eq(khBraceKey(g,p),-1,'没重击不圈');
    a.heavy={u:p,at:g.t+2};const i=khBraceKey(g,p);ok(i>=0&&(g.bar[i]===wall||g.bar[i]==='pl_shield'),'圈减伤键');
    addBuff(p,'wall',5,{by:p.id});eq(khBraceKey(g,p),-1,'开了就不圈');p.buffs.length=0;
    a.heavy={u:other,at:g.t+2};eq(khBraceKey(g,p),-1,'打别人不圈');a.heavy=null;
    eq(KH_IDLE.out,40);eq(KH_IDLE.warn,10);
    const D=g.khDuty;khRaidActive(g);const from=g.t;g.heroic=false;
    g.t=from+29.9;khDutyTick(g);ok(!D.warned&&g.state==='play');
    g.t=from+30.1;khDutyTick(g);ok(D.warned&&g.state==='play');ok(g.ev.some(e=>e.k==='khIdle'));
    khRaidActive(g);ok(!D.warned);g.t+=40.1;khDutyTick(g);eq(g.state,'wipe');eq(g.khRetreat,1);n++
  }
  /* 换坦只说一句：大字还在就不再头顶叠字 */
  {
    hero('warrior',0);const {g,p}=raid('youdu','t_taowu',true);
    g.t=30;let said=[];banner=m=>said.push(m);toast=()=>{};
    mech3Events(g,{k:'swapNeed',u:p.id,from:0,n:3});mech3Events(g,{k:'tauntMe',why:'swap'});eq(said.length,1,said.join('/'));
    g.t+=4;mech3Events(g,{k:'tauntMe',why:'swap'});eq(said.length,2);mech3Events(g,{k:'tauntMe',why:'swal'});eq(said.length,3,'吞了主坦照样说');n++
  }
  /* 三祝同源连着五秒没拉开，直接说往哪边拉 */
  {
    hero('warrior',0);const {g,b,p}=raid('tianqing','tq_chen');
    const y=mkMob(g,'tq_xing',b.lv,b.x+90,b.y),x=b;g.m7={us:[x,y]};x.m7link=y.id;y.m7link=x.id;x.target=p.id;y.target=0;x.m7k=.45;g.t=20;
    eq(khBondPull(g),'');g.t+=4;eq(khBondPull(g),'','五秒以内不吵');g.t+=1.2;
    const s=khBondPull(g);ok(/^把.+往.+拉 · 现在伤害只算 45%$/.test(s),s);
    x.m7link=0;eq(khBondPull(g),'');n++
  }
  /* 支招、问答、团灭页只读介绍 */
  for(const dg of ['youdu','tianqing','night'])for(const id of raidBosses(dg)){
    const book=khBookPlain(JSON.stringify(KH_BOSS_BOOK[id]));
    for(const heroic of [false,true]){
      const M=khBookQa(id,heroic);ok(M.qa.length>6,id);
      for(const [q,a] of M.qa){
        ok(a&&a.length<=170,id+' '+q+' '+a.length);
        for(const s of khBookSents(a,true))ok(book.includes(s.replace(/^.{0,16}?：/,''))||/^英雄才有/.test(s)||a===KH_PLANS[id]?.hardTip,id+' 不是介绍里的话：'+s);
      }
      if(!heroic)for(const [q,a] of M.qa.slice(0,4))ok(!/英雄/.test(a),id+' 普通本别提英雄：'+a);
      const notes=khDutyNotes(id,heroic);eq(notes.length,3);for(const t of notes)ok(t&&t.length<=80,id+' '+t);
      for(const k of Object.keys(NT_TERROR.NAME))khBookFix(id,k,heroic);
      for(const k in KH_FAULT_FIND){const t=khBookFix(id,k,heroic);ok(t,id+' '+k);if(!heroic)ok(!/英雄/.test(t),id+' '+k+' '+t)}
    }
    n++
  }
  {
    const id='nt_gargoyle',at=khBookPick(id,'石像鬼要不要拉开');ok(at>0&&/拉|靠|贴/.test(khBookQa(id).qa[at][1]));
    ok(/镜/.test(khBookQa('nt_witch').qa[khBookPick('nt_witch','拾镜怎么打')][1]))
  }
  /* 坦克一分钟内被普攻打倒：第一条就说坦克 */
  {
    hero('mage',1);const {g}=raid('night','nt_gargoyle');
    eq(crewTankLine(g,'nt_gargoyle'),'');
    g.khTankFall={id:'nt_gargoyle',me:false,cls:'warrior',t:21};ok(/^坦克开打 21 秒就被普攻打倒/.test(crewTankLine(g,'nt_gargoyle')));
    g.khTankFall.me=true;ok(/^你开打 21 秒/.test(crewTankLine(g,'nt_gargoyle')));eq(crewTankLine(g,'nt_wolf'),'');
    g.state='wipe';g.khCrew={tip:'阿青「'+crewTankLine(g,'nt_gargoyle')+'」',progress:'慢慢熟了'};ok(!/普攻打倒/.test(crewWipeNote(g))&&/慢慢熟了/.test(crewWipeNote(g)),'顶上说过就不重复');
    let html='';const keep=popup;popup=(t,h)=>{html=h};KhPlate.pic=KhPlate.seal=()=>'';Tale.view=()=>0;Tale.hang=()=>{};khWipeHTML=()=>'';showRaidWipe();popup=keep;ok(/pbWhy">你开打 21 秒/.test(html),html.slice(0,200));n++
  }
  /* 普通伯爵：血月盛宴和逆流至少隔开 4 秒。英雄不变 */
  {
    hero('mage',1);ok(NT_FEAST_GAP.normal>=4&&NT_FEAST_GAP.heroic===0);
    for(const heroic of [false,true]){
      const {g,b}=raid('night','nt_count',heroic);bpBegin(g,b);ntStart(g,b);NT_TERROR.mute(g.night);
      const q=g.night,m=q.manor;ok(m.count);
      q.court||={};q.court.event={k:'blood',at:g.t+3.6};m.energy=100;m.moon=0;m.spawn=m.boil=m.cast=m.claw=g.t+99;
      const at=q.court.event.at;ntTick(g,TICK);
      if(m.moon){if(heroic)ok(m.moon<at+4);else ok(m.moon-at>=NT_FEAST_GAP.normal-.1,'盛宴晚于逆流 '+(m.moon-at))}
      else assert.fail('盛宴没有起手')
    }
    n++
  }
  console.log('通过 · '+n+' 组：治疗基础自动、坦克提示和待命、同源拉开、二十四个首领支招只读介绍、坦克先倒、盛宴错开逆流')
}
sandbox(run).catch(e=>{console.error(e.stack);process.exitCode=1});
