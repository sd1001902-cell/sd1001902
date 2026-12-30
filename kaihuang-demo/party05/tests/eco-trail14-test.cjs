'use strict';
// node tests/eco-trail14-test.cjs index.html。临时角色，正常寻路和战斗，不传送到资源。
const sandbox=require('./world-sandbox.cjs');
async function run({zone,route,skills,lv,ride,group,record,seed}){
  let steps=0;const start=1798500000000;
  Date.now=()=>start+Math.round(steps*TICK*1000);
  Math.random=MRND=mkRng(seed);
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
  localStorage.setItem('kh_party05_tut_field','1');
  const east=zone==='peach',hi=zone[0]==='g';
  const ch=newChar(east?'star':'seal',east?'zhong':'human','hunter','巡山');
  ch.lv=lv;ch.pot=5;
  for(const s of SLOTS){const id=greenFor(ch.cls,s,tierOf(lv));if(ITEM[id]&&mayEquip(ch,ITEM[id]))ch.eq[s]=id}
  if(hi)ch.ridgeV1={id:zone,mates:group==='pair',mateClass:'warrior',main:40,mode:0,last:{g:{id:zone}}};
  eachSkillBar(ch,lvLearn);assert(addChar(ch));
  assert(khEco.tx(ch,d=>{
    const b=d.gather;
    b.skills=skills;b.legacy={};
    if(group==='west'||group==='east')b.trades=[east?'alchemy':'forge'];
    // 熟手按当前角色门槛起步，不能依赖旧档保级。采集用料仍需实走获得。
    if(hi){
      const top={herb:144,fish:84,mine:120,wood:132,skin:96};
      b.xp=Object.fromEntries(skills.map(k=>[k,top[k]]));
    }
    return true
  }));
  if(hi)for(const k of skills)assert.equal(khEco.get('gather').progress(ch,k).tier,4);
  if(hi)assert(await Ridge.QL.enter('zhuolu',true));
  else{
    if(zone==='hollow'){South.enter('waste');G.pine.state.hollow={seen:1}}
    const m=DT.maps[zone];South.enter(zone,m.points[m.start]);
  }
  if(ride)assert(khSaveRide(G,'horse',true));
  khSetMode(1);
  if(group==='pair')assert(G.ridge.ally?.alive,'缺少同行者');
  const stats={stuck:0,empty:0,miss:0,visits:0,battles:0};
  // 每个场景使用同一只角色。测试时钟只跟游戏步进走，切图不跳时。
  const time=()=>Math.round(steps*TICK*10)/10;
  const active=()=>G.pine?G.pine.fight.battle():Ridge.QL.locked();
  const step=()=>{
    if(G.pine?.pendingExit)PineField.finishRoute(G.pine);
    const was=active();steps++;NOW+=TICK;
    khEcoScene.tick(G,TICK);tickG(G);metaEvents();drainEvents(G);G.ev.length=0;
    if(G.tick%6===0)slowTick();
    if(!was&&active())stats.battles++;
    assert(!KH_FAULT.open&&G.player.alive&&live(),'中止 '+time()+' '+SCREEN);
    if(G.pine)assert(DT.free(G.pine.zone,G.pine.p.x,G.pine.p.y));else assert(Ridge.QGeo.free(G.player.x,G.player.y));
  };
  const settle=()=>{for(let k=0;k<6;k++)step()};
  const move=(to,at)=>{
    if(hi)Ridge.QL.nav(at,'采集路',6);
    else assert(G.pine.walk(to,at),to);
    for(let k=0;k<85/TICK;k++){
      if(!G.pine?.trip&&!G.ridge?.road)break;
      step();
    }
    settle();
    for(let k=0;k<15/TICK&&active();k++)step();
  };
  const tap=(x,y)=>{
    const k=CSSH/LH;
    const ev={clientX:x*k,clientY:y*k,pointerId:55,button:0,preventDefault:noop};
    onDown(ev);onUp({...ev,type:'pointerup'});
  };
  const log=()=>console.log(group,time()+'s',JSON.stringify(ch.khEco.mats),JSON.stringify(stats));
  const saved=()=>{const save=JSON.parse(khReadDisk());khCheckImport(save);return save.chars[save.cur].khEco};
  function collectArt(){
    const c=document.createElement('canvas').getContext('2d'),g=G,d=g.pine;
    let sprites=0;
    const x=d?d.p.x:g.player.x*.85,y=d?d.p.y:g.player.y*.527,scale=d?1.87:1;
    const stroke=()=>khEco.get('field14').ground(c,g,x-440/scale,y-215/scale,x+440/scale,y+215/scale,
      (ctx,id,w)=>{assert(ctx===c&&w>0&&Number.isFinite(w));sprites++});
    const before=JSON.stringify([ch.khEco,g.tick,g.t]),lo=FX.low;
    stroke();FX.low=true;stroke();FX.low=lo;
    assert.equal(JSON.stringify([ch.khEco,g.tick,g.t]),before);
    assert(sprites||d?.zone==='hollow','空白路口 '+group);
  }
  settle();
  collectArt();
  if(zone==='pine'||zone==='peach'){
    // 村里的据点还没做：走到发任务的人面前，「说话」按键要留着，不能被采集顶掉。
    const old=ch.posts,lv0=ch.lv;ch.lv=1;ch.posts={v:1,south:{i:0,w:0,on:0,n:{}}};G.pine.quest.refresh();
    const q=G.pine.quest.info();assert(q.id==='npc'&&q.zone===zone);move(q.zone,q.at);
    hudMeta();slowTick();
    const prior=HUD.ctxOn;
    assert(prior?.s.startsWith('和')&&G.pine.controls().some(a=>a.id==='talk'));
    khEco.get('gather').draw(document.createElement('canvas').getContext('2d'),G);
    assert.equal(HUD.ctxOn,prior,'不可占用和村里人说话的按键');
    ch.lv=lv0;ch.posts=old;G.pine.quest.refresh();
  }
  if(group==='plain'){
    // 检查整段巡逻（含折返线），覆盖随机出生后的完整巡逻周期。
    const clearance=(p,route)=>{
      let gap=Infinity;
      for(let i=0;i<route.length;i++){
        const a=route[i],b=route[(i+1)%route.length];
        const x=(p.x+p.dx-a.x)*.85,y=(p.y+p.dy-a.y)*.527+21;
        const dx=(b.x-a.x)*.85,dy=(b.y-a.y)*.527;
        const t=Math.max(0,Math.min(1,(x*dx+y*dy)/(dx*dx+dy*dy||1)));
        gap=Math.min(gap,Math.hypot(x-t*dx,y-t*dy));
      }
      return gap;
    };
    for(const p of khEco.nodes(G))for(const post of G.ridge.wild.posts)
      assert(clearance(p,post.route)>58,p.id+' 可能与巡逻点选区相交');
  }
  if(group==='hunt44'){
    const origin=Ridge.QL.spawn(zone);
    const center=()=>{CAM.x=G.player.x;CAM.y=G.player.y-16;CAM.sx=CAM.sy=0};
    const at=(u)=>Math.hypot(u.x-G.player.x,u.y-G.player.y);
    let done=0;const hunted=new Set();
    // 两圈各打两只能剥皮的，挑离出发点近、没打过的那几窝，避免依赖击杀后的刷新。
    for(let leg=0;leg<2;leg++){
      const start=time();
      for(let k=0;k<2;k++){
        const u=G.units.filter(u=>u.alive&&u.wildPoint&&!u.elite&&!hunted.has(u.wildPoint)&&['wolf','chebing','haozhu'].includes(u.mob))
          .sort((a,b)=>Math.hypot(a.x-origin.x,a.y-origin.y)-Math.hypot(b.x-origin.x,b.y-origin.y))[0];
        assert(u);hunted.add(u.wildPoint);
        Ridge.QL.nav({x:u.x,y:u.y},'猎场',90);
        for(let n=0;n<60/TICK&&G.ridge.road;n++)step();
        settle();center();
        const [sx,sy]=W2S(u.x,u.y);
        tap(sx,sy-uz(u)*VIEW.z);
        assert.equal(G.input.target,u.id);
        G.input.press.push(0);
        for(let j=0;j<60/TICK&&u.alive;j++){
          step();if(j%17===0)G.input.press.push((j/17)%2);
          // 猎物踱到石头后面就绕过去。
          if(j%60===45&&!u.combat&&!G.ridge.road&&!Ridge.QGeo.clear(G.player.x,G.player.y,u.x,u.y)){Ridge.QL.nav({x:u.x,y:u.y},'猎场',70);for(let n=0;n<8/TICK&&G.ridge.road;n++)step();G.input.target=u.id}
        }
        assert(!u.alive&&ch.khCorpses?.rows.length>=1);
        const body={x:u.x,y:u.y};
        // 怪窝里常常一拉两只，一起追过来的也打完。
        for(let n=0;n<60/TICK&&active();n++){const w=G.units.find(w=>w.alive&&w.team===1&&w.combat);if(w){G.input.target=w.id;hunted.add(w.wildPoint);if(n%17===0)G.input.press.push((n/17)%2)}step()}
        move(zone,body);center();
        const click=()=>tap(...W2S(body.x,body.y));
        click();assert.equal(SCREEN,'play');
        const panel=$('#ui').children.find(el=>el.className==='khPick'&&!el.hidden);
        assert(panel,'野兽应显示拾取窗');
        panel.querySelector('footer').children.find(b=>b.textContent==='拾取').onclick();
        assert(panel.hidden);khEco.get('loot').recover(ch);assert.equal(ch.khCorpses.rows.length,0);
        settle();click();
        // 同窝的活怪站在尸体上时点到的是它，先打掉再剥。
        for(let t=0;t<3&&G.byId[G.input.target]?.alive;t++){
          const w=G.byId[G.input.target];
          for(let j=0;j<40/TICK&&w.alive;j++){step();if(j%17===0)G.input.press.push((j/17)%2)}
          for(let n=0;n<15/TICK&&active();n++)step();
          hunted.add(w.wildPoint);khEco.get('loot').recover(ch);G.input.target=0;move(zone,body);center();click()
        }
        assert.equal(ch.khEco.mats.skin4,++done);
        click();assert.equal(saved().mats.skin4,done);stats.visits++;
      }
      move(zone,origin);assert(at(origin)<12);
      console.log('剥皮第'+(done/2)+'圈',(time()-start).toFixed(1)+'s');log();
    }
    assert.equal(done,4);return;
  }
  if(zone==='waste'&&!route){
    const u=G.units.find(u=>u.team===1&&u.alive&&u.mob==='d_shuima');
    assert(u);const d=G.pine;
    move('waste',DT.snap('waste',u.x/d.K,u.y/d.KY+26));

    assert(u.alive);
    CAM.x=G.player.x;CAM.y=G.player.y-16;CAM.sx=CAM.sy=0;
    // 原输入应把活怪交给战斗，不能误采。
    const [sx,sy]=W2S(u.x,u.y);
    tap(sx,sy-uz(u)*VIEW.z);assert.equal(G.input.target,u.id);
    G.input.press.push(0);
    for(let j=0;j<40/TICK&&u.alive;j++){step();if(j%17===0)G.input.press.push((j/17)%2)}

    assert(!u.alive&&ch.khCorpses?.rows.length===1);
    const body={x:u.x,y:u.y};
    for(let j=0;j<10/TICK&&active();j++)step();
    move('waste',{x:body.x/d.K,y:body.y/d.KY});
    CAM.x=G.player.x;CAM.y=G.player.y-16;CAM.sx=CAM.sy=0;
    const click=()=>tap(...W2S(body.x,body.y));
    click();assert.equal(SCREEN,'play');
    const panel=$('#ui').children.find(el=>el.className==='khPick'&&!el.hidden);
    assert(panel,'野兽应显示非暂停拾取小窗');
    panel.querySelector('footer').children.find(b=>b.textContent==='拾取').onclick();
    assert(panel.hidden);
    assert.equal(ch.khCorpses.rows.length,0);
    settle();click();
    assert.equal(ch.khEco.mats.skin1,1);click();assert.equal(saved().mats.skin1,1);log();return
  }
  let reentry=false,lastTime=0,lap=0,previous={};
  const solo=hi&&skills.length===1&&group===skills[0];
  const twoLaps=solo||group==='forge'||group==='river',reached=new Set();
  for(const id of route.split(' ')){
    if(id==='home'){
      const root=hi?Ridge.QL.spawn(zone):DT.maps[zone].points[DT.maps[zone].start];
      move(zone,root);
      const p=hi?G.player:G.pine.p;
      assert(Math.hypot(p.x-root.x,p.y-root.y)<12,'回程中断 '+group);
      if(twoLaps){
        const gains={};
        for(const [key,v] of Object.entries(ch.khEco.mats))if(v!==previous[key])gains[key]=v-(previous[key]||0);
        if(solo){
          assert.deepEqual([1,2,3,4].map(t=>gains[group+t]||0),[lap,1,2,2],group+' 两条路线均应带回两份高级和两份特级材料');
        }else for(const k of skills)
          assert.equal(Object.entries(gains).reduce((sum,[id,n])=>sum+(id.startsWith(k)?n:0),0),4,k+' 每圈净得四份');
        console.log(group,'第'+(++lap)+'圈',(time()-lastTime).toFixed(1)+'s',JSON.stringify(gains));
        previous={...ch.khEco.mats};lastTime=time();
        assert.equal(JSON.stringify(saved().mats),JSON.stringify(previous));
      }
      log();continue;
    }
    if(id==='waste'||id==='pine'||id==='peach'){
      const from=G.pine.zone;
      move(from,dPortal(from,id));
      const held=Object.entries(ch.khEco.gather.ready||{}).filter(([,t])=>t>Date.now()+200);
      G.pine.gate(id);settle();assert.equal(G.pine.zone,id);
      const book=saved().gather;
      for(const [name,t] of held){
        assert.equal(book.ready[name],t,'切图时改变冷却 '+name);
        if(name.startsWith('field14'+id))reentry=true;
      }
      continue;
    }
    const list=khEco.nodes(G),n=list.find(q=>q.id==='field14'+id);assert(n,id);
    if(twoLaps){assert(!reached.has(n.id),'第二圈不得依赖原点刷新');reached.add(n.id)}
    const d=G.pine;
    move(d?.zone,hi?n:{x:n.x/d.K,y:n.y/d.KY});
    const p=G.player,dist=Math.hypot(p.x-n.x,p.y-n.y);
    if(dist>88){stats.stuck++;console.log('stuck',id,Math.round(dist));continue}
    stats.visits++;
    if(ch.khEco.gather.ready?.[n.id]>Date.now()){stats.empty++;console.log('cd',id);continue}
    const mat=n.skill+n.tier,qty=ch.khEco.mats[mat]||0;
    CAM.x=p.x;CAM.y=p.y-16;CAM.sx=CAM.sy=0;
    let [x,y]=W2S(n.x+n.dx,n.y+n.dy);

    // 内存环境无逐帧相机插值，按玩家脚点还原视口，使用正式按下和抬起处理。
    // 旧版为读条。慢钓版等咬钩后再点同一处水面，提前收竿不可算成功。
    // 边上可能有据点的怪。点到怪、被怪打断，就像玩家那样先打完、拾完，走回来再采，最多三回。
    const gather=khEco.get('gather'),fishing=n.skill==='fish'&&typeof gather.fishing==='function';
    for(let tries=0;tries<4&&ch.khEco.mats[mat]!==qty+1;tries++){
      if(tries){
        const u=G.units.find(u=>u.alive&&u.team===1&&(u.combat||u.id===G.input.target||Math.hypot(u.x-n.x-n.dx,u.y-n.y-n.dy)<90));
        if(u){G.input.target=u.id;for(let j=0;j<60/TICK&&u.alive;j++){if(j%17===0)G.input.press.push((j/17)%2);step()}}
        for(let j=0;j<15/TICK&&active();j++)step();
        khEco.get('loot').recover(ch);G.input.target=0;
        move(d?.zone,hi?n:{x:n.x/d.K,y:n.y/d.KY});
        CAM.x=p.x;CAM.y=p.y-16;CAM.sx=CAM.sy=0;[x,y]=W2S(n.x+n.dx,n.y+n.dy);
        stats.again=(stats.again||0)+1
      }
      let reeled=false;
      // 尸体倒在采集点上时点到的是尸体，这时用屏幕下方的采集按键。
      if(tries>1){gather.draw(document.createElement('canvas').getContext('2d'),G);assert(HUD.ctxOn?.node===n,'没有采集按键 '+id);HUD.ctxOn.fn()}
      else tap(x,y);
      for(let k=0;k<(fishing?18:3)/TICK&&ch.khEco.mats[mat]!==qty+1;k++){
        step();
        if(!fishing)continue;
        const hook=gather.fishing(G);
        if(hook?.phase==='bite'){
          assert.equal(hook.id,n.id);
          assert(!reeled);
          tap(x,y);reeled=true;
          assert.equal(gather.fishing(G),null);
          assert.equal(ch.khEco.mats[mat],qty+1);
        }else if(!hook&&active())break;
      }
    }
    if(ch.khEco.mats[mat]!==qty+1){stats.miss++;console.log('fail',id,FX.toast?.s,active(),G.input.target,p.combat)}
    else{
      const until=ch.khEco.gather.ready[n.id];
      assert.equal(until-Date.now(),(60+30*n.tier)*1000);
      assert(!khEco.get('gather').tap(G,x,y),'冷却期间不可二采');
      record(n.id);
    }
    settle();
  }
  if(twoLaps){assert.equal(lap,2);assert.equal(reached.size,solo?11:16)}
  if(!route.endsWith('home'))log();
  assert.equal(stats.stuck+stats.miss+stats.empty,0,group);
  assert.equal(stats.visits,Object.values(ch.khEco.mats).reduce((a,b)=>a+b,0));
  if(group==='west'||group==='east'){
    assert(reentry,'未观察到重进地图保留的冷却');
    const town=east?'sun':'bell';
    move(zone,dPortal(zone,town));G.pine.gate(town);settle();
    assert.equal(G.pine.zone,town);
    const craft=khEco.get('craft'),id=east?'tonic1':'stone1';
    assert(craft.act(ch,{kind:'make',id,count:1,seq:0}));
    assert.equal(saved().gather.work.stock[id],1,id);
    console.log(town,'工坊制作',id);
  }
}
// 用旧表中相邻的退役点和提档点检查重进。不能把旧库存换成新材料或提前刷新。
async function oldReady(){
  let now=1798500000000;Date.now=()=>now;
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
  localStorage.setItem('kh_party05_tut_field','1');
  const ch=newChar('seal','human','hunter','归来');
  ch.lv=40;lvLearn(ch);
  ch.ridgeV1={id:'g01',main:40,mode:0,last:{g:{id:'g01'}}};
  assert(addChar(ch));
  const gone='field14g0102',raised='field14g0103';
  const former='field14g0303',extra='field14g0304';
  assert(khEco.tx(ch,d=>{
    d.gather={skills:['herb','mine'],xp:{mine:121,herb:145},legacy:{},at:now,
      ready:{[gone]:now+85000,[raised]:now+90000,[former]:now+115000}};
    return khEco.change(d,'herb1',1)&&khEco.change(d,'mine1',1);
  }));
  const previous=JSON.stringify(ch.khEco);
  khCheckImport(JSON.parse(khReadDisk()));loadGame();
  assert(await Ridge.QL.enter('zhuolu',true));
  assert.equal(JSON.stringify(CH.khEco),previous);
  const list=khEco.nodes(G),mine=list.find(n=>n.id===raised),gather=khEco.get('gather');
  assert(!list.some(n=>n.id===gone||n.id===former));
  assert(list.some(n=>n.id===extra&&n.skill==='mine'&&n.tier===3));
  assert.equal(CH.khEco.gather.ready[former],now+115000);
  assert.equal(CH.khEco.gather.ready[extra],undefined);
  assert(mine?.skill==='mine'&&mine.tier===3);
  const removed=Ridge.QXY('g01',482,132);
  assert(!gather.tap(G,...W2S(removed.x,removed.y)));
  now+=89999;
  assert(!gather.tap(G,...W2S(mine.x,mine.y)));
  now++;
  assert(!gather.tap(G,...W2S(removed.x,removed.y)));
  assert(gather.tap(G,...W2S(mine.x,mine.y)));
  assert(!KH_FAULT.open);
  console.log('旧档重进通过，退役药点未复用，提档矿点沿用剩余冷却');
}
const groups={
  // 两条不同回程，不靠重进刷新。每条长短线均从同一临时角色连续执行。
  short:['pine',4,'wood mine','pine02 pine03 home pine06 pine07 home'],
  west:['pine',5,'mine wood',
    'pine02 pine03 pine06 pine07 waste waste04 waste01 waste08 waste07 waste06 pine pine10 home '+
    'pine02 pine03 pine07 waste waste04 waste01 waste10 waste08 waste07 pine pine06 pine10 home'],
  east:['peach',5,'herb fish',
    'peach01 peach04 peach05 peach08 peach07 waste waste14 waste24 waste11 peach home '+
    'peach01 peach05 peach08 peach04 waste waste14 waste23 waste19 peach peach07 home'],
  smith:['peach',6,'mine wood','peach02 peach03 peach06 peach09 waste waste03 waste13 waste15 waste16 waste18 peach peach10 home'],
  herbs:['pine',6,'herb fish','pine01 pine04 pine05 pine08 pine09 waste waste05 waste21 pine home'],
  hollow:['hollow',10,'mine wood','hollow02 hollow11 hollow10 hollow09 hollow05 hollow03 hollow07 home'],
  cold:['hollow',10,'herb fish','hollow01 hollow08 hollow04 hollow06 hollow12 home'],
  hunt:['waste',10,'herb skin',''],
  hunt44:['g10',40,'skin','',true],
  pair:['g01',40,'mine wood','g0101 g0103 g0301 home',true],
  forge:['g03',40,'mine wood',
    'g0103 g0101 g0801 g0901 g1602 g1601 g1703 g0702 home '+
    'g0403 g0401 g0602 g1203 g1301 g1801 g1102 g0301 home',true],
  river:['g10',40,'herb fish',
    'g1001 g0803 g0202 g0203 g0302 g0501 g1101 g1003 home '+
    'g1701 g1501 g1503 g1303 g1401 g1402 g0601 g0503 home',true],
  // 单门两圈，金穗海出发再回金穗海，使用不同点位。
  mine:['g10',40,'mine','g1704 g1602 g0901 g0801 g0103 home g1301 g1304 g1203 g0401 g0304 g0301 home',true],
  wood:['g10',40,'wood','g1703 g1801 g1404 g0602 g1102 home g0905 g1601 g0101 g0403 g0702 g1004 home',true],
  herb:['g10',40,'herb','g1402 g1503 g1701 g1604 g0803 home g1001 g0904 g0202 g0302 g0503 g0704 home',true],
  fish:['g10',40,'fish','g1501 g1504 g1303 g1401 g1204 home g1003 g1101 g0601 g0505 g0501 g0203 home',true],
  // 再从默认入口连续巡行，不跳点。保持荒原 24 处和涿鹿 44 处全覆盖。
  ore:['waste',10,'mine wood','waste01 waste03 waste04 waste06 waste07 waste08 waste10 waste12 waste13 waste15 waste16 waste17 waste18',true],
  leaf:['waste',10,'herb fish','waste02 waste05 waste09 waste11 waste14 waste19 waste20 waste21 waste22 waste23 waste24',true],
  plain:['g01',40,'mine wood',
    'g0101 g0103 g0301 g0304 g0403 g0401 g0602 g1203 g1301 g1304 g1404 g1102 g0702 g1004 g0801 g0901 g0905 g1602 g1601 g1704 g1703 g1801',true],
  shore:['g01',40,'herb fish',
    'g0202 g0203 g0302 g0704 g0501 g0503 g0505 g0601 g1204 g1402 g1401 g1303 g1503 g1504 g1501 g1101 g1003 g1001 g0803 g0904 g1604 g1701',true]
};
(async()=>{
  await sandbox(oldReady);
  const ids=new Set();
  for(const [group,[zone,lv,skills,route,ride]] of Object.entries(groups)){
    await sandbox(run,{zone,route,skills:skills.split(' '),lv,ride,group,seed:117,record:id=>ids.add(id)});
  }
  require('node:assert/strict').equal(ids.size,100);
  console.log('eco-trail14 OK',ids.size,'不同资源点全部采收入包');
})().catch(e=>{console.error(e.stack?.slice(-900));process.exitCode=1});
