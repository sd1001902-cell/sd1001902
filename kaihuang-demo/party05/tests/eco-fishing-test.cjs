'use strict';
// node tests/eco-fishing-test.cjs index.html，独立内存角色，正式地图和经济事务。
const sandbox=require('./world-sandbox.cjs');
async function suite(){
  let now=1800000000000;Date.now=()=>now;Math.random=mkRng(855);
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
  localStorage.setItem('kh_party05_tut_field','1');
  const ch=Object.assign(newChar('seal','human','mage','听潮'),{lv:40,gold:3000});
  eachSkillBar(ch,lvLearn);assert(addChar(ch));enterCity();
  for(let i=0;i<42;i++)await Promise.resolve();
  const a=khEco.get('gather'),c=khEco.get('craft'),m=khEco.get('market');
  const tx=fn=>khEco.tx(ch,fn),info=id=>c.inspect(ch,id),use=id=>c.act(ch,{kind:'use',id,seq:info(id).seq,replace:info(id).replace});
  assert(tx(d=>{
    d.gather={skills:['fish','herb'],xp:{fish:84,herb:144},legacy:{}};
    return ['hook3','pouch3','glove1','pole4'].every(k=>c.changeStock(d,k,2))
  }));
  for(const [id,n] of [['hook3',8],['pouch3',44]]){
    assert.equal(c.recipes[id].charges,n);assert.equal(info(id).period,n+' 次');
    assert(m.items.find(x=>x.id===id).detail.includes(n+' 次'));
    assert(use(id));assert.equal(info(id).remaining,n);assert(!use(id));
  }
  const snapshot=()=>JSON.stringify([ch.khEco,khReadDisk()]);
  const checkImport=()=>khCheckImport(JSON.parse(khReadDisk()));
  const old=JSON.parse(khReadDisk());
  const buffs=old.chars[old.cur].khEco.gather.work.buffs;
  for(const [slot,qty,max] of [['钓钩',1,8],['采药',6,44]]){
    buffs[slot].n=qty;khCheckImport(old);assert.equal(buffs[slot].n,qty);
    for(const bad of [max+1,0,1.5,'2']){buffs[slot].n=bad;assert.throws(()=>khCheckImport(old))}
    buffs[slot].n=qty
  }
  assert(await Journey.warp('pine'));khSetMode(0);
  const g=G,p=g.player,n=khEco.nodes(g).find(n=>n.skill==='fish'&&n.tier===1);
  assert(n);
  function stand(n){
    g.pine.stop();g.pine.p.x=n.x/g.pine.K;g.pine.p.y=n.y/g.pine.KY;
    CAM.x=p.x=n.x;CAM.y=p.y=n.y;g.calm=8
  }
  stand(n);
  const sound=khEco.get('sound'),sounds=[],play=sound.play;
  sound.play=k=>sounds.push(k);
  const draw=()=>a.draw(CX,g),phase=()=>a.fishing(g)?.phase;
  const tap=()=>a.tap(g,...W2S(n.x+n.dx,n.y+n.dy));
  const tick=(n=1)=>{for(let i=0;i<n;i++)khEcoScene.tick(g,.02)};
  const begin=()=>{assert(tap());assert.equal(phase(),'cast');assert.equal(a.fishing(g).id,n.id)};
  function wait(){
    let i=0;while(phase()!=='bite'&&i<701){tick();i++}
    assert.equal(phase(),'bite');assert(i<=700);return i/50
  }
  // 骑乘起钓只在抛竿时让出离鞍时间。捕获真正交给人物绘制的动作。
  const art=khEco.get('art'),worker=art.worker,ride=g.khRide,board=rs(p).khBoard;
  let pose;
  try{
    g.khRide='horse';rs(p).khBoard=null;
    art.worker=(c,x,y,look,scale,t,w)=>{pose=w};
    const frame=()=>{pose=null;draw();drawUnit(CX,g,p,0,g.t,.02)};
    art.transfer(rs(p),'horse',null,.02);
    begin();
    for(let i=0;i<15;i++){tick();frame()}
    tick(21);frame();assert(pose&&pose.cast>.99,'抛竿已结束，漂未到水面');
    tick(1);frame();assert.equal(phase(),'wait');assert(pose.cast>.99,'等漂时反复收线');
    wait();tick(10);frame();assert(pose.tug>.99,'咬钩后鱼竿未弯曲');
    tick(140);assert(!phase());sounds.length=0;
  }finally{art.worker=worker;g.khRide=ride;rs(p).khBoard=board}
  console.log('通过 · 骑乘起钓离鞍、抛竿、等漂、咬钩与超时');
  const rnd=g.rnd;g.rnd=()=>{throw Error('误用战斗随机数')};
  const base=snapshot();
  // 模拟南境长桥追踪北泽古祭坛的方位，读取实际 HUD 绘制的距离与提示坐标。
  const anchors=new Map();
  function checkHints(label){
    const canvas=Object.create(CX),mark=HUD.mark,cam=CAM.y,low=FX.low,w=LW,h=LH;
    try{
      canvas.getTransform=()=>({a:1,b:0,c:0,d:1,e:0,f:0});
      CAM.y=p.y-20/(VIEW.z*KY);
      for(const [width,height] of [[568,320],[844,390]]){
        FX.low=width===568;LH=400;LW=width*LH/height;
        for(const [dx,dy] of [[446,-6309],[-446,-6309],[0,6330],[0,0],[null,null]]){
          HUD.mark=dx===null?null:[p.x+dx,p.y+dy];
          let hint,meter;
          canvas.fillText=(s,x,y)=>{
            if(s===label)hint=[x,y];
            if(s==='211 米')meter=[x,y]
          };
          a.draw(canvas,g);drawHud(canvas,g);
          assert(hint,label);
          const [x,y]=hint,half=label.length*7.5+12;
          assert(x>=half+5&&x<=LW-half-5&&y>=14&&y<=LH-14);
          const key=[width,dx,dy].join('/');
          if(anchors.has(key))assert.deepEqual(hint,anchors.get(key),'提示中心不应随字数变化');
          else anchors.set(key,hint);
          if(dy){
            assert(meter,'导航距离应保留');
            assert(Math.abs(x-meter[0])>=half+22||Math.abs(y-meter[1])>=30,width+' '+label+' 遮挡导航')
          }
          if(!dx)assert.equal(x,W2S(p.x,p.y)[0])
        }
      }
    }finally{
      HUD.mark=mark;CAM.y=cam;FX.low=low;LW=w;LH=h
    }
  }
  const prior=HUD.ctxOn={s:'对话',fn:()=>{}};
  begin();checkHints('抛竿');tick(130);assert.equal(phase(),'wait');checkHints('等漂下沉再提竿');
  draw();assert.equal(sounds.length,0);assert.equal(HUD.ctxOn,prior);HUD.ctxOn=null;
  assert(tap());assert(!phase());assert.equal(snapshot(),base);
  const hook=d=>{Math.random=()=>d;begin();const s=wait();draw();assert.match(HUD.ctxOn.s,/^提竿/);return s};
  const early=hook(0);checkHints('鱼咬钩了！');
  console.log('通过 · 双尺寸抛竿、等漂和咬钩避开导航，反向追踪和无导航原位');
  const stale=HUD.ctxOn;tick(149);assert.equal(phase(),'bite');tick();assert(!phase());
  stale.fn();assert.equal(snapshot(),base);assert.equal(sounds.join(','),'fish');
  const late=hook(.9999);assert(late-early>=5&&early>=5&&late<=14);
  stale.fn();assert.equal(phase(),'bite');p.combat=true;assert(tap());p.combat=false;
  assert(!phase());assert.equal(snapshot(),base);
  for(const [obj,key,val] of [[p,'moving',true],[p,'stun',1],[p,'x',p.x+2],[p,'alive',false],
    [g.input,'mx',1],[HUD,'mapBig',true],[g,'state','done']]){
    begin();tick(100);const v=obj[key];obj[key]=val;tick();obj[key]=v;
    assert(!phase());assert.equal(snapshot(),base)
  }
  begin();uiShow('menu');uiShow('');tick();assert(!phase());assert.equal(snapshot(),base);
  begin();G={...g};a.tick(G,.02);G=g;assert(!phase());assert.equal(snapshot(),base);
  hook(.4);const write=khWriteDisk;
  try{khWriteDisk=()=>false;assert(tap())}finally{khWriteDisk=write}
  assert(!phase());assert.equal(snapshot(),base);
  assert(tx(d=>khEco.change(d,'fish1',999998)));const full=snapshot();
  hook(.1);assert(tap());assert(!phase());assert.equal(snapshot(),full);
  assert(tx(d=>khEco.change(d,'fish1',-999998)));
  console.log('通过 · 早收、超时、战斗、换图、移动、菜单、过期按钮、写盘失败和额外鱼满仓均不扣次数');
  assert(use('glove1'));assert(use('pole4'));const sped=hook(0);assert(sped<early);
  const b=HUD.ctxOn;assert.equal(b.node.id,n.id);b.fn();b.fn();draw();assert(!phase());assert(!tap());
  assert.equal(ch.khEco.mats.fish1,2);assert.equal(ch.khEco.gather.xp.fish,85);
  assert.equal(info('hook3').remaining,7);assert.equal(info('glove1').remaining,9);assert.equal(info('pole4').remaining,11);
  assert.equal(ch.khEco.gather.ready[n.id],now+90000);checkImport();
  now+=89999;assert(!tap());now++;
  for(let i=1;i<8;i++){
    FX.low=i%2===1;hook(.25);assert(tap());assert(!phase());
    assert.equal(ch.khEco.mats.fish1,i+2);now+=90000
  }
  assert(!c.toolBonus('钓钩'));assert.equal(ch.khEco.gather.xp.fish,92);
  assert.equal(info('glove1').remaining,2);assert.equal(info('pole4').remaining,4);
  hook(.1);assert(tap());assert.equal(ch.khEco.mats.fish1,10);
  FX.low=false;g.rnd=rnd;sound.play=play;checkImport();
  console.log('通过 · 鱼漂与动作键、独立咬钩、三秒窗口、低画质、原冷却、25% 判定、8 次耗尽和手套加速',early,late,sped);
  const herb=khEco.nodes(g).find(n=>n.skill==='herb'&&n.tier===1);stand(herb);
  const pick=()=>{assert(a.tap(g,...W2S(herb.x+(herb.dx||0),herb.y+(herb.dy||0))));tick(65)};
  for(let i=1;i<=44;i++){
    pick();assert.equal(ch.khEco.mats.herb1,i+Math.floor(i/2));assert.equal(ch.khEco.gather.xp.herb,144+i);
    if(i<44)assert.equal(info('pouch3').remaining,44-i);now+=90000
  }
  assert(!c.toolBonus('采药'));pick();assert.equal(ch.khEco.mats.herb1,67);checkImport();
  assert(use('pouch3'));assert(use('hook3'));assert.equal(info('pouch3').remaining,44);assert.equal(info('hook3').remaining,8);
  console.log('通过 · 实采 44 次额外 22 份止血草，次次入账，耗尽后重装，旧工具剩余次数兼容')
}
sandbox(suite).catch(e=>{console.error(e.stack);process.exitCode=1});
