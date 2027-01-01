'use strict';
// 天倾墟迷雾战壕。精确重放 568 标准档 908.30 秒的触点，再换两屏三档及系统转屏。
const run=require('./live-atlas-test.cjs');
run(process.argv[2]||require('node:path').join(__dirname,'../index.html'),function cragEdge(){
  loadGame();SND_ON=false;SCREEN='play';PAUSED=false;
  sceneFiveMap=buildCity=paintLook=()=>{};
  const ch=outfit('T3','mage',0);ch.name='探路';ch.sex='female';lvLearn(ch);khMainBarRefresh(ch);
  assert.ok(addChar(ch));
  const g=G=newDungeon(charStats(ch),'tianqing',45119,{done:[]});
  const mob=g.units.find(u=>u.mob==='tq_shuijing'&&u.team===1&&u.alive);
  assert.ok(mob);g.bar=ch.bar;
  // 单独保留一只未接战守军，用真实身体高度和技能布局测圆内外。完整战壕队伍另有浏览器复验。
  for(const e of g.units)if(e.team===1&&e!==mob)e.alive=false;
  HUD.ctxOn=null;HUD.mapBig=false;CAM.sx=CAM.sy=0;SAFE.l=SAFE.r=SAFE.b=0;
  for(const [w,h] of [[568,320],[844,390]])for(const z of [.60,.68,.85]){
    const k=Math.min(h/400,w/640);
    CSSW=w;CSSH=h;LW=w/k;LH=h/k;VIEW.z=z;hudLayout();
    assert.equal(g.bar[3],'m_blink');
    const b=HUD.btn[3];
    function body(x,y){
      mob.px=mob.x;mob.py=mob.y;
      CAM.x=mob.x-(x-LW/2)/z;CAM.y=mob.y-(y+uz(mob)*z-LH/2)/(z*KY)
    }
    const tap=(x,y,monster)=>{
      const ev={pointerId:9,button:0,preventDefault(){},clientX:ROT?h-y*k:x*k,clientY:ROT?x*k:y*k};
      g.input.target=HUD.lastPick=g.input.press.length=0;
      onDown(ev);onUp({...ev,type:'pointerup'});
      assert.equal(g.input.target,monster?mob.id:0,'选怪 '+w+'/'+z+' '+x+','+y);
      assert.equal(g.input.press.join(),monster?'':'3','瞬步必须与选怪互斥')
    };
    for(const rotate of [false,true]){
      ROT=rotate;window.innerWidth=rotate?h:w;
      if(w===568&&z===.68){
        body(537.62/k,229.98/k);
        for(let y=228;y<=235;y++)tap(538/k,y/k,y>=230)
      }
      body(b.x,b.y+b.r+2);
      tap(b.x,b.y+b.r+2,true);tap(b.x,b.y+b.r-.5,false);tap(b.x,b.y,false);
      assert.equal(khBattleBodies(g).get(b),1);
      body(b.x-6,b.y);assert.equal(khBattleBodies(g).get(b),1);
      body(b.x+6,b.y);assert.equal(khBattleBodies(g).get(b),1);
      body(b.x,b.y+b.r+2);
      g.seal={closed:1};tap(b.x,b.y+b.r+2,false);assert.ok(!khBattleBodies(g));g.seal=null;
      for(const flag of ['reset','fly','swal']){
        mob[flag]=1;tap(b.x,b.y+b.r+2,false);assert.ok(!khBattleBodies(g));mob[flag]=0
      }
      body(230,180);tap(b.x,b.y+b.r+2,false);assert.ok(!khBattleBodies(g))
    }
  }
});
console.log('通过 · 天倾墟两屏三档双方向，圈外选怪、圆内瞬步、空地扩边、首领封场及图标让位');
