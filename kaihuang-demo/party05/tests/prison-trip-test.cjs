'use strict';
// node tests/prison-trip-test.cjs index.html。仅在构建出的游戏内存里使用临时角色。
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const js=fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(js);
function test(){
  assert(!khTripHud(null));assert(!khTripHud({t:3,duration:6.8}),'王庭演出保留原界面');
  const ch=newChar('seal','human','hunter','临时猎手');
  ch.lv=40;
  const labels=['镇狱闸门','断风闸','宴门'],shots=new Set();
  let depth=0,people=[],tags=[],images=[],feet=[],wheels=[],angle=0;
  function check(...args){for(const x of args)if(typeof x==='number')assert(Number.isFinite(x))}
  const c=new Proxy({
    save(){depth++},restore(){assert(--depth>=0)},
    createLinearGradient(){return {addColorStop:check}},createRadialGradient(){return {addColorStop:check}},
    rotate(r){check(r);angle=r},
    fillText(s){tags.push(s)},drawImage(a,...args){
      assert(a);check(...args);images.push(args);
      if(a===ydArt.store&&args[0]===846)wheels.push(angle)
    },
    globalAlpha:1
  },{get:(o,k)=>k in o?o[k]:check});
  heroLook=u=>u;
  function foot(x,y,o,id){check(x,y,o.walk,o.t);feet.push([id,x,y,o.mv||0,o.walk||0])}
  drawHuman=(c,x,y,u,o)=>{people.push(u.id);foot(x,y,o,u.id)};
  drawDy=(c,x,y,id,o)=>foot(x,y,o,id);
  khWlCanvas.still=(c,x,y,u,b,s,o)=>foot(x,y,o,b.k);
  const bases=[[0,-2361],[3341,-6100],[8230,-2359]];
  for(const heroic of [false,true]){
    const g=newRaid(charStats(ch),'youdu',41,{heroic}),p=g.player;
    assert(g.ydRaid&&g.party.length===10);
    function stand(x,y){assert(ydInside(x,y,p.r));p.x=p.px=x;p.y=p.py=y}
    const snap=()=>JSON.stringify([g.party.map(u=>[u.id,u.x,u.y,u.face,u.hp]),g.t,g.gates,g.ydPath,g.ydKills,g.ydCP,g.ydCPxy]);
    for(let i=0;i<3;i++){
      const [x,y]=bases[i],back=[[0,-2359],[3339,-6100],[8230,-2361]][i];
      const bosses=g.bossU.filter(b=>b.arena.reg===i+1);
      assert.equal(bosses.length,2);
      stand(...back);bosses[0].alive=false;raidMapTick(g,TICK);
      assert(!g.gates[i+1]&&!g.crownTransfer);
      stand(x,y);ydRaidTick(g,TICK);
      assert(!g.crownTransfer,'未解双印不能过闸');
      stand(...back);bosses[1].alive=false;raidMapTick(g,TICK);
      assert(g.gates[i+1]&&!g.crownTransfer);
      if(!i){
        stand(...ydNodes.lock);ydRaidTick(g,TICK);assert(!g.crownTransfer);
        stand(...ydNodes.dogs);ydRaidTick(g,TICK);assert(!g.crownTransfer,'不可越过猎犬哨');
      }
      stand(x,y);
      const guard=g.units.find(u=>u.team===1&&u.alive&&!u.arena);
      guard.combat=true;ydRaidTick(g,TICK);assert(!g.crownTransfer,'战斗中不可插演出');
      guard.combat=false;ydRaidTick(g,TICK);
      const tr=g.crownTransfer;
      assert.equal(tr.kind,'prison');assert.equal(tr.from.id,i+1);assert.equal(tr.dest.id,i+2);
      assert.equal(tr.duration,3.8);
      const before=snap(),path=[];
      const pets=g.party.reduce((n,u)=>n+Number(!!u.pet)+(u.wl?.beasts||[]).filter(b=>b.k==='qi').length,0);
      assert(pets>0,'临时队伍需带契兽');
      let fixed;
      for(let frame=0;frame<114;frame++){
        assert.equal(tr.frame,frame);assert.equal(g.crownTransfer,tr);
        assert.equal(khTripHud(tr),frame>=15&&frame<=99,'遮镜收起战斗键并在离闸时恢复');
        if([0,15,16,43,57,80,98,99,113].includes(frame))for(const width of [568,844]){
          LW=width;LH=width===568?320:390;
          for(const loaded of [false,true]){
            for(const key of ['hall','span','scroll','relics','store','winch','post'])ydArt[key]=loaded?{}:null;
            people=[];images=[];tags=[];feet=[];wheels=[];
            prisonTripDraw(c,g,1);assert.equal(depth,0);
            const visible=frame>=16&&frame<=98;
            if(visible){
              assert.deepEqual(people.slice().sort(),g.party.map(u=>u.id).sort());
              assert.equal(feet.length,10+pets);
              if(!i)assert(feet.slice(0,10).every(f=>f[3]===1),'风穴保留步行');
              else{
                assert(feet.every(([,x,y,mv,walk])=>!mv&&!walk&&y>0&&y<=104&&Math.abs(x)<165),'人在台面、契兽收步');
                fixed??=feet;assert.deepEqual(feet,fixed,'吊舱或升降台上不能滑步');
                if(loaded&&width===568&&frame>=43&&frame<=80){
                  assert.equal(wheels.length,4);
                  const scene=images.find(args=>args[0]===(i===1?884:1228));
                  path.push([scene[4],scene[5],wheels[0]]);
                }
              }
              if(loaded)shots.add(images[0].slice(0,4).join(','))
            }else assert.equal(people.length,0);
            prisonTripMap(c,g,{x:460,y:8,w:90,h:68});assert.equal(depth,0);
            assert(tags.includes(labels[i]));assert.equal(snap(),before);
          }
        }
        g.input.mx=g.input.my=1;g.input.press.push(0);tickG(g);
        assert.equal(g.input.press.length+g.input.mx+g.input.my,0);
        assert.equal(snap(),before,'过闸不能传送、转向或改变战斗');
      }
      if(i){
        assert.equal(path.length,3);
        const axis=i-1;
        for(let j=1;j<path.length;j++){
          assert(path[j][axis]<path[j-1][axis],i===1?'悬索远景向左':'升降台炉口向上');
          assert.equal(path[j][1-axis],path[j-1][1-axis]);
          assert(path[j][2]>path[j-1][2],'驱动轮随行程旋转');
        }
      }
      assert.equal(g.crownTransfer,null);
      stand(...back);ydRaidTick(g,TICK);stand(x,y);ydRaidTick(g,TICK);
      assert(!g.crownTransfer,'折返后重复触发');
    }
  }
  assert.equal(shots.size,3,'各闸应使用不同原景');
  console.log('幽都狱三道闸 · 普通英雄、猎犬哨、脱战首过、114 帧原位、双尺寸十人与契兽、步行/悬索/下井及缺图回退通过');
}
const env={console,assert,window:{addEventListener(){}},setInterval(){},document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}}}};
vm.runInNewContext(js.replace('/* party05-end */',()=> '('+test+')()'),env,{timeout:20000});
