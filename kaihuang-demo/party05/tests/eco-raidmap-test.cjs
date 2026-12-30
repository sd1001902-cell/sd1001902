'use strict';
// 实际生成入口的临时内存档。画面校验使用 CPU 画布，不访问外部资源。
const sandbox=require('./world-sandbox.cjs');
const {createCanvas}=require('@napi-rs/canvas');
const {createHash}=require('node:crypto');
sandbox(function test({canvas,hash}){
  boot();SND_ON=false;SAVE.set.snd=0;
  const plugin=khEco.get('raidmap');
  assert.equal(typeof plugin?.draw,'function');
  assert.equal(plugin.nodes,undefined,'副本不可生产资源');
  CH=newChar('star','zhong','hunter','巡图');CH.lv=40;CH.qd.q11=1;
  CH.eq=khGuildStarter({c:'hunter'},40);khTalTop(CH,0);
  SAVE.chars=[CH];SAVE.cur=0;
  const ps=charStats(CH),c=canvas(LW,LH).getContext('2d');
  const pixels=()=>hash(c.getImageData(0,0,LW,LH).data),empty=pixels();
  const views=new Set();
  function draw(g,x,y,clock=2,low=false){
    Object.assign(CAM,{x,y,sx:0,sy:0});VIEW.z=.85;FX.low=low;NOW=clock;
    c.clearRect(0,0,LW,LH);c.save();plugin.draw(c,g);c.restore();return pixels()
  }
  let zones=0;
  for(const id of DG_LIST){
    G=newDungeon(ps,id,517,{heroic:false,done:[]});
    const g=G,p=g.player;
    assert(g.big||g.tw,id);
    const state=()=>JSON.stringify([CH,g.tw,g.five,g.map?.zones,g.pull,g.t,p.x,p.y]);
    const before=state(),random=g.rnd,mrandom=Math.random;
    g.rnd=Math.random=()=>{throw Error('绘制不能消耗随机数')};
    try{
      const view=draw(g,p.x,p.y);assert.notEqual(view,empty,id+' 入口缺细节');
      assert.equal(view,draw(g,p.x,p.y),id+' 同帧不一致');
      assert.notEqual(view,draw(g,p.x,p.y,3),id+' 入口未动');
      assert.notEqual(view,draw(g,p.x,p.y,3,true),id+' 未按低画质减量');
      views.add(view);
      for(const other of [{...g,ks:{lv:20}},{...g,kind:'field'},{...g,kind:'bg'},{...g,kind:'arena'}])
        assert.equal(draw(other,p.x,p.y),empty,id+' 跨场景误画');
      assert.equal(draw(g,1e6,1e6),empty,'离屏仍绘制');
      assert.equal(state(),before,'不可修改状态');
    }finally{g.rnd=random;Math.random=mrandom}
    if(g.tw){
      assert.equal(rooms.length,11);
      const seen=new Set();
      for(const [a,b] of [[5,10],[3,9],[4,10]]){
        // 正式普通本使用固定路线。另在临时场景重配备用地形，只验证换路线后的绘制缓存。
        if(g.tw.a!==a||g.tw.b!==b)twBind(g,[a,b]);
        for(const r of rooms){
          if(seen.has(r.zone))continue;
          const q=unproj(...r.at);
          assert.notEqual(draw(g,q.x,q.y),empty,[id,r.zone,r.name].join('/'));
          seen.add(r.zone);
        }
      }
      assert.equal(seen.size,14);zones+=seen.size;
    }else{
      const data=g.ydRaid?ydRooms:g.map.zones;
      for(const r of data)assert.notEqual(draw(g,r.x,r.y),empty,id+' / '+r.n);
      zones+=data.length;
    }
  }
  assert.equal(DG_LIST.length,8);assert.equal(views.size,8);assert.equal(zones,119);
  console.log('通过 · 五人本与团本 '+DG_LIST.join('/')+'，'+zones+' 个分区（含 15 个备用支路），低画质、动效、视口、随机数和秘境隔离');
},{canvas:createCanvas,hash:bytes=>createHash('sha256').update(bytes).digest('hex')}).catch(e=>{console.error(e.stack?.slice(0,740));process.exitCode=1});
