'use strict';
// node tests/raid-order-test.cjs [index.html] [截图目录]
// 测试只使用本地源码或指定的构建，画布、指针、十人阵容、施法和冷却均走游戏路径。
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const {createCanvas,Path2D,GlobalFonts}=require('@napi-rs/canvas');
for(const file of ['NotoSansCJK-Regular','NotoSansCJK-Bold']){
  const font='/usr/share/fonts/opentype/noto/'+file+'.ttc';
  if(fs.existsSync(font))GlobalFonts.registerFromPath(font,'Noto Sans SC');
}
const file=process.argv[2],output=process.argv[3];
function expand(name){
  return fs.readFileSync(path.join(__dirname,'../src',name),'utf8').replace(/^\/\* @include ([a-z0-9._/-]+) \*\/$/gm,(_,sub)=>expand(sub));
}
const raw=file?fs.readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1]:expand('game.js');
const env={console,Math,Date,assert,canvas:createCanvas,Path2D,window:{addEventListener(){}},setInterval(){},
  document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}},createElement(tag){assert.equal(tag,'canvas');return createCanvas(1,1)}},
  save:(name,img)=>{if(output)fs.writeFileSync(path.join(output,name+'.png'),img.toBuffer('image/png'))}};
function test(){
  SND_ON=false;SAVE.set.snd=0;initGlow();bakeVignette();
  for(const [id,w,h] of [['youdu',870,400],['tianqing',640,400],['night',390,844]]){
    window.innerWidth=w;window.innerHeight=h;ROT=w<h;CSSW=ROT?h:w;CSSH=ROT?w:h;
    const k=Math.min(CSSW/640,CSSH/400);
    LW=CSSW/k;LH=CSSH/k;PXS=k;
    SAFE.l=SAFE.r=ROT?40:0;SAFE.b=ROT?21:0;
    resetPlay();CH=newChar('seal','human','hunter','指挥演练');CH.lv=40;lvLearn(CH);
    CH.eq=khGuildStarter({c:'hunter'},40);khTalTop(CH,0);
    SAVE.chars=[CH];SAVE.cur=0;
    const g=G=newDungeon(charStats(CH),id,45119,{from:0,heroic:true});
    SCREEN='play';PAUSED=false;CV=canvas(CSSW,CSSH);CX=CV.getContext('2d');
    g.bar=CH.bar;khMountSync(g,CH);hudLayout();g.ev.length=0;afterStage();hudMeta();HUD.joyTip=0;khBeginControls();
    const p=g.player,b=g.bossU[0];

    assert.equal(g.party.length,10);
    function event(q,type='pointerdown',pointerId=91){
      const x=q.x*k,y=q.y*k;
      return {type,pointerId,preventDefault(){},clientX:ROT?w-y:x,clientY:ROT?x:y};
    }
    function tap(q){onDown(event(q));onUp(event(q,'pointerup'))}
    function hit(key){
      const l=khWheelLayout(g);
      tap(l.btn);assert(g.khWheel);
      tap(l.keys.find(o=>o.key===key));
    }
    function draw(tag){
      NOW=g.t;FDT=.1;render(g,1);drawHud(CX,g);khDrawOrders(CX,g);save(id+'-'+tag,CV);
    }
    g.t=17;
    g.party.forEach((u,i)=>{u.x=u.px=b.arena.x+(i%5-2)*48;u.y=u.py=b.arena.y+55+Math.floor(i/5)*75});
    for(const u of g.units)if(u.team===1&&u.pk)u.alive=false;
    const wheel=khWheelLayout(g),slot=key=>wheel.keys.find(v=>v.key===key);
    assert.equal(khRaidOrder(g,'burst'),false,'开战后才能下令');assert(!g.khRally);
    assert(!khRaidOrder({...g,raid:0},'burst'),'五人本不开放指挥');
    assert.equal(wheel.keys.map(k=>k.key).join(),'focus,gather,spread,guard,burst,cancel','留爆发并进爆发，盘上只剩五格');
    onDown(event(wheel.btn));onMove(event(slot('burst'),'pointermove'));onUp(event(slot('burst'),'pointercancel'));
    assert(!g.khOrder?.offense&&!g.khWheel);
    assert.equal(raidPullTarget(g)?.id,b.id);
    p.target=b.id;g.input.pull=1;g.input.ntPullId=b.id;
    function step(){tickG(g);khStageEvents(g);g.ev.length=0}
    for(let i=0;i<120&&!g.seal?.closed;i++)step();
    assert(b.combat&&g.seal?.closed);
    FX.banner=null;FX.shake=0;HUD.mapBig=false;
    CAM.x=p.x;CAM.y=p.y-95;
    draw('idle');tap(khWheelLayout(g).btn);draw('wheel');tap(khWheelLayout(g).btn);
    const dps=g.party.filter(u=>u!==p&&roleOf(u)==='dps');
    // 保持摇杆操作的同时单指划选，丢失指针时不下令。
    const start={x:HUD.joy.x+50,y:HUD.joy.y-40};
    onDown(event(start,'pointerdown',90));onMove(event({x:start.x+55,y:start.y},'pointermove',90));
    assert(JOY.on&&g.input.mx>.9);
    onDown(event(wheel.btn));onMove(event(slot('burst'),'pointermove'));onUp(event(slot('burst'),'lostpointercapture'));
    assert(!g.khWheel&&!g.khOrder?.offense&&!g.khRally&&g.input.mx>.9);
    onDown(event(wheel.btn));onMove(event(slot('focus'),'pointermove'));onUp(event(slot('focus'),'pointerup'));
    assert.equal(g.khOrder.focus.id,b.id);assert(g.input.mx>.9);
    onUp(event(start,'pointerup',90));assert(!JOY.on&&!g.input.mx);
    // 新增一只入战小怪作对照。指定集火时不替玩家换目标，不改变坦克分工。
    const mob=g.units.find(u=>u.team===1&&u.pk).mob;
    const add=mkMob(g,mob,40,b.x+70,b.y,{});
    assert(!khRaidOrder(g,'focus',add.id),'不可集火尚未开打的怪');
    add.combat=true;add.combatT=g.t;add.target=g.tanks[1].id;
    assert(khRaidOrder(g,'focus',add.id));
    assert.equal(khOrderTarget(g,g.tanks[0],b,[add,b]),b);
    assert.equal(khOrderTarget(g,g.heals[0],b,[add,b]),b);
    step();assert(dps.some(u=>u.target===add.id),'指挥未接管输出目标');assert.equal(p.target,b.id);
    if(id==='youdu'){
      // 先地面发令，再进入穷奇免疫窗口。验证旧令撤销、不能重发、恢复后不抢追兵。
      const boss=g.bossU.find(e=>e.mob==='t_qiongqi');
      const probe={...g,khOrder:null,khDuty:null,bp:{id:boss.mob,boss}};
      boss.combat=true;
      assert(khRaidOrder(probe,'focus',boss.id));
      probe.bp.wave={fly:true,share:g.t+3};
      assert.equal(KH_PLANS[boss.mob].damage(probe,boss,probe.bp,p,boss,100),0);
      assert.equal(khOrderTarget(probe,dps[0],add,[boss,add]),add);
      khOrderTick(probe);assert(!probe.khOrder?.focus);
      assert(!khRaidOrder(probe,'focus',boss.id));
      assert(khRaidOrder(probe,'focus',add.id));
      probe.t=probe.bp.wave.share;khOrderTick(probe);
      assert.equal(probe.khOrder.focus.id,add.id);
      assert(khRaidOrder(probe,'focus',boss.id));boss.combat=false;
    }
    add.alive=false;step();assert(!g.khOrder.focus);
    hit('guard');assert(g.khOrder.guard,'找不到团减');
    const ward=g.byId[g.khOrder.guard.id];assert.notEqual(ward,p);
    step();assert(g.khOrder.guard.cast&&khBurstLeft(g,ward)>10,'团减未施放');
    // 团长号令：八秒里玩家和队友受伤都少一成，90 秒一次，没好时盘上说还要几秒
    assert.equal(khRallyLeft(g,'guard')>7&&khRallyWait(g,'guard')>88,true);
    assert(!khRaidOrder(g,'guard'),'号令没好不能再喊');assert(/还要 \d+ 秒/.test(g.khOrder.note.msg));
    draw('rally-guard');tap(khWheelLayout(g).btn);draw('rally-wheel');tap(khWheelLayout(g).btn);
    for(const u of [p,dps[0]]){
      const take=on=>{const r=g.khRally;if(!on)g.khRally=null;u.hp=u.hpMax=1e6;u.shield=0;const d=dealDmg(g,b,u,1000,{raw:1,nocrit:1});g.khRally=r;return d};
      const old=[u.hp,u.hpMax],off=take(false),on=take(true);[u.hp,u.hpMax]=old;
      assert(Math.abs(on/off-.9)<.01,(u===p?'玩家':'队友')+' 受伤 '+on+'/'+off)
    }
    const cd=ward.cds[ward.sk[SK_SLOTS]];
    assert(cd>10);
    for(let i=0;i<40;i++)step();
    hit('gather');assert(g.khWheel.pick);
    const dest={x:p.x-90,y:p.y+40}, [x,y]=W2S(dest.x,dest.y);
    tap({x,y});assert.equal(g.khOrder?.move?.key,'gather');
    const move=g.khOrder.move;
    assert(dist(move,dest)<1,'标点投影失败');
    assert(!move.slots[p.id]&&!g.tanks.some(u=>move.slots[u.id]));
    const near=()=>dps.reduce((sum,u)=>sum+dist(u,dest),0);
    const before=near();for(let i=0;i<25;i++)step();
    assert(near()<before,'输出没有前往集合点');
    const z=addZone(g,{kind:'circle',...dest,t:2,r:85});
    assert(!khRaidOrder(g,'gather',dest),'不能向红圈集合');
    assert(!khOrderMove(g,dps[0]),'出现新危险时应放弃集合点');
    g.zones.splice(g.zones.indexOf(z),1);
    if(id==='youdu'){
      const s=g.bp,old=s.landPlan.event;
      s.fields.push({...dest,r:62,dead:false});
      assert(!khRaidOrder(g,'gather',dest)&&!khOrderMove(g,dps[0]),'蜚的黑地预警不可集合');
      s.fields.pop();
      s.landPlan.event={avoid:true,points:[dest],r:62};
      assert(!khRaidOrder(g,'gather',dest)&&!khOrderMove(g,dps[0]),'额外危险圈不可集合');
      s.landPlan.event.avoid=false;
      assert(khRaidOrder(g,'gather',dest),'分摊圈仍可集合');
      s.landPlan.event=old;
    }
    hit('spread');assert.equal(g.khOrder.move.key,'spread');
    const slots=Object.values(g.khOrder.move.slots);
    assert(slots.length>=4);
    for(const q of slots)assert(slots.every(f=>q===f||dist(q,f)>=45),'分散落点相撞');
    // 近战只在首领身边挪位，远程不站到够不着的地方
    for(const u of dps){const q=g.khOrder.move.slots[u.id];if(q)assert(dist(q,b)-b.r<=(CLS[u.cls].auto?.melee?u.r+MELEE_R:CLS[u.cls].rng),u.cls+' 被叫离首领')}
    const compact=near();for(let i=0;i<18;i++)step();
    assert(near()>compact,'未拉开距离');
    hit('focus');draw('commands');hit('cancel');
    assert(!g.khOrder.move&&!g.khOrder.focus&&!g.khOrder.offense&&!g.khOrder.guard);
    assert(ward.cds[ward.sk[SK_SLOTS]]>0&&khBurstLeft(g,ward)>0,'撤令不能返还冷却或收回已经生效的技能');
    const held=dps[0],old=held.sk[SK_SLOTS];held.cds[old]=25;
    for(const u of dps)if(u!==held){u.cds[u.sk[SK_SLOTS]]=0;u.khBurst=null}
    const deal=u=>{const keep=[b.hp,b.hpMax,u.crit];b.hp=b.hpMax=1e9;u.crit=0;const r=g.khRally,d=x=>{g.khRally=x;const n=g.rnd;g.rnd=()=>.99;const v=dealDmg(g,u,b,1000,{raw:1,nocrit:1});g.rnd=n;return v};const k=d({burst:{end:g.t+1}})/d(null);g.khRally=r;[b.hp,b.hpMax,u.crit]=keep;return k};
    for(const u of [p,dps[0]])assert(Math.abs(deal(u)-1.1)<.01,(u===p?'玩家':'队友')+' 伤害 '+deal(u));
    hit('burst');assert(khRallyLeft(g,'burst')>7);
    for(let i=0;i<8;i++)step();
    assert.equal(g.khOrder.offense.key,'burst');
    assert(g.khOrder.offense.used>0&&dps.some(u=>khBurstLeft(g,u)>0),'输出未开爆发');
    assert(!khBurstLeft(g,held)&&held.cds[old]>22&&!khBurstLeft(g,p),'绕过冷却或代玩家开招');
    assert(ward.cds[ward.sk[SK_SLOTS]]<cd);
    draw('rally-burst');
    g.t+=9;khOrderTick(g);assert(!g.khOrder?.offense&&!khRallyLeft(g,'burst'));
    // 战术卡在号令没好时照样能单叫一个技能
    assert(khRaidOrder(g,'burst','card')&&g.khOrder.offense&&!khRallyLeft(g,'burst'));
    hit('focus');tap(wheel.btn);assert(g.khWheel);
    retryStage(g);assert(!g.khWheel&&!g.khOrder);
    console.log(id,w+'×'+h,'六令、触控、实际走位、技能冷却与重开通过');
  }
}
const js=raw.replace('/* party05-end */',()=> 'globalThis.test='+test.toString()+';');
new vm.Script(js+'\ntest();',{filename:'party05'}).runInNewContext(env,{timeout:90000});
