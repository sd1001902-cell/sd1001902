'use strict';
// node tests/tank-lead-test.cjs [index.html]。坦克聚怪、接怪、一次拉几组、轮流念咒。只用内存角色。
const {readFileSync}=require('node:fs'),path=require('node:path'),{Script}=require('node:vm'),assert=require('node:assert/strict');
function exercise(){
  loadGame();KS_ON=true;
  const {ok,equal:eq}=check;
  const hero=(cls,tree)=>CH=outfit('T3',cls,tree);
  const enter=(dg,lv=19,auto=true)=>{
    const g=G=newDungeon(charStats(CH),dg,7,{auto,ks:{lv,aff:[]}});
    g.bar=CH.bar;g.auto=auto;g.manual=!auto;return g
  };
  const mobs=g=>g.units.filter(e=>e.team===1&&e.alive&&e.combat&&!e.reset);
  const pack=(g,n=1)=>[...g.tw.loaded].filter(i=>groups[i][3]&&g.tw.packs[i].length>2&&!g.tw.packs[i].some(e=>e.kind==='boss')).slice(0,n).map(i=>g.tw.packs[i]);

  // 全队挪到这组怪旁边，由指定的人开怪。
  const open=(g,who,list)=>{
    const at=list[0];for(const u of g.party)Object.assign(u,{x:at.x-170,y:at.y,px:at.x-170,py:at.y});
    who.target=at.id;list.forEach((e,i)=>{e.x=e.px=at.x+(i%4)*24;e.y=e.py=at.y+(i>>2)*20;engage(g,e,who,null,true);if(!e.combat){e.combat=true;e.combatT=g.t;e.threat={[who.id]:1};e.target=who.id}});
    g.pull=true
  };
  /* 拉几组 */
  hero('warlock',0);
  eq(khLeadCount(),2,'没选过就是两组');khLeadSet(3);eq(khLeadCount(),3);
  for(const dg of ['xiong','ruins','xuangong','liubo','tiangui']){
    const g=enter(dg);ok(khAtlas(g)&&khLeadOn(g),dg+' 电脑坦克带头');
    const e=khAtlas(g).plan(g);ok(e,'地图挑得出下一组');
    ok(khLeadStart(g,e,3),dg+' 开始拉');
    const c=g.tw.chain;ok(c.wild&&c.ids.length>=1&&c.ids.length<=3&&new Set(c.ids).size===c.ids.length);
    ok(c.ids.filter(i=>g.tw.packs[i].some(m=>m.kind==='boss')).length===0||c.ids.length===1,'首领不和别的组一起拉')
  }
  /* 全自动拉三组，聚好了坦克身边站满，仇恨都在坦克 */
  {
    const g=enter('xiong');let most=0,bind=0,packed=null;
    for(let n=0;n<30*60&&!packed;n++){
      tickG(g);for(const x of g.ev)if(x.e==='khBind')bind++;g.ev.length=0;
      most=Math.max(most,g.tw.chain?.count||0);
      if(g.tw.chain?.phase==='packed')packed=mobs(g)
    }
    eq(most,3,'接上三组');ok(packed&&packed.length>=10,'一波十只以上');
    ok(packed.filter(e=>e.target===g.tank.id).length>=packed.length*.8,'怪都打坦克');
    ok(packed.filter(e=>dist(e,g.tank)-e.r<130).length>=packed.length*.7,'怪都在坦克身边');
    ok(g.player.alive)
  }
  /* 选一组就只拉一组 */
  {
    khLeadSet(1);const g=enter('xiong');let most=0;
    for(let n=0;n<30*20;n++){tickG(g);g.ev.length=0;most=Math.max(most,g.tw.chain?.ids.length||0)}
    eq(most,1);khLeadSet(3)
  }
  /* 玩家一口气开两组：两秒内全到坦克身上 */
  for(const dg of ['xiong','tiangui','xuangong']){
    const g=enter(dg,19,false),p=g.player,[a,b]=pack(g,2),at=a[0];
    for(const u of g.party){u.x=u.px=at.x-(u===p?180:420);u.y=u.py=at.y}
    for(const [i,e] of [...a,...b].entries()){e.x=e.px=at.x+(i%4)*26;e.y=e.py=at.y+(i>>2)*26-20;e.hx=e.x;e.hy=e.y;engage(g,e,p,null,true)}
    const all=[...a,...b].filter(e=>e.combat);ok(all.length>=6);
    let t=null;for(let n=0;n<30*3&&t===null;n++){tickG(g);g.ev.length=0;if(all.every(e=>!e.alive||!e.combat||e.target===g.tank.id))t=n/30}
    ok(t!==null&&t<2.2,dg+' 两组都接走，用时 '+t)
  }
  /* 嘲讽接走正在念的那发，晕住的直接断掉 */
  {
    const g=enter('xiong',19,false),p=g.player,t=g.tank,[a]=pack(g,1),e=a[0];
    open(g,p,a);e.bc={id:'cast',n:'验收',t:0,dur:2,intr:1,ab:{dmg:1,eff:'bolt'},tid:p.id};
    t2taunt(g,t,e,5);eq(e.bc.tid,t.id,'转打坦克');eq(e.target,t.id);
    e.bc.tid=p.id;const o=g.party.find(u=>u!==t&&u!==p);t2taunt(g,o,e,5);eq(e.bc.tid,p.id,'不是坦克嘲讽就不改');
    a.forEach((m,i)=>{m.x=m.px=e.x+i*30;m.y=m.py=e.y;m.buffs.length=0;m.target=p.id});
    Object.assign(t,{x:e.x-150,y:e.y,px:e.x-150,py:e.y,dash:null,stun:0});t.cds.w_bind=0;
    ok(khBindCast(g,t));ok(!e.bc,'念到一半的被拽断');eq(t.cds.w_bind,KH_BIND.cd);
    ok(a.every(m=>m.target===t.id&&m.stun>0));ok(a.some(m=>m.khSlide));
    for(let n=0;n<15;n++){tickG(g);g.ev.length=0}
    ok(a.every(m=>!m.alive||dist(m,t)-m.r<110),'拽到身前');ok(!khBindReady(t))
  }
  /* 混战时一只念完下一只再念，单组照旧 */
  {
    const g=enter('xiong',19,false),all=pack(g,2).flat(),a={intr:1};
    open(g,g.player,all);
    const on=all.filter(e=>e.combat);ok(on.length>6);
    on[0].bc={id:'cast',intr:1,t:0,dur:2};ok(khCastWait(g,on[1],a));ok(!khCastWait(g,on[0],a));ok(!khCastWait(g,on[1],{}),'断不了的不排队');
    on[0].bc=null;ok(!khCastWait(g,on[1],a));
    on[0].bc={id:'cast',intr:1,t:0,dur:2};for(const e of on.slice(5))e.combat=false;ok(!khCastWait(g,on[1],a),'单组不排队')
  }
  /* 灭了先少拉一组，打过去就恢复 */
  {
    const g=enter('xiong');g.tw.haul=3;g.state='wipe';khLeadWipe(g);eq(g.tw.haulCap,2);eq(khLeadMany(g),2);
    g.state='play';g.tw.haul=2;khLeadTick(g);eq(g.tw.haulCap,0);eq(khLeadMany(g),3)
  }
  /* 打起来的小怪拖多远都不跑；掉队六秒才回家；回家回的是原位 */
  for(const dg of ['xiong','ruins','xuangong','liubo','tiangui']){
    const g=enter(dg,19,false),[a]=pack(g,1),from=a.map(e=>[e.hx,e.hy]),i=a[0].twIdx;
    open(g,g.player,a);for(const e of a)e.hpMax=e.hp=1e9;
    for(let n=0;n<3;n++){tickG(g);g.ev.length=0}
    const room=[...g.tw.loaded].map(j=>g.tw.packs[j]).filter(v=>v[0]&&dist(v[0],a[0])>1000).sort((x,y)=>dist(x[0],a[0])-dist(y[0],a[0]))[0]?.[0];
    ok(room,dg+' 有一千码外的落脚点');
    for(const u of g.party)u.hpMax=u.hp=1e9;
    const A={x:g.player.x,y:g.player.y},B={x:room.x,y:room.y};
    for(let k=1;k<=40;k++){      // 一步步带过去，不瞬移
      const X=A.x+(B.x-A.x)*k/40,Y=A.y+(B.y-A.y)*k/40;
      for(const u of [...g.party,...a])Object.assign(u,{x:X,y:Y,px:X,py:Y});
      tickG(g);g.ev.length=0
    }
    for(let n=0;n<30*4;n++){tickG(g);g.ev.length=0}
    ok(a.every(e=>e.combat&&!e.reset),dg+' 离原位一千码外还在打');
    a.forEach((e,k)=>Object.assign(e,{x:from[k][0],y:from[k][1],px:from[k][0],py:from[k][1],spd:0,stun:99}));
    let t=0;for(;t<30*12&&a.some(e=>e.combat);t++){tickG(g);g.ev.length=0;for(const e of a)if(e.combat)e.stun=99;for(const u of g.party){u.stun=9;u.dash=null}}
    ok(t>=30*5&&t<30*10,dg+' 掉队后过了 '+(t/30).toFixed(1)+' 秒才回家');
    khLeash(g);a.forEach((e,k)=>ok(Math.hypot(e.hx-from[k][0],e.hy-from[k][1])<1&&!e.khHome,dg+' 回的是原位'))
  }
  /* 坦克头像旁的气泡：点一下换数量，离开秘境就点不着 */
  {
    hero('warlock',0);khLeadSet(1);const g=enter('xiong',19,false);HUD.haul={x:120,y:8,w:80,h:23};
    for(const n of [2,3,1]){ok(khHaulTap({x:150,y:20}));eq(khLeadCount(),n)}
    ok(!khHaulTap({x:150,y:70}));g.ks.done=true;ok(!khHaulTap({x:150,y:20}),'打完就不响应');eq(khLeadCount(),1);khLeadSet(3)
  }
  /* 玩家当坦克：按钮变样，按下去就聚；团本和野外没有 */
  for(const [cls,sk,name] of [['warrior','w_taunt','疏属锁'],['paladin','pl_taunt','羲和引']]){
    hero(cls,0);const g=enter('xiong',19,false),p=g.player;eq(g.tank,p,cls+' 当坦克');ok(!khLeadOn(g),'玩家是坦克时不抢着带头');
    ok(khBindArmed(g));eq(khBarName(sk,SK[sk],p.flags),name);eq(khBarArt(sk,SK[sk],p.flags).ic,cls==='warrior'?'w_bind':'pl_bind');
    const [a]=pack(g,1);open(g,p,a);for(const e of a)e.target=g.party.find(u=>u!==p).id;
    p.cds={};
    eq(castSk(g,p,sk,true),'ok');ok(a.every(e=>!e.combat||e.target===p.id));ok(!khBindArmed(g));ok(khBarName(sk,SK[sk],p.flags)!==name,'冷却中变回原名');
    ok(skpSkillText(sk,charStats(CH)).includes(name))
  }
  console.log('坦克聚怪通过：五图选组、三组聚拢、两组接走、转走读条、轮流念咒、灭后减一组、脱战跟队伍走、气泡换组数、玩家坦克按钮')
}
const file=process.argv[2]||'index.html';
const js=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert.ok(js,'未找到 05 程序');
const store=new Map(),localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)};
const sim=readFileSync(path.join(__dirname,'heroic-gear-sim.cjs'),'utf8'),suit=sim.slice(sim.indexOf('  function outfit('),sim.indexOf('  function fight('));
assert.ok(suit.includes('function outfit('));
new Script(js.replace('/* party05-end */',()=>'(()=>{const assert=check;'+suit+'('+exercise.toString()+')()})();'),{filename:file}).runInNewContext({
  check:assert,console,localStorage,performance:{now:()=>0},window:{addEventListener(){}},setInterval(){},
  document:{hidden:true,querySelectorAll(){return []},head:{insertAdjacentHTML(){}}}
},{timeout:120000});
