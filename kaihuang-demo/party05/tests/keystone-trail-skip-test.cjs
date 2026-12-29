'use strict';
// node tests/keystone-trail-skip-test.cjs [index.html]
// 除建立入场快照、加速最后一组死亡外，全程由内核逐帧移动、选路、拉怪。
const assert=require('node:assert/strict'),{readFileSync}=require('node:fs'),{Script}=require('node:vm');
const file=process.argv[2]||require('node:path').resolve(__dirname,'../index.html');
const js=require('./linear-trail.cjs')(file).match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(js,'请先构建 05');
function exercise(){
  loadGame();socWorld();
  CH=newChar('star','zhong','hunter','寻路检查');CH.lv=LV_CAP;lvLearn(CH);addChar(CH);
  const first=r=>groups.findIndex(s=>s[0]===r);
  const pos=u=>plane(u).map(Math.round);
  function start(id,room,auto=false,back=false){
    const g=G=newDungeon(charStats(CH),id,45119,{auto,ks:{lv:8,aff:[],trail:[5,10]}});
    // 同一局中只改跳过的普通组，不给这些组结算镇压。
    const q=g.tw,i=back?first(10)-1:first(room);
    q.next=i;q.beaten=groups.map((s,j)=>j<i&&(back?s[0]!==0&&s[0]!==6:!s.extra));
    g.ks.sup=groups.reduce((p,s,j)=>p+(q.beaten[j]?s[3]:0),0);
    g.ks.go=true;g.t=212;g.ks.t0=0;setupStage(g,0,false);
    q.skipped=groups.map((s,j)=>!!(back&&j<i&&!q.beaten[j]));
    assert(!g.pull&&q.next===i&&g.player!==g.tank);
    return g;
  }
  function skip(g,n){
    const q=g.tw,score=g.ks.sup;
    for(let i=0;i<n;i++){
      const j=q.next;
      assert(twSkip(g)&&q.next!==j&&q.skipped[j]&&!q.beaten[j]);
      assert.equal(g.ks.sup,score);
    }
    assert(g.five.walk&&g.five.order);
  }
  function march(g,seconds){
    const q=g.tw,i=q.next,score=g.ks.sup,begin=g.t;
    const info=()=>[g.dgId,rooms[q.where].name,'目标组',i,'玩家',pos(g.player),'坦克',pos(g.tank),'秒',g.t-begin].join(' ');
    assert(!g.pull);
    for(let j=0;j<seconds/TICK&&!g.pull;j++){
      tickG(g);g.ev.length=0;
      assert(g.state==='play'&&q.next===i&&g.ks.sup===score,info());
      for(const u of g.party)assert(twFind(g,...plane(u))>=0,info()+' 越界');
    }
    const fighting=g.units.filter(e=>e.team===1&&e.combat&&e.alive);
    assert(g.pull&&fighting.length&&fighting.every(e=>e.twIdx===i),info()+' 未开战或误拉绕过的怪');
    assert(!twCanSkip(g),'开打之后不能跳过');
    return fighting;
  }
  for(const id of KS_DG){
    // 在七区连续跳过两组，不能越过八区首领。
    let g=start(id,6);
    skip(g,2);assert.equal(g.tw.next,first(7));assert(!twCanSkip(g));
    march(g,21);
    // 从二号之后跨过两组，实际走到侧翼，避免被默认路线强制拉回。
    g=start(id,8,true);skip(g,2);
    assert(groups[g.tw.next].extra);march(g,15);
    // 首区和七区一共绕过 24% 或 25%，四组侧翼补完后仍要按距离回补。
    g=start(id,9,true,true);
    const q=g.tw;
    assert(groups[q.next].extra);
    for(const e of march(g,15))kill(g,e,g.tank);
    tickG(g);g.ev.length=0;
    assert.equal(g.ks.sup,id==='ruins'?9600:9500);
    assert(q.skipped[q.next]&&groups[q.next][0]===6,'需先返回七区，不能直达尾王');
    march(g,46);
    console.log(id,'跨区跳怪、自动侧翼、回补开战通过');
  }
  // 三王版飞瀑潭到九曲汀洲的斜桥。旧采样会在 (3283,-7564) 左右来回变向。
  for(const point of [[3532,-7305],[3584,-7200],[3510,-7100]]){
    const g=start('xiong',8),p=unproj(...point);
    assert(twFind(g,...point)>=0);
    for(const u of g.party){u.x=u.px=p.x;u.y=u.py=p.y}
    twVisit(g,twRoom(g.player));
    const target=first(10)-1;
    skip(g,target-g.tw.next);assert.equal(g.tw.next,target);march(g,15);
  }
  // 旧白芦浅滩已经换成双禽崖。只还原当时的桥和平台边界，防止新地图掩盖原来的窄缝。
  ribbon=[];way=[];twRoads=[];
  twRealmBridge([3498,-5532],[4103,-6012],176,false);
  way.push([4103,-6140]);
  ribbon.push([[3808.37,-6338],[4397.63,-6338],[4530,-6244.7024],[4530,-6035.2976],
    [4397.63,-5942],[3808.37,-5942],[3676,-6035.2976],[3676,-6244.7024]]);
  footprints=twFootprints(ribbon);
  const scene={tw:{last:ribbon.length-1}},goal=unproj(3823,-6086);
  for(const start of [[3900,-5815],[3930,-5830],[3988,-5852],[3950,-5880]]){
    const u=unproj(...start);
    for(let i=0;i<150&&dist(u,goal)>100;i++){
      u.px=u.x;u.py=u.y;u.mx=u.my=0;
      twMove(scene,u,3823,-6086,6);
      u.x+=u.mx*6.5;u.y+=u.my*6.5;twClamp(scene,u);
    }
    assert(dist(u,goal)<=100,'白芦浅滩桥头来回折返 '+start+' → '+pos(u));
  }
  console.log('凶水泽新旧桥头寻路通过');
}
const disk=new Map(),math=Object.create(Math);let seed=4491;
math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const env={assert,console,Math:math,localStorage:{getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)},
  performance:{now:()=>0},window:{addEventListener(){}},setInterval(){},
  document:{hidden:true,querySelectorAll(){return []},head:{insertAdjacentHTML(){}}}};
new Script(js.replace('/* party05-end */',()=>';('+exercise.toString()+')()'),{filename:file}).runInNewContext(env,{timeout:90000});
