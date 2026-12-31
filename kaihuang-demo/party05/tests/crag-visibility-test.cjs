'use strict';
// node tests/crag-visibility-test.cjs index.html
// 只运行构建入口。记录地图线段和云海绘制范围，不需要浏览器或原生绘图库。
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const raw=fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(raw,'未找到 05 构建入口');
function test(){
  const ch=newChar('seal','human','mage','巡使');ch.lv=40;
  const id='tianqing',ps=charStats(ch),noop=()=>{};
  const raid=k=>newRaid(ps,id,517,{heroic:false,done:raidBosses(id).slice(0,k)});
  const g=raid(0),walls=g.map.walls.filter(w=>w.gate);
  assert.equal(walls.length,3);
  // 非等比投影，验证附近图、分区图和缩略图用实际门心，开门后标记消失。
  const pr={X:x=>400+x*.11,Y:y=>300+y*.087,sx:.11,sy:.087};
  const box={x:0,y:0,w:800,h:600};
  let atlas=0,segments=0;
  for(const mini of [false,true])for(const reg of [0,1,2,3,4])for(let mask=0;mask<8;mask++){
    for(const w of walls)g.gates[w.gate.r]=!!(mask&(1<<(w.gate.r-1)));
    const lines=[];
    const c={
      beginPath:noop,closePath:noop,fill:noop,
      moveTo(x,y){this.start=[x,y]},lineTo(x,y){this.end=[x,y]},
      stroke(){if(this.strokeStyle==='#df856b')lines.push([...this.start,...this.end])}
    };
    khCragTerrain(c,g,box,pr,reg,mini,noop);
    const expected=walls.filter(w=>!g.gates[w.gate.r]&&(!reg||reg===w.gate.r||reg===w.gate.r+1));
    const tag='分区 '+reg+' 缩略 '+mini+' 开门 '+mask;
    assert.equal(lines.length,expected.length,tag);
    for(const w of expected){
      const h=w.a==='h',x=pr.X(h?w.gate.c:w.at),y=pr.Y(h?w.at:w.gate.c);
      assert(lines.some(([x0,y0,x1,y1])=>Math.abs((x0+x1)/2-x)<1e-6&&Math.abs((y0+y1)/2-y)<1e-6&&
        (h?y0===y1&&x0!==x1:x0===x1&&y0!==y1)),tag+' 门 '+w.gate.r+' 未与战场对齐');
      segments++;
    }
    atlas++;
  }

  // 正常开战，只固定断柱后的倾角。沿用正式的遮挡判断，云图未到时也须覆盖四角。
  const run=raid(7),boss=run.bossU[0],a=boss.arena,p=run.player;
  p.x=p.px=a.x;p.y=p.py=a.y;run.input.pull=1;
  raidMapTick(run,TICK);raidMapTick(run,TICK);
  assert.equal(khSampleMode(run),'gong');
  const image={naturalWidth:1536,naturalHeight:1024},dusk={night:1},depth=khVistaDepth;
  // 截止到云海与暗幕，排除之后的岛屿、桥面和环境光绘制。
  const end=Symbol('云海完成');
  khVistaDepth=(...args)=>{depth(...args);throw end};
  khVistaRoom=()=>assert.fail('倾斜时不应跳过云海层');
  let scenes=0,corners=0;
  for(const [width,height] of [[852,393],[640,400],[1150,400]])
  for(const angle of [.092,-.092,.131,-.131])
  for(const [x,y] of [[a.x,a.y],[-920,915],[350,140]])
  for(const loaded of [false,true,'dusk']){
    LW=width;LH=height;VIEW.z=.85;run.bp.tilt=angle;
    assert.equal(bpAngle(run),angle);
    Object.assign(CAM,{x,y,sx:2,sy:-3});
    khVistaPic=(scene,key)=>key==='void'&&!loaded?null:image;
    // 云图已经压暗过的，不再另铺底色和暗幕（2027-01-01 省电）。压暗失败时照旧铺两层
    khVistaDusk=()=>loaded==='dusk'?dusk:null;
    const fills=[],clouds=[],stack=[];
    let tx=0,ty=0,sx=1,sy=1;
    const c={
      save(){stack.push([tx,ty,sx,sy])},restore(){[tx,ty,sx,sy]=stack.pop()},
      translate(x,y){tx+=sx*x;ty+=sy*y},scale(x,y){sx*=x;sy*=y},
      fillRect(...r){fills.push(r)},
      drawImage(img,x,y,w,h){
        assert.equal(img,loaded==='dusk'?dusk:image);
        clouds.push([tx+sx*x+Math.min(0,sx*w),ty+sy*y+Math.min(0,sy*h),Math.abs(sx*w),Math.abs(sy*h)]);
      }
    };
    const hw=LW/(2*VIEW.z),hh=LH/(2*VIEW.z*KY),sin=Math.sin(angle),cos=Math.cos(angle);
    const tag=[width,height,angle,x,y,loaded].join('/');
    assert.throws(()=>khVistaGround(c,run,hw+hh*Math.abs(sin),hh+hw*Math.abs(sin)),e=>e===end,tag);
    assert.equal(fills.length,loaded==='dusk'?0:loaded?2:1,tag+' 底色或暗幕缺失');
    assert.equal(clouds.length>0,!!loaded,tag+' 云图状态错误');
    assert.equal(stack.length,0,tag+' 变换未复位');
    for(const dx of [-LW/2,LW/2])for(const dy of [-LH/2,LH/2]){
      // 屏幕四角反向旋转回未倾斜的绘图空间，检查镜像拼接后的实际范围。
      const X=LW/2+dx*cos+dy*sin,Y=LH/2-dx*sin+dy*cos;
      const covers=([u,v,w,h])=>X>=u&&X<=u+w&&Y>=v&&Y<=v+h;
      assert(fills.every(covers),tag+' 底色或暗幕露角');
      if(loaded)assert(clouds.some(covers),tag+' 云图露角');
      corners++;
    }
    scenes++;
  }
  console.log('PASS 天倾墟',atlas,'组地图',segments,'段门线，共工',scenes,'组倾斜云海',corners,'处边角');
}
const env={console,assert,window:{addEventListener(){}},setInterval(){},document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}}}};
vm.runInNewContext(raw.replace('/* party05-end */',()=> '('+test+')()'),env,{timeout:60000});
