'use strict';
// node tests/jan01-qiongqi-hud-test.cjs index.html。复现普通十人腾空第 23661 拍，并扫过技能键和血条。
const run=require('./live-atlas-test.cjs');
run(process.argv[2]||require('node:path').join(__dirname,'../index.html'),function check(){
  loadGame();SND_ON=false;SCREEN='play';PAUSED=false;
  sceneFiveMap=buildCity=paintLook=()=>{};
  const ch=outfit('T3','mage',0);lvLearn(ch);assert.ok(addChar(ch));
  const g=G=newDungeon(charStats(ch),'youdu',455,{done:[]}),b=g.boss=g.bossU.find(u=>u.mob==='t_qiongqi');
  g.bar=ch.bar;g.t=788.7;CAM.sx=CAM.sy=0;
  Object.assign(g.player,{x:1166.645,y:-6241.189});
  const points=[[1212.146,-5951.711],[1218.751,-6163.608],[1405.561,-6263.837],[1585.767,-6152.168],[1579.163,-5940.271],[1392.352,-5840.042]];
  b.x=1398.956;b.y=-6051.888;
  const wave=()=>points.map(([x,y])=>({x,y,r:38,hold:{}}));
  let checks=0,arrows=0;
  for(const [w,h] of [[568,320],[844,390]])for(const z of [.60,.68,.85]){
    const k=h/400;CSSW=w;CSSH=h;LW=w/k;LH=400;VIEW.z=z;
    CAM.x=1190.063;CAM.y=z===.60?-6240.51:-6238.768;hudLayout();
    const keys=[...HUD.btn,HUD.cyc,HUD.pot,HUD.buff,HUD.joy,HUD.mount];
    const v=HUD.vitals,shot=wave(),initial=JSON.stringify([shot,keys,v,CAM,VIEW.z,g.t]);
    function verify(items){
      const marks=ydMeatPlan(g,items);
      assert.equal(marks.length,items.length);
      const seen=[];
      for(const [i,m] of marks.entries()){
        const {p,x,y,pin}=m,[X,Y]=W2S(p.x,p.y);
        assert.equal(p,items[i]);assert(Number.isFinite(x+y));
        if(pin){
          assert(Math.abs(Math.atan2(Y-y,X-x)-m.dir)<.0001,'箭头指回真实落点');
          arrows++
        }else assert.deepEqual([x,y],[X,Y]);
        // 独立检验肉、骨柄和指向角的包围范围，不能靠移动按键或修改拾取半径消除重叠。
        const parts=pin?[[x,y,24]]:[[x+4,y-4,20],[x-18,y+15,10]];
        for(const [u,t,r] of parts){
          assert(u>=SAFE.l+r&&u<=LW-SAFE.r-r&&t>=r&&t<=LH-SAFE.b-r);
          for(const a of keys)assert(Math.hypot(u-a.x,t-a.y)>=a.r+r,'压住技能、摇杆或药瓶');
          assert(t+r<v.y-49||u+r<v.x||u-r>v.x+v.w,'压住职业条或血条')
        }
        for(const other of seen)if(pin||other.pin)assert(Math.hypot(x-other.x,y-other.y)>=42,'两标叠放');
        seen.push(m);checks++
      }
      return marks
    }
    const marks=verify(shot);
    assert.deepEqual(verify(shot),marks,'静止场景位置不跳动');
    assert.equal(JSON.stringify([shot,keys,v,CAM,VIEW.z,g.t]),initial);
    assert(marks.some(q=>q.pin)&&marks.some(q=>!q.pin),'保留无遮挡的原位肉');
    const plan=KH_PLANS.t_qiongqi,calls=[],icons=[],disc=ydDisc,icon=ydMeatIcon;
    const c=new Proxy({},{get:(o,key)=>o[key]||(()=>{})});
    try{
      ydDisc=(ctx,p,r)=>calls.push([p.x,p.y,r]);
      ydMeatIcon=(ctx,p)=>icons.push(p);
      const s={wave:{items:shot},fed:{}};
      plan.ground(c,g,b,s);plan.draw(c,g,b,s,0);
      assert.deepEqual(calls,points.map(([x,y])=>[x,y,38]));
      assert.equal(icons.length,shot.length);assert(shot.every(p=>icons.includes(p)));
      shot.pop();icons.length=0;plan.ground(c,g,b,s);plan.draw(c,g,b,s,0);
      assert.equal(icons.length,shot.length);assert(shot.every(p=>icons.includes(p)),'已捡起的肉不能留在画面中');
      shot.length=0;icons.length=0;plan.ground(c,g,b,s);plan.draw(c,g,b,s,0);assert.equal(icons.length,0)
    }finally{ydDisc=disc;ydMeatIcon=icon}
    // 同样的六份肉随镜头横移，覆盖屏外、技能圆边及资源条边界。
    const moving=wave();
    for(let j=0;j<=60;j++){
      CAM.x=975+j*14;CAM.y=-6140+Math.sin(j/10)*150;
      verify(moving);
    }
  }
  console.log('穷奇实战落点、双尺寸三视角、技能区、拾取清除通过',checks,arrows)
});
