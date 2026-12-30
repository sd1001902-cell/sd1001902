'use strict';
// 直接测地图源文件，或传入 index.html 测正式构建。无需真实角色和云端。
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
function check(DT,SouthLayouts){
 const z='waste',map=DT.maps[z],points=map.points,L=SouthLayouts.get(z,points);
 const at=(x,y)=>({x:x*1.5,y:y*1.5});
 const free=p=>DT.free(z,p.x,p.y);
 assert.equal(map.w,2304);assert.equal(map.h,1536);
 assert(L.objects.length>=180&&L.objects.every(o=>o.w>0&&o.h>0),'景物要独立绘制并按脚点遮挡');
 const route=(start,end)=>{
   assert(free(start)&&free(end),'不能站立 '+JSON.stringify([start,end]));
   const steps=DT.path(z,start,end);assert(steps.length>0);
   for(const p of steps){
     assert(free(p)&&DT.clear(z,start,p),'绕障路段穿墙 '+JSON.stringify([start,p]));
     start=p
   }
   assert(Math.hypot(start.x-end.x,start.y-end.y)<.01)
 };
 const arrival={x:970+1070*256/887,y:780+505*256/887};
 for(const dest of [points.toPine,points.toPeach,points.toMarsh,points.westPier])route(arrival,dest);
 for(const p of Object.values(points)){route(points.camp,p);route(p,arrival)}
 for(const [x,y] of [[311,960],[565,760],[509,687],[1198,597],[1617,837],[1879,433],[1220,386],[1781,885],[1452,586],[1277,878],[1060,873],[1115,925],[1418,968]]){
   assert(!free({x,y}),x+','+y+' 实体不能穿过');
 }
 for(const [x,y] of [[294,613],[405,552],[947,439],[779,613],[778,579],[798,289],[1068,101],[1040,107],[1096,107]])assert(free(at(x,y)),x+','+y+' 任务区或骨拱被堵');
 for(const x of [330,730,1068]){
   const a=at(x,113),b=at(x,258);
   assert(DT.clear(z,a,b),'桥面中线被堵 '+x);
   assert(!DT.clear(z,at(x,185),at(x+70,185)),'桥侧穿栏 '+x);
 }
 for(const [x,center] of [[80,206],[237,195],[540,166],[890,161],[1230,176],[1480,124]]){
    const a=at(x,96),b=at(x,257);
    assert(!DT.clear(z,a,b),'跨河视线 '+x);
    assert(!free(at(x,center)),'深水可走 '+x);
    const p=DT.move(z,a,0,b.y-a.y);
    assert(free(p)&&p.y<center*1.5,'跨河冲锋 '+x)
 }
 console.log('荒原地表通过，地标往返、入口、三桥、北河、骨拱、晶体、驿站、冲锋与视线');
}
async function scenarios(fac){
  Date.now=()=>1798500000000;Math.random=mkRng(123);
  boot();SND_ON=false;SAVE.set.snd=0;localStorage.setItem('kh_party05_tut_field','1');
  const ch=newChar(fac,FAC[fac].races[0],'hunter','渡桥');
  ch.lv=10;assert(addChar(ch));
  const z='waste',points=DT.maps.waste.points;
  South.enter(z,points.camp);
  const d=G.pine;
  let from=points.camp,paths=0,main=0,events=0;
  function verify(q){
    if(q.zone&&q.zone!==z)return;
    const p=dFocus(z,q.at??q);
    assert(p&&DT.free(z,p.x,p.y),q.title+' 没有地面 '+JSON.stringify(q.at));
    const plan=DT.path(z,from,p);
    assert(plan.length,q.title+' 没有通路');
    for(const t of plan){
      assert(DT.clear(z,from,t),q.title+' 穿过障碍');from=t
    }
    assert(dDist(p,from)<.001,q.title+' 落脚不符');paths++
  }
  // 荒原的每个据点：去找发任务的人、每一项的目标（怪窝、采集、精英、探路、副本门口），任务栏指到哪都要走得到。
  for(const [i,post] of KhPosts.chain('south',ch).entries()){
    if(post.zone!==z)continue;
    for(const [w,wave] of post.waves.entries()){
      ch.lv=Math.min(9,Math.max(1,Math.floor(post.lv[0])));
      ch.posts={v:1,south:{i,w,on:0,n:{}}};d.quest.refresh();
      let q=d.quest.info();assert.equal(q.id,'npc',post.name);verify(q);main++;
      KhPosts.accept('south',ch);
      for(const j of wave.jobs){
        assert(KhPosts.focus('south',ch,j.id));d.quest.refresh();
        q=d.quest.info();assert.equal(q.id,j.id,j.t);verify(q);main++;
        for(const t of [...j.packs||[],...j.spots||[]])verify({title:j.t,at:{x:t[0],y:t[1]}})
      }
    }
  }
  ch.lv=10;ch.posts={v:1};d.quest.refresh();
  for(const q of [...d.events.places(),...d.quest.residentsAt(z)]){verify(q);events++}
  const nests=d.fight.habitats();assert(nests.length>=30,'刷新地明显缺失');
  for(const nest of nests)verify(nest);
  for(const u of G.units)if(u.alive&&u.pineActor)verify({x:u.x/d.K,y:u.y/d.KY});
  // 死亡和旧版坐标的恢复也必须落在连通地面。使用隔离的内存角色。
  G.player.alive=false;G.pdead=TICK/2;
  PineField.field(G,TICK);
  assert(G.player.alive&&dDist(points.camp,d.p)<.001,'驿站复活点错位');
  KhPosts.state('south',ch);const before={lv:ch.lv,xp:ch.xp,posts:JSON.stringify(ch.posts)};
  for(const version of [6,7]){
    South.leave();
    Object.assign(ch.southV1,{zone:z,mapVersion:version,x:version===6?700:1050,y:version===6?899:1348.5});
    South.enter(z);
    const here=G.pine.p;
    assert(DT.free(z,here.x,here.y)&&dDist(here,DT.snap(z,1050,1348.5))<.01,'旧档驿站脚点无法迁移');
    assert(ch.lv===before.lv&&ch.xp===before.xp&&JSON.stringify(ch.posts)===before.posts,'旧档进度改变')
  }
  console.log(fac,'据点目标',main,'路边活动与住户',events,'兽穴',nests.length,'寻路',paths,'复活与旧档通过')
}
// 不带参数时先查源文件里的地形，再查目录里的正式构建。
if(!process.argv[2]){
 const src=['pineLayout','meteorAtlas','sandStudy','meteorSurface','regionLayout','terrain'].map(n=>{
   const f=path.join(__dirname,'../chapters/south',n+'.js');return fs.existsSync(f)?fs.readFileSync(f,'utf8'):''
 }).join('\n;');
 const [dt,layouts]=new Function(src+'\nreturn [DT,SouthLayouts]')();
 check(dt,layouts)
}
const sandbox=require('./world-sandbox.cjs');
(async()=>{
  await sandbox(Function('return async function(){('+check.toString()+')(DT,SouthLayouts)}')());
  for(const fac of ['seal','star'])await sandbox(scenarios,fac)
})().catch(e=>{console.error(e);process.exitCode=1});
