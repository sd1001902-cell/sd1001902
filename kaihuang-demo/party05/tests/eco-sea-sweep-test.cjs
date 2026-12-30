'use strict';
// node tests/eco-sea-sweep-test.cjs index.html
// 正式入口 + 制图数据。用无存档的小画布记录分片选择，不要求网络或真实角色。
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,'preview',file+'.js'),'utf8');
const {bankType}=require('../preview/xiong/bake.cjs');
const {edge,water}=vm.runInNewContext(read('xiong/habitat')+';({edge:xiongEdge,water:xiongWater})');
const {bank}=require('../preview/palace/fringe.cjs');
// 沿每段边界以原法线偏移测试不同大小的树，覆盖瀑布两角和贴岸树根。
let kept=0,replaced=0;
for(let i=0;i<edge.length;i++){
  const [x,y]=edge[i],[u,v]=edge[(i+1)%edge.length],t=i%3;
  for(let j=0;j<20;j++)for(const w of [26,45,67]){
    const [a,b]=bank(x+(u-x)*j/20,y+(v-y)*j/20,u-x,v-y,w,w*[350/260,347/280,344/358][t],.9,19);
    if(a<0||a>=1536||b<0||b>=1024)continue;
    const kind=bankType(t,a,b,w);
    if(kind>=4){replaced++;continue}
    kept++;assert.equal(kind,t);
    for(const k of [-1,0,1])assert(water(a+w*[.166,.13,.29][t]*k,b)>=0,'边缘树根没入水面 '+[a,b])
  }
}
assert(kept&&replaced);
for(const [x,y] of [[603,72],[647,122],[924,102],[1445,744]])assert(bankType(2,x,y,36)>=4);
console.log('凶水泽边缘候选',kept+replaced,'保留干岸树',kept,'换成水边岩石',replaced);

const palace=vm.runInNewContext([read('palace/habitat'),read('palace/relief'),
  '({walls:jadeWalls,decor:jadeDecor,solid:jadeBlocked})'].join('\n'));
let pairs=0;
for(const [x,y,w,h] of palace.walls){
  if(w<=h*1.7||h===10)continue;
  const lights=palace.decor.filter(p=>p.t===4&&p.y===y+h+1&&p.x>=x&&p.x<=x+w);
  assert.equal(lights.length,2);assert.equal(lights[0].warm,lights[1].warm);pairs++
}
for(const p of palace.decor.filter(p=>p.t===5||p.t===6)){
  assert(!palace.walls.some(([x,y,w,h])=>p.x>=x&&p.x<=x+w&&p.y>=y&&p.y<=y+h),'墙中树 '+[p.x,p.y])
}
assert(palace.solid(499,929)&&palace.decor.some(p=>p.t===7&&p.x===497&&p.y===939));
assert(pairs>0);console.log('玄宫横墙',pairs,'对灯色一致，西渠墙脚保留实心底座');

// 使用已经过 live/atlas.cjs 替换的正式绘制函数，确认共用块不重画，真缺图仍能降级。
const html=fs.readFileSync(process.argv[2]||path.join(root,'index.html'),'utf8');
const end=html.indexOf('return {plan,draw,load,atlas}'),start=html.lastIndexOf('const jadeLand=',end);
const ground=html.indexOf('function khAtlasGround('),tiles=html.indexOf('function khAtlasTiles(',ground);
assert(start>0&&end>start&&ground>0&&tiles>ground);
const program=html.slice(ground,tiles)+html.slice(start,html.indexOf('})();',end)+5)+'\n;jadeLand';
const calls=[],noop=()=>{};
const c={translate:noop,scale:noop,save:noop,restore:noop,stroke:noop,fill:noop,createImageData:()=>({data:[]}),
  getTransform:()=>({a:1}),drawImage(im,...args){if(im?.src)calls.push([im.src.split('?')[0],args.length])}};
const sets=[];
const land=vm.runInNewContext(program,{
  khAtlasTiles(sources){
    const group={near:noop,tiles:sources.map(src=>src&&{src,complete:true,naturalWidth:960})};
    sets.push(group);return group
  },
  Image:class{constructor(){this.naturalWidth=1600;this.naturalHeight=1120}},
  Path2D:class{rect(){} closePath(){}},document:{createElement:()=>({getContext:()=>c})},
  LW:160,LH:160,XSCALE:1,LIUBO_W:1600,LIUBO_H:1120,xiongEdge:[],
  liuboTide:t=>+(t===24),liuboWaves:noop,liuboUndertow:noop,liuboWetClip:noop,liuboDecor:noop
});
function frame(n,t){
  calls.length=0;land.draw(c,{t},-160*(n%10),-160*Math.floor(n/10),1,t);
  return calls.slice()
}
const id='art/atlas/liubo/';
let shared=0,high=0;
for(let n=0;n<70;n++){
  const low=[[id+n+'.webp',4]],name=id+'high-'+n+'.webp';
  assert.deepEqual(frame(n,0),low);
  if(fs.existsSync(path.join(root,name))){
    high++;assert.deepEqual(frame(n,24),[...low,[name,4]]);
    const im=sets[1].tiles[n];sets[1].tiles[n]=null;
    assert.deepEqual(frame(n,24),[...low,[id+'high.webp',8]],'缺失满潮专用图时仍须使用同潮位底图');
    sets[1].tiles[n]=im
  }else{
    shared++;assert.deepEqual(frame(n,24),low,'共用块不可被满潮缩略图覆盖 '+n)
  }
  assert.deepEqual(frame(n,0),low)
}
assert(shared&&high);
console.log('流波全图低潮、满潮、退潮，复用',shared,'块，独立',high,'块，模拟缺图回退通过');
