'use strict';
// node preview/xiong/test.cjs [--combat | --walk [--fire] | --auto] [--warrior]。只用内存角色。
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),check=require('node:assert/strict');
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8');
const game=require('../../build.cjs').reference().match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
check.ok(game,'未找到 05 入口');
const modules=['habitat.js','terrain.js','geometry.js','encounters.js','movement.js','swim.js'].map(read).join('\n');
const el=()=>({style:{setProperty(){}},classList:{toggle(){},add(){},remove(){},contains(){return false}},dataset:{},
  insertBefore(){},appendChild(){},replaceChildren(){},remove(){},querySelector(){return null},querySelectorAll(){return []},
  insertAdjacentHTML(){},getContext(){return null},addEventListener(){}});
const disk=new Map();
const unattended=process.argv.includes('--auto');
const env={console,check,unattended,warrior:process.argv.includes('--warrior'),
  fire:process.argv.includes('--fire'),combat:process.argv.includes('--combat'),walk:unattended||process.argv.includes('--walk'),performance:{now:()=>0},setTimeout,clearTimeout,
  localStorage:{getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)},
  Image:class{set src(v){this.naturalWidth=this.naturalHeight=64;this.complete=true;this.onload?.()}},
  document:{hidden:true,head:el(),createElement:el,querySelector:el,querySelectorAll(){return []}},
  window:{addEventListener(){}},setInterval(){},requestAnimationFrame(){}};
const init='Date.now=()=>Date.UTC(2026,11,29,8);let seed=371;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);\n';
const src=game.replace('/* party05-end */',()=>modules+'\n('+exercise.toString()+')();');
new vm.Script(init+src,{filename:'xiong-engine.js'}).runInNewContext(env,{timeout:env.walk?120000:60000});

function exercise(){
  loadGame();
  const cls=walk?(warrior?'warrior':'mage'):'hunter',ch=newChar('star','zhong',cls,'凶水试行');
  ch.lv=LV_CAP;ch.qd.q11=1;lvLearn(ch);
  if(walk){
    ch.eq={weapon:KH_LEGEND[cls]};
    for(const part of KH_WEAVE_PARTS.filter(Boolean))ch.eq[part]='set'+KH_TIERS.at(-1)+'_'+cls+'_'+part;
    khMountGrant(ch,'horse');
  }
  addChar(ch);
  SND_ON=false;LW=CSSW=640;LH=CSSH=400;
  sceneFiveMap=buildCity=paintLook=()=>{};
  const events=()=>{metaEvents();G.ev.length=0};
  const step=()=>{tickG(G);events()};
  const move=e=>{
    for(const u of G.party){u.x=u.px=e.x;u.y=u.py=e.y}
    G.player.target=e.id;
  };
  const start=()=>{
    CH.keystone={dg:'xiong',lv:3,wk:weekKey(Date.now())};
    check.ok(ksStart());G.auto=false;G.manual=true;G.khBasic=true;
    return G;
  };
  // 从沉灯渡逐帧实走。只指定首领顺序，沿途依实时位置点地、点怪，尾王后就近补镇压。
  if(walk){
    const g=start(),q=g.tw,k=g.ks,p=g.player,order=fire?[7,12,15]:[12,7,15];
    check.equal(rooms[q.where].name,'沉灯渡');
    khSetMode(2);check.equal(khMode(g),2);
    let goal=null,next=0,lastProgress=0,points=0,pulls=0,tailSup=null;
    const seen=new Set(),cleared=[];
    while(g.state==='play'&&g.t-lastProgress<160){
      if(!unattended&&!g.pull&&p.alive&&!p.cast&&g.t>=next){
        const zone=order.find(z=>!q.beaten[q.bossGroups[z]]);
        if(!goal?.alive||!xiongCanPull(g,goal)){
          goal=zone?q.packs[q.bossGroups[zone]].find(e=>xiongCanPull(g,e)):
            g.units.filter(e=>e.kind==='mob'&&xiongCanPull(g,e)).sort((a,b)=>dist(p,a)-dist(p,b))[0];
        }
        if(goal&&dist(p,goal)<410){
          xiongTarget(goal);g.input.target=goal.id;pulls++;
        }else if(goal){
          xiongWalkTo(g,...plane(goal));points++;
        }
        next=g.t+1.5;
      }
      step();twContext(g);
      check.ok(twFind(g,...plane(p))>=0,'角色越界');
      for(const [i,done] of q.beaten.entries())if(done&&!seen.has(i)){
        seen.add(i);lastProgress=g.t;
        const r=rooms[groups[i][0]];
        if(TW_BOSS_STAGE[r.zone])cleared.push(r.zone);
        if(r.zone===15)tailSup=k.sup;
        console.log(Math.round(g.t),r.name,i,k.sup/100+'%',k.deaths);
      }
    }
    console.log(cls,unattended?'全自动':'实走',g.result,'计时',Math.round(ksTime(g)),'限时',k.limit,'点地',points,'点怪',pulls,
      '发现地标',q.discovered.size,'尾王时镇压',tailSup==null?'未击败':tailSup/100+'%','死亡',k.deaths);
    check.ok(g.result==='win'&&k.done&&k.paid&&k.saved&&k.sup===KS_NEED&&k.limit===720);
    check.ok(tailSup>=.8*KS_NEED&&tailSup<=KS_NEED,'正常路线尾王时镇压需为 80%–100%');
    if(unattended){
      check.equal(points+pulls,0);
      check.ok(cleared.length===3&&cleared[2]===15&&k.go&&k.res.inTime);
    }else check.deepEqual(cleared,order);
    return;
  }
  // 单王实战直接移到各场身边。战斗逐帧运行，区别于下方构造击杀的进度回归。
  if(combat){
    const g=start(),q=g.tw;
    g.auto=true;g.manual=false;g.khBasic=false;
    for(const z of [12,7,15]){
      const i=q.bossGroups[z],e=q.packs[i][0],t=g.t;
      move(e);engage(g,e,g.player);
      while(g.state==='play'&&g.pull&&g.t-t<150)step();
      check.ok(q.beaten[i],e.name+' 实战未完成');
      console.log(e.name,'战斗秒数',Math.round(g.t-t),'累计阵亡',g.ks.deaths);
    }
    check.ok(!g.ks.done&&!g.ks.paid,'仍需补满镇压');
    return;
  }
  const initial=start(),patrol=initial.units.filter(e=>e.xgPath);
  check.ok(patrol.length>0);
  // 合入地图的树根避让与难度版驻军时，不能丢失东岸折返线或改回旧编制。
  const ferry=groups.filter(s=>rooms[s[0]].zone===2);
  check.equal(groups.filter(s=>s[3]>0).length,34,'整图镇压怪群数');
  check.equal(ferry.filter(s=>s[3]===800&&s[4].split(' ').length===5).length,2,'沉灯渡两组五人驻军');
  const east=ferry.find(s=>s[3]===480&&s.patrol?.length>=3);
  check.ok(east&&east[4].split(' ').length===3&&east.patrol.every(([x])=>x>xiongXY(699,0)[0]),'保留东岸三人巡逻与折返点');
  // 先验原始脚点，不能让寻路把落在障碍里的目标自动挪到岸上后算作通过。
  function route(a,b,label){
    for(const p of [a,b])check.ok(twFind(initial,...p)>=0&&!xiongSolid(...p),label+' 脚点不可走');
    const path=xiongRoute(...a,...b);
    check.ok(path.length>=2,label+' 不连通');
    for(let i=1;i<path.length;i++)check.ok(twFree(initial,...path[i-1],...path[i]),label+' 绕行穿障');
  }
  for(const [id,x,y,w,h] of xiongPaint)if(id==='fire'||id==='twins'){
    for(let i=x;i<=x+w;i+=2)for(let j=y;j<=y+h;j+=2)
      check.ok(!xiongWet(i,j),id+' 干地被水覆盖 '+i+','+j);
  }
  for(const [x,y,level] of [[699,790,0],[652,790,1],[850,335,0],[850,287,1],[850,220,2],[766,192,2],[1216,373,0]]){
    const p=unproj(...xiongXY(x,y));
    check.equal(xiongDepth(initial,initial.player,p.x,p.y),level,'水深 '+x+','+y);
    if(level>0)check.equal(xiongDepth(initial,{mob:'bifang'},p.x,p.y),0);
  }
  check.ok(xiongWet(641,771)&&!xiongWet(641,802),'左岸芦苇和河面');
  check.ok(!xiongWet(699,790)&&xiongWet(652,790)&&xiongWet(747,790),'桥面与两侧浅水');
  const line=(x,y,a,b)=>twFree(initial,...xiongXY(x,y),...xiongXY(a,b));
  check.ok(line(699,757,699,833),'桥面南北通行');
  for(const x of [649,751]){
    check.ok(!line(699,785,x,785),'栏杆阻挡直线移动和视线');
    route(xiongXY(699,785),xiongXY(x,785),'从桥头绕行');
  }
  console.log('干地、桥面、芦苇岸与两侧浅滩通过');
  const targets=rooms.map(r=>r.center).concat(groups.map(s=>s.slice(1,3)));
  for(const r of rooms)for(const [i,p] of targets.entries())route(r.at,p,r.name+' → '+i);
  let legs=0;
  for(const e of patrol)for(let j=1;j<e.xgPath.length;j++){
    route(plane(e.xgPath[j-1]),plane(e.xgPath[j]),'巡逻组 '+e.twIdx+' 第 '+j+' 段');
    legs++;
  }
  console.log('重整点到地标及驻地',rooms.length*targets.length,'条，含队形巡逻',legs,'段');
  const turned=new Set();
  for(let t=0;t<46/TICK;t++){
    step();
    check.ok(!initial.pull&&!initial.boss&&!initial.twins&&!initial.ks.go);
    for(const e of patrol){
      check.ok(twFind(initial,...plane(e))>=0);
      if(e.xgDirection<0)turned.add(e);
    }
  }
  check.equal(turned.size,patrol.length,'巡逻折返');
  const nearby=initial.units.filter(e=>e.kind==='mob');
  const a=nearby.find(u=>nearby.some(v=>u.twIdx!==v.twIdx&&dist(u,v)<450));
  check.ok(a,'应有可连拉的邻组');
  const other=nearby.find(v=>v.twIdx!==a.twIdx&&dist(a,v)<450);
  move(a);twMob(initial,a);check.ok(a.combat&&!other.combat);
  move(other);twMob(initial,other);step();
  const pulled=initial.units.filter(e=>e.combat);
  check.ok(a.combat&&other.combat&&new Set(pulled.map(e=>e.twIdx)).size===2,'仅拉到靠近的两组');
  move(initial.tw.packs[initial.tw.bossGroups[15]][0]);step();
  check.ok(!initial.pull&&pulled.every(e=>!e.combat),'远离后脱战');
  for(let r=0;r<rooms.length;r++){
    initial.tw.where=r;retryStage(initial);
    for(const u of initial.party)check.ok(twFind(initial,...plane(u))>=0,rooms[r].name+' 重整落点');
    step();
    check.equal(initial.tw.where,r);check.ok(!initial.pull,rooms[r].name+' 重整后立即接战');
  }
  console.log('巡逻',turned.size,'名，重整点',rooms.length,'处');
  // 先清小怪，确认镇压已满时仍按最后一场首领的完成时刻结算。
  {
    const g=start(),q=g.tw,k=g.ks;
    function clearPack(i){
      const pack=q.packs[i];
      move(pack[0]);engage(g,pack[0],g.player);
      for(const e of pack)if(e.alive)kill(g,e,g.player);
      step()
    }
    for(const [i,s] of groups.entries())if(s[3]&&k.sup<KS_NEED)clearPack(i);
    check.equal(k.sup,KS_NEED);check.ok(!k.done&&!k.paid);
    for(const zone of [7,12,15]){
      check.ok(!k.done&&!g.result);
      clearPack(q.bossGroups[zone]);
    }
    check.ok(k.done&&k.paid&&k.res.inTime&&g.result==='win');
    console.log('镇压先满，三王后结算通过');
  }
  for(const order of [[12,7,15],[7,12,15]]){
    const g=start(),k=g.ks,q=g.tw,b=q.bossGroups,first=z=>q.packs[b[z]][0];
    const tail=first(15);move(tail);
    check.equal(dealDmg(g,g.player,tail,1e9,{raw:1}),0);
    engage(g,tail,g.player);check.ok(!g.pull&&!tail.combat&&tail.hp===tail.hpMax);
    for(const zone of order){
      const e=first(zone);move(e);
      if(zone===12)twMob(g,e);else dealDmg(g,g.player,e,100,{raw:1});
      check.ok(e.combat&&g.pull&&g.boss);
      check.ok(g.units.every(m=>!m.combat||m.twIdx===e.twIdx),'不连带其它组');
      if(zone===7)check.equal(g.pillars.length,4);
      if(zone===order[0])check.ok(!xiongCanPull(g,first(order[1])));
      if(zone!==15)check.ok(!xiongCanPull(g,tail));
      step();kill(g,e,g.player);
      if(zone===12){
        step();check.ok(e.alive&&e.down>0&&!q.beaten[b[12]]);
        kill(g,q.packs[b[12]][1],g.player);
      }
      step();
      check.ok(q.beaten[b[zone]]&&!g.boss&&!g.twins&&!g.stage.boss);
      check.ok(!k.done&&!k.paid&&!g.result,'击杀九婴仍未满镇压');
    }
    const t0=k.t0,i=groups.findIndex((s,j)=>s[3]&&q.packs[j].length>1),n=q.packs[i].length;
    const e=q.packs[i][0];move(e);engage(g,e,g.player);kill(g,e,g.player);step();
    check.equal(k.sup,0,'整组清完才给镇压');
    for(const u of g.party)kill(g,u,null);
    check.equal(g.state,'wipe');g.ev.length=0;retryStage(g);
    check.equal(k.t0,t0);check.equal(q.packs[i].length,n-1);
    check.ok(order.every(z=>q.beaten[b[z]]&&!q.packs[b[z]].length),'已清首领不能复活');
    check.equal(CH.keystone.lv,2);
    g.t=k.limit+1+t0;
    for(const [j,s] of groups.entries())if(s[3]&&k.sup<KS_NEED){
      move(q.packs[j][0]);engage(g,q.packs[j][0],g.player);
      for(const m of q.packs[j])if(m.alive)kill(g,m,g.player);
      twTick(g,TICK);events();
    }
    check.equal(k.sup,KS_NEED);check.equal(k.res.deaths,5);
    check.ok(k.done&&k.paid&&!k.res.inTime&&k.saved&&g.result==='win');
    check.equal(Object.keys(k.khOr).length,3);
    const key={...CH.keystone},count=CH.bag.length;
    retryStage(g);ksPayNow(g);check.equal(CH.bag.length,count);check.deepEqual(CH.keystone,key);
    console.log(order.join(' → '),'重整、补镇压、超时结算与防重复发奖通过');
  }
}
