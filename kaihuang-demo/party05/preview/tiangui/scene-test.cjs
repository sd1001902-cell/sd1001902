'use strict';
// node preview/tiangui/scene-test.cjs [--views]
// --views 从实际地表切片和实景排序代码生成分区巡检图，不启动战斗或读取角色。
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const file=n=>path.join(__dirname,n),read=n=>fs.readFileSync(file(n),'utf8');
const {inspect}=require('./scenery.cjs');
const habitat=read('habitat.js');
const {stands,water,field,rocks}=vm.compileFunction(habitat+
  '\nreturn {stands:tgStands,water:tgWater,field:tgField,rocks:tgRocks}')();
console.log('陆上景物支承面检查通过',stands.length,'最小余量',inspect({stands,water,field}).toFixed(2));
for(const [kind,x,y,w,flip,a,b] of stands){
  for(const [u,v,h,r] of [[267,957,200,155],[1269,957,200,155],[768,220,215,150]]){
    assert.ok(Math.hypot((x-u)/(h+a+4),(y-v)/(r+b+4))>1,'压到首领机制场 '+[x,y])
  }
  assert.ok(!(x>1027&&x<1239&&y>324&&y<475),'北极天阶原画上叠放了物件 '+[x,y]);
  assert.ok(rocks.some(([u,v])=>x===u&&y===v),'缺少阻挡 '+[x,y])
}
for(let x=574;x<=962;x+=.5){
  for(let y=1180;y<=1244;y+=.5)assert.ok(field(x,y)<=0&&water(x,y)>0,'桥面越界');
}
console.log('首领走位区、天阶净空、悬链栈通过');
if(process.argv.includes('--views'))views().catch(err=>{console.error(err);process.exitCode=1});
async function views(){
  const {createCanvas,loadImage,Image}=require('@napi-rs/canvas');
  const dir=file('dist/inspection');fs.mkdirSync(dir,{recursive:true});
  const sprites=read('dist/full-land/stands.json');
  // 复用试玩的投影、贴图解码、按脚点排序与灯光，暂时隐藏人物与界面，方便逐块看底座。
  const code=habitat+'\n'+read('terrain.js').split('const tgArt=')[0]+
    read('scenery.js').replace("'@@TG_STANDS@@'",()=>sprites)+
    '\nreturn {tgScenery,tgXY,XSCALE}';
  const viewport={z:.9};
  let ox,oy;
  const W2S=(x,y)=>[x*viewport.z+ox,y*viewport.z*.62+oy];
  const {tgScenery,XSCALE}=vm.compileFunction(code,['Image','SX','SY','KY','unproj','VIEW','LW','LH','W2S','clamp'])(
    Image,0,0,.62,(x,y)=>({x,y:y/.62}),viewport,640,400,W2S,(n,a,b)=>Math.max(a,Math.min(n,b)));
  await Promise.all(tgScenery.ready);
  // 用游戏中的同一条绘制队列检查前景遮挡。主角在树后、树前、树侧时应有不同的可见度。
  let trees=0;
  for(const [kind,x,y] of stands){
    if(kind!==0&&kind!==10&&kind!==11)continue;
    ox=320+(768-x)*XSCALE*viewport.z;oy=200+(220-y)*XSCALE*viewport.z;
    const list=[];tgScenery.queue(list);
    const [depth,,p]=list.find(([,,p])=>Math.abs(W2S(p.x,p.y)[0]-320)<.01&&Math.abs(W2S(p.x,p.y)[1]-200)<.01);
    assert.equal(depth,p.y);assert.equal(p.kind,kind);
    function opacity(dx,dy){
      const player={alive:true,x:p.x+dx,y:p.y+dy,team:0};
      const c={globalAlpha:1,save(){},restore(){},translate(){},scale(){},drawImage(){}};
      tgScenery.draw(c,{player,units:[player]},p,viewport.z,0);
      return c.globalAlpha
    }
    assert.ok(opacity(0,-p.h*.55)<.4,kind+' 树冠挡住主角');
    assert.equal(opacity(0,p.h*.5),1);assert.equal(opacity(p.w,-p.h*.5),1);
    trees++
  }
  console.log('树前、树后、树侧可见度通过',trees,'棵');
  const cache=new Map();
  async function view(x,y,scale,w,h,out){
    const c=out.getContext('2d'),l=x-w/2/scale,t=y-h/2/scale;
    const z=viewport.z,ratio=scale/(XSCALE*z);
    ox=w/(2*ratio)+(768-x)*XSCALE*z;oy=h/(2*ratio)+(220-y)*XSCALE*z;
    c.save();c.scale(ratio,ratio);
    for(let j=Math.max(0,Math.floor(t*6/1024));j<12&&j*1024<(t+h/scale)*6;j++)
      for(let i=Math.max(0,Math.floor(l*6/1024));i<9&&i*1024<(l+w/scale)*6;i++){
        const key=i+'-'+j;
        if(!cache.has(key))cache.set(key,await loadImage(file('dist/full-land/'+key+'.webp')));
        const edge=(a,b)=>Math.round((a*1024/6-b)*scale)/ratio;
        c.drawImage(cache.get(key),edge(i,l),edge(j,t),edge(i+1,l)-edge(i,l),edge(j+1,t)-edge(j,t));
        if(cache.size>16)cache.delete(cache.keys().next().value)
      }
    const list=[];tgScenery.queue(list);
    for(const [,,p] of list.sort((a,b)=>a[0]-b[0]))tgScenery.draw(c,{units:[]},p,z,0);
    c.restore()
  }
  const scenes=[
    ["pier",692,1823],
    ["tusk",707,1597],
    ["wedge",383,1716],
    ["pass",1014,1563],
    ["shoal",1328,1476],
    ["rib",276,1433],
    ["pines",283,1299],
    ["gate",502,1186],
    ["deck",764,1196],
    ["east",991,1198],
    ["ice",229,903],
    ["crystals",359,828],
    ["jade",1402,871],
    ["jade-south",1269,1050],
    ["snow",657,659],
    ["ravine",870,576],
    ["dais",742,498],
    ["col",841,429],
    ["westerly",423,391],
    ["steps",1115,388],
    ["torch",1211,421],
    ["altar",768,73],
    ["wing",616,159],
    ["seal",768,230]
  ];
  const sheet=createCanvas(4*440,6*256),ctx=sheet.getContext('2d');
  for(const [index,[name,x,y]] of scenes.entries()){
    const out=createCanvas(1320,768);
    await view(x,y,index<4?5.8:6.5,1320,768,out);
    fs.writeFileSync(path.join(dir,name+'.jpg'),out.toBuffer('image/jpeg',94));
    ctx.drawImage(out,index%4*440,Math.floor(index/4)*256,440,256)
  }
  fs.writeFileSync(path.join(dir,'overview.jpg'),sheet.toBuffer('image/jpeg',93));
  for(let start=0;start<stands.length;start+=24){
    const rows=Math.ceil(Math.min(24,stands.length-start)/4);
    const sheet=createCanvas(1600,rows*280),g=sheet.getContext('2d');
    for(const [i,[kind,x,y,w]] of stands.slice(start,start+24).entries()){
      const out=createCanvas(400,280),scale=Math.min(6,224/w);
      await view(x,y-.43*w,scale,400,280,out);
      g.drawImage(out,i%4*400,Math.floor(i/4)*280)
    }
    fs.writeFileSync(path.join(dir,'feet-'+start+'.jpg'),sheet.toBuffer('image/jpeg',91))
  }
  console.log('已生成',scenes.length,'个近景和全部底座巡检图')
}
