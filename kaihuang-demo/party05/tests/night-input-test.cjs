'use strict';
// 使用 @napi-rs/canvas 实绘十人战斗，再让指针经过正常的 onDown 和 onUp。
// 可选的第二个位置参数为本地截图目录，不写入存档。
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
// 画布的原生像素缓存不在 V8 堆内。按屏幕尺寸和每四场分批串行，
// 不同时保留三十二组高分辨率战斗和地图画面。
const sizes=[[568,320],[844,390],[390,844],[640,400]];
if(!process.env.KH_NIGHT_INPUT_CASE){
  const {spawnSync}=require('node:child_process');
  let total=0;
  for(let i=0;i<sizes.length;i++)for(const start of [0,4]){
    const child=spawnSync(process.execPath,[__filename,...process.argv.slice(2)],{
      env:{...process.env,KH_NIGHT_INPUT_CASE:i+','+start},encoding:'utf8'
    });
    if(child.error)throw child.error;
    assert.equal(child.status,0,'屏宽 '+sizes[i][0]+'，第 '+(start+1)+' 场起 '+(child.signal||'')+'\n'+child.stderr);
    assert.equal(child.stdout.trim(),'4');
    total+=4
  }
  console.log('永夜 8 战画面、战斗触控、统计避让及爆发按键通过',total,'组');
  return
}
const [screenIndex,startAt]=process.env.KH_NIGHT_INPUT_CASE.split(',').map(Number);
const {createCanvas,Path2D,GlobalFonts}=require('@napi-rs/canvas');
const root=process.argv[3];
for(const file of ['NotoSansCJK-Regular','NotoSansCJK-Bold']){
  const path='/usr/share/fonts/opentype/noto/'+file+'.ttc';
  if(fs.existsSync(path))GlobalFonts.registerFromPath(path,'Noto Sans SC');
}
const raw=fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
function scenes(){
  SND_ON=false;SAVE.set.impact=1;SAVE.set.snd=0;
  initGlow();bakeVignette();
  let count=0;
  for(const [w,h] of [screenSize]){
    window.innerWidth=w;window.innerHeight=h;ROT=w<h;CSSW=ROT?h:w;CSSH=ROT?w:h;
    const k=Math.min(CSSW/640,CSSH/400);
    LW=CSSW/k;LH=CSSH/k;PXS=2*k;
    SAFE.l=w===844?44:0;SAFE.b=w===844?21:0;
    for(const mob of raidBosses('night').slice(startAt,startAt+4)){
      resetPlay();CH=newChar('seal','human','mage','演练者');CH.lv=40;lvLearn(CH);
      // 英雄八王触控使用实际 T3 套装。裸体法师会在按键演练前被压场招式击倒。
      CH.eq={weapon:KH_LEGEND.mage,trinket:'nt_dragon_trinket',trinket2:'nt_rider_trinket',ring2:'rare6_nt_king',
        back:'nt_dragon_back',neck:'nt_dragon_neck',wrist:'nt_dragon_wristcloth'};
      for(const slot of SLOTS){
        const id=CH.eq[slot]||'set3_mage_'+slot;
        assert(ITEM[id],id);CH.eq[slot]=id;
      }
      SAVE.chars=[CH];SAVE.cur=0;
      const list=raidBosses('night');
      G=newDungeon(charStats(CH),'night',45119,{from:0,done:list.slice(0,list.indexOf(mob)),heroic:true});
      SCREEN='play';PAUSED=false;CV=canvas(CSSW*2,CSSH*2);CX=CV.getContext('2d');
      G.bar=CH.bar;khMountSync(G,CH);hudLayout();G.ev.length=0;afterStage();hudMeta();HUD.joyTip=0;khBeginControls();
      const g=G,p=g.player,b=g.bossU.find(u=>u.mob===mob);
      if(mob==='nt_count'||mob==='nt_king'||mob==='nt_gargoyle'){
        FX.banner=null;FX.shake=0;HUD.mapBig=false;draw('spawn');
        HUD.mapBig=true;draw('map');HUD.mapBig=false;
      }
      // 伪王开场在楼上，黑龙在城垛外。队伍要站在可行走的战场内等首领入场。
      assert(g.crown,'默认入口未启用王庭新战场');
      g.t=17;g.party.forEach((u,i)=>{u.x=u.px=b.arena.x+(i%5-2)*56;u.y=u.py=b.arena.y+85+Math.floor(i/5)*84});
      for(const u of g.units)if(u.team===1&&u.pk)u.alive=false;
      assert.equal(raidPullTarget(g)?.id,b.id,mob+' 不在开怪范围');
      p.target=b.id;g.input.pull=1;g.input.ntPullId=b.id;
      for(let j=0;j<Math.ceil(10/TICK)&&!g.seal?.closed;j++){
        step();
        if(g.crownKing?.phase==='walk'||g.crownClimb?.phase==='climb')
          assert(!g.seal&&!b.combat,mob+' 入场期间提前开战');
      }
      assert(b.combat&&g.seal?.b===b.id&&g.seal.closed,mob+' 入场或封场失败');
      CAM.x=p.x;CAM.y=p.y-95;b.hp=Math.floor(b.hpMax*(mob==='nt_dragon'?.99:.44));
      ntStart(g,b);NT_TERROR.mute(g.night);FX.banner=null;FX.shake=0;
      const n=g.night;
      // 提前触发第一轮原生读条，避免站桩等待时吃满多个英雄机制。
      if(n.manor)n.manor[n.manor.count?"boil":"spawn"]=g.t+TICK;
      else n.next=g.t+TICK;
      function draw(label){
        for(let i=0;i<2;i++){NOW=g.t;FDT=.1;render(g,1);drawHud(CX,g)}
        if(label)save(w+'-'+mob+'-'+label,CV);
      }
      function touch(q){
        const x=q.x*k,y=q.y*k;
        return {pointerId:91,preventDefault(){},clientX:ROT?w-y:x,clientY:ROT?x:y};
      }
      function hit(q){const e=touch(q);onDown(e);onUp({...e,type:'pointerup'})}      // 怪多时抬手才算数，取消事件不算
      function step(){
        for(const u of g.party)if(u.alive){u.hpMax=5e7;u.hp=u.hpMax}      // 只测输入，不让没装备的临时角色先倒
        tickG(g);khStageEvents(g);g.ev.length=0;
      }
      draw();
      let active=false;
      for(let i=0;i<Math.ceil(18/TICK)&&g.state==='play';i++){
        step();
        if(i%60===0)khRaidActive(g);
        if(khMeterYield(g)){active=true;break}
      }
      assert(active&&n===g.night,w+' '+mob+' 未出现战斗机制');
      assert(!n.cast?.freeze);
      MET.open=true;draw('action');assert(!HUD.meterBox);
      const aside={x:LW*.265,y:LH*.45};      // 左下角以外：点空地不变成走路
      onDown(touch(aside));onMove(touch({x:aside.x+55,y:aside.y}));
      assert(!JOY.on&&!g.input.mx,w+' '+mob+' 误触发走路');onUp(touch(aside));
      const start={x:HUD.joy.x+50,y:HUD.joy.y-40};
      onDown(touch(start));onMove(touch({x:start.x+55,y:start.y}));
      assert(JOY.on&&g.input.mx>.9,w+' '+mob+' 走位被截获');
      onUp(touch(start));assert(!JOY.on&&!g.input.mx);
      assert(p.alive,w+' '+mob+' 触控前玩家已倒下');
      hit(HUD.buff);step();assert(khBurstLeft(g)>14,w+' '+mob+' 爆发按键未生效');
      hit(HUD.cyc);assert.equal(g.input.cycle,1);step();
      for(let i=0;i<Math.ceil(3/TICK);i++)step();
      draw('resolve');
      if(mob==='nt_siren'){
        const id=p.sk.find(id=>SK[id]?.cast>0);
        assert(id);p.ntMuteUntil=g.t+1;p.stun=0;p.dash=null;
        assert.equal(castSk(g,p,id,true),'mute');
      }
      assert(!HUD.mapBig&&!JOY.on&&g.state==='play',w+' '+mob);
      ntReset(g);
      assert(!g.night&&!g.units.some(u=>u.ntOwner===b.id&&u.alive));
      assert(g.party.every(u=>!u.ntMuteUntil));count++;
    }
  }
  return count;
}
const env={Math,Date,assert,screenSize:sizes[screenIndex],startAt,canvas:createCanvas,Path2D,window:{addEventListener(){}},setInterval(){},
  document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}},createElement(tag){assert.equal(tag,'canvas');return createCanvas(1,1)}},
  save:(name,img)=>{if(root)fs.writeFileSync(require('node:path').join(root,name+'.png'),img.toBuffer('image/png'))}};
const js=raw.replace('/* party05-end */',()=> 'globalThis.test='+scenes.toString()+';');
new vm.Script(js+'\nglobalThis.checks=test();',{filename:'index.html'}).runInNewContext(env,{timeout:90000});
console.log(env.checks);
