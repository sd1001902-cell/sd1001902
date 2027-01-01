'use strict';
// 与 night-input 使用同一套响应式屏幕、实际指针入口、战斗循环和正式构建。
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {createCanvas,Path2D,GlobalFonts}=require('@napi-rs/canvas');
const raw=fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
const dir=process.argv[3];
for(const kind of ['Regular','Bold']){
  const file='/usr/share/fonts/opentype/noto/NotoSansCJK-'+kind+'.ttc';
  if(fs.existsSync(file))GlobalFonts.registerFromPath(file,'Noto Sans SC');
}
function check(){
  SND_ON=false;SAVE.set.snd=0;
  initGlow();bakeVignette();
  const ids=raidBosses('night');
  let maps=0,walks=0;
  function fresh(done=[],heroic=true){
    resetPlay();CH=newChar('seal','human','mage','王庭向导');CH.lv=40;lvLearn(CH);
    SAVE.chars=[CH];SAVE.cur=0;
    G=newDungeon(charStats(CH),'night',45119,{from:0,done,heroic});
    G.bar=CH.bar;khMountSync(G,CH);SCREEN='play';PAUSED=false;
    hudLayout();G.ev.length=0;khBeginControls();hudMeta();HUD.joyTip=0;
    return G;
  }
  for(const [w,h,a,b,bottom] of [[640,400,54,54,36],[568,320,0,0,0],[844,390,44,0,21],[390,844,0,44,21]]){
    window.innerWidth=w;window.innerHeight=h;ROT=w<h;CSSW=ROT?h:w;CSSH=ROT?w:h;
    const k=Math.min(CSSW/640,CSSH/400);
    LW=CSSW/k;LH=CSSH/k;PXS=2*k;
    SAFE.l=a;SAFE.r=b;SAFE.b=bottom;
    CV=canvas(CSSW*2,CSSH*2);CX=CV.getContext('2d');CX.scale(PXS,PXS);
    const event=(q,id=91)=>{
      const x=(q.x+q.w/2)*k,y=(q.y+q.h/2)*k;
      return {pointerId:id,preventDefault(){},clientX:ROT?w-y:x,clientY:ROT?x:y};
    };
    const tap=q=>{onDown(event(q));onUp(event(q))};
    for(const heroic of [true,false]){
      const g=fresh([],heroic),p=g.player;
      tap(HUD.map);assert(HUD.mapBig);
      // 全图只选分区。进区后点地名或首领名选路，点王标看攻略。
      const layout=()=>ntAtlasLayout(g);
      const draw=()=>drawRaidMap(CX,g,raidBigMapRect(),true,0);
      const view=name=>tap(layout().tabs.find(a=>a.key==='view:'+name));
      const inside=r=>r.w>0&&r.h>0&&r.x>=SAFE.l&&r.y>=0&&r.x+r.w<=LW-SAFE.r&&r.y+r.h<=LH-SAFE.b;
      const hit=(a,key)=>{
        assert(a&&inside(a),w+' 触点越界 '+key);
        for(const t of [.25,.5,.75])assert.equal(ntAtlasHit(g,{x:a.x+a.w*t,y:a.y+a.h/2}),key,w+' 触点被遮挡 '+key);
      };
      const idle=()=>assert(HUD.mapBig&&!g.ntRoute&&!g.input.pull&&!JOY.on&&!g.input.press.length);
      const visited=new Set();
      assert(layout().district);
      assert(g.crown);
      for(let reg=1;reg<=4;reg++){
        view('all');draw();
        const all=layout();
        assert.equal(all.mode,'all');assert.equal(all.tiles.length,4);
        assert(!all.hits.some(h=>typeof h.key==='number'||h.key==='go'||h.key.startsWith('guide:')));
        const tile=all.tiles.find(a=>a.reg===reg);
        hit(tile,'region:'+reg);tap(tile);idle();
        const area=layout();assert(area.district&&area.reg===reg);
        draw();
        for(const z of g.map.zones.filter(z=>z.reg===reg)){
          const label=area.hits.find(a=>a.key===z.id&&a.x<area.b.x);
          hit(label,z.id);assert(label.w>=46&&label.h>=22);
          const marker=area.labels.find(a=>a.z===z);
          assert(marker&&marker.ww>=46);
          hit({x:marker.u-marker.ww/2,y:marker.v-16,w:marker.ww,h:32},z.id);
          if(z.boss){
            const boss=area.buttons.find(a=>a.boss===z.boss);
            hit(boss,z.id);tap(boss);assert.equal(HUD.ntAtlas.id,z.id);idle();
            const icon=area.hits.find(a=>a.key==='guide:'+z.id);
            hit(icon,'guide:'+z.id);
          }
          tap(label);assert.equal(HUD.ntAtlas.id,z.id);idle();visited.add(z.id);
        }
        const chosen=HUD.ntAtlas.id;
        view('all');draw();
        assert.equal(layout().reg,reg);assert.equal(HUD.ntAtlas.id,chosen);
        view('region');idle();
        assert.equal(layout().reg,reg);assert.equal(HUD.ntAtlas.id,chosen);
      }
      assert.equal(visited.size,17);
      tap(layout().action);idle(); // 未解锁的第 4 区只可查看
      view('all');view('near');assert.equal(layout().reg,1);
      view('region');const l=layout();assert.equal(l.reg,1);
      const destination=g.map.zones[1],second=l.buttons.find(a=>a.key===destination.id);
      const fourth=l.buttons.find(a=>a.key===4);
      tap(second);assert(!ntAtlasLock(g,destination));assert.equal(HUD.ntAtlas.id,2);
      draw();
      if(heroic)save('atlas-'+w,CV);
      const e=event(l.action);
      onDown(e);onMove(event(l.close));onUp(e);assert(!g.ntRoute);
      onDown(e);onUp({...e,type:'pointercancel'});assert(!g.ntRoute);
      onDown(e);onDown(event(fourth,93));onUp(e);onUp(event(fourth,93));
      assert(!g.ntRoute&&HUD.mapBig);
      tap(l.action);assert(!HUD.mapBig&&g.ntRoute);
      tap(l.action);assert(!g.input.press.length&&g.ntRoute,'重复确认误触技能');
      tickG(g);assert(p.x>p.px&&!g.auto&&!g.input.mx);
      const joy={x:HUD.joy.x+60,y:HUD.joy.y-40,w:0,h:0};
      onDown(event(joy));onMove(event({...joy,x:joy.x+52}));
      assert(JOY.on&&!g.ntRoute&&g.input.mx>.9);onUp(event(joy));
      tap(HUD.map);tap(second);tap(l.action);assert(g.ntRoute);
      tap(HUD.map);tap(l.action);assert(!g.ntRoute&&!HUD.mapBig);
      tap(HUD.map);tap(l.close);assert(!HUD.mapBig);
      // 关闭叉位于战斗菜单的触控范围内。快速再次点按时不能穿透到菜单。
      tap(l.close);assert(!HUD.mapBig&&SCREEN==='play'&&!PAUSED,'重复关闭误开菜单');
      // 绘卷的关闭叉在部分安全区距小地图中心不足 24。重复点击保护只拦原触点附近。
      const mini={...HUD.map,w:HUD.map.w/2};
      tap(mini);assert(HUD.mapBig,'小地图左侧应能立即重开');tap(l.close);
      for(let j=0;j<Math.ceil(.24/TICK);j++)tickG(g);
      tap(HUD.map);assert(HUD.mapBig,'防重复点击结束后小地图中心应能重开');tap(l.close);
      // 关卡的盘查官应让队伍停在警戒圈外，不会由路径自动开怪。
      assert(ntAtlasStart(g,destination));
      for(let j=0;j<600&&g.ntRoute;j++)tickG(g);
      assert(!g.ntRoute&&!g.seal&&!raidFighting(g)&&raidPullTarget(g)?.pk);
      const start=()=>assert(ntAtlasStart(g,destination));
      start();g.input.mx=-1;ntAtlasInput(g);assert(!g.ntRoute);g.input.mx=0;
      start();g.input.press.push(0);ntAtlasInput(g);assert(!g.ntRoute);g.input.press.length=0;
      start();g.seal={closed:1};ntAtlasTick(g);assert(!g.ntRoute);g.seal=null;
      start();g.input.pull=1;ntAtlasInput(g);assert(!g.ntRoute&&g.input.pull);g.input.pull=0;
      start();tap(HUD.map);const foe=raidPullTarget(g);
      engage(g,foe,p);raidMapTick(g,TICK);
      assert(!HUD.mapBig&&!g.ntRoute&&raidFighting(g));
      // 首领清空后，集市支线优先于王宫近路。对话变化时旧触点不能拉别的怪。
      const side=fresh(ids.slice(0,6),heroic);
      const offer=side.map.packs.find(q=>q.life==='tax');
      ntMoveParty(side,side.map.regions[0],offer.at);
      ntDistrictTick(side,0);slowTick();
      assert(ntShortcut(side));assert.equal(HUD.ctxOn?.s,'驱逐税吏');
      hudCtxLayout(72);tap(HUD.ctx);
      assert(raidFighting(side)&&ntLifeFlags(side).taxActive);
      // 军营可以绕过。按下时是最后一名巡骑，下一拍巡骑阵亡，旧命令不得改拉首领。
      const ride=fresh(ids.slice(0,2),heroic);
      ntMoveParty(ride,ride.map.regions[2],[1651,960]);
      ride.player.px=ride.player.x=1651;ride.player.py=ride.player.y=960;
      const knight=ride.bossU.find(e=>e.mob==='nt_rider');
      const last=ride.ntLife.groups.patrol[0];
      assert(!ntCourtBlocked(ride,knight));assert.equal(raidPullTarget(ride),knight);
      for(const e of ride.units)if(e.pk?.end==='rider'&&e!==last)m7Gone(e);
      assert(!ntCourtBlocked(ride,knight));assert(!raidCanPull(ride,knight,ride.player));
      // 从房间外对巡骑下令，下一拍进入首领房，旧命令不能偷换目标。
      ride.player.px=ride.player.x=last.x;ride.player.py=ride.player.y=last.y;
      ntDistrictTick(ride,0);slowTick();
      assert.equal(raidPullTarget(ride)?.mob,'nt_cavalry');
      assert.equal(HUD.ctxOn?.s,'开怪');tap(HUD.ctx);assert(ride.input.pull);
      m7Gone(last);assert(!ntCourtBlocked(ride,knight));
      ride.player.px=ride.player.x=1651;ride.player.py=ride.player.y=960;
      KEYS.d=1;keyInput();tickG(ride);delete KEYS.d;keyInput();
      assert(!raidFighting(ride)&&!ride.input.pull,'开怪切换为另一目标');
      assert.equal(raidPullTarget(ride)?.mob,'nt_rider');
      slowTick();assert(HUD.ctxOn?.s.includes('无头骑士'));
      tap(HUD.ctx);tickG(ride);
      assert(ride.bossU.some(b=>b.combat&&b.mob==='nt_rider'),'重新确认首领后应开战');
      maps++;
    }
  }
  for(const heroic of [true,false]){
    const resume=fresh(ids.slice(0,1),heroic);
    afterStage();
    assert.equal(FX.banner.s,(heroic?'英雄 · ':'')+'永夜王庭 · 深渊长桥');
    ntMoveParty(resume,resume.map.regions[0],resume.map.zones[2].nav);
    ntDistrictTick(resume,0);assert.equal(resume.district,3);
    resume.ev.length=0;raidRespawn(resume);
    assert.equal(resume.district,2);assert.equal(resume.stage.n,'深渊长桥');
    assert.equal(resume.ev.find(e=>e.k==='respawn3')?.n,'深渊长桥');
    raidMapTick(resume,TICK);assert(!resume.ev.some(e=>e.k==='region'),'复活后重复播报');
    // 正式 frame 在 drawHud 后还会画任务与聊天。全图展开时不得再叠图标。
    const chat=drawChatHud,objective=khObjective;
    let calls=0;
    drawChatHud=()=>{calls++};khObjective=()=>{calls++};
    try{
      resume.khNotice={until:resume.t+1};SAVET=20;
      ntAtlasOpen(resume);khPaintMode='';frame(LAST);
      assert.equal(calls,0);
      ntAtlasClose();khPaintMode='';frame(LAST);
      assert.equal(calls,2);
    }finally{drawChatHud=chat;khObjective=objective}
    const open=(done,list)=>{
      const g=fresh(done,heroic);
      assert.equal(g.map.zones.filter(z=>!ntAtlasLock(g,z)).map(z=>z.id).join(),list.join());
    };
    open([],[1,2]);open(ids.slice(0,1),[1,2,3]);
    open(ids.slice(0,2),[1,2,3,4,5,6,10,11]);
    open(ids.slice(0,3),[1,2,3,4,5,6,7,8,9,10,11]);
    open([ids[0],ids[1],ids[4]],[1,2,3,4,5,6,10,11,12,13,14]);
    open(ids.slice(0,6),Array.from({length:16},(_,i)=>i+1));
    const wing=fresh(ids.slice(0,4),heroic);
    ntMoveParty(wing,wing.map.regions[1],[-3950,-1650]);ntDistrictTick(wing,0);slowTick();
    assert.equal(HUD.ctxOn?.s,'拓印旧王碑');HUD.ctxOn.fn();
    assert(ntLifeFlags(wing).stele);
    slowTick();assert.equal(HUD.ctxOn.s,'登船 · 东翼');
    assert(ntAtlasStart(wing,wing.map.zones[4]));
    HUD.ctxOn.fn();assert(!wing.ntRoute&&wing.crownTransfer?.dest.id===3&&wing.region.id===2);
    for(let j=0;j<Math.ceil(10/TICK)&&wing.crownTransfer;j++)tickG(wing);
    assert(!wing.crownTransfer&&!wing.ntRoute&&wing.region.id===3,'东翼渡船未正常靠岸');
    assert(ntAtlasStart(wing,wing.map.zones[3]));
    resetPlay();assert(!wing.ntRoute);
    const g=fresh(ids.slice(0,7),heroic),p=g.player;
    ntAtlasOpen(g);HUD.ntAtlas.id=17;
    drawRaidMap(CX,g,raidBigMapRect(),true,0);
    if(heroic)save('atlas-open',CV);
    ntAtlasClose();
    for(const e of g.units)if(e.pk)e.alive=false;
    // 所有分区到任意其他分区，走实际墙体、门、桥与喷泉，不触发传送。
    for(const from of g.map.zones)for(const z of g.map.zones){
      if(from===z)continue;
      [p.x,p.y]=from.nav;p.px=p.x;p.py=p.y;
      assert(ntAtlasStart(g,z));
      for(let t=0;t<4200&&g.ntRoute;t++){
        g.t+=TICK;p.mx=p.my=0;
        ntAtlasWalk(g);p.px=p.x;p.py=p.y;
        p.x+=p.mx*7;p.y+=p.my*7;clampMap(g,p);
      }
      assert(!g.ntRoute&&ntAtlasHere(g)?.id===z.id,from.n+' 到 '+z.n+' 中断于 '+[p.x,p.y]);
      assert(!g.seal&&!g.input.pull);walks++;
    }
  }
  return {maps,walks};
}
const env={assert,Math,Date,Path2D,canvas:createCanvas,window:{addEventListener(){}},setInterval(){},requestAnimationFrame(){},
  document:{querySelector(){return null},querySelectorAll(){return []},head:{insertAdjacentHTML(){}},createElement(tag){assert.equal(tag,'canvas');return createCanvas(1,1)}},
  save:(name,cv)=>{if(dir)fs.writeFileSync(require('node:path').join(dir,name+'.png'),cv.toBuffer('image/png'))}};
new vm.Script(raw.replace('/* party05-end */',()=> 'globalThis.check='+check.toString()+';')+'\nglobalThis.result=check();',{filename:'index.html'}).runInNewContext(env,{timeout:60000});
console.log('永夜全图、横竖屏触点、寻路中断与跨区路线通过',env.result);
