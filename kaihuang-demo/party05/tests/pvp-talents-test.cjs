'use strict';
// node tests/pvp-talents-test.cjs [index.html]。临时角色。竞技场、战场走正式的换边、出手、弹道和结算。
const {readFileSync}=require('node:fs'),{Script}=require('node:vm'),check=require('node:assert/strict');
const kit=readFileSync(__dirname+'/heroic-gear-sim.cjs','utf8');
function run(){
  loadGame();
  const near=(a,b,label)=>check.ok(Math.abs(a-b)<=1,label+' '+a+' ≠ '+b);
  // 镇岳：三成转给立地的坦克，只替同队挡。一对一没有队友，开着打人不能打到自己。
  {
    const me=outfit('T3','warrior',0),foe=arenaFoe(me,mkRng(5),{cls:'mage',tree:0,tier:2}).ps;
    const hit=mount=>{
      const g=G=newArena(arenaStats(me),foe,7,{lvl:2}),{a,b}=g.arena;
      a.sec=b.sec=null;a.x=a.px=0;b.x=b.px=30;a.y=a.py=b.y=b.py=0;
      if(mount){addBuff(a,'mount',10);g.t2mount=1}
      arenaAs(g,a,b,()=>dealDmg(g,a,b,1000,{raw:1,nocrit:1}));
      return [a.hpMax-a.hp,b.hpMax-b.hp];
    };
    const [self,full]=hit(true);
    check.equal(self,0,'镇岳不能打到自己');check.equal(full,hit(false)[1]);check.ok(full>0);
  }
  // 招牌天赋和灼地在野外、副本加了力，竞技场、战场必须还是原来的数。
  {
    const old={army:200,quake:.6,phantom:235,hex:240,abyss:150,locust:200};
    check.deepEqual(Object.keys(T2K_PVP).sort(),Object.keys(old).sort());
    for(const k in old){
      for(const kind of ['arena','bg'])check.equal(t2v({kind},k),old[k],kind+' '+k);
      for(const kind of ['field','dungeon'])check.equal(t2v({kind},k),T2K[k]);
      check.ok(T2K[k]>old[k],k);
    }
    check.equal(T2K.quake,1);check.ok(/每下都是满伤害.*竞技场与战场每下六成$/.test(TAL.w39.d),TAL.w39.d);
    for(const ti of [0,2]){
      const g=baseG('field',3,{}),u=mkHero(g,charStats(outfit('T3','paladin',ti)),0,0,true);
      const lay=kind=>{g.kind=kind;g.fz.length=0;doSkill(g,u,'pl_ground',u);return g.fz[0].dmg},was=lay('arena');
      check.equal(lay('bg'),was);near(lay('field')*55,was*72,'灼地');near(lay('dungeon')*55,was*72,'灼地');
    }
  }
  // 战场：十六个人，只留下要测的天赋。side 是挨打的那一边，两边必须一样。
  function field(side){
    const T=bgTeams(outfit('T3','mage',0),mkRng(5)),g=G=newBg(T.a,T.b,7,{}),S=g.bg;
    S.cd=0;g.rnd=()=>.999;
    for(const u of g.units){
      u.x=u.px=u.side?900:-900;u.y=u.py=u.id*9;u.sec=null;u.armor=0;u.crit=0;u.aK=1;u.dmgP=1;
      u.flags={khBranch:u.flags.khBranch};u.hp=u.hpMax=1e7;u.shield=0;u.stk=null;u.buffs.length=0;
    }
    const mine=S.sides[side],his=S.sides[1-side],put=(u,x,y=0)=>{u.x=u.px=x;u.y=u.py=y};
    const guard=mine[0],mate=mine[5],foe=his[5],enemyGuard=his[0];
    put(mate,0);put(guard,60);put(foe,0,70);
    const hit=(how='出手',o={})=>{
      const was=g.units.map(u=>u.hp);
      if(how==='出手')bgAs(g,1-side,()=>dealDmg(g,foe,mate,1000,{raw:1,...o}));
      else{addProj(g,foe,mate,'arrow',99999,{dmg:1000,...o});bgProj(g,TICK);check.equal(g.proj.length,0)}
      return u=>was[g.units.indexOf(u)]-u.hp;
    };
    return {g,guard,mate,foe,enemyGuard,put,hit};
  }
  for(const side of [0,1]){
    for(const how of ['出手','弹道']){
      const {g,guard,mate,foe,enemyGuard,put,hit}=field(side);
      const full=hit(how)(mate);check.ok(full>0);
      g.t2mount=1;addBuff(enemyGuard,'mount',10);put(enemyGuard,20);
      let lost=hit(how);
      check.equal(lost(mate),full,'对面的坦克不替你挡');check.equal(lost(enemyGuard),0);
      addBuff(guard,'mount',10);lost=hit(how);
      near(lost(guard),full*.3,side+how+' 坦克替挡');near(lost(mate),full*.7,side+how+' 队友少挨');
      check.equal(lost(foe),0);
      put(guard,170);check.equal(hit(how)(mate),full,'超出 160 码不挡');
    }
    // 减伤、暴击伤害、血怒上限、不退、弹道天赋，战场和竞技场一样算。
    {
      const {g,mate,foe,hit}=field(side),full=hit()(mate);
      mate.flags.t_bastion=3;addBuff(mate,'t_bastion',6);
      near(hit()(mate),full*.88,'砺盾减伤');mate.buffs.length=0;
      foe.crit=1;g.rnd=()=>0;near(hit()(mate),full*1.6,'暴击');
      foe.flags.t_critdmg=5;near(hit()(mate),full*1.75,'暴击伤害');
      foe.flags.fury=1;foe.flags.t_furymax=2;for(let i=0;i<9;i++)hit();
      check.equal(foe.stk.n,7,'血怒上限');
      mate.flags.t_laststand=3;mate.t2=true;mate.hp=50;hit();
      check.ok(mate.alive&&mate.hp===mate.hpMax*.1&&hasBuff(mate,'wall'),'不退保命');
      mate.hp=50;hit();check.ok(!mate.alive,'不退有自己的冷却');
    }
    {
      const {g,foe,hit}=field(side);
      foe.t2=true;foe.t2s={};foe.flags.t_kindling=1;
      hit('弹道',{khFrom:'m_bolt'});hit('弹道',{khFrom:'m_bolt'});
      check.equal(foe.t2s.kin,2,'薪火记没暴击的炎弹');check.equal(foe.t2p,null);
    }
    // 炽壤：站在对面灼地里打人才少一成半，自己这边铺的不能反过来压低自己人。
    {
      const {g,guard,mate,foe,enemyGuard,hit}=field(side),full=hit()(mate);
      const lay=by=>{by.flags.t_scorch=1;g.fz=[{id:g.nid++,k:'holy',x:foe.x,y:foe.y,r:105,t:8,acc:0,dmg:0,by:by.id}]};
      lay(enemyGuard);check.equal(hit()(mate),full);lay(guard);near(hit()(mate),full*.85,'炽壤');
    }
  }
  // 全自动会放惩戒的圣光之刃、神圣风暴和破阵的撕裂，别的主修没有这几招。
  for(const [cls,ti,want] of [['paladin',2,['pl_blade','pl_storm']],['warrior',1,['w_tear']],['paladin',0,[]],['warrior',2,[]]]){
    const ch=outfit('T3',cls,ti),used={},count=g=>{
      for(const e of g.ev)if(e.k==='sk'&&e.u===g.player.id)used[e.id]=(used[e.id]||0)+1;g.ev.length=0;
    };
    for(const [cls2,tree] of [['priest',0],['warrior',0],['mage',1]]){
      const g=G=newArena(arenaStats(ch),arenaFoe(ch,mkRng(9),{cls:cls2,tree,tier:3}).ps,33,{lvl:3,lvlP:1});g.auto=true;
      for(let i=0;i<4000&&g.state!=='over';i++){tickG(g);count(g)}
      check.equal(g.state,'over');
    }
    const arena={...used};for(const id in used)delete used[id];
    const T=bgTeams(ch,mkRng(8)),g=G=newBg(T.a,T.b,71,{});g.auto=true;
    for(let i=0;i<100/TICK&&g.state==='play';i++){tickG(g);count(g)}
    for(const u of g.units)check.ok(Number.isFinite(u.hp+u.x+u.y+u.res+u.shield+u.dmg));
    for(const id of ['pl_blade','pl_storm','w_tear'])for(const [name,n] of [['竞技场',arena[id]],['战场',used[id]]])
      check.equal(n>0,want.includes(id),name+' '+cls+ti+' '+id+' '+(n||0)+' 次');
  }
  console.log('通过 · 镇岳只替同队挡、招牌天赋和灼地在对战里照旧数、战场两边都接上深层天赋、炽壤认自己人、全自动会放惩戒和破阵的专属技能');
}
const js=readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
check.ok(js,'未找到 05 程序');
const outfit=kit.slice(kit.indexOf('  function outfit('),kit.indexOf('  function fight('));
new Script(js.replace('/* party05-end */',()=>'(()=>{'+outfit+';('+run+')()})();')).runInNewContext({
  check,assert:check,console,window:{addEventListener(){}},setInterval(){},requestAnimationFrame(){},performance:{now:()=>0},
  document:{head:{insertAdjacentHTML(){}},querySelectorAll(){return []}},
  localStorage:{getItem(){return null},removeItem(){},setItem(){}}},{timeout:120000});
