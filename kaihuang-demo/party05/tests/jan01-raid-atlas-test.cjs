'use strict';
// node tests/jan01-raid-atlas-test.cjs index.html
// 内存角色，只接管画布输出和手册入口。地图开关、选择、带队和输入均走正式 05。
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const file=process.argv[2]||'index.html';
const js=fs.readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(js,'请先构建 05');
function patrol(){
  loadGame();SND_ON=false;SAVE.set.snd=0;
  const noop=()=>{},eps=1e-5,paint=[],marks=[];
  let site='',guide='',districts=0,places=0,books=0,walks=0,trips=0,depth=0;
  const near=(x,y)=>Math.abs(x-y)<eps;
  const finite=(...a)=>assert(a.every(v=>typeof v!=='number'||Number.isFinite(v)),site+' 非有限画布坐标 '+a);
  const gradient=()=>({addColorStop:noop});
  // 用真实画布指令校验投影。离线无图时仍须能打开、定位与选路。
  const ctx=new Proxy({
    save(){depth++},restore(){assert(depth-->0,site+' 多余的 restore')},
    createLinearGradient:gradient,createRadialGradient:gradient,
    measureText:s=>({width:String(s).length*13}),
    fillText(s,...v){finite(...v);paint.push(String(s))},
    arc(x,y,...v){finite(x,y,...v);marks.push([x,y])}
  },{get:(o,k)=>o[k]??finite});
  sceneRaidMap=paintIcons=sfx=noop;
  document.createElement=()=>({getContext:()=>ctx});
  khMapGuideOpen=(g,id)=>{assert.equal(g,G);assert(HUD.mapBig);guide=id;return true};
  for(const [w,h,l,r,bot] of [[568,320,0,0,0],[844,390,44,0,21],[390,844,0,44,21],[640,400,54,54,36]]){
    window.innerWidth=w;window.innerHeight=h;ROT=w<h;CSSW=ROT?h:w;CSSH=ROT?w:h;
    const k=Math.min(CSSW/640,CSSH/400);
    LW=CSSW/k;LH=CSSH/k;PXS=2*k;Object.assign(SAFE,{l,r,b:bot});
    CV={width:2*CSSW,height:2*CSSH,setPointerCapture:noop,releasePointerCapture:noop};CX=ctx;
    const event=(a,id=95)=>{
      const x=(a.x+a.w/2)*k,y=(a.y+a.h/2)*k;
      return {pointerId:id,button:0,preventDefault:noop,clientX:ROT?w-y:x,clientY:ROT?x:y}
    };
    const tap=a=>{const e=event(a);onDown(e);onUp({...e,type:'pointerup'})};
    const inBox=(b,x,y)=>x>=b.x-eps&&x<=b.x+b.w+eps&&y>=b.y-eps&&y<=b.y+b.h+eps;
    const screen={x:l,y:0,w:LW-l-r,h:LH-bot};
    const inside=(a,b)=>a.w>0&&a.h>0&&inBox(b,a.x,a.y)&&inBox(b,a.x+a.w,a.y+a.h);
    for(const dg of ['youdu','tianqing','night'])for(const heroic of [false,true]){
      const yd=dg==='youdu',base=w+'×'+h+' '+dg+' '+(heroic?'英雄':'普通');
      site=base;
      resetPlay();CH=newChar('seal','human','mage','寻路');CH.lv=40;lvLearn(CH);
      SAVE.chars=[CH];SAVE.cur=0;
      const g=G=newDungeon(charStats(CH),dg,45119,{from:0,done:[],heroic}),p=g.player;
      g.bar=CH.bar;khMountSync(g,CH);SCREEN='play';PAUSED=false;hudLayout();g.ev.length=0;
      khBeginControls();hudMeta();HUD.joyTip=0;
      const mode=()=>yd?g.ydMapMode:HUD.ntAtlas?.mode;
      const zone=yd?'zone':'region',tab=v=>yd?v:'view:'+v,regKey=i=>yd?'reg'+i:'region:'+i;
      const key=z=>yd?z.key:z.id,manual=z=>'guide:'+(yd?z.boss:z.id);
      const draw=()=>{
        assert(HUD.mapBig,site+' 地图意外收起');
        paint.length=marks.length=depth=0;
        drawRaidMap(ctx,g,raidBigMapRect(),true,g.t);
        assert.equal(depth,0,site+' 画布状态未复原')
      };
      const idle=()=>assert(!g.ydPath?.length&&!g.ntRoute&&!g.input.pull&&!g.input.press.length&&!JOY.on,site+' 地图点按穿透');
      const sheet=(reg)=>{
        draw();assert.equal(mode(),zone,site+' 应显示分区');
        const m=khDistrict.layout(g);
        assert(m.district&&m.reg===reg,site+' 分区不符 '+m.reg);
        assert(inside(m,screen)&&inside(m.b,m),site+' 画幅越过安全区');
        for(const a of m.hits)assert(inside(a,m),site+' 触点越界 '+a.key);
        return m
      };
      const pick=(m,q,side=0)=>{
        const a=m.hits.find(a=>a.key===q&&(!side||(side<0?a.x+a.w<=m.b.x+eps:a.x>=m.b.x+m.b.w-eps)));
        assert(a,site+' 缺按钮 '+q);
        for(const dx of [.25,.5,.75])assert.equal(ntAtlasHit(g,{x:a.x+a.w*dx,y:a.y+a.h/2}),q,site+' 按钮被遮挡 '+q);
        return a
      };
      const change=(reg,to)=>{tap(pick(sheet(reg),regKey(to)));idle();return sheet(to)};
      const all=yd?ydRooms:g.map.zones;
      tap(HUD.map);idle();sheet(1);
      for(let reg=1;reg<=4;reg++){
        site=base+' 第'+reg+'区';
        const m=reg===1?sheet(1):change(reg-1,reg);
        const {pr,b}=m,rooms=all.filter(z=>z.reg===reg);
        assert.equal(m.rooms.length,rooms.length,site+' 房间数量');
        assert(rooms.every(z=>m.rooms.includes(z)),site+' 应使用本局房间');
        assert(pr.sx>0&&pr.sy>0&&near(pr.X(1)-pr.X(0),pr.sx)&&near(pr.Y(1)-pr.Y(0),pr.sy),site+' 投影方向或缩放错误');
        const point=(x,y)=>assert(inBox(b,pr.X(x),pr.Y(y)),site+' 投影裁掉世界点 '+x+','+y);
        if(yd){
          for(const a of ydLocks)if(a.reg===reg||a.reg===reg-1)point(a.x,a.y);
        }else{
          const a=g.map.regions[reg-1];point(a.x0,a.y0);point(a.x1,a.y1)
        }
        for(const z of rooms){
          point(z.x,z.y);
          if(z.box){point(z.x+z.box[0],z.y+z.box[1]);point(z.x+z.box[2],z.y+z.box[3])}
          const a=pick(m,key(z),-1);places++;
          if(z.boss){
            guide='';tap(pick(m,manual(z)));
            assert.equal(guide,z.boss,site+' 攻略指向了其他首领');idle();books++;
          }
          if(!yd||reg>1){
            tap(a);idle();
            if(!yd)assert.equal(HUD.ntAtlas.id,z.id,site+' 地名未选中');
            if(reg>1&&!yd)tap(pick(sheet(reg),'go'));
            idle();sheet(reg)
          }
        }
        // 只移动临时玩家，既不改摄像机也不换分区。投影固定，自标随真实脚点移动。
        const old=[p.x,p.y,p.px,p.py];
        const z=rooms[0];
        for(const d of [0,31]){
          p.x=p.px=z.x+d;p.y=p.py=z.y+d;
          const n=sheet(reg).pr;
          for(const a of rooms)assert(near(n.X(a.x),pr.X(a.x))&&near(n.Y(a.y),pr.Y(a.y)),site+' 玩家移动导致底图偏移');
          assert(marks.some(([x,y])=>near(x,n.X(p.x))&&near(y,n.Y(p.y))),site+' 玩家自标未落在实际脚点')
        }
        [p.x,p.y,p.px,p.py]=old;districts++;
      }
      site=base;
      change(4,1);
      // 只在缩放用例启用已解码图替身。其余路径继续验证离线的无图回退。
      const renderImage=globalThis.Image;
      const withArt=(fn,reduce=false)=>{
        try{
          globalThis.Image=class {constructor(){this.naturalWidth=this.naturalHeight=1536;this.complete=true}};
          window.matchMedia=query=>({matches:reduce&&query.includes('prefers-reduced-motion')});
          fn()
        }finally{globalThis.Image=renderImage;delete window.matchMedia}
      };
      const overview=reg=>{
        draw();idle();const m=khDistrict.layout(g);
        assert.equal(m.mode,'all');assert.equal(m.reg,reg,site+' 没有记住分区');
        assert.equal(m.tiles.length,4);assert(inside(m.b,screen));
        assert(near(m.tiles.reduce((n,a)=>n+a.w*a.h,0),m.b.w*m.b.h),site+' 拼图未铺满');
        assert(m.hits.every(a=>inside(a,m)),site+' 全图触区越界');
        return m
      };
      tap(pick(sheet(1),tab('all')));
      let view=overview(1);
      for(const a of view.tiles){
        assert(inside(a,view.b));assert(a.rooms.length>0);
        for(const dx of [.001,.25,.5,.75,.999])for(const dy of [.001,.25,.5,.75,.999]){
          const p={x:a.x+a.w*dx,y:a.y+a.h*dy};
          assert.equal(ntAtlasHit(g,p),regKey(a.reg),site+' 全图选区偏移');
        }
      }
      for(const reg of [3,2,4,1]){
        const a=view.tiles[reg-1];
        const x=a.x+.69*a.w,y=a.y+.71*a.h,pos={x,y,w:0,h:0};
        const old=[p.x,p.y],reduce=reg===3;
        withArt(()=>tap(pos),reduce);
        assert.equal(khDistrict.zooming(g),!reduce);
        if(!reduce){
          for(const dt of [.066,.101]){
            g.t+=dt;withArt(draw);idle();
            assert(khDistrict.zooming(g));
          }
          // 动画中二次点击另一分区时不应透传。
          const n=khDistrict.layout(g),swap=n.hits.find(a=>a.key===regKey(reg===1?3:1));
          tap(swap);idle();
        }
        g.t+=.25;
        const local=sheet(reg);
        assert(!khDistrict.zooming(g));
        withArt(()=>tap(pick(local,tab('all'))),reduce);
        if(!reduce){
          g.t+=.1;withArt(draw);
          assert(khDistrict.zooming(g));tap(view.tiles[reg%4]);idle()
        }
        g.t+=.25;view=overview(reg);
        assert(marks.some(([u,v])=>near(u,x)&&near(v,y)),site+' 返回未标出原点击位置');
        assert.deepEqual([p.x,p.y],old,site+' 浏览分区移动了角色');
        tap(pick(view,tab(zone)));const back=sheet(reg);
        tap(pick(back,tab('all')));view=overview(reg);
        assert(marks.some(([u,v])=>near(u,x)&&near(v,y)),site+' 往返丢失查看点');
        trips++
      }
      tap(pick(view,tab(zone)));sheet(1);
      for(const v of ['near','all']){
        const base=sheet(1);
        tap(pick(base,tab(v)));draw();assert.equal(mode(),v,site+' 切换 '+v);
        if(v==='near'){
          const {b,pr,reg,current,hits}=khDistrict.layout(g);
          assert.equal(reg,current,site+' 附近未回到本人分区');
          assert(pr.sx>base.pr.sx&&pr.sy>base.pr.sy,site+' 附近没有放大');
          const x=pr.X(p.x),y=pr.Y(p.y);
          assert(inBox(b,x,y)&&marks.some(([u,v])=>near(u,x)&&near(v,y)),site+' 附近丢失本人');
          for(const a of hits)assert(inside(a,screen),site+' 附近触点越界 '+a.key)
        }
        const items=yd?g.ydAtlas.hits:ntAtlasLayout(g).tabs;
        const a=items.find(a=>a.key===tab(zone));assert(a,site+' 缺返回分区键');
        tap(a);idle();sheet(1)
      }
      const close=pick(sheet(1),'close');tap(close);tap(close);
      assert(!HUD.mapBig&&SCREEN==='play'&&!PAUSED,site+' 重复关闭穿透');idle();
      g.t+=.25;tap(HUD.map);
      const dest=all[1];
      let move=pick(sheet(1),key(dest),-1);
      if(!yd){tap(move);idle();move=pick(sheet(1),'go')}
      const e=event(move);
      onDown(e);onUp({...e,type:'pointercancel'});idle();assert(HUD.mapBig);
      onDown(e);onMove(event(close));onUp(e);idle();assert(HUD.mapBig);
      tap(move);
      assert(!HUD.mapBig,site+' 寻路后地图未收起');
      assert(yd?g.ydDest===dest.key&&g.ydPath?.length:g.ntRoute?.zone===dest,site+' 目的地错误');
      tap(move);assert(!g.input.press.length&&!g.input.pull&&!JOY.on,site+' 重复确认误触技能');
      const x=p.x,y=p.y;
      for(let j=0;j<3;j++)tickG(g);
      assert((p.x!==x||p.y!==y)&&!g.auto&&!g.input.mx,site+' 寻路未启动');
      walks++
    }
  }
  return {districts,places,books,walks,trips}
}
const storage=new Map(),env={assert,window:{addEventListener(){}},performance:{now:()=>0},setInterval(){},requestAnimationFrame(){},
  document:{querySelectorAll(){return []},querySelector(){return {}},head:{insertAdjacentHTML(){}}},
  localStorage:{getItem:k=>storage.get(k)??null,removeItem:k=>storage.delete(k),setItem:(k,v)=>storage.set(k,v)}};
new vm.Script(js.replace('/* party05-end */',()=> 'globalThis.stats=('+patrol.toString()+')();'),{filename:file}).runInNewContext(env,{timeout:60000});
console.log('三团本四分区通过，四种视口、普通与英雄、实景投影、地名和首领触控、寻路与取消',env.stats);
