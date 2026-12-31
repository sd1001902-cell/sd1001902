'use strict';
// node tests/city32-resources-test.cjs index.html。正式构建、内存角色，地图不能保存进度或替玩家采集。
const sandbox=require('./world-sandbox.cjs');
sandbox(async function check(){
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
  Date.now=()=>1798500000000;
  localStorage.setItem('kh_party05_tut_field','1');
  const ch=newChar('seal','human','hunter','巡山');ch.lv=40;lvLearn(ch);
  ch.ridgeV1={main:12,id:'s10',mode:0,visits:{s10:true},last:{s:{id:'s10'}},rewards:{m11:1}};
  assert(addChar(ch));enterCity();
  const api=khResourceMap,loot=khEco.get('loot'),seen=new Set();
  const c=document.createElement('canvas').getContext('2d');
  const flush=async()=>{for(let i=0;i<64;i++)await Promise.resolve()};
  const skill=(...skills)=>assert(khEco.tx(ch,d=>{
    d.gather={skills,legacy:{},xp:Object.fromEntries(skills.map(k=>[k,160]))};return true
  }));
  const view=()=>{
    const d=G.pine,{x0,y0,x1,y1}=d?{x0:0,y0:0,x1:DT.maps[d.zone].w,y1:DT.maps[d.zone].h}:
      (G.ql?qRegion(G):Ridge.QL.region(G)).lim;
    return {w:900,h:560,zoom:1,pixel:p=>({x:(p.x-x0)*900/(x1-x0),y:(p.y-y0)*560/(y1-y0)})}
  };
  const dots=()=>api.drawRegion(G,c,view());
  const noMap=()=>{
    assert.equal(api.legend(G),'');
    assert.equal(api.drawRegion(G,c,{}).length,0)
  };
  // 正式组合调用设备过滤器。独立候选只在沙盒内替换读取入口，不写角色档。
  let layers=0,filterChecks=0;
  function filters(){
    const old=khMiniOn,mark=HUD.mark,local=typeof khMapFilters==='undefined'?null:khMapFilters;
    const map=document.createElement('canvas').getContext('2d');
    const codes={'#fff':'me','#29fbea':'me','#15ffdb':'me','#4aefdb':'me',
      '#ffd766':'quest','#ffe278':'quest','#ffdf5a':'quest','#ffd467':'quest',
      '#ffce6a':'place','#e8d8ac':'place','#aafca1':'place','#f7e8c1':'place','#b4ebae':'place','#ffce65':'place',
      '#faa37d':'foe','#f45d43':'foe'};
    const p=G.player;
    HUD.mark=[p.x+210,p.y+110];
    const extra=G.ql||G.ridge&&!G.ridge.cloud;
    if(extra)G.units.push({x:p.x+115,y:p.y-111,team:1,alive:true});
    function run(off){
      if(local){local.reset();if(off)local.toggle(off)}
      else khMiniOn=k=>k!==off;
      const n={me:0,quest:0,place:0,foe:0,resource:0};
      map.fill=map.fillRect=()=>{const k=codes[map.fillStyle];if(k)n[k]++};
      map.drawImage=sheet=>{if(sheet.width===36&&sheet.height===36)n.resource++};
      drawMap(map,G,HUD.map,false,0);
      return n
    }
    try{
      const full=run(null);
      assert(full.me&&full.quest,'应有玩家与任务');
      if(extra)assert(full.foe);
      if(khTownField(G))assert(full.place>=4&&!full.resource);
      if(G.pine?.zone==='pine')assert(full.resource);
      for(const key of Object.keys(full)){
        const cut=run(key);
        assert.equal(cut[key],0,'仍绘制了 '+key);
        for(const other of Object.keys(full))if(other!==key)assert.equal(cut[other],full[other],key+' 误关 '+other);
        filterChecks++
      }
    }finally{
      if(extra)G.units.pop();
      HUD.mark=mark;khMiniOn=old;local?.reset()
    }
  }
  function area(count){
    const before=JSON.stringify(ch),nodes=khEco.nodes(G),v=view();
    const result=api.drawRegion(G,c,v);
    assert.equal(nodes.length,count);assert.equal(result.length,count,G.pine?.zone||G.ridge?.id||G.ql.id);
    assert.equal((api.legend(G).match(/<svg /g)||[]).length,5);
    for(const n of nodes){
      const x=n.x/(G.pine?.K||1),y=n.y/(G.pine?.KY||1);
      const p=result.find(p=>p.at.x===x&&p.at.y===y&&p.skill===n.skill);
      assert(p&&!seen.has(n.id),n.id);seen.add(n.id);
      assert.equal(p.status,ch.khEco.gather.skills.includes(n.skill)?3:1,n.id);
      assert(p.at.n.startsWith(khEco.catalog[n.skill+n.tier].name));
      const projected=v.pixel({x,y});
      assert(Math.hypot(projected.x-p.x,projected.y-p.y)<30,n.id);
    }
    const draw=api.mini;
    let calls=0;
    api.mini=(g,ctx,m,h,x,y,kx,ky)=>{
      calls++;assert(g===G);assert(h>0&&kx>0&&ky>0);
      const px=x+g.player.x*kx,py=y+g.player.y*ky;
      if(!g.ridge?.cloud)assert(px>=m.x&&px<=m.x+m.w&&py>=m.y&&py<=m.y+h);
      draw(g,ctx,m,h,x,y,kx,ky)
    };
    try{drawMap(c,G,HUD.map,false,0)}finally{api.mini=draw}
    filters();
    assert.equal(calls,1);assert.equal(JSON.stringify(ch),before);layers++
  }
  for(const z of ['bell','sun']){await South.enter(z);await flush();noMap();filters()}
  await South.enter('pine');await flush();skill('mine','wood');area(10);
  const m=HUD.map,d=G.pine,first=khEco.nodes(G).findLast(n=>n.skill==='mine');
  const preview=()=>{
    const images=[];c.drawImage=(a,...p)=>images.push([a,...p]);
    api.mini(G,c,m,m.h,m.x,m.y,m.w/d.ui.zone.w,m.h/d.ui.zone.h);
    return images
  };
  const shown=preview();
  assert(shown.length>=4);assert.equal(preview()[0][0],shown[0][0],'小地图未复用徽记');
  const active=()=>dots().filter(n=>n.status===3).length;
  assert.equal(active(),5);
  const t=Date.now();
  assert(khEco.tx(ch,d=>{d.gather.at=t;d.gather.ready={[first.id]:t+90000};return true}));
  assert.equal(active(),4);assert.equal(preview().length,shown.length-1);
  assert(dots().find(p=>p.status===0).at.n.includes('恢复中'));
  Date.now=()=>t+90000;assert.equal(active(),5);
  skill('mine','skin');
  const beast=()=>{
    const e={x:G.player.x+40,y:G.player.y,mob:'wolf'};
    const row=loot.begin(ch,G,e,false);row.gold=1;loot.leave(ch,G,e,row,{})
  };
  const skin=()=>dots().filter(p=>p.skill==='skin');
  G.auto=false;beast();
  assert.equal(skin().length,0,'未拾取不能标剥皮');
  assert(loot.recover(ch));loot.tick(G,.3);assert.equal(skin().length,1);
  const [body]=loot.skinSpots(G);body.x=0;assert.notEqual(loot.skinSpots(G)[0].x,0);
  const p=loot.skinSpots(G)[0];
  assert(loot.tap(G,...W2S(p.x,p.y)));
  assert.equal(skin().length,0);assert.equal(ch.khEco.mats.skin1,1);
  G.auto=true;beast();assert.equal(skin().length,1);loot.tick(G,76);assert.equal(skin().length,0);
  for(const kind of ['dungeon','bg','arena']){G.kind=kind;noMap()}G.kind='field';
  for(const k of ['ks','raid','qlFerry']){G[k]=true;noMap();delete G[k]}
  skill('herb','fish');
  for(const [z,n] of [['peach',10],['waste',24],['hollow',12]]){
    if(z==='hollow')G.pine.change(z,'well');else await South.enter(z);
    await flush();area(n)
  }
  assert(await QL.enter('bridge'));area(25);
  assert(await QL.jump('sub',QDeep.point(2)));area(9);
  assert(await Ridge.QL.enter('youshan'));Summit.QL.setup('s10',Summit.QPts.s10);area(27);Summit.QL.setup('s16',Summit.QXY('s16',...Summit.Flight.pads.s16));
  assert(Summit.Flight.start());noMap();Summit.Flight.cancel();
  assert(await Ridge.cross());
  for(const [id,count] of [['s10',3],['s13',1],['street',1],['forge',1],['wharf',1]]){
    G.ridge.id=id;area(count)
  }
  G.ridge.id='s10';assert(await Ridge.cross());
  assert(await Ridge.QL.enter('zhuolu'));area(44);
  skill('mine','wood');ch.lv=1;assert(dots().some(p=>p.status===2&&p.at.n.includes('需进阶')));
  ch.lv=40;assert.equal(active(),22);
  assert.equal(seen.size,168);assert(!KH_FAULT.open);
  console.log('通过 · 四章 168 点、'+layers+' 层小地图和区域图、'+filterChecks+' 组独立筛选、双城及副本隔离、等级与冷却、拾取到剥皮和过期，地图只读。')
}).catch(e=>{console.error(e.stack?.slice(0,700));process.exitCode=1});
