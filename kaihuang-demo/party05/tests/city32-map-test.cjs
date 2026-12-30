'use strict';
// node tests/city32-map-test.cjs index.html [--full]。离线临时角色，记录实际画布图标和文字，再从画布点按。
const sandbox=require('./world-sandbox.cjs');
async function run({full}){
  const flush=async()=>{for(let i=0;i<42;i++)await Promise.resolve()};
  Math.random=MRND=mkRng(32);boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
  localStorage.setItem('kh_party05_tut_field','1');
  const ch=Object.assign(newChar('seal','human','hunter','循路'),{lv:40});
  eachSkillBar(ch,lvLearn);assert(addChar(ch));enterCity();await flush();
  function step(){
    NOW+=TICK;khEcoScene.tick(G,TICK);tickG(G);metaEvents();drainEvents(G);G.ev.length=0;
    if(G.tick%6===0)slowTick();
    assert(!KH_FAULT.open&&DT.free(G.pine.zone,G.pine.p.x,G.pine.p.y))
  }
  // 仅替换模拟 DOM 的尺寸和画笔记录，坐标不来自寻路目标或测试插桩。
  const el=$('#s-region'),query=el.querySelector.bind(el);
  let canvas,w=432,h=288,icons=[],labels=[],me=false,route=false,foes=0;
  el.querySelector=q=>{
    const o=query(q);
    if(q==='.ra-stage'||q==='.ra-frame'){o.clientWidth=w;o.clientHeight=h}
    if(q==='.ra-frame'){
      canvas=o.querySelector('canvas');canvas.getBoundingClientRect=()=>({left:0,top:0,width:w,height:h});
      const c=canvas.getContext('2d');
      c.arc=(x,y,r)=>{
        if(r===13)icons.push({x,y});
        if(r===6.3)me=true;
        if(r===6||r===7)foes++
      };
      c.setLineDash=a=>{if(a.length===2)route=true};
      c.measureText=s=>({width:s.length*12});
      c.fillText=(s,x,y)=>labels.push({s,x,y})
    }
    return o
  };
  function point({x,y}){
    for(const type of ['pointerdown','pointerup'])canvas['on'+type]({type,button:0,pointerId:6,clientX:x,clientY:y,preventDefault:noop})
  }
  function open(tab){
    RegionAtlas.open();assert.equal(SCREEN,'region');assert(PAUSED);
    // world-sandbox 只解析按钮，模拟 HTML 中的初始 hidden 属性。
    query('.ra-overlay').hidden=true;
    icons=[];labels=[];
    if(tab)query('.ra-tab-'+tab).onclick()
  }
  const sites=()=>query('.ra-sites').querySelectorAll('[data-site]');
  const tools=()=>query('.ra-tools').querySelectorAll('button');
  function toggle(key){
    icons=[];labels=[];me=route=false;foes=0;
    const filters=typeof khMapFilters!=='undefined'&&khMapFilters,before=filters&&filters.on(key);
    query('.ra-layer-'+key).onclick();
    if(filters)assert.equal(filters.on(key),!before)
  }
  function target(d,n){
    assert.equal(SCREEN,'play');assert(!PAUSED);
    assert.equal(d.trip?.cityService,n.name);
    assert(dDist(d.trip.at,Capital.approach(n.kind))<.01);
    assert(d.notice.includes('摇杆取消'))
  }
  let trips=0;
  for(const z of ['bell','sun']){
    if(z==='sun'){await South.enter(z);await flush()}
    assert.equal(G.pine.zone,z);
    const d=G.pine,staff=Capital.locals(),tutors=Capital.tutors();
    assert.equal(staff.length,full||typeof khCityStations==='function'?10:4);
    assert.equal(tutors.length,10);
    for(const [tab,rows] of [['staff',staff],['tutors',tutors]]){
      for(const n of rows){
        open(tab);
        assert.equal(icons.length,rows.length,z+' '+tab+' 在总览缺图标');
        assert.equal(labels.length,rows.length,z+' '+tab+' 在总览缺名称');
        const label=labels.find(a=>a.s===n.name.replace(/导师$/,''));
        assert(label,n.name);point(label);target(d,n);d.stop();
        open(tab);
        const id=n.key?n.id:'npc-'+n.kind;
        sites().find(b=>b.dataset.site===id).onclick();target(d,n);
        open();
        assert(el.innerHTML.includes('寻路中 · '+n.name));assert(!query('.ra-page-'+tab).hidden);
        RegionAtlas.close();JOY.on=true;step();JOY.on=false;assert(!d.trip,'摇杆接管');
        open(tab);
        const i=labels.findIndex(a=>a.s===label.s);
        point(icons[i]);target(d,n);
        for(let j=0;j<2300&&d.trip;j++)step();
        assert(!d.trip&&dDist(d.p,Capital.approach(n.kind))<1,'未抵达 '+z+n.name);
        assert(d.controls().some(b=>b.label===n.name),'到站不可办理 '+z+n.name);
        trips++
      }
    }
    open('sites');assert(sites().some(b=>b.dataset.site==='port'));assert(sites().some(b=>b.dataset.site==='plaza'));
    tools()[3].onclick();icons=[];labels=[];query('.ra-tab-staff').onclick();
    assert.equal(icons.length,staff.length);
    for(const i of [1,2,0,3,3])tools()[i].onclick();
    const alive=G.player.alive;G.player.alive=false;
    sites().find(b=>b.dataset.site==='npc-market').onclick();assert.equal(SCREEN,'region');assert(!d.trip);
    G.player.alive=alive;
    const old=icons.at(-1);
    query('.ra-filter').onclick();assert(!query('.ra-overlay').hidden);
    toggle('place');assert(!icons.length&&!labels.length&&me);
    toggle('me');assert(!me);query('.ra-done').onclick();assert(query('.ra-overlay').hidden);
    point(old);assert(!d.trip?.cityService,'隐藏后的岗位不能拦截地图点地');
    RegionAtlas.close();d.stop();open('staff');assert(!icons.length);
    const market=staff.find(n=>n.kind==='market');
    sites().find(b=>b.dataset.site==='npc-market').onclick();target(d,market);
    const trip=d.trip;route=false;open('staff');assert(route);assert(!icons.length);
    query('.ra-filter').onclick();toggle('quest');assert(!route&&d.trip===trip);
    toggle('foe');toggle('resource');assert.equal(query('.ra-filter i').textContent,'0/5');
    query('.ra-default').onclick();assert.equal(query('.ra-filter i').textContent,'');
    assert(me&&route&&d.trip===trip);assert.equal(icons.length,staff.length);
    query('.ra-done').onclick();RegionAtlas.close();d.stop();w=471;h=314
  }
  console.log('通过 · 双城岗位与导师共 '+trips+' 处，图标、图签和列表寻路，摇杆接管与逐一实走到站交互');
  console.log('通过 · 五项独立筛选，地点关闭保留列表寻路，任务关闭保留行程，恢复默认');
  await South.enter('pine');await flush();
  const resource=typeof khResourceMap!=='undefined'&&khResourceMap;
  if(resource){
    const draw=resource.drawRegion;let dots;
    resource.drawRegion=(...args)=>dots=draw(...args);
    open();query('.ra-filter').onclick();toggle('foe');assert.equal(foes,0);
    toggle('foe');assert(foes>0);
    const removed=dots.find(o=>o.status===1);assert(removed);dots=[];
    toggle('resource');assert.equal(dots.length,0);
    query('.ra-done').onclick();point(removed);
    assert(!G.pine.notice.includes('未学'),'隐藏资源不再拦截');
    RegionAtlas.close();G.pine.stop();open();query('.ra-filter').onclick();
    query('.ra-default').onclick();query('.ra-done').onclick();RegionAtlas.close();
    const body=G.pine,node=khEco.nodes(G).find(n=>n.skill==='herb');
    const dest={x:node.x/body.K,y:node.y/body.KY};
    for(const [status,hint] of [[1,'未学'],[3,''],[0,'恢复中']]){
      if(status!==1)assert(khEco.tx(ch,d=>{
        const b=d.gather;b.skills=['herb'];
        if(status===0){b.at=khEco.now();b.ready={[node.id]:b.at+90000}}
        return true
      }));
      open();assert(el.innerHTML.includes('ra-resources')&&!el.innerHTML.includes('ra-city'));
      const dot=dots.find(o=>dDist(o.at,dest)<1);assert(dot);assert.equal(dot.status,status);
      const prev=JSON.stringify(ch.khEco?.gather);
      point(dot);assert(body.trip&&!body.trip.cityService);assert(dDist(body.trip.at,dot.at)<1);
      assert(body.notice.includes(hint));
      for(let j=0;j<1800&&body.trip;j++)step();
      assert(!body.trip&&dDist(body.p,dest)<1);
      for(let j=0;j<96;j++)step();
      assert.equal(JSON.stringify(ch.khEco?.gather),prev)
    }
    resource.drawRegion=draw;console.log('通过 · 未学、可采、恢复中三种资源图签指向原脚点，到站不自动采集')
  }else{
    open();assert(!el.innerHTML.includes('ra-city'));RegionAtlas.close()
  }
}
sandbox(run,{full:process.argv.includes('--full')}).catch(e=>{console.error(e.stack);process.exitCode=1});
