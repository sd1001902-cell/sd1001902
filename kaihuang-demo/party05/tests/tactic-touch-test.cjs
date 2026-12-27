'use strict';
// node tests/tactic-touch-test.cjs [index.html] [截图目录]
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
  for(const [id,w,h] of [['youdu',870,400],['tianqing',640,400],['night',390,844],['night',640,400],['night',667,375],['night',844,390]]){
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
      NOW=g.t;FDT=.1;render(g,1);drawHud(CX,g);khDrawOrders(CX,g);save(id+'-'+w+'-'+tag,CV);
    }
    g.t=17;
    g.party.forEach((u,i)=>{u.x=u.px=b.arena.x+(i%5-2)*48;u.y=u.py=b.arena.y+55+Math.floor(i/5)*75});
    for(const u of g.units)if(u.team===1&&u.pk)u.alive=false;
    const fixed=khWheelLayout(g).btn;
    p.target=b.id;g.input.pull=1;g.input.ntPullId=b.id;
    function step(){tickG(g);khStageEvents(g);g.ev.length=0}
    for(let i=0;i<120&&!g.seal?.closed;i++)step();
    assert(b.combat&&g.seal?.closed);
    FX.banner=null;FX.shake=0;HUD.mapBig=false;
    CAM.x=p.x;CAM.y=p.y-95;
    const dps=g.party.filter(u=>u!==p&&roleOf(u)==='dps');
    const tank=g.tanks[0];
    function aim(i=0){
      const q=khTacticCells(g)[i];assert(q,'战术没显示');
      return {x:q.x+q.w/2,y:q.y+q.h/2};
    }
    function update(){khOrderTick(g);khTacticTick(g,true)}
    for(const u of g.party)u.hp=u.hpMax;
    tank.hp*=.16;for(const u of dps.slice(0,3))u.hp*=.24;
    g.khTips=null;update();g.t+=.26;update();
    assert.deepEqual(khTacticChoices(g).map(q=>q.kind),['tank','heal']);
    for(const c of khTacticCells(g)){
      for(const v of [HUD.joy,...HUD.btn,HUD.buff,HUD.pot,HUD.cyc]){
        const d=Math.hypot(clamp(v.x,c.x,c.x+c.w)-v.x,clamp(v.y,c.y,c.y+c.h)-v.y);
        assert(d>v.r+5,'与摇杆或技能相交');
      }
    }
    const a=aim(),z=aim(1);
    draw('pair');
    for(const type of ['pointercancel','lostpointercapture']){
      onDown(event(a));onUp(event(a,type));assert(!g.khOrder?.rescue)
    }
    onDown(event(a));onMove(event(z,'pointermove'));onUp(event(a,'pointerup'));assert(!g.khOrder?.rescue);
    onDown(event(a));khReleaseControls();onUp(event(a,'pointerup'));assert(!g.khOrder?.rescue);
    tap(fixed);assert(g.khWheel);assert.equal(khTacticCells(g).length,0);tap(fixed);
    onDown(event(a));tank.hp=tank.hpMax;update();onUp(event(a,'pointerup'));
    assert(!g.khOrder?.rescue,'旧位置不能改点新令');
    const j={x:HUD.joy.x,y:HUD.joy.y};
    onDown(event(j,'pointerdown',83));onMove(event({x:j.x+55,y:j.y},'pointermove',83));
    assert(JOY.on&&g.input.mx>.9);tap(aim());
    assert(JOY.on&&g.input.mx>.9);assert.equal(g.khOrder.rescue.key,'heal');
    onUp(event(j,'pointerup',83));hit('cancel');assert(!g.khOrder.rescue);
    for(const u of g.party)u.hp=u.hpMax;
    for(const u of dps.slice(0,3))u.alive=false;
    assert.deepEqual(khWheelLayout(g).btn,fixed);
    tap(fixed);assert(g.khWheel);tap(fixed);
    for(const u of dps)u.alive=true;
    if(id==='tianqing'){
      const mob=g.units.find(u=>u.team===1&&u.pk).mob;
      const head=mkMob(g,mob,40,b.x+50,b.y,{});
      head.combat=true;head.combatT=g.t;head.target=tank.id;head.name='领唱蛇首';
      assert(khRaidOrder(g,'focus',b.id));
      const old=g.bp,original=b.mob;g.khTips=null;b.mob='tq_xiangliu';g.bp={id:b.mob,boss:b,landPlan:{},song:{lead:head,t:8}};
      update();assert(!g.khOrder.focus);assert.equal(khTacticChoices(g)[0].key,'goldHead');
      const spot=aim();
      onDown(event(spot));head.alive=false;onUp(event(spot,'pointerup'));
      assert(!g.khOrder.focus);head.alive=true;g.khTips=null;update();tap(aim());
      assert.equal(g.khOrder.focus.id,head.id);assert.equal(g.input.target,head.id);
      assert.equal(p.target,b.id);inputPick(g,p,g.input,false);assert.equal(p.target,head.id);
      g.bp.song=null;update();assert(!g.khOrder.focus);g.bp=old;b.mob=original;
    }
    if(id==='night'){
      for(let k=0;k<20&&!g.night;k++)step();
      const n=g.night;
      g.khTips=null;g.khOrder=null;
      const m=n.court;
      m.event={k:'stone',t:g.t-1.4,z:{x:b.x,y:b.y},r:75,at:g.t+4,need:4};
      for(const u of g.party){u.x=b.x;u.y=b.y+145}
      dps[0].y=dps[1].y=b.y;update();
      assert.equal(khTacticChoices(g)[0]?.kind,'fill');
      assert(!khRaidOrder(g,'gather',p),'分组不该拉回全团');
      tap(aim());const order=g.khOrder.move;assert.equal(order.key,'fill');
      assert.equal(Object.keys(order.slots).length,2);
      for(const k in order.slots){
        const v=g.byId[k];assert(v!==p&&!isTank(g,v));
        assert(khOrderMove(g,v)&&v.my<0);
      }
      m.event=null;update();assert(!g.khOrder.move);
      g.khOrder=null;g.khTips=null;
      n.drake={fires:[]};n.cast={kind:'bell',t0:g.t,light:{by:p.id,hold:.5}};
      const zone=khTacticCells(g);assert.equal(zone.length,2);
      ntDawnHud(CX,g);save(id+"-"+w+"-dawn",CV);
      assert(zone.every(v=>v.x>HUD.joy.x+HUD.joy.r));
      tap(j);assert(!n.cast.pick);
      onDown(event(j,'pointerdown',101));onMove(event({x:j.x+55,y:j.y},'pointermove',101));
      assert(JOY.on&&!n.cast.pick);
      tap(aim(1));assert.equal(n.cast.pick,'pierce');assert(JOY.on);onUp(event(j,'pointerup',101));
      n.cast.pick=null;tap(aim(0));assert.equal(n.cast.pick,'ward');
      n.cast=null;n.drake=null;
    }
    g.khTips=null;tank.hp=tank.hpMax*.13;update();assert(khTacticChoices(g).length);
    const oldPick=khTacticChoices(g)[0];HUD.mapBig=true;assert(!khTacticCells(g).length);HUD.mapBig=false;
    retryStage(g);assert(!g.khOrder&&!g.khWheel&&!g.khTips&&!khTacticUse(g,oldPick));
    console.log(id,w+'×'+h,'稳定位置、双指、过期、双危、撤销和重开通过');
  }
}
const js=raw.replace('/* party05-end */',()=> 'globalThis.test='+test.toString()+';');
new vm.Script(js+'\ntest();',{filename:'party05'}).runInNewContext(env,{timeout:90000});
