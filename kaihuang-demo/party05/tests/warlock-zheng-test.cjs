'use strict';
// node tests/warlock-zheng-test.cjs [index.html]。只在内存中开放正式入口的异兽画框和相位表。
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const {createCanvas,Path2D}=require('@napi-rs/canvas');
const file=path.resolve(process.argv[2]||path.join(__dirname,'../index.html'));
const raw=fs.readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
const anchor='function paintBeast(';
assert(raw&&raw.split(anchor).length===2,'找不到唯一的术士异兽绘制入口');
class CheckedPath extends Path2D {
  constructor(...args){
    if(typeof args[0]==='string')assert(!/NaN|Infinity|undefined/.test(args[0]),'无效的路径坐标');
    super(...args);
  }
}
const env={Path2D:CheckedPath,console,setInterval(){},window:{addEventListener(){}},
  document:{head:{insertAdjacentHTML(){}},querySelectorAll(){return []},querySelector(){return null},createElement(){return createCanvas(1,1)}}};
vm.runInNewContext(raw.replace(anchor,()=>`
  globalThis.probe={kind:KIND.zheng,ph:PH,get art(){return khBeastArt},bake(low,act,i){
    FX.low=low;khWlCanvas.list({t:0,units:[]},[],1,()=>true);
    return {frame:tile('zheng',0,act,i),res};
  }};
  function paintBeast(`),env,{filename:file,timeout:30000});
const {kind,ph,art,bake}=env.probe;
assert.equal(kind.id,'zheng');assert(art.ready(kind),'狰的画稿未注册');
assert(Number.isFinite(kind.k)&&kind.k>0&&Number.isFinite(kind.cx),'狰的缩放或脚点错误');

// 原尺寸画在外扩的透明底上，避免仅检查已经裁过的贴图而漏掉断尾和出界的爪尖。
function paint(act,p,box){
  const tag=act+' '+p, [x,y,w,h]=box,pad=96,W=w+pad*2,H=h+pad*2;
  const c=createCanvas(W,H).getContext('2d');c.translate(pad-x,pad-y);c.lineCap=c.lineJoin='round';
  // 原生画布可能静默忽略无效线段，在调用处检查路径、矩阵及样式。
  const finite=v=>{if(typeof v==='number')assert(Number.isFinite(v),tag+' 非有限绘图参数')};
  const checked=new Proxy(c,{
    get(g,key){
      const value=g[key];if(typeof value!=='function')return value;
      return (...args)=>{args.forEach(finite);return value.apply(g,args)};
    },
    set(g,key,v){finite(v);g[key]=v;return true}
  });
  assert(art.draw(checked,kind,act,p,1),tag+' 绘制失败');
  const data=c.getImageData(0,0,W,H).data;
  let l=W,t=H,r=-1,b=-1;
  for(let i=3;i<data.length;i+=4)if(data[i]>3){
    const u=(i>>2)%W,v=Math.floor((i>>2)/W);
    l=Math.min(l,u);r=Math.max(r,u);t=Math.min(t,v);b=Math.max(b,v);
  }
  assert(r>l&&b>t,tag+' 空帧');
  const gap=Math.min(l-pad,t-pad,W-pad-1-r,H-pad-1-b);
  assert(gap>=0,tag+' 超出画框 '+box+'，实际边界 '+[l-pad+x,t-pad+y,r-pad+x,b-pad+y]);
  return gap;
}
const report=[];
for(const [act,n] of Object.entries({idle:6,move:8,attack:7})){
  const box=kind.box[act],times=ph[act];
  assert.equal(times.length,n);assert.equal(new Set(times).size,n);
  assert(box.length===4&&box.every(Number.isInteger)&&box[2]>0&&box[3]>0,act+' 画框错误');
  let margin=Infinity;
  for(const p of times){
    assert(Number.isFinite(p)&&p>=0&&p<=1,act+' 相位超界');
    margin=Math.min(margin,paint(act,p,box));
  }
  for(const low of [false,true]){
    const poses=[];
    for(let i=0;i<n;i++){
      const {frame,res}=bake(low,act,i),{cv,x,y,w,h}=frame;
      assert([x,y,w,h,res].every(Number.isFinite)&&res>0&&w>0&&h>0);
      assert.equal(cv.width,Math.ceil(box[2]*(kind.k*res)));
      assert.equal(cv.height,Math.ceil(box[3]*(kind.k*res)));
      const data=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;
      const mask=data.filter((_,j)=>j%4===3).map(a=>a>64?1:0);
      assert(mask.some(Boolean),act+' 烘图空帧 '+i);
      if(!poses.some(other=>other.every((a,j)=>a===mask[j])))poses.push(mask);
    }
    assert(poses.length>=3,act+' 烘图轮廓缺少变化，省电 '+low);
  }
  report.push(act+' '+n+' 帧，最小余量 '+margin+' 像素');
}
// 召唤物离场不烘死亡贴图，单验画稿自身能完成倒地。
for(const p of [0,.3,.6,1])paint('death',p,[-360,-360,720,500]);
console.log('术士狰画稿通过，正常与省电档。'+report.join('。')+'。死亡 4 帧。');
