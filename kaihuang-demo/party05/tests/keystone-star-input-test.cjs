'use strict';
// node tests/keystone-star-input-test.cjs [index.html] [截图目录]
// 实绘正式包的全图和战场，触控经过 resize、onDown 和 onUp。存档仅保留在测试进程内。
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const district=process.env.KH_TEST_LANES;
if(!district){
  // 子进程逐张释放图块、原生画布和字体缓存。
  const {execFileSync}=require('node:child_process');
  for(const id of ['ruins','xiong','xuangong','liubo','tiangui']){
    execFileSync(process.execPath,[__filename,...process.argv.slice(2)],{env:{...process.env,KH_TEST_LANES:id},stdio:'inherit'});
  }
  process.exit(0);
}
const {createCanvas,Path2D,GlobalFonts,loadImage}=require('@napi-rs/canvas');
const root=process.argv[3],file=process.argv[2]||'index.html';
for(const name of ['NotoSansCJK-Regular','NotoSansCJK-Bold','NotoSerifCJK-Regular','NotoSerifCJK-Bold']){
  const font='/usr/share/fonts/opentype/noto/'+name+'.ttc';
  if(fs.existsSync(font))GlobalFonts.registerFromPath(font,name.startsWith('NotoSerif')?'Noto Serif SC':'Noto Sans SC');
}
const raw=require('./linear-trail.cjs')(file).match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert.ok(raw,'没有找到 05 程序');
function scenes(){
  SND_ON=false;loadGame();SAVE.set.snd=0;SAVE.set.impact=1;initGlow();bakeVignette();
  CH=newChar('star','zhong','hunter','领队');CH.lv=LV_CAP;lvLearn(CH);CH.qd.q11=1;
  SAVE.chars=[CH];SAVE.cur=0;
  CV=canvas(1,1);CX=CV.getContext('2d');
  const {pins,roads}=twChart(district);
  for(const edge of roads)assert.deepEqual(edge.slice(-2),pins[edge[1]].slice(0,2),'道路没有接上地标');
  const routes=[3,4,5].flatMap(a=>[9,10].map(b=>[a,b]));
  let checks=0,directions=0;
  function start(a=5,b=10,mode=1){
    resetPlay();
    const g=G=newDungeon(charStats(CH),district,45119,{ks:{lv:2,aff:['taotie'],trail:[a,b]}});
    g.bar=CH.bar;khMountSync(g,CH);hudLayout();g.ev.length=0;afterStage();hudMeta();khBeginControls();uiShow('');
    if(khMode(g)!==mode)khSetMode(mode);
    slowTick();twAtlasArt=atlas;
    CAM.x=g.player.x;CAM.y=g.player.y-95;FX.banner=null;FX.shake=0;
    return g;
  }
  function size(w,h){
    window.innerWidth=w;window.innerHeight=h;resize();assert.equal(ROT,h>w);
    CX.setTransform(PXS,0,0,PXS,0,0);
  }
  function tick(g){NOW=g.t;keyInput();tickG(g);khStageEvents(g);g.ev.length=0}
  function tap(b){
    assert(b,'缺少点击目标');
    const k=CSSH/LH,x=(b.x+b.w/2)*k,y=(b.y+b.h/2)*k;
    onDown({pointerId:21,preventDefault(){},clientX:ROT?window.innerWidth-y:x,clientY:ROT?x:y});
    onUp({pointerId:21});
  }
  const find=(id,room)=>twMapButtons.find(b=>b.id===id&&(room===undefined||b.room===room));
  function click(id,room){
    assert(HUD.mapBig,'地图提前收起');
    twMini(CX,G,true);
    assert(find(id,room),'找不到操作 '+[district,id,room]);tap(find(id,room));
  }
  function areas(){
    twMini(CX,G,true);
    for(const [i,b] of twMapButtons.entries()){
      assert(b.x>=0&&b.y>=0&&b.w>0&&b.h>0&&b.x+b.w<=LW+.01&&b.y+b.h<=LH+.01,'热区越界');
      for(const a of twMapButtons.slice(0,i)){
        assert(Math.min(a.x+a.w,b.x+b.w)<=Math.max(a.x,b.x)+.001||
          Math.min(a.y+a.h,b.y+b.h)<=Math.max(a.y,b.y)+.001,'热区重叠 '+JSON.stringify([a,b]));
      }
    }
    return twMapButtons.filter(b=>b.id==='room').map(({x,y,w,h,room})=>[room,x,y,w,h]).sort((a,b)=>a[0]-b[0]);
  }
  function draw(label){
    NOW=G.t;FDT=.1;render(G,1);drawHud(CX,G);save(window.innerWidth+'-'+district+'-'+label,CV);
  }
  // 用实际路线面板的点击回调选路，不绕过锁定判定。
  function choose(a,b){
    tap(HUD.map);click('route');
    assert(SCREEN==='trail'&&PAUSED&&!HUD.mapBig);
    const panel=$('#s-trail');
    const press=data=>panel.onclick({target:{closest:()=>({dataset:data})}});
    press({path:String(a)});press({path:String(b)});press({tw:'confirm'});
    assert(live()&&G.five.walk);
    const zones=rooms.map(r=>r.zone);
    assert.deepEqual(zones,[2,a,6,7,8,b,11,12,13,14,15]);
    for(let i=1;i<zones.length;i++)assert(roads.some(([x,y])=>x===zones[i-1]&&y===zones[i]),'当前路线断开');
  }
  for(const [w,h] of [[568,320],[844,390],[390,844],[640,400],[1024,768]]){
    size(w,h);
    for(const [a,b] of routes){
      const g=start(),q=g.tw;
      choose(a,b);
      tap(HUD.map);click('toggle');assert(q.overview);click('toggle');assert(!q.overview);click('toggle');
      assert.deepEqual(areas().map(r=>r[0]),rooms.map((_,i)=>i));
      for(let i=0;i<rooms.length;i++){
        click('room',i);assert.equal(q.selectedRoom,i,'点击选区偏移');
        twMini(CX,g,true);assert.equal(!!find('walk'),i<=3,'首领门槛不正确');checks++;
      }
      click('clear');
      assert(!g.ks.go&&!q.next&&!q.beaten.some(Boolean)&&!q.skipped.some(Boolean),'浏览地图不能修改进度');
      if(a===5&&b===10){
        // 读取入口包实际指向的 WebP。每张地图至少实绘一次带贴图的战场，也覆盖未加载时的简图。
        if(w===844||capture){
          if(district==='ruins')tiles.forEach(twBake);
          else twRealmArt=twPaintRealm(district,tiles);
          twArtId=district;
          click('close');draw('战场');tap(HUD.map);assert(HUD.mapBig&&q.overview);
        }
        draw('全图');const hits=areas();twAtlasArt=null;assert.deepEqual(areas(),hits,'图块加载不应挪动热区');twAtlasArt=atlas;
        click('toggle');draw('附近');click('toggle');
      }
      click('room',1);click('walk');
      assert(!HUD.mapBig&&q.skipped[0]&&q.skipped[1]&&g.five.walk);
      if(w!==844)continue;
      for(let i=0;i<20/TICK&&!q.where;i++)tick(g);
      assert(q.where===1&&g.ks.go&&!g.ks.sup&&!g.pull,'选路后没能跳过起点');
      tap(HUD.map);if(!q.overview)click('toggle');click('room',0);click('walk');
      for(let i=0;i<25/TICK&&!g.pull;i++)tick(g);
      const picked=g.units.filter(e=>e.team===1&&e.combat);
      assert(g.pull&&picked.length&&picked.every(e=>e.twIdx===0),'返回补怪时串拉');
      tap(HUD.map);twMini(CX,g,true);
      assert(!find('walk')&&!find('skip')&&!find('room')&&!find('route'),'交战中仍能选路或跳怪');
      click('close');assert(!HUD.mapBig);
    }
    const g=start(5,10,2);
    for(let i=0;i<.25/TICK;i++)tick(g);
    tap(HUD.map);
    const before=g.party.map(plane);
    for(let i=0;i<3/TICK;i++)tick(g);
    assert.deepEqual(g.party.map(plane),before,'看图期间全自动仍在移动');
    assert(HUD.mapBig&&!g.pull&&!g.ks.go);
    click('skip');
    for(let i=0;i<12/TICK&&!g.pull;i++)tick(g);
    const picked=g.units.filter(e=>e.team===1&&e.combat);
    assert(g.pull&&picked.length&&picked.every(e=>e.twIdx===1),'全自动未按选定目标开怪');
    assert(g.tw.skipped[0]&&!g.tw.beaten[0]&&!g.ks.sup);
  }
  size(844,390);
  // 用分区重整快照验证全图的点选门槛。未打二王不能提前越过，二王后仍需满镇压。
  for(const [a,b] of routes){
    const g=start(a,b),q=g.tw;
    for(const [room,limit] of [[7,7],[8,9],[10,10]]){
      q.where=q.reached=room;
      q.next=groups.findIndex(s=>s[0]===room);
      q.beaten=groups.map((s,i)=>i<q.next&&!s.extra);
      g.ks.sup=groups.reduce((v,s,i)=>v+(q.beaten[i]?s[3]:0),0);
      retryStage(g);slowTick();tap(HUD.map);
      if(!q.overview)click('toggle');
      for(let i=7;i<=10;i++){
        click('room',i);twMini(CX,g,true);
        assert.equal(!!find('walk'),room<=i&&i<=limit,'首领区点选错误 '+[district,a,b,room,i]);
        checks++;
      }
      click('close');
    }
  }
  for(const [a,b] of routes){
    const g=start(a,b,0),[ox,oy]=rooms[0].art||[];
    // 每张图用摇杆直接走出起点。星陨三条岔道分别绕左、中、右。
    const points=district!=='ruins'?[[rooms[0].at[0],rooms[1].line-5]]:
      (a===5?[[1148,493],[1229,449],[1230,290],[1354,139],[1500,85],[1635,4]]:
       a===4?[[744,355],[744,155],[744,-35]]:
       [[372,544],[237,501],[232,345],[230,146],[230,-35]]).map(([x,y])=>[x+ox,y+oy]);
    startJoy(31,{x:130,y:296});
    for(const [X,Y] of points){
      let arrived=false;
      for(let i=0;i<6/TICK;i++){
        const [x,y]=plane(g.player),vx=X-x,vy=(Y-y)/KY,d=Math.hypot(vx,vy);
        if(d<8){arrived=true;break}
        joyMove({x:JOY.ox+35*vx/d,y:JOY.oy+35*vy/d});tick(g);
        assert(!g.pull,'手动绕行时误引怪 '+[district,a,b,x,y]);
      }
      assert(arrived,'绕行路面被锁住 '+[district,a,b,X,Y]);
    }
    onUp({pointerId:31});
    assert(g.tw.where===1&&g.ks.go&&!g.ks.sup&&g.tw.skipped[0]&&g.tw.skipped[1],'离开起点应开始计时，未击杀的怪物不计分');
    assert.equal(groups[g.tw.next][0],1,'寻路仍指向身后');
  }
  // 记录正式画布的箭头旋转角，和角色下一步在屏幕中的实际位移对比。
  CX.resetTransform();
  const angles=[],rotate=CX.rotate.bind(CX);
  CX.rotate=a=>{angles.push(a);rotate(a)};
  for(const [a,b] of routes){
    const g=start(a,b),p=g.player,q=g.tw;
    q.next=groups.findIndex(s=>s[0]===5);q.beaten=groups.map((s,i)=>i<q.next);
    g.ks.sup=groups.slice(0,q.next).reduce((n,s)=>n+s[3],0);
    assert.equal(g.ks.sup,4500);
    q.where=4;retryStage(g);
    const pos=district==='ruins'?[SX,-2790]:rooms[4].at;
    const v=unproj(...pos);
    Object.assign(p,{...v,px:v.x,py:v.y});
    CAM.x=p.x;CAM.y=p.y-16;
    slowTick();assert(HUD.ctxOn);
    angles.length=0;twGround(CX,g);twMini(CX,g,false);twMini(CX,g,true);
    assert.equal(angles.length,3,'战场、小地图、附近均应绘制指路箭头');
    tap(HUD.ctx);assert(g.five.walk);tick(g);
    const [x,y]=plane(p),dx=x-pos[0],dy=y-pos[1];
    if(district==='ruins')assert(dy<0,'矿道出口实际应向上');
    for(const rad of angles){
      assert(dx*Math.cos(rad)+dy*Math.sin(rad)>0&&Math.abs(dx*Math.sin(rad)-dy*Math.cos(rad))<1e-5,
        '箭头与实际位移相反 '+[district,a,b,dx,dy,rad]);directions++;
    }
  }
  console.log(district,'分区点选',checks,'箭头检查',directions,'手动绕行、选路、回补和全自动通过');
}
const holder={style:{setProperty(){}}},disk=new Map();
const env={district,capture:!!root,console,performance,Math,Date,assert,canvas:createCanvas,Path2D,window:{addEventListener(){}},setInterval(){},
  localStorage:{getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)},
  getComputedStyle:()=>env.window.innerHeight>env.window.innerWidth?{paddingTop:47,paddingBottom:34}:
    env.window.innerWidth===844?{paddingLeft:47,paddingRight:47,paddingBottom:21}:{},
  document:{querySelector:()=>holder,querySelectorAll(){return []},head:{insertAdjacentHTML(){}},
    createElement(tag){assert.equal(tag,'canvas');return createCanvas(1,1)}},
  save:(name,img)=>{if(root)fs.writeFileSync(path.join(root,name+'.png'),img.toBuffer('image/png'))}};
const js=raw.replace('/* party05-end */',()=> 'globalThis.test='+scenes.toString()+';globalThis.urls=twUrls[district];');
vm.createContext(env);
new vm.Script(js,{filename:file}).runInContext(env,{timeout:90000});
const image=key=>loadImage(fs.readFileSync(path.resolve(path.dirname(file),env.urls[key])));
const keys=district==='ruins'?Array.from({length:17},(_,i)=>i):[0,1,2,3,4,5,6,7,'roads'];
Promise.all(['atlas',...keys].map(image)).then(([atlas,...tiles])=>{
  env.atlas=atlas;env.tiles=tiles;
  new vm.Script('test()',{filename:file}).runInContext(env,{timeout:90000});
}).catch(e=>{console.error(e);process.exitCode=1});
