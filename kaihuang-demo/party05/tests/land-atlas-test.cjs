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
  let dg;
  let maps=0,walks=0;
  function fresh(done=[],heroic=true){
    resetPlay();CH=newChar('seal','human','mage','山海向导');CH.lv=40;lvLearn(CH);
    SAVE.chars=[CH];SAVE.cur=0;
    G=newDungeon(charStats(CH),dg,45119,{from:0,done,heroic});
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
      let dx=q.w/2,dy=q.h/2;
      if(q.key&&G?.ydAtlas&&G.ydAtlas.hits.includes(q)){
        let hit=false;
        for(const px of [.5,.3,.7,.16,.84])for(const py of [.5,.25,.75])if(!hit&&ydAtlasHit(G,{x:q.x+px*q.w,y:q.y+py*q.h})===q.key){
          dx=px*q.w;dy=py*q.h;hit=true
        }
        assert(hit,'导航按钮被遮挡 '+q.key)
      }
      const x=(q.x+dx)*k,y=(q.y+dy)*k;
      return {pointerId:id,preventDefault(){},clientX:ROT?w-y:x,clientY:ROT?x:y};
    };
    const tap=q=>{onDown(event(q));onUp(event(q))};
    for(dg of ['youdu','tianqing'])for(const heroic of [true,false]){
      const g=fresh([],heroic),p=g.player;
      tap(HUD.map);assert(HUD.mapBig);
      if(dg==='youdu'){
        const draw=()=>{
          assert(HUD.mapBig);
          drawRaidMap(CX,g,raidBigMapRect(),true,0);
          const {X,Y,R,B,hits}=g.ydAtlas;
          assert(X>=SAFE.l&&R<=LW-SAFE.r&&Y>=0&&B<=LH);
          assert(hits.every(h=>h.x>=X&&h.x+h.w<=R&&h.y>=Y&&h.y+h.h<=B),'地图点击区越界');
        };
        const find=key=>{draw();const q=g.ydAtlas.hits.find(h=>h.key===key);assert(q,'缺触控点 '+key);return q};
        const choose=key=>tap(find(key));
        draw();if(heroic)save(dg+'-atlas-'+w,CV);
        // 地名、攻略与绕行都在分区。返回总览不能丢失所查看的锁区。
        for(let reg=1;reg<=4;reg++){
          choose('all');draw();
          const map=khDistrict.layout(g);
          assert.equal(map.mode,'all');assert.equal(map.tiles.length,4);
          assert(map.hits.every(a=>/^(all|zone|near|close|reg[1-4])$/.test(a.key)));
          const tile=map.tiles.find(a=>a.reg===reg);
          for(const dx of [.25,.5,.75])assert.equal(ydAtlasHit(g,{x:tile.x+tile.w*dx,y:tile.y+tile.h/2}),'reg'+reg);
          tap(tile);draw();assert.equal(g.ydMapMode,'zone');assert.equal(khDistrict.layout(g).reg,reg);
          assert(!g.ydPath&&!g.ydDest&&!g.input.pull&&!g.input.press.length&&!JOY.on);
          for(const room of ydRooms.filter(z=>z.reg===reg)){
            for(const key of [room.key,...(room.boss?['guide:'+room.boss]:[])]){
              const u=g.ydAtlas.hits.find(a=>a.key===key);
              assert(u&&u.w>=32&&u.h>=32,room.n+' 触点过小');
              for(const dx of [.25,.5,.75])assert.equal(ydAtlasHit(g,{x:u.x+u.w*dx,y:u.y+u.h/2}),key);
            }
          }
          choose('all');draw();assert.equal(khDistrict.layout(g).reg,reg);
          choose('zone');draw();assert.equal(khDistrict.layout(g).reg,reg);
        }
        choose('banquet');assert(HUD.mapBig&&!g.ydDest);
        choose('reg1');choose('wind');assert(HUD.mapBig&&!g.ydDest);
        const go=find('bypass'),close=find('close'),e=event(go);
        onDown(e);onMove(event(close));onUp(e);assert(!g.ydPath&&HUD.mapBig);
        onDown(e);onUp({...e,type:'pointercancel'});assert(!g.ydPath&&HUD.mapBig);
        onDown(e);onDown(event(close,93));onUp(e);onUp(event(close,93));assert(!g.ydPath&&HUD.mapBig);
        tap(go);assert(!HUD.mapBig&&g.ydDest==='plague'&&g.ydPath.includes('bypass'));
        tap(go);assert(!g.input.press.length&&g.ydDest==='plague'&&!JOY.on,'重复确认穿透战斗层');
        for(let i=0;i<3;i++)tickG(g);
        assert((p.x!==p.px||p.y!==p.py)&&!g.auto&&!g.input.mx);
        const joy={x:HUD.joy.x+60,y:HUD.joy.y-40,w:0,h:0};
        onDown(event(joy));onMove(event({...joy,x:joy.x+52}));
        assert(JOY.on&&!g.ydPath&&g.input.mx>.9);onUp(event(joy));
        tap(HUD.map);choose('zone');choose('bypass');assert(g.ydPath);
        tap(HUD.map);choose('stop');assert(!g.ydPath&&!HUD.mapBig);
        tap(HUD.map);choose('close');assert(!HUD.mapBig);
        tap(close);assert(!HUD.mapBig&&SCREEN==='play'&&!PAUSED,'重复关闭误开菜单');
        tap(HUD.map);assert(HUD.mapBig);choose('zone');choose('bypass');
        for(let j=0;j<1800&&g.ydPath;j++)tickG(g);
        assert(!g.ydPath&&!g.seal&&!raidFighting(g)&&dist(p,g.bossU[0])<=285,'绕行未抵达或自动开怪');
        walks++;
        // 续打时全图、附近和分区使用同一套坐标。每一处目的地都要可触控。
        for(const reg of [1,2,3,4]){
          const run=fresh(raidBosses(dg).slice(0,(reg-1)*2),heroic);
          // 检查小地图上的玩家标记沿世界坐标向右、向下移动。纵轴只应用一次 KY。
          const marker=(x,y)=>{
            const player=run.player,prev=[player.x,player.y],arc=CX.arc;
            let result;
            CX.arc=function(a,b,r,...args){
              if(r===4.5)result=[a,b];
              return arc.call(this,a,b,r,...args);
            };
            player.x=x;player.y=y;
            drawRaidMap(CX,run,HUD.map,false,0);
            [player.x,player.y]=prev;CX.arc=arc;
            const m=HUD.map;
            assert(result&&result[0]>=m.x&&result[0]<=m.x+m.w&&result[1]>=m.y&&result[1]<=m.y+m.h-14,'玩家位置越界');
            return result;
          };
          const open=key=>{
            drawRaidMap(CX,run,raidBigMapRect(),true,0);
            const h=run.ydAtlas.hits.find(h=>h.key===key);assert(h,'缺目的地 '+key);
            assert(h.x>=SAFE.l&&h.x+h.w<=LW-SAFE.r&&h.w>=36&&h.h>=32,key+' 热区过小或越界');
            tap(h);
          };
          for(const room of ydRooms.filter(r=>r.reg===reg)){
            const [x0,y0]=marker(room.x,room.y),[x1,y1]=marker(room.x+30,room.y+30);
            assert(x1>x0&&y1>y0&&Math.abs((y1-y0)/(x1-x0)-KY)<1e-6,'小地图投影错误 '+room.n);
            tap(HUD.map);open('near');assert.equal(run.ydMapMode,'near');
            open('all');open('reg'+reg);assert.equal(run.ydMapReg,reg);
            assert.equal(run.ydMapMode,'zone');assert(!run.ydPath&&!run.ydDest);
            open(room.key);assert(!HUD.mapBig&&run.ydDest===room.key&&run.ydPath.length,room.key);
            assert(!run.input.pull&&!JOY.on&&!run.input.press.length);
            tap(HUD.map);open('stop');assert(!run.ydDest&&!run.ydPath);
            maps++;
          }
          const [key,via]=[['plague','bypass'],['nest','eye'],['dance','mirror'],['banquet','eastCart']][reg-1];
          tap(HUD.map);open('zone');open(reg===1?'bypass':'detour'+reg);
          assert.equal(run.ydDest,key);assert(run.ydPath.includes(via));
        }
        continue;
      }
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
      assert(g.khLand);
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
      assert.equal(visited.size,16);
      tap(layout().action);idle(); // 未解锁的第 4 区只可查看
      view('all');view('near');assert.equal(layout().reg,1);
      view('region');const l=layout();assert.equal(l.reg,1);
      const destination=g.map.zones[1],second=l.buttons.find(a=>a.key===destination.id);
      const fourth=l.buttons.find(a=>a.key===4);
      tap(second);assert(!ntAtlasLock(g,destination));assert.equal(HUD.ntAtlas.id,2);
      draw();
      if(heroic)save(dg+'-atlas-'+w,CV);
      const e=event(l.action);
      onDown(e);onMove(event(l.close));onUp(e);assert(!g.ntRoute);
      onDown(e);onUp({...e,type:'pointercancel'});assert(!g.ntRoute);
      onDown(e);onDown(event(fourth,93));onUp(e);onUp(event(fourth,93));
      assert(!g.ntRoute&&HUD.mapBig);
      tap(l.action);assert(!HUD.mapBig&&g.ntRoute);
      tap(l.action);assert(!g.input.press.length&&g.ntRoute,'重复确认误触技能');
      tickG(g);assert((p.x!==p.px||p.y!==p.py)&&!g.auto&&!g.input.mx);
      const joy={x:HUD.joy.x+60,y:HUD.joy.y-40,w:0,h:0};
      onDown(event(joy));onMove(event({...joy,x:joy.x+52}));
      assert(JOY.on&&!g.ntRoute&&g.input.mx>.9);onUp(event(joy));
      tap(HUD.map);tap(second);tap(l.action);assert(g.ntRoute);
      tap(HUD.map);tap(l.action);assert(!g.ntRoute&&!HUD.mapBig);
      tap(HUD.map);tap(l.close);assert(!HUD.mapBig);
      // 关闭叉位于战斗菜单的触控范围内。快速再次点按时不能穿透到菜单。
      tap(l.close);assert(!HUD.mapBig&&SCREEN==='play'&&!PAUSED,'重复关闭误开菜单');
      // 部分手机上关闭键落在小地图中心，避开上一触点的连续点击保护，点同一小地图左侧。
      tap({...HUD.map,w:22});assert(HUD.mapBig,'相邻小地图仍能立即打开');tap(l.close);
      assert(ntAtlasStart(g,destination));
      for(let j=0;j<900&&g.ntRoute;j++)tickG(g);
      assert(!g.ntRoute&&!g.seal&&!raidFighting(g),'带队不能自动开怪');
      walks++;maps+=visited.size;
    }
  }
  return maps+' 个分区触控点、'+walks+' 次带队与取消通过';
}
const env={assert,Math,Date,Path2D,canvas:createCanvas,window:{addEventListener(){}},setInterval(){},requestAnimationFrame(){},
  document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}},createElement(tag){assert.equal(tag,'canvas');return createCanvas(1,1)}},
  save:(name,cv)=>{if(dir)fs.writeFileSync(require('node:path').join(dir,name+'.png'),cv.toBuffer('image/png'))}};
new vm.Script(raw.replace('/* party05-end */',()=> 'globalThis.check='+check.toString()+';')+'\nglobalThis.result=check();',{filename:'index.html'}).runInNewContext(env,{timeout:60000});
console.log('幽都狱和天倾墟横竖屏、寻路中断通过',env.result);
