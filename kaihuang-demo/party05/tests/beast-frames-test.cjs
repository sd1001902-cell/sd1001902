'use strict';
// 野外小怪的小图：node tests/beast-frames-test.cjs [index.html] [--write]
// 一、每种怪每个动作每一格都不超出边框表。改过画稿以后加 --write 重新量一遍，写回 src/art/beasts/bounds.js，再构建。
// 二、贴小图和照原画法现画，站着不动时逐点比，差别只许在像素对齐的那半个点以内。
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const {fileURLToPath,pathToFileURL}=require('node:url');
const C=require('@napi-rs/canvas');
const html=path.resolve(process.argv[2]||path.join(__dirname,'../index.html')),root=path.dirname(html);
const write=process.argv.includes('--write');
const queue=[],loaded=new Set(),failures=[];let imageRequests=0;
const nativeSrc=Object.getOwnPropertyDescriptor(C.Image.prototype,'src');
function Image(...args){
  const img=new C.Image(...args); let source;
  Object.defineProperty(img,'src',{get(){return source},set(url){
    if(!url)return;
    source=String(url);imageRequests++;
    const file=new URL(source,pathToFileURL(html));
    let data;
    if(file.protocol==='data:'&&/^data:image\//i.test(source))data=source;
    else{
      const local=fileURLToPath(file);
      const relative=path.relative(root,local);
      assert(!relative.startsWith('..')&&!path.isAbsolute(relative),'External image outside party05');
      loaded.add(relative);data=fs.readFileSync(local);
    }
    nativeSrc.set.call(img,data);
    queue.push(img.decode().catch(err=>{failures.push(String(err))}));
  }});return img;
}
Image.prototype=C.Image.prototype;
async function drain(){
  while(queue.length)await Promise.all(queue.splice(0));
  await new Promise(done=>setImmediate(done));if(queue.length)await drain();
  assert.equal(failures.length,0,'Image decode failed '+failures.join(','));
}
const raw=fs.readFileSync(html,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(raw,'Missing party05-end marker');
const math=Object.create(Math);let seed=151;
math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const document={querySelectorAll(){return []},head:{insertAdjacentHTML(){}},createElement(tag){if(tag==='img')return new Image();assert.equal(tag,'canvas');return C.createCanvas(1,1)}};
const env={Image,HTMLImageElement:Image,document,Path2D:C.Path2D,DOMMatrix:C.DOMMatrix,ImageData:C.ImageData,
 console,Math:math,Date:class extends Date{static now(){return 1788015100000}},performance:{now:()=>0},
 window:{addEventListener(){},Image,document},setInterval(){},URL,atob,btoa};

function install(){
  initGlow();bakeVignette();SCREEN='play';
  const list=()=>Object.keys(MOB).filter(id=>{const v=khBeastMotion.pick({mob:id});return v&&!MOB[id].boss&&['main','land','humans','tide','folk','wild'].includes(v.team)});
  const ACTS=['idle','move','attack','death'];
  return {loaded:khBeastArt.loaded,get list(){return list()},
    span(id){const v=khBeastMotion.pick({mob:id});return ACTS.map(a=>khBeastMotion.cell(v,a,0)[1]+(a==='attack'||a==='death'?1:0))},
    boxes:id=>khBeastMotion.box?.(id),
    // 直接画一格，脚点在 (ox,oy)
    paint(cv,id,k,a,p,ox,oy){
      const v=khBeastMotion.pick({mob:id}),g=cv.getContext('2d');
      g.resetTransform();g.clearRect(0,0,cv.width,cv.height);
      khBeastMotion.paint(g,v,ox,oy,k*v.scale,1,a,p)
    },
    // 同一只怪走 drawUnit，新旧两种画法各一张
    pair(cv,id,act,at,dir,mv,walk,t,plain){
      VIEW.z=.85;PXS=2;LW=300;LH=200;NOW=t;CX=cv.getContext('2d');
      Object.assign(CAM,{x:0,y:(LH/2-140)/(VIEW.z*KY),sx:0,sy:0});RS.clear();LIGHTS.length=0;
      G={state:'play',kind:plain?'none':'field',t,units:[],byId:{},nid:1,rnd:Math.random,party:[]};
      const u=mkMob(G,id,10,0,0,{face:dir<0?PI:0});Object.assign(u,{act,actT:at,walk,moving:mv,px:0,py:0,face:dir<0?PI:0});
      G.player=mkUnit(G,{fac:'seal',race:'human',cls:'warrior',name:'甲',lv:1,eq:{},face:0,team:0,kind:'pc'});
      const r=rs(u);r.a=u.face;r.dir=dir;r.mv=mv?1:0;
      const g=CX;g.resetTransform();g.clearRect(0,0,cv.width,cv.height);g.setTransform(PXS,0,0,PXS,0,0);g.lineJoin=g.lineCap='round';
      drawUnit(g,G,u,0,t,1e-6,null);return khBeastMotion.room[1]
    }}
}
new vm.Script(raw.replace('/* party05-end */',()=>'globalThis.install='+install.toString()+';'),{filename:'05.js'}).runInNewContext(env,{timeout:30000});
const api=env.install(),ACTS=['idle','move','attack','death'];
const K=1.25,W=440,H=330,OX=220,OY=240;
function box(cv){
  const d=cv.getContext('2d').getImageData(0,0,W,H).data;let l=W,t=H,r=-1,b=-1;
  for(let y=0,i=3;y<H;y++)for(let x=0;x<W;x++,i+=4)if(d[i]>3){if(x<l)l=x;if(x>r)r=x;if(y<t)t=y;b=y}
  assert(l>0&&t>0&&r<W-1&&b<H-1,'画出画布');return [(l-OX)/K,(t-OY)/K,(r+1-OX)/K,(b+1-OY)/K]
}
async function main(){
  await drain();assert(await api.loaded,'画稿加载失败');
  const table={},only=process.env.ONLY?.split(',');let area=0;
  for(const id of api.list){
    if(only&&!only.includes(id))continue;
    const n=api.span(id),cv=C.createCanvas(W,H);
    table[id]=ACTS.map((a,k)=>{
      const m=[1e9,1e9,-1e9,-1e9],last=k>1?n[k]-1:n[k];
      for(let i=0;i<n[k];i++){
        api.paint(cv,id,K,a,i/last,OX,OY);const q=box(cv);
        m[0]=Math.min(m[0],q[0]);m[1]=Math.min(m[1],q[1]);m[2]=Math.max(m[2],q[2]);m[3]=Math.max(m[3],q[3])
      }
      area+=n[k]*(m[2]-m[0])*(m[3]-m[1]);
      return [Math.floor(m[0])-1,Math.floor(m[1])-1,Math.ceil(m[2])+1,Math.ceil(m[3])+1]
    });
    await new Promise(ok=>setImmediate(ok));      // 让画布内存有机会收走
    if(!write){
      const have=api.boxes(id);assert(have,id+' 没有边框，跑一次 --write');
      table[id].forEach((q,k)=>assert(have[k][0]<=q[0]+1&&have[k][1]<=q[1]+1&&have[k][2]>=q[2]-1&&have[k][3]>=q[3]-1,id+' '+ACTS[k]+' 超出边框 '+q+' / '+have[k]))
    }
  }
  const count=Object.keys(table).length;
  if(write){
    const out=path.join(root,'src/art/beasts/bounds.js');
    fs.writeFileSync(out,'  // 小怪每个动作画到多宽多高：待机、走路、出招、倒下各 [左,上,右,下]，脚点为零，一倍镜头。由 tests/beast-frames-test.cjs --write 量出，别手改。\n  const bounds={\n'+
      Object.entries(table).map(([id,q])=>'    '+id+':'+JSON.stringify(q)).join(',\n')+'\n  };\n');
    console.log('写好 '+count+' 种，平均每种 '+Math.round(area/count*(.85*2)**2/1e4)/100+' 百万点');return
  }
  // 站着、走、出招、朝左朝右，各比一回
  const a=C.createCanvas(600,400),b=C.createCanvas(600,400);let worst=0,at='';
  for(const id of api.list){
    if(only&&!only.includes(id))continue;
    for(const [act,time,dir,mv,walk] of [['',0,1,0,0],['',0,-1,0,0],['',0,1,1,1.7],['atk',.22,-1,0,0]]){
      api.pair(a,id,act,time,dir,mv,walk,3,true);
      const n=api.pair(b,id,act,time,dir,mv,walk,3,false);assert(n>0,id+' 没走小图');
      const p=a.getContext('2d').getImageData(0,0,600,400).data,q=b.getContext('2d').getImageData(0,0,600,400).data;
      let ink=0,diff=0;for(let i=3;i<p.length;i+=4){if(p[i]>8||q[i]>8){ink++;const e=Math.abs(p[i]-q[i])+Math.abs(p[i-1]*p[i]-q[i-1]*q[i])/255+Math.abs(p[i-2]*p[i]-q[i-2]*q[i])/255+Math.abs(p[i-3]*p[i]-q[i-3]*q[i])/255;diff+=e/4}}
      const v=diff/ink;assert(ink>400,id+' 没画出来');if(v>worst){worst=v;at=id+' '+(act||(mv?'走':'站'))+' '+dir}
      assert(v<(act?34:22),id+' '+(act||'')+' 和现画差太多 '+v.toFixed(1))
    }
  }
  console.log('通过 · '+count+' 种小怪每格都在边框里；贴图和现画平均每点最多差 '+worst.toFixed(1)+'（'+at+'）')
}
main().catch(e=>{console.error(e);process.exitCode=1});
