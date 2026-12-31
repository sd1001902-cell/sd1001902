'use strict';
// node tests/mount-fight-test.cjs [index.html]。打怪必须下马（用户 2026-12-31 定）：野外、五人本、秘境、团本，手动和全自动，七职业。
// 副本里队友跟着主角一起上下马。只用内存里的临时角色。
const {readFileSync}=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const file=process.argv[2]||'index.html';
const raw=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(raw,'找不到 05 版程序');
function run(){
  const {ok,equal:eq}=assert;
  const hero=(cls,ti)=>{const c=newChar('seal','human',cls,'骑手');c.lv=40;khTalTop(c,ti);CH=c;SAVE.chars=[c];SAVE.cur=0;khMountGrant(c,'horse',{});c.khSaddle='horse';c.khMounted=1;return c};
  const said=[];toast=t=>said.push(t);saveGame=()=>true;
  // 每一下伤害都查：主角这边直接打出去的，出手的人和主角都不能还骑着。骑士的纵马追逐除外
  let hits=0;const deal=dealDmg;
  dealDmg=function(g,s,t,d,o={}){
    if(s?.team===0&&t.team===1&&g.kind!=='arena'&&!g.night?.chase&&!g.rideQuest){
      hits++;const far=(o.periodic||o.khPeriodic)&&g.kind==='field';
      if(!far){const r=khRider(g,s);const v=deal.apply(this,arguments);if(v)ok(!khRider(g,s)&&!khRider(g,g.player),[g.kind,g.dgId,s.cls,s.kind,o.khFrom,r].join(' ')+' 骑着打怪');return v}
    }
    return deal.apply(this,arguments)
  };
  const same=(g,w)=>{const on=!!khRider(g,g.player);for(const u of g.party)if(u.alive&&u!==g.player)eq(!!khRider(g,u),on,w+' '+u.name+' 和主角不一致');return on};
  const specs=[['warrior',1],['warrior',0],['paladin',2],['hunter',1],['rogue',0],['priest',0],['mage',0],['warlock',0],['warlock',1]];
  const out=[];
  // —— 野外：骑着路过，怪追、宠物、普攻都不动手；一出手就下，收手三秒上 ——
  for(const [cls,ti] of specs){
    const c=hero(cls,ti),g=G=newField(charStats(c),c.fac,345,{zone:'wastes'});khMountSync(g,c);g.auto=false;g.khBasic=true;
    for(const e of g.units)if(e.team===1)e.alive=false;
    const p=g.player,m=mkMob(g,'wolf',40,p.x+46,p.y,{});g.units.push(m);m.hp=m.hpMax=1e9;m.pow=0;p.hp=p.hpMax=1e7;p.res=p.resMax;engage(g,m,p);p.target=m.id;
    const step=(n,fn)=>{for(let i=0;i<n;i++){fn?.();tickG(g);g.ev.length=0}};
    const hp0=m.hp;step(40,()=>{g.input.mx=i40()*1;g.input.my=0;m.x=p.x+46;m.y=p.y});
    eq(m.hp,hp0,cls+' 骑着跑过去还打了怪');eq(khRider(g,p),'horse',cls+' 路过就被拽下马');
    g.input.mx=0;const id=p.sk.find(x=>SK[x]?.tg==='enemy'&&!SK[x].burst);ok(id,cls);p.gcd=0;p.res=p.resMax;
    let n=0;for(;n<90&&khRider(g,p);n++){g.input.press=[p.sk.indexOf(id)];step(1)}
    ok(n<90,cls+' 出手没下马');eq(khRideSpeed(g,p),1);
    said.length=0;eq(khMountHalt(g),'交战');khMountToggle(g);eq(c.khMounted,1);ok(/打怪必须下马/.test(said[0]),said[0]);
    step(90);ok(!khRider(g,p),cls+' 打着打着又骑上了');
    m.alive=false;m.hp=0;g.khBasic=false;step(100);eq(khRider(g,p),'horse',cls+' 打完没骑回去');eq(khMountHalt(g),'');
    out.push(cls+ti)
  }
  function i40(){return 1}
  // 没骑马的时候，刚交手完也不能上
  {const c=hero('mage',0);c.khMounted=0;const g=G=newField(charStats(c),c.fac,345,{zone:'wastes'});khMountSync(g,c);const p=g.player,m=mkMob(g,'wolf',40,p.x+60,p.y,{});g.units.push(m);m.hp=m.hpMax=1e9;
    dealDmg(g,m,p,10,{phys:1});eq(khMountHalt(g),'交战');said.length=0;khMountToggle(g);ok(!c.khMounted&&/脱战后/.test(said[0]));g.t+=3.1;eq(khMountHalt(g),'');khMountToggle(g);eq(c.khMounted,1)}
  // —— 五人本、秘境、团本：全自动真打，全程一起上下马 ——
  const go=(name,c,o,secs)=>{
    const g=G=newDungeon(charStats(c),name,1097,o);khMountSync(g,c);g.auto=true;g.manual=false;
    let rode=0,foot=0,swaps=0,was=null;const h0=hits;
    ok(same(g,name+' 进门'),name+' 进门没有一起骑');
    for(let i=0;i<secs*30&&g.state==='play';i++){tickG(g);g.ev.length=0;for(const u of g.party)if(u.alive)u.hp=u.hpMax;const on=same(g,name);if(on)rode++;else foot++;if(was!==null&&was!==on)swaps++;was=on;
      if(!on)eq(khRideSpeed(g,g.player),1)}
    ok(hits-h0>40,name+' 没打起来 '+(hits-h0));ok(foot>30&&(rode>30||name==='liubo'),name+' 骑 '+rode+' 走 '+foot);ok(swaps<secs/3,name+' 来回上下马 '+swaps);out.push(name+(o.ks?'秘境':'')+' 骑'+Math.round(rode/30)+'秒 换'+swaps)
  };
  for(const id of ['ruins','xiong','xuangong','liubo','tiangui']){go(id,hero('warrior',1),{auto:true},75);go(id,hero('warlock',1),{auto:true,ks:{lv:3}},75)}
  // 团本：走到第一个首领跟前开打，再撤退，全队要一起下、一起上
  for(const id of ['youdu','tianqing','night'])for(const [cls,ti] of [['hunter',1],['warlock',0]]){
    const c=hero(cls,ti),g=G=newDungeon(charStats(c),id,77,{from:0,done:[]});khMountSync(g,c);g.auto=false;g.khBasic=true;
    const p=g.player,h0=hits,b=g.bossU.find(u=>u.mob===raidBosses(id)[0]);ok(b,id+' 没有首领');
    const t=n=>{for(let i=0;i<n;i++){if(b.combat&&b.alive){botAI(g,p,TICK);g.input.mx=p.mx;g.input.my=p.my}else g.input.mx=g.input.my=0;tickG(g);g.ev.length=0;for(const u of g.party){u.hp=u.hpMax;u.res=u.resMax}same(g,id)}};
    const clear=()=>{for(const u of g.units)if(u.team===1&&u.kind!=='boss')u.alive=false};clear();b.hp=b.hpMax=1e10;
    t(30);ok(khRider(g,p),id+' 进门没骑');eq(khRideSpeed(g,g.party.find(u=>u!==p)),1.35);
    g.party.forEach((u,i)=>{u.x=u.px=b.x+(i%5-2)*60;u.y=u.py=b.y+120+Math.floor(i/5)*45});
    p.target=b.id;g.input.pull=1;t(20*30);
    ok(hits-h0>40,id+' 没打起来 '+(hits-h0));ok(!khRider(g,p),id+' 打首领还骑着');eq(khMountHalt(g),'交战');
    b.hp=5;for(let i=0;i<30*40&&b.alive;i++){if(b.hp>5)b.hp=5;t(1)}ok(!b.alive,id+' 首领没倒');
    clear();t(1);let wait=0;for(;wait<30*20&&!khRider(g,p);wait++)t(1);
    ok(khRider(g,p),id+' 打完没骑回去 '+[g.state,g.calm,g.seal,g.khFoot-g.t]);out.push(id+' 打完'+(wait/30).toFixed(0)+'秒上马')
  }
  // 队友坐骑不再能单独藏起来
  {const c=hero('mage',0);SAVE.set.muteRiders=1;const g=G=newDungeon(charStats(c),'ruins',5,{});khMountSync(g,c);ok(same(g,'旧开关'));delete SAVE.set.muteRiders;
    c.khMounted=0;khMountSync(g,c);ok(!same(g,'下马'))}
  console.log('打怪必须下马通过：'+out.join('、')+'；共查 '+hits+' 下伤害')
}
vm.runInNewContext(require('./field-fixture.cjs')(raw).replace('/* party05-end */',()=>';('+run.toString()+')();'),{
  assert,console,document:{head:{insertAdjacentHTML(){}},querySelectorAll(){return []},querySelector(){return null}},window:{addEventListener(){}},setInterval(){}
},{filename:file,timeout:170000});
