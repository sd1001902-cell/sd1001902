'use strict';
// 正式入口的 WebP 逐区解码和实绘。可选参数 2 指定本地截图目录，不读写真实角色。
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
// 一次加载一个副本，子进程结束后归还原生画布和字体占用。
const district=process.env.KH_TEST_AREA;
if(!district){
  const {execFileSync}=require('node:child_process');
  const ids=['youdu','tianqing','ruins','xiong','xuangong','liubo','tiangui'];
  let count=0;
  for(const id of ids){
    const n=execFileSync(process.execPath,[__filename,...process.argv.slice(2)],
      {env:{...process.env,KH_TEST_AREA:id},encoding:'utf8'});
    count+=Number(n);
  }
  assert.equal(count,90);
  console.log('两团本、五个普通本共 90 张地形，另附正式五图 68 处地标实绘与指纹校验通过');
  process.exit(0);
}
const {createCanvas,Path2D,Image:NativeImage,GlobalFonts,loadImage}=require('@napi-rs/canvas');
const root=process.argv[3];
if(root)fs.mkdirSync(root,{recursive:true});
// 用实际发布目录的独立 WebP 模拟网页相对路径，缺图或指纹不一致立即失败。
const plates=new Set(JSON.parse(fs.readFileSync(require('node:path').join(require('node:path').dirname(process.argv[2]||'index.html'),'sw.js'),'utf8').match(/PLATES = new Set\((\[.*?\])\.map/)[1]));
function Image(){
  const img=new NativeImage(),set=Object.getOwnPropertyDescriptor(NativeImage.prototype,'src').set;
  Object.defineProperty(img,'src',{set(url){
    // 人物和首领可使用随入口打包的内嵌 WebP，地图仍须核对发布文件哈希。
    if(url.startsWith('data:image/webp;base64,'))return set.call(img,url);
    if(/^(?:art|preview)\/[a-z0-9_/-]+\.(?:webp|png)\?v=[\da-f]{12}$/.test(url)){
      const [file,tag]=url.split('?v='),path=require('node:path');
      const bytes=fs.readFileSync(path.join(path.dirname(process.argv[2]||'index.html'),file));
      assert.equal(tag,require('node:crypto').createHash('sha256').update(bytes).digest('hex').slice(0,12));
      assert(plates.has(url),url+' 缺少离线指纹');
      if(file.endsWith('.png')){
        // 此版本原生画布会把带 caBX 元数据的 PNG 误判为 SVG。测试时无损解码并复核像素。
        const {PNG}=require('pngjs'),raw=PNG.sync.read(bytes),decoded=PNG.sync.write(raw);
        assert(PNG.sync.read(decoded).data.equals(raw.data));
        return set.call(img,decoded)
      }
      return set.call(img,bytes)
    }
    assert.match(url,/^maps\/[0-9a-f]{20}\.webp$/);
    const data=fs.readFileSync(require('node:path').join(require('node:path').dirname(process.argv[2]||'index.html'),url));
    assert(url.includes(require('node:crypto').createHash('sha256').update(data).digest('hex').slice(0,20)));
    set.call(img,'data:image/webp;base64,'+data.toString('base64'));
  }});
  return img;
}
for(const file of ['NotoSansCJK-Regular','NotoSansCJK-Bold']){
  const path='/usr/share/fonts/opentype/noto/'+file+'.ttc';
  if(fs.existsSync(path))GlobalFonts.registerFromPath(path,'Noto Sans SC');
}
const raw=fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
async function run(){
  SND_ON=false;SAVE.set.impact=1;SAVE.set.snd=0;
  initGlow();bakeVignette();
  window.innerWidth=CSSW=844;window.innerHeight=CSSH=390;ROT=false;
  LW=CSSW/.975;LH=400;PXS=1.95;SAFE.l=44;SAFE.b=21;
  CH=newChar('seal','human','mage','巡访者');CH.lv=40;lvLearn(CH);SAVE.chars=[CH];SAVE.cur=0;
  SCREEN='play';PAUSED=false;CV=canvas(CSSW*2,CSSH*2);CX=CV.getContext('2d');
  const unique=new Set(),roomsSeen=new Set();
  function prepare(id,ks=false,i=0){
    resetPlay();G=newDungeon(charStats(CH),id,45119,ks?{ks:{lv:2,aff:['taotie']}}:{heroic:true,done:[]});
    if(ks&&i){G.five.done=i;setupStage(G,i)}
    G.bar=CH.bar;khMountSync(G,CH);hudLayout();G.ev.length=0;afterStage();hudMeta();
    HUD.joyTip=0;khBeginControls();G.t=5;
  }
  async function draw(id,x,y,name){
    const g=G,cache=()=>g.big?SCENE.tiles.panels:SCENE.g.panels;
    CAM.x=x;CAM.y=y-62;VIEW.z=.9;
    FX.banner=null;FX.shake=0;HUD.mapBig=false;NOW=g.t;FDT=.05;
    if(g.map?.cragWays){
      // 校验分区独图、四联图后备和同位置画质恢复。只等当前区域需要的图片。
      const z=g.map.zones[id-1],bank=KH_VISTA_MATERIALS[g.dgId],key='plate'+id;
      assert(z&&bank[z.reg]&&bank[key]&&G.district===z.id);
      assert.match(bank[key],/^maps\/[0-9a-f]{20}\.webp$/);
      for(const k of [key,z.reg,'props','void','atlas'])khVistaPic(g,k);
      const pages=khVistaBooks.get(g);
      await Promise.all([key,z.reg,'props','void','atlas'].map(k=>pages[k].img.decode()));
      const im=khVistaPic(g,key),src=khCragSource(g,z);
      assert.equal(src.img,im);
      assert(src.sw>=(id>12?1700:1200)&&src.sh-src.cut>410);
      assert.equal(khCragSource(g,z,true).img,im);
      const raw=khVistaRoom;let drawn=false;
      khVistaRoom=(c,scene,zone,pal,source,...params)=>{
        if(zone.id===id){assert.equal(source.img,im);assert.equal(source.sx,0);drawn=true}
        return raw(c,scene,zone,pal,source,...params)
      };
      try{render(g,1);drawHud(CX,g)}finally{khVistaRoom=raw}
      assert(drawn,'未实绘 '+id);
      const cache=SCENE.tiles.vista,plate=cache.get(id);
      assert(plate.cv.width>=src.sw&&plate.cv.height>=src.sh-src.cut);
      assert(cache.size<=6);
      if(!roomsSeen.has(id)){
        const low=FX.low,page=pages[key];
        pages[key]={img:{complete:true,naturalWidth:0},retry:NOW+15};
        const backup=khCragSource(g,z);
        assert.equal(backup.img,pages[z.reg].img);
        assert.equal(backup.sx,((id-1)%2)*backup.img.naturalWidth/2+4);
        assert.equal(backup.sy,(((id-1)%4)>>1)*backup.img.naturalHeight/2+4);
        assert.equal(backup.sw,760);
        FX.low=true;render(g,1);
        assert.equal(cache.get(id).img,backup.img);assert.equal(plate.cv.width,1);
        pages[key]=page;render(g,1);
        const restored=cache.get(id);
        assert.equal(restored.img,im);
        FX.low=low;render(g,1);drawHud(CX,g);
        assert.equal(cache.get(id),restored);
        assert(restored.cv.width>=src.sw);
      }
      for(const dx of [-100,0,100])for(const dy of [-80,0,80])
        assert.equal(CX.getImageData(CV.width/2+dx,CV.height/2+dy,1,1).data[3],255);
      unique.add(bank[key]);roomsSeen.add(id);
      save(g.dgId+'-'+(name||String(id).padStart(2,'0')),CV);return
    }
    render(g,1);drawHud(CX,g);
    for(let j=0;j<3;j++){
      const pending=Array.from(cache().values()).filter(e=>e.img).map(e=>e.img.decode());
      if(!pending.length)break;
      await Promise.all(pending);render(g,1);drawHud(CX,g);
    }
    const cv=cache().get(id)?.cv;
    assert(cv&&cv.width>=550&&cv.height>=400,'分区图片未解码 '+g.dgId+' '+id);
    assert.equal(cv.getContext('2d').getImageData(cv.width>>1,cv.height>>1,1,1).data[3],255);
    assert(cache().size<=(g.big?9:7));
    unique.add(KH_LAND_PLATES[g.dgId][id]);
    save(g.dgId+'-'+(name||String(id).padStart(2,'0')),CV);
  }
  function move(x,y){
    const dx=x-G.player.x,dy=y-G.player.y;
    for(const u of G.party){u.x=u.px=u.x+dx;u.y=u.py=u.y+dy}
    if(G.khLand)khLandDistrict(G,true);
  }
  if(district==='youdu'){
    prepare(district);assert(G.ydRaid&&G.map===YD_MAP);
    assert.equal(new Set(Object.values(ydUrls)).size,22);
    // 正式加载器发起请求，用上面的本地 Image 适配器校验 WebP 指纹。
    await Promise.all(Array.from(ydPending.values(),img=>img.decode()));
    assert.equal(ydPending.size,0);
    for(const key of Object.keys(ydUrls))assert(ydArt[key]?.naturalWidth>0,'未解码 '+key);
    for(let r=1;r<=4;r++)G.gates[r]=true;
    function prisonShot(name){
      CAM.x=G.player.x;CAM.y=G.player.y-62;VIEW.z=.9;
      FX.banner=null;FX.shake=0;HUD.mapBig=false;NOW=G.t;FDT=.05;
      render(G,1);drawHud(CX,G);
      assert(ydRoomCache.size<=5&&ydTiles.size<=16,'幽都狱贴图缓存越界');
      save('youdu-'+name,CV);
    }
    // 鸦台、运鼎长廊晚到时，路口嵌饰可以暂缺，远处的桥面、木板和车辙必须保持原样。
    function roadPatch(road){
      const x=(road.x+road.X)/2,y=(road.y+road.Y)/2;
      const c=canvas(96,64).getContext('2d');
      c.setTransform(1,0,0,KY,48-x,32-y*KY);
      ydLayRoads(c,x-48,y-32/KY,x+48,y+32/KY,[road],[]);
      return c.getImageData(0,0,96,64).data;
    }
    const changedRoads=[];
    for(const [missing,starts] of [['raven',['wind','ridge','blind','rope']],['caravan',['eastCart','rib']]]){
      const img=ydArt[missing],roads=starts.map(a=>ydWays.find(w=>w.a===a));
      // 两次都从冷缓存开始，避免已烘焙的铜箅掩盖对未解码图片的引用。
      ydRoadStamps.clear();
      let waiting;
      try{
        delete ydArt[missing];
        waiting=roads.map(roadPatch);
      }finally{
        ydArt[missing]=img;
        ydRoadStamps.clear();
      }
      for(const [i,road] of roads.entries()){
        const ready=roadPatch(road),name=road.a+' → '+road.b;
        assert(ready.every((v,j)=>j%4!==3||v>0),name+' 路心未铺满');
        if(!ready.every((v,j)=>waiting[i][j]===v))changedRoads.push(missing+' / '+name);
      }
      ydRoadStamps.clear();
    }
    assert.equal(changedRoads.length,0,'装饰贴图晚到改变了非路口桥面 '+changedRoads.join('、'));
    for(const k of ['slate','dust','pen','winch','post','workshop','store','plague','hall','banquet']){
      assert(ydArt[k].naturalWidth>=1400&&ydArt[k].naturalHeight>=700,'地面像素不足 '+k);
    }
    prisonShot('entry');
    for(const [i,h] of ydRooms.entries()){
      move(h.x,h.y);raidMapTick(G,TICK);
      assert.equal(G.stage.n,h.n);
      prisonShot(String(i+1).padStart(2,'0'));
      const cv=ydRoomCache.get(h.key)?.cv;
      assert(cv&&cv.width>=550&&cv.height>=400,'房间没有使用素材 '+h.key);
      // 房间分层素材允许羽化，最终合成的地面在房间中心和四周均须不透明。
      for(const dx of [-140,0,140])for(const dy of [-120,0,120]){
        const x=h.x+dx,y=(h.y+dy)*KY,i=Math.floor(x/640),j=Math.floor(y/448);
        // 侧光合成后缓存键带有光照掩码。遍历同一地块的实际绘制版本。
        const base=i+','+j;
        const tile=[...ydTiles].reverse().find(([key])=>key===base||key.startsWith(base+':'))?.[1];assert(tile,'缺地面图块 '+h.key);
        const rgba=tile.getContext('2d').getImageData((x-i*640+2)*1.25,(y-j*448+2)*1.25,1,1).data;
        assert.equal(rgba[3],255,h.key+' 地面漏底');
      }
      unique.add(ydUrls[h.key]);
      const s=RAID_MAP.youdu.spots.find(s=>s.id===i+1);
      if(!s)continue;
      // 前三处由清守军触发。面具生效后粮仓已撤兵，仍要亲自斩断粮索。
      const flag=ydVisitFlags[s.key];assert(!G[flag]);prisonShot(s.key);
      for(const k of s.guards)for(const u of G.ydElites.groups[k])u.alive=false;
      raidMapTick(G,TICK);
      if(s.key==='supply'){
        raidCtx();assert.equal(HUD.ctxOn?.s,s.label);HUD.ctxOn.fn();
      }
      assert(G[flag]);assert(G.ydElites.groups[s.withdraw].every(u=>!u.alive));
      prisonShot(s.key+'-done');
    }
    resetPlay();
    assert(!ydRoomCache.size&&!ydTiles.size&&!ydPending.size&&!Object.keys(ydArt).length,'退本仍持有贴图');
  }
  for(const dg of ['tianqing']){
    if(dg!==district)continue;
    prepare(dg);
    await draw(1,G.player.x,G.player.y,'entry');
    for(const z of G.map.zones){
      move(z.x-99,z.y-36);assert.equal(G.district,z.id);
      await draw(z.id,G.player.x,G.player.y);
      const s=z.spot;
      if(s){
        for(const v of s.guards)for(const u of G.khLand.groups[v]||[])u.alive=false;
        for(let j=1;j<z.reg;j++)G.gates[j]=true;
        move(s.x+115,s.y+8);await draw(z.id,G.player.x,G.player.y,s.key);
        raidCtx();assert.equal(HUD.ctxOn?.s,s.label);HUD.ctxOn.fn();assert(khLandFlags(G)[s.key]);
        if(s.withdraw)assert(!G.khLand.groups[s.withdraw]);
        await draw(z.id,G.player.x,G.player.y,s.key+'-done');
      }
    }
  }
  if(district==='tianqing')assert.equal(roomsSeen.size,16);
  for(const dg of KS_DG){
    if(dg!==district)continue;
    // 普通五人本继续使用连续长图，校验原有区域不变。
    resetPlay();await twLoadArt(dg);
    assert.equal(twArtId,dg);assert(twAtlasArt?.naturalWidth>0);
    for(const url of Object.values(twUrls[dg]))unique.add(url);
    const g=G=newDungeon(charStats(CH),dg,45119,{});
    g.bar=CH.bar;khMountSync(g,CH);hudLayout();g.ev.length=0;afterStage();hudMeta();khBeginControls();
    assert(g.tw);
    const pins=rooms.map(r=>r.at);
    for(const [i,pos] of pins.entries()){
      const q=unproj(pos[0],pos[1]);move(q.x,q.y);
      CAM.x=q.x;CAM.y=q.y-62;VIEW.z=.9;
      FX.banner=null;FX.shake=0;HUD.mapBig=false;NOW=g.t;FDT=.05;
      render(g,1);drawHud(CX,g);
      assert.equal(CX.getImageData(CV.width/2,CV.height/2,1,1).data[3],255);
      save(dg+'-'+i,CV);
    }
    assert(pins.length>=8);twReleaseArt();assert(!twArtId&&!twAtlasArt&&!twRealmArt);
    resetPlay();
    const a=G=newDungeon(charStats(CH),dg,45119,{ks:{lv:2,aff:['taotie']}});
    a.bar=CH.bar;khMountSync(a,CH);hudLayout();a.ev.length=0;afterStage();hudMeta();khBeginControls();
    const map=khAtlas(a);
    assert.ok(map&&map.load&&map.front);assert.equal(rooms.length,dg==='xuangong'?12:14);
    await map.load();
    for(const [i,r] of rooms.entries()){
      const p=unproj(...r.at);move(p.x,p.y);
      CAM.x=p.x;CAM.y=p.y-62;VIEW.z=.9;
      FX.banner=null;FX.shake=0;HUD.mapBig=false;NOW=a.t;FDT=.05;
      render(a,1);await flush();render(a,1);drawHud(CX,a);
      assert.equal(CX.getImageData(CV.width/2,CV.height/2,1,1).data[3],255);
      save('live-'+dg+'-'+i,CV)
    }
    resetPlay();assert(!khAtlas(a))
  }
  assert.equal(unique.size,['youdu','tianqing'].includes(district)?16:district==='ruins'?18:10);
  return unique.size;
}
// 与浏览器一致，让桥面反复切片时读取静态位图，避免每个切片复制一次原生离屏画布。
const env={district,Math,Date,assert,canvas:createCanvas,Path2D,Image,HTMLCanvasElement:class{},flush:()=>new Promise(r=>setTimeout(r,25)),
  createImageBitmap:c=>loadImage(c.toBuffer('image/png')),window:{addEventListener(){}},setInterval(){},
  document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}},createElement(tag){assert.equal(tag,'canvas');return createCanvas(1,1)}},
  save:(name,img)=>{if(root)fs.writeFileSync(require('node:path').join(root,name+'.png'),img.toBuffer('image/png'))}};
const js=raw.replace('/* party05-end */',()=> 'globalThis.test='+run.toString()+';');
new vm.Script(js+'\ntest();',{filename:'index.html'}).runInNewContext(env,{timeout:90000}).then(console.log).catch(e=>{console.error(e.stack);process.exitCode=1});
