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
    render(g,1);drawHud(CX,g);
    for(let j=0;j<3;j++){
      const pending=Array.from(SCENE.tiles.panels.values()).filter(e=>e.img).map(e=>e.img.decode());
      if(!pending.length)break;
      await Promise.all(pending);render(g,1);drawHud(CX,g);
    }
    const tile=SCENE.tiles.panels.get(g.district)?.cv;
    assert(tile&&tile.width>=1400&&tile.height>800,'底图缺失 '+name);
    assert.equal(tile.getContext('2d').getImageData(tile.width>>1,tile.height>>1,1,1).data[3],255);
    assert(SCENE.tiles.panels.size<=6);
    save(name,CV);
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
