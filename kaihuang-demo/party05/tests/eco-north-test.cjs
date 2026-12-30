'use strict';
// node tests/eco-north-test.cjs [index.html]
// 只记录本组的绘图指令。正式入口负责建角、生成秘境、相机投影、水线、障碍和场景切换。
const run=require('./live-atlas-test.cjs');
run(process.argv[2]||require('node:path').join(__dirname,'../index.html'),function northTest(){
  loadGame();SND_ON=false;LW=CSSW=844;LH=CSSH=390;
  sceneFiveMap=buildCity=paintLook=()=>{};
  const ch=outfit('T3','hunter',0);
  ch.name='听雪';lvLearn(ch);khMainBarRefresh(ch);assert.ok(addChar(ch));
  const north=khEco.get('north');
  assert.ok(north?.draw);assert.ok(!north.tap&&!north.tick&&!north.nodes);
  const idle=()=>{},brush=new Proxy({},{get:(b,key)=>b[key]??idle});
  let textures=0;
  function frame(g){
    const marks=[],stack=[],trace=[];
    let anchor=false;
    const c={
      globalAlpha:1,
      save(){stack.push(this.globalAlpha);if(stack.length===1)anchor=true},
      restore(){assert.ok(stack.length);this.globalAlpha=stack.pop()},
      translate(x,y){
        if(anchor){marks.push({x,y});anchor=false}
        trace.push(x,y)
      },
      scale(x,y){if(stack.length===1)marks.at(-1).scale??=y;trace.push(x,y)},
      drawImage(im){
        const m=marks.at(-1);
        m.stamp=im.width;m.alpha=this.globalAlpha;
        assert.ok(m.alpha>=0&&m.alpha<=1)
      },
      ellipse(...p){trace.push(...p)},moveTo(...p){trace.push(...p)},
      lineTo:idle,beginPath:idle,quadraticCurveTo:idle,stroke:idle,fill:idle,rotate:idle
    };
    const make=document.createElement,roll=Math.random;
    try{
      document.createElement=tag=>{
        assert.equal(tag,'canvas');textures++;return {getContext:()=>brush}
      };
      Math.random=()=>assert.fail('地表绘制消耗了游戏随机数');
      north.draw(c,g)
    }finally{document.createElement=make;Math.random=roll}
    assert.equal(stack.length,0);assert.equal(c.globalAlpha,1);
    assert.ok(trace.every(Number.isFinite));
    assert.ok(marks.filter(m=>!m.stamp).length<=3);
    return {marks,trace}
  }
  const empty=g=>assert.equal(frame(g).marks.length,0);
  empty(null);empty({});empty({ks:{},tw:{},player:{},dgId:'xiong'});
  const ps=charStats(ch);
  for(const id of ['tiangui','ruins']){
    const g=G=newDungeon(ps,id,44551,{ks:{lv:3,aff:[]}});
    const a=khAtlas(g);
    assert.ok(a&&g.tw&&g.player);assert.equal(khEco.nodes(g).length,0);
    const state=()=>JSON.stringify([SAVE,g.ks,g.t,g.tw.packs.map(p=>p.map(u=>[u.mob,u.x,u.y,u.hp,u.combat]))]);
    const before=state();
    const point=(x,y)=>unproj(...a.xy(x,y));
    function view(x,y){
      const p=point(x,y);
      CAM.x=p.x;CAM.y=p.y;CAM.sx=-2;CAM.sy=4;
      VIEW.z=.85
    }
    function uv(m){
      const x=CAM.x+(m.x-LW/2-CAM.sx)/VIEW.z;
      const y=CAM.y+(m.y-LH/2-CAM.sy)/(VIEW.z*KY);
      return a.uv(x+SX,y*KY+SY).map(v=>{
        assert.ok(Math.abs(Math.round(v)-v)<1e-5,'地表与镜头投影错位');return Math.round(v)
      })
    }
    const sea=id==='tiangui';
    const [cx,cy]=sea?[678,1850]:[1010,1850];
    view(cx,cy);HUD.mapBig=false;FX.low=false;
    empty({...g,ks:null});empty({...g});a.loading=true;empty(g);a.loading=false;
    HUD.mapBig=true;empty(g);HUD.mapBig=false;
    NOW=1;
    const full=frame(g),cached=textures;
    assert.ok(full.marks.some(m=>m.stamp)&&full.marks.some(m=>!m.stamp),id+' 入口缺少动静层');
    assert.deepEqual(full,frame(g));assert.equal(textures,cached,'同屏重复生成贴图');
    NOW=2;assert.notDeepEqual(full.trace,frame(g).trace,'生态时间停滞');
    FX.low=true;const low=frame(g);
    assert.ok(low.marks.length<full.marks.length&&low.marks.every(m=>m.stamp));
    FX.low=false;g.pull=true;
    assert.ok(frame(g).marks.every(m=>m.stamp&&m.alpha<.4));g.pull=false;
    const [dx,dy]=uv(full.marks.find(m=>m.stamp)),[X,Y]=a.xy(dx,dy);
    const destination=g.tw.destination;g.tw.destination={x:X,y:Y};
    assert.ok(!frame(g).marks.some(m=>uv(m).join()===dx+','+dy),'覆盖寻路环');
    g.tw.destination=destination;
    view(-300,-300);empty(g);
    const seen=new Set(),fish=new Set(),areas=new Set();
    for(let y=60;y<2110;y+=106)for(let x=80;x<(sea?1650:2140);x+=224){
      view(x,y);
      for(const mark of frame(g).marks){
        assert.ok(mark.x>=-90&&mark.x<=LW+90&&mark.y>=-55&&mark.y<=LH+55,'未裁剪远景');
        const [u,v]=uv(mark),key=u+','+v;
        if(seen.has(key))continue;
        seen.add(key);
        const dep=(x,y)=>{const p=point(x,y);return a.depth?.(g,g.player,p.x,p.y)||0};
        const wet=dep(u,v)>0;
        if(wet){assert.ok(!mark.stamp);fish.add(key)}
        if(mark.stamp||wet){
          // 鱼群最外侧尾鳍与贴地装饰的着地范围都不能过岸或挤进立件。
          const r=wet?22:mark.stamp>150?21:13;
          const scale=mark.scale/((a.xy(1,0)[0]-a.xy(0,0)[0])*VIEW.z);
          for(const i of [-r,0,r])for(const j of [-r*.5,0,r*.5]){
            const tx=u+i*scale,ty=v+j*scale;
            assert.ok(!a.solid(...a.xy(tx,ty)),id+' 落点越界 '+key);
            assert.equal(dep(tx,ty)>0,wet,'水陆错位 '+key)
          }
        }
        areas.add(sea?(v>1400?'海口':v<600?'天门':u<430?'冰窟':u>1120?'螭台':'峡谷'):
          (v>1530?'外城':v<410?'晶矿':u<720?'猿巢':u>1350?'兽栏':'星台'))
      }
    }
    assert.equal(areas.size,5);assert.equal(fish.size,sea?6:0);
    assert.equal(seen.size,sea?82:123,'漏绘或重复落点');
    assert.equal(state(),before,'生态层改变进度、存档或战斗');
    console.log(id,seen.size,'处 · 水中鱼群',fish.size,'处 · 五区及镜头、低画质、战斗让位、边界通过');
    khLeaveAtlas();empty(g)
  }
  assert.ok(textures>0&&textures<=11*4);
  console.log('两图纹理缓存',textures,'张 · 随机数、存档、换图隔离通过')
});
