'use strict';
// node tests/eco-north-touch-test.cjs index.html
// 用正式怪群和技能盘做站位回归。另在浏览器中用完整的渲染循环、真实触控和独立角色接战。
const run=require('./live-atlas-test.cjs');
run(process.argv[2]||require('node:path').join(__dirname,'../index.html'),function northTouch(){
  loadGame();SND_ON=false;SCREEN='play';PAUSED=false;
  sceneFiveMap=buildCity=paintLook=()=>{};
  const ch=outfit('T3','hunter',0);ch.name='试弦';lvLearn(ch);khMainBarRefresh(ch);assert.ok(addChar(ch));
  const ps=charStats(ch);
  let taps=0,keys=0;
  for(const [id,x,y,mob] of [['ruins',608,424,'shard'],['tiangui',955,739,'tg_suanyu']]){
    const g=G=newDungeon(ps,id,44551,{ks:{lv:3,aff:[]}}),a=khAtlas(g),p=g.player;
    const at=unproj(...a.xy(x,y));
    Object.assign(p,at,{px:at.x,py:at.y,target:0});
    assert.ok(!a.solid(...plane(p)));assert.equal(khRaidLens(g),'ks');
    const foes=g.units.filter(e=>e.alive&&e.team===1&&dist(p,e)<430);
    assert.equal(foes.length,id==='ruins'?4:3);
    const target=foes.filter(e=>e.mob===mob).sort((a,b)=>b.x-a.x)[0];
    assert.ok(target&&target.x>p.x);
    for(const [w,h] of [[844,390],[1180,590],[640,360],[568,320]])for(const z of [.85,.95,.68]){
      const scale=Math.min(h/400,w/640);CSSW=w;CSSH=h;LW=w/scale;LH=h/scale;
      VIEW.z=z;HUD.ctxOn=null;hudLayout();HUD.mapBig=false;CAM.sx=CAM.sy=0;
      const pose=(mode='ks',group=g)=>khSampleFocus(group,p.x,p.y,p.x,p.y-16,z,mode);
      const old=pose('five'),[fx,fy]=pose();CAM.x=fx;CAM.y=fy;
      assert.deepEqual(pose(),[fx,fy],'重复计算不能改变镜头');
      assert.equal(VIEW.z,z);assert.ok(W2S(p.x,p.y)[0]>=SAFE.l+169);
      for(const unit of foes){
        const [X,Y]=W2S(unit.x,unit.y);
        const label=id+' '+w+' z='+z+' unit '+unit.id+' ('+Math.round(X)+','+Math.round(Y)+')';
        for(const delta of [0,9]){
          const ty=Y-uz(unit)*z+delta;
          for(const button of [...HUD.btn,HUD.cyc,HUD.buff,HUD.pot])
            assert.ok(Math.hypot(X-button.x,ty-button.y)>button.r+6,label+' 点怪会触到按键');
          for(const rotate of [false,true]){
            ROT=rotate;window.innerWidth=rotate?h:w;
            const clientX=Math.round(rotate?h-ty*scale:X*scale),clientY=Math.round(rotate?X*scale:ty*scale);
            g.input.target=0;HUD.lastPick=0;
            onDown({pointerId:7,button:0,preventDefault(){},clientX,clientY});
            assert.equal(g.input.target,unit.id,label+' 未选中指定目标');
            assert.equal(g.input.press.length,0);taps++;
          }
        }
      }
      ROT=false;
      // 仍然可以正常轻点震箭。未改变按钮大小、优先级和拖瞄入口。
      const b=HUD.btn[4];g.input.target=0;g.bar=ch.bar;
      const ev={pointerId:8,button:0,preventDefault(){},clientX:b.x*scale,clientY:b.y*scale};
      onDown(ev);onUp({...ev,type:'pointerup'});
      assert.equal(g.input.target,0);assert.equal(g.input.press.pop(),4,id+' 震箭应保留');keys++;
      assert.deepEqual(pose('ks',{...g,dgId:'xiong'}),old,'不得影响其他地图');
      g.tw.activeBoss=0;assert.deepEqual(pose(),old,'首领战保留原镜头');g.tw.activeBoss=null;
    }
  }
  console.log(taps,'次点怪、',keys,'次主动按键通过，含旋转、四种尺寸和三种视野')
});
