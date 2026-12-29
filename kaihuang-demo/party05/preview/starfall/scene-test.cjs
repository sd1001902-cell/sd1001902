'use strict';
// node preview/starfall/scene-test.cjs [--views]
// --views 从实际地表切片和实景排序代码生成分区巡检图，不启动战斗或读取角色。
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const file=n=>path.join(__dirname,n),read=n=>fs.readFileSync(file(n),'utf8');
const {verify,crops}=require('./scenery.cjs');
const habitat=read('habitat.js');
const {stands,feet,seat,field,rocks}=vm.compileFunction(habitat+
  '\nreturn {stands:tgStands,feet:tgFeet,seat:tgStoneSeat,field:tgField,rocks:tgRocks}')();
const min=verify({stands,feet,seat});
console.log('逐块支承面采样与画幅交叠检查通过',stands.length,'最小余量',min.toFixed(2));
// 门楼、雕像、火盆、灯龛、兽栏和矿道等来自地面原画，图层排序无法使重叠的底座合理。
const reserved=[
  [743,1617,880,1756],[1163,1617,1306,1756],[445,285,524,365],
  [632,283,717,369],[1830,1195,1910,1297],[1376,701,1425,898],
  [1640,701,1691,898],[81,1255,112,1320],[268,1255,298,1320],
  [787,126,1259,223],[662,1082,788,1416]
];
for(const [k,x,y,w,f] of stands){
  const [,,,W,H,a,b]=crops[k],h=H*w/W,u=x-w*(f?1-a:a),v=y-b*h;
  for(const [l,t,r,d] of reserved)
    assert.ok(u+w<=l||u>=r||v+h<=t||v>=d,'压到原画或桥面 '+k+' '+x+','+y);
  if(k!=='armillary'||y!==795)assert.ok(rocks.some(([X,Y])=>Y===y&&(X===x||k==='arch'&&Math.abs(X-x)<w*.33)),k+' 底座缺碰撞')
}
for(const [x,y] of [[775,1740],[812,1722],[1269,1740],[1234,1720]]){
  assert.ok(field(x,y,true)<0&&rocks.some(([a,b,w,h])=>((x-a)/w)**2+((y-b)/h)**2<1),'门楼前石狮和火盆缺少占地')
}
// 比较去掉桥面的陆地与导航。桥口的通行格不能比木板多伸出去一角。
for(const [x0,y0,x1,y1,l,t,r,b] of [[770,130,1280,220,791,134,1257,219],[660,1075,792,1444,676,1082,776,1420]]){
  for(let x=x0;x<=x1;x+=.5)for(let y=y0;y<=y1;y+=.5){
    if(field(x,y)>0||field(x,y,true)<=0)continue;
    assert.ok(x>=l&&x<=r&&y>=t&&y<=b,'未铺板的通行带 '+x+','+y)
  }
}
console.log('地标留白、桥口、石狮、火盆和景物碰撞通过');
if(process.argv.includes('--views'))views().catch(err=>{console.error(err);process.exitCode=1});
async function views(){
  const {createCanvas,loadImage,Image}=require('@napi-rs/canvas');
  await verifyPlates(createCanvas,loadImage);
  const dir=file('dist/inspection');fs.mkdirSync(dir,{recursive:true});
  const sprites=read('dist/land/stands.json');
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
    if(kind!=='maple'&&kind!=='ginkgo')continue;
    ox=320+(1024-x)*XSCALE*viewport.z;oy=200+(835-y)*XSCALE*viewport.z;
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
    ox=w/(2*ratio)+(1024-x)*XSCALE*z;oy=h/(2*ratio)+(835-y)*XSCALE*z;
    c.save();c.scale(ratio,ratio);
    for(let j=Math.max(0,Math.floor(t*6/1024));j<12&&j*1024<(t+h/scale)*6;j++)
      for(let i=Math.max(0,Math.floor(l*6/1024));i<12&&i*1024<(l+w/scale)*6;i++){
        const key=i+'-'+j;
        if(!cache.has(key))cache.set(key,await loadImage(file('dist/land/'+key+'.webp')));
        const edge=(a,b)=>Math.round((a*1024/6-b)*scale)/ratio;
        c.drawImage(cache.get(key),edge(i,l),edge(j,t),edge(i+1,l)-edge(i,l),edge(j+1,t)-edge(j,t));
        if(cache.size>16)cache.delete(cache.keys().next().value)
      }
    const list=[];tgScenery.queue(list);
    for(const [,,p] of list.sort((a,b)=>a[0]-b[0]))tgScenery.draw(c,{units:[]},p,z,0);
    c.restore()
  }
  const scenes=[
    ['west-lion',804,1695],['east-lion',1234,1695],['west-plaza',833,1834],['cliff',496,1702],
    ['plaza',1024,1800],['altar',192,1225],['bend',502,1440],['deck',724,1120],
    ['landing',758,1398],['gate',512,711],['nest',306,422],['pithead',545,340],
    ['bridge',888,186],['mine',880,470],['wall',1195,459],['river',1470,323],
    ['pen',1788,440],['steps',1542,770],['inn',1800,1272],['road',1619,1590],
    ['hall',1015,1108],['stair',1024,971],['seal',1024,802],['gorge',1268,966]
  ];
  const sheet=createCanvas(4*440,6*256),ctx=sheet.getContext('2d');
  for(const [index,[name,x,y]] of scenes.entries()){
    const out=createCanvas(1320,768);
    await view(x,y,index<4?5.8:7.2,1320,768,out);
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

// 对照原画的实体部位，检测淡化蒙版是否侵入门楼、灯柱、石狮与车轮。
async function verifyPlates(createCanvas,loadImage){
  const anchors={
   plaza:[[97,334,31,11],[1434,326,28,12],[196,310,16,8],[1335,293,13,8],[129,141,10,12],[1392,140,10,12]],
   mine:[[173,209,29,19]],steps:[[82,800,28,21],[1457,802,29,21],[150,86,13,5],[1383,83,16,5]],
   landing:[[319,253,35,31],[1187,139,14,11],[1433,280,19,13]],
   waystation:[[1372,283,24,11],[101,687,33,32]],
   altar:[[113,531,27,9],[1448,526,29,12]],
   roots:[[139,361,24,17]],fence:[[955,135,38,19]],
   bronze:[[1101,117,25,13]]
  };
  const plate=require('./plates.cjs'),load=name=>loadImage(file('art/'+name+'.webp'));
  const sat=n=>n<=0?0:n>=1?1:n*n*(3-2*n);
  const placements=[...['bake.cjs','south.cjs'].map(read).join('\n').matchAll(/await plate\('(.*?)',(\d+),(\d+),(\d+),(\d+)\)/g)];
  let count=0;
  const c=createCanvas(12,12).getContext('2d');
  for(const [,name,...p] of placements){
    c.drawImage=(pic,x0,y0,w,h)=>{
      const d=pic.getContext('2d').getImageData(0,0,pic.width,pic.height).data;
      if(['roots','fence','bronze'].includes(pic.feature)){
        const cx=pic.feature==='bronze'?1773:275;
        for(let k=0;k<d.length;k+=4){
          if(d[k+3]<128)continue;
          const x=x0+k/4%pic.width*w/pic.width,y=y0+Math.floor(k/4/pic.width)*h/pic.height;
          assert.ok(field(x,y,true)<0,pic.feature+' 摆件悬空 '+x+','+y);
          assert.ok(Math.hypot((x-cx)/205,(y-612)/155)>1,pic.feature+' 侵入首领走位区')
        }
      }
      for(const [x,y,rx,ry] of anchors[pic.feature]||[]){
        for(let j=y-ry;j<=y+ry;j++)for(let i=x-rx;i<=x+rx;i++){
          count++;
          assert.equal(d[(j*pic.width+i)*4+3],255,name+' 建筑出现虚影');
          assert.ok(field(x0+i/pic.width*w,y0+j/pic.height*h,true)<=0,name+' 超出地面')
        }
      }
    };
    await plate({c,load,createCanvas,field,sat},name,...p.map(Number))
  }
  assert.equal(placements.length,11);assert.equal(count,33183);
  console.log('固定地标支承面与不透明度通过',count,'像素')
}
