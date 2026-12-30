'use strict';
// 正式入口、进程内画布，不启动浏览器或读写玩家档案。
const {createCanvas,Path2D}=require('@napi-rs/canvas');
const {createHash}=require('node:crypto');
const sandbox=require('./world-sandbox.cjs');
sandbox(function places({canvas,pen,hash}){
  globalThis.Path2D=pen;
  let created=0;
  mkCv=(w,h)=>{created++;return canvas(w,h)};
  const places=khEco.get('places');
  assert(places?.draw);
  assert(!places.tap&&!places.nodes&&!places.tick);
  const c=canvas(LW,LH).getContext('2d');
  const frame=(g,x,y,t,low=false)=>{
    c.clearRect(0,0,LW,LH);
    CAM.x=x;CAM.y=y;VIEW.z=.85;NOW=t;FX.low=low;
    const state=JSON.stringify(g);
    c.save();places.draw(c,g);c.restore();
    assert.equal(JSON.stringify(g),state,'绘制不应改写场景');
    const data=c.getImageData(0,0,LW,LH).data;
    return data.some(x=>x)?hash(data):''
  };
  function verify(g,x,y){
    const a=frame(g,x,y,1);
    assert(a,'应在实际视野出现');
    const warmed=created;
    assert.equal(frame(g,x,y,1),a,'固定时刻与镜头重绘应一致');
    if(g.pine)g.pine.t=2;
    assert.notEqual(frame(g,x,y,2),a,'高画质应有局部运动');
    assert.equal(warmed,created,'同一镜头不应每帧烘图');
    const simple=frame(g,x,y,2,true);
    if(g.pine)g.pine.t=3;
    assert(simple&&simple!==a,'低画质仍保留关键地纹');
    assert.equal(frame(g,x,y,3,true),simple,'低画质不播放额外粒子');
    assert.equal(frame(g,-10000,-10000,1),'','屏幕外不绘制');
    return a
  }
  const noRandom=()=>{throw Error('装饰不应调用战斗随机数')};
  const views=new Set();
  for(const zone of ['bell','sun']){
    const point=Capital.locals(zone).find(p=>p.kind==='market');
    const g={kind:'field',pine:{zone,nativeArt:{ready:true},K:2.2,KY:2.2/KY,t:1},rnd:noRandom};
    const px=point.x*g.pine.K,py=point.y*g.pine.KY;
    views.add(verify(g,px,py));
    frame(g,px,py,1,true);
    assert(c.getImageData(LW/2,LH/2,1,1).data[3]>0,'商人脚点应有摊毯');
    g.pine.nativeArt.ready=false;assert(!frame(g,px,py,1));
  }
  assert.equal(views.size,2,'两座主城须有不同色调');
  views.add(verify({kind:'arena',rnd:noRandom},0,0));
  for(const p of BG.pts){
    const g={kind:'bg',rnd:noRandom};
    views.add(verify(g,p.x,p.y));
    frame(g,p.x,p.y,2,true);
    for(let i=0;i<24;i++){
      const x=LW/2+BG.R*VIEW.z*Math.cos(i*TAU/24);
      const y=LH/2+BG.R*VIEW.z*KY*Math.sin(i*TAU/24);
      assert.equal(c.getImageData(x,y,1,1).data[3],0,'不得遮挡占领边缘')
    }
  }
  assert.equal(views.size,6);
  for(const g of [null,{kind:'dungeon'},{kind:'field',pine:{zone:'pine'}},{kind:'field',ql:{}}])assert(!frame(g,0,0,0));
  console.log('PASS 钟塔城、扶桑营、竞技场、裂星原三据点，摊毯定位、占点边缘、视野裁剪、画质降级与贴图复用');
},{canvas:createCanvas,pen:Path2D,hash:bytes=>createHash('sha256').update(bytes).digest('hex')})
.catch(e=>{console.error(e.stack.slice(0,850));process.exitCode=1});
