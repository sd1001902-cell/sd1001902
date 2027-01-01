'use strict';
// node tests/prison-trip-test.cjs index.html。仅在构建出的游戏内存里使用临时角色。
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const js=fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(js);
function test(){
  const ch=newChar('seal','human','hunter','临时猎手');
  ch.lv=40;
  const labels=['镇狱闸门','断风闸','宴门'],shots=new Set();
  let depth=0,people=[],tags=[],images=[];
  function check(...args){for(const x of args)if(typeof x==='number')assert(Number.isFinite(x))}
  const c=new Proxy({
    save(){depth++},restore(){assert(--depth>=0)},
    createLinearGradient(){return {addColorStop:check}},createRadialGradient(){return {addColorStop:check}},
    fillText(s){tags.push(s)},drawImage(a,...args){assert(a);check(...args);images.push(args)},
    globalAlpha:1
  },{get:(o,k)=>k in o?o[k]:check});
  heroLook=u=>u;
  drawHuman=(c,x,y,u,o)=>{check(x,y,o.walk,o.t);people.push(u.id)};
  drawDy=()=>{};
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
      const before=snap();
      for(let frame=0;frame<114;frame++){
        assert.equal(tr.frame,frame);assert.equal(g.crownTransfer,tr);
        if([0,15,16,43,57,80,98,99,113].includes(frame))for(const width of [568,844]){
          LW=width;LH=width===568?320:390;
          for(const loaded of [false,true]){
            for(const key of ['hall','span','scroll','relics'])ydArt[key]=loaded?{}:null;
            people=[];images=[];tags=[];
            prisonTripDraw(c,g,1);assert.equal(depth,0);
            const visible=frame>=16&&frame<=98;
            if(visible){
              assert.deepEqual(people.slice().sort(),g.party.map(u=>u.id).sort());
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
      assert.equal(g.crownTransfer,null);
      stand(...back);ydRaidTick(g,TICK);stand(x,y);ydRaidTick(g,TICK);
      assert(!g.crownTransfer,'折返后重复触发');
    }
  }
  assert.equal(shots.size,3,'各闸应使用不同原景');
  console.log('幽都狱三道闸 · 普通英雄、猎犬哨、脱战首过、114 帧原位、双尺寸完整十人及缺图回退通过');
}
const env={console,assert,window:{addEventListener(){}},setInterval(){},document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}}}};
vm.runInNewContext(js.replace('/* party05-end */',()=> '('+test+')()'),env,{timeout:20000});
