'use strict';
// 正式入口的 WebP 逐区解码和实绘。可选参数 2 指定本地截图目录，不读写真实角色。
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {createCanvas,Path2D,Image:NativeImage,GlobalFonts}=require('@napi-rs/canvas');
const root=process.argv[3];
if(root)fs.mkdirSync(root,{recursive:true});
// 用实际发布目录的独立 WebP 模拟网页相对路径，缺图或指纹不一致立即失败。
function Image(){
  const img=new NativeImage(),set=Object.getOwnPropertyDescriptor(NativeImage.prototype,'src').set;
  Object.defineProperty(img,'src',{set(url){
    if(url.startsWith('data:image/webp;base64,'))return set.call(img,url);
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
  const ids=raidBosses('night'),m=RAID_MAP.night,hero=charStats(CH);
  assert.equal(m.zones.length,17);assert.equal(new Set(NT_PLATES.slice(1)).size,17);
  assert.equal(new Set(Object.values(CROWN_PLATE)).size,8);
  const fresh=(n,heroic=true,visit)=>newDungeon(hero,'night',48117,{heroic,done:ids.slice(0,n),ntVisit:visit});
  const move=(g,id,x,y)=>{
    const z=m.zones[id-1];ntMoveParty(g,m.regions[z.reg-1],[x??z.x,y??z.y]);
    ntDistrictTick(g,0);assert.equal(g.district,id);
  };
  const cast=(g)=>{const a=[];ntDistrictCast(g,a,()=>true);return a.map(row=>row[2].id)};
  const f=fresh(2),k=ntLifeFlags(f);
  move(f,4);
  assert(cast(f).includes('wine')&&cast(f).includes('knight')&&cast(f).includes('illusion'));
  k.rescued=k.tax=true;
  assert(cast(f).includes('clerk'));assert(ntDistrictRecord(f,CH));assert(!ntDistrictRecord(f,CH));
  const resumed=fresh(2,true,raidWeek(CH,true).ntVisit);
  assert(ntLifeFlags(resumed).tax&&ntLifeFlags(resumed).rescued);
  assert(!raidWeek(CH,false).ntVisit);assert(!ntLifeFlags(fresh(2,false)).tax);
  k.count=true;assert(!cast(f).includes('wine')&&!cast(f).includes('knight'));
  k.witch=true;assert(!cast(f).includes('illusion'));
  const follow=fresh(2);
  move(follow,10,480,960);
  const rear=follow.party.find(u=>u!==follow.player&&!CLS[u.cls].auto?.melee);
  rear.ai.goal={x:-6020,y:1090};rear.ai.dz=2;
  raidMapTick(follow,TICK);assert(!rear.ai.goal&&!rear.ai.dz);
  rear.x=rear.px=-245;rear.y=rear.py=602;
  const guard=follow.ntLife.groups.barracks[0];
  engage(follow,guard,follow.player);assert(guard.combat);
  for(let i=0;i<150&&rear.x<0;i++){
    rear.px=rear.x;rear.py=rear.y;botAI(follow,rear,TICK);
    rear.x+=rear.mx*6;rear.y+=rear.my*6;clampMap(follow,rear);
  }
  assert(rear.x>=0&&Math.abs(rear.y-960)<=197-rear.r,'开战时队尾须沿门洞入场');
  const east=newDungeon(hero,'night',2026,{heroic:true,done:[ids[0],ids[1],ids[4]]});
  assert(cast(east).includes('wine')&&!cast(east).includes('knight'));
  move(east,12,3060,1090);
  const car=ntWardAction(east);assert.equal(car.label,'随车走墓道');
  assert(car.run());assert.equal(east.district,13);assert(!raidFighting(east));
  for(const u of east.party)assert(east.ntLife.groups.crypt.every(e=>dist(e,u)>e.aggro));
  move(f,7,-3950,-1650);assert(ntWardAction(f).run());assert(!ntWardAction(f));
  k.vault=true;assert(ntDistrictRecord(f,CH));assert.equal(CH.khCourtRelics,7);
  const cellar=fresh(2);move(cellar,5,-1230,-1450);
  assert(!ntWardAction(cellar));
  for(const u of cellar.ntLife.groups.cellar)u.alive=false;
  ntLifeTick(cellar,TICK);assert(ntWardAction(cellar).run());assert.equal(cellar.district,6);
  assert(cellar.party.every(u=>u.x<-1400));
  const wk=raidWeek(CH,true);wk.done=ids.slice(0,2);
  const copy=JSON.parse(JSON.stringify(CH));
  assert.equal(raidWeek(copy,true).ntVisit.stele,true);
  copy.khHeroWeek.wk--;assert(!raidWeek(copy,true).ntVisit);assert.equal(copy.khCourtRelics,7);
  const previous=[0,0,1,2,2,2,3,3,3,4,4,5,5,5,6,6,7];
  SCREEN='play';PAUSED=false;CV=canvas(CSSW*2,CSSH*2);CX=CV.getContext('2d');
  async function draw(g,name){
    CAM.x=g.player.x;CAM.y=g.player.y-60;VIEW.z=.9;
    FX.banner=null;FX.shake=0;HUD.mapBig=false;NOW=g.t;FDT=.05;
    assert(g.crown,'默认入口未启用王庭新战场');
    // 首次绘制触发实景资源加载。逐批等待解码，包含图片到达后才请求的附属材质。
    const drawn=new Set(),decoded=new Set(),drawImage=CX.drawImage;
    CX.drawImage=function(img,...args){drawn.add(img);return drawImage.call(this,img,...args)};
    try{
      for(let j=0;j<5;j++){
        drawn.clear();render(g,1);drawHud(CX,g);
        const pending=Object.values(khVistaBooks.get(g)).filter(p=>!decoded.has(p.img));
        if(!pending.length)break;
        await Promise.all(pending.map(async p=>{await p.img.decode();decoded.add(p.img)}));
      }
    }finally{CX.drawImage=drawImage}
    const S=SCENE.tiles,id=g.district,book=khVistaBooks.get(g);
    for(const [key,{img,retry}] of Object.entries(book)){
      assert(!retry&&decoded.has(img)&&img.complete&&img.naturalWidth>=1254&&img.naturalHeight>=621,
        name+' 实景未解码或尺寸错误 '+key);
    }
    // 街区优先用独立画幅，四宫格作后备。桥和龙巢单独绘制，马厩另有水面与跑道合成层。
    function painted(img,what){
      assert(img&&drawn.has(img),name+' 未实际绘制 '+what);
      if(img.getContext)assert.equal(img.getContext('2d').getImageData(img.width>>1,img.height>>1,1,1).data[3],255,name+' 底图中心透明');
    }
    // 整幅实景把镜头盖满时，底下那层街区不画（2027-01-01 省电）。露出一条的照旧要画。
    const Z=VIEW.z,vw=LW/2/Z+3,vh=LH/2/(Z*KY)+4,gap=crownGap(g,CAM.x-vw,CAM.y-vh,CAM.x+vw,CAM.y+vh);
    if(gap&&gap[0]>=gap[1])assert(CROWN_PLATE[id],name+' 没有实景却省了街区');
    else if(id!==2&&id!==17)painted(S.streets.get(id)?.cv,'街区');
    if(CROWN_PLATE[id])painted(crownSheets.get(book[CROWN_PLATE[id]]?.img),CROWN_PLATE[id]);
    if(id===11)painted(S.yard,'演武场');
    if(id===17){
      painted(book.sky?.img,'穹顶天际');
      if(name!=='open')painted(book[name==='dawn'?'dome':'citadel']?.img,'穹顶地面');
    }
    assert(S.streets.size<=6);
    assert.equal(CX.getImageData(CV.width>>1,CV.height>>1,1,1).data[3],255);
    save(name,CV);
    if(name===String(id).padStart(2,'0')&&[1,5,7,8,10,12,15].includes(id)){
      // 街区原画未到或解码失败。逐帧检查等待时没有重复贴片，回退后只画一张完整街区。
      const sheet=Math.ceil(id/4),page=book[sheet],z=m.zones[id-1],drawn=[];
      const draw=()=>ntSpireGround(CX,g,S,z.x-90,z.y-90,z.x+90,z.y+90);
      const key=NT_SPIRE_PANELS[id][0],full=book[key],low=FX.low;
      try{
        const hit=S.streets.get(id);
        assert.equal(hit.img,full.img);
        assert(hit.cv.width>=1200&&hit.cv.height>=660,z.n+' 未取到完整地面');
        FX.low=!low;draw();FX.low=low;draw();
        assert.equal(S.streets.get(id),hit,'切换画质应复用原尺寸地面');
        book[key]={img:{complete:false},retry:NOW+15};
        draw();assert.equal(S.streets.get(id).img,page.img,'独立画幅失败时应使用分区图集');
        book[sheet]={img:{complete:false}};
        CX.drawImage=function(img,...args){drawn.push([img,...args]);return drawImage.call(this,img,...args)};
        draw();assert(!drawn.some(v=>v[0]===S.streets.get(id)?.cv),'等待时不应重复贴地砖');
        book[sheet].retry=NOW+15;
        ntRelicArt(S,id);const plate=S.panels.get(id);await plate.decode();
        drawn.length=0;draw();
        const fallback=drawn.filter(v=>v[0]===plate&&v.at(-2)>2); // 花园喷泉只取 2×2 的局部纹理。
        assert.equal(fallback.length,1,z.n+' 回退原画绘制次数');
        assert.equal(fallback[0][7],z.w);assert.equal(fallback[0][8],1920);
      }finally{CX.drawImage=drawImage;FX.low=low;book[sheet]=page;book[key]=full}
      draw();assert.equal(S.streets.get(id).img,full.img,'恢复独立画幅后不能沿用旧缓存');
    }
  }
  for(const z of m.zones){
    resetPlay();G=fresh(previous[z.id-1],true,{rescued:true});
    G.t=11;move(G,z.id,z.x-(z.id===7?315:160),z.y+65);
    G.bar=CH.bar;khMountSync(G,CH);hudLayout();G.ev.length=0;afterStage();hudMeta();
    HUD.joyTip=0;khBeginControls();assert.equal(G.stage.n,z.n);
    await draw(G,String(z.id).padStart(2,'0'));
    if(z.id===1){move(G,1,...m.entry);await draw(G,'entry')}
    if(z.id===4){move(G,4,-875,1130);await draw(G,'market')}
    if(z.id===16){move(G,16,3420,-960);await draw(G,'closed')}
    if(z.id===17){
      move(G,17,4200,-960);await draw(G,'open');
      move(G,17,5750,-960);G.bossU[0].alive=false;
      ntLifeTick(G,TICK);ntDistrictTick(G,TICK);G.t+=1.5;
      assert(ntLifeFlags(G).dragon&&G.ntMorning!=null);await draw(G,'dawn');
    }
  }
  return '17 区地形解码、镜头、商队、后厨、运棺车、旧藏、周重置和破晓通过';
}
const env={Math,Date,assert,canvas:createCanvas,Path2D,Image,window:{addEventListener(){}},setInterval(){},
  document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}},createElement(tag){assert.equal(tag,'canvas');return createCanvas(1,1)}},
  save:(name,img)=>{if(root)fs.writeFileSync(require('node:path').join(root,name+'.png'),img.toBuffer('image/png'))}};
const js=raw.replace('/* party05-end */',()=> 'globalThis.test='+run.toString()+';');
new vm.Script(js+'\ntest();',{filename:'index.html'}).runInNewContext(env,{timeout:90000}).then(console.log).catch(e=>{console.error(e.stack);process.exitCode=1});
