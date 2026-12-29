'use strict';
// node tests/beast-visual-test.cjs index.html
// @napi-rs/canvas。只加载本地构建，使用内存角色，在透明画布上按 alpha 量取身体高度。
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const {fileURLToPath,pathToFileURL}=require('node:url');
const C=require('@napi-rs/canvas');
const html=path.resolve(process.argv[2]||path.join(__dirname,'../index.html')),root=path.dirname(html);
const z=.9,t=0;
const ids=["badger","tusk","golem","bifang","qinpi","gu","jiuying","gudiao","jiuweihu","yayu","kui","daxie","kun","tg_dashe","tg_longchi","tg_jiufeng","t_fei","t_taowu","t_tuo","t_qiongqi","t_lei","t_hundun","t_yong","t_taotie","tq_xiqu","tq_kunpeng","tq_xiangliu","tq_chen","tq_xing","tq_chao","tq_zhurong","tq_ge","tq_chiyou","tq_gonggong","nt_gargoyle","nt_gargoyle_stone","nt_gargoyle_broken","nt_wolf","nt_count","nt_witch","nt_rider","nt_rider_foot","nt_siren","nt_king","nt_dragon"];
const forms=ids.map(id=>({id,mob:id==='nt_rider_foot'?'nt_rider':id.startsWith('nt_gargoyle_')?'nt_gargoyle':id}));
assert.equal(new Set(forms.map(v=>v.mob)).size,42);
const cfg={z,t,dpr:1,threshold:35,width:550,height:372,foot:310};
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
 console,Math:math,Date:class extends Date{static now(){return 1788015100000}},performance:{now:()=>t*1000},
 window:{addEventListener(){},Image,document},setInterval(){},URL,atob,btoa};
function install(){
  initGlow();bakeVignette();SCREEN='play';
  // 弩手的普攻没有单独的 an。放箭当帧为出手帧，随后收招，旧动作名不应阻止待机。
  const archer=khBeastMotion.pick({mob:'xbow'});
  const sample=(act,at,an=null,extra={})=>khBeastMotion.action(archer,{alive:true,act,...extra},{mv:0},an,at,at);
  function expect(pair,a,p) {
    if(pair[0]!==a||!Number.isFinite(pair[1])||(p!=null&&Math.abs(pair[1]-p)>1e-6))
      throw Error('怪物动作不符 '+JSON.stringify({expected:[a,p],actual:pair}));
  }
  expect(sample('shoot',0),'attack',.6);
  expect(sample('shoot',.16),'attack',.8);
  expect(sample('shoot',.33),'idle');
  expect(sample('shoot',.01,{an:{W:1,R:.5},t:.5}),'attack',.3);
  expect(sample('cast',4),'idle');
  expect(sample('cast',4,null,{bc:{dur:6,t:4}}),'attack',.4);
  expect(sample('raise',3,null,{moving:1,walk:1}),'move');
  expect(sample('atk',.22),'attack',.6);
  expect(sample('atk',.42,null,{kind:'boss'}),'attack',.6);
  return {loaded:typeof khBeastArt==='undefined'?null:khBeastArt.loaded,render:function render(cfg,form,cv){
    VIEW.z=cfg.z; NOW=cfg.t; PXS=cfg.dpr; LW=cfg.width;LH=cfg.height;CSSW=LW;CSSH=LH;
    Object.assign(CAM,{x:0,y:(LH/2-cfg.foot)/(VIEW.z*KY),sx:0,sy:0});
    RS.clear();LIGHTS.length=0;
    const race=form.race||'human',character=newChar(race==='kuafu'?'star':'seal',race,'warrior','临时战士');
    CH=character;
    G={state:'play',kind:'dungeon',five:true,raid:false,t:NOW,dgId:'ruins',units:[],byId:{},nid:1,tw:{},rnd:Math.random};
    const {fac,cls,name,eq,lv}=character;
    const p=G.player=mkUnit(G,{fac,race,cls,name,lv,eq,face:0,team:0,kind:'pc'});
    const self=khSampleMark(G,0,0);
    if(!self||Math.abs(self.scale-1.10)>.0001)throw Error('Cannot verify the 1.1 player marker');
    let u=p;
    if(form.mob){
      u=G.boss=mkMob(G,form.mob,10,0,0,{face:PI});
      if(form.id==='nt_gargoyle_stone')u.ntPose='stone';
      if(form.id==='nt_gargoyle_broken')u.ntBroken={wing:true,leg:true,horn:true};
      if(form.id==='nt_rider_foot'){u.rqFoot=true;u.rqRise=1;u.ntPose='foot'}
    }
    const g=cv.getContext('2d'); if (form.suit){u.khSu={key:'warrior2',fxUntil:NOW+8};khSuCanvas.back(g,G,VIEW.z,0); if(khSuCanvas.body(G,u)!==1.2)throw Error('suit');}g.resetTransform();g.clearRect(0,0,cv.width,cv.height);
    g.save();g.scale(PXS,PXS);g.lineJoin=g.lineCap='round';
    const v=form.mob?khBeastMotion.pick(u):null;
    if(form.mob && v?.id!==form.id)throw Error(form.id+" 形态未命中");
    const radius=u.r;
    try{drawUnit(g,G,u,0,NOW,1/60,u===p?self:null)}finally{g.restore()}
    if(u.r!==radius)throw Error("绘制改变碰撞");
    return v?.idle;
  }}
}
new vm.Script(raw.replace('/* party05-end */',()=> 'globalThis.install='+install.toString()+';'),{filename:'05.js'}).runInNewContext(env,{timeout:30000});
const {loaded:ready,render}=env.install();
function bounds(cv,threshold){
 const {width:w,height:h}=cv,rgba=cv.getContext('2d').getImageData(0,0,w,h).data;
 let L=w,T=h,R=-1,B=-1,N=0;
 for(let y=0,i=3;y<h;y++)for(let x=0;x<w;x++,i+=4)if(rgba[i]>threshold){
   if(x<L)L=x;if(x>R)R=x;if(y<T)T=y;B=y;N++;
 }
 assert(N>100&&L>0&&T>0&&R<w-1&&B<h-1,'empty or clipped canvas');
 return {x:L/cfg.dpr,y:T/cfg.dpr,w:(R+1-L)/cfg.dpr,h:(B+1-T)/cfg.dpr,area:N/(cfg.dpr*cfg.dpr)};
}
async function run(){
  await drain();
  assert(await ready,'画稿加载失败');
  const cv=C.createCanvas(cfg.width,cfg.height);
  const height=()=>bounds(cv,cfg.threshold).h;
  const human={id:'human',race:'human'},kuafu={id:'kuafu',race:'kuafu'};
  const refs=[];
  for(const form of [human,kuafu,{...kuafu,suit:true}]){
    render(cfg,form,cv);
    await drain();
    render(cfg,form,cv);
    refs.push(height());
  }
  assert(refs[0]>58&&refs[2]>refs[1]&&refs[1]>refs[0]);
  let min=Infinity,count=0,lowest;
  for(const form of forms){
    cfg.t=0;
    const period=render(cfg,form,cv);
    for(let i=0;i<16;i++){
      if(i){cfg.t=period*i/16;render(cfg,form,cv)}
      const h=height();
      assert(h>=refs[0]*2&&h>refs[2],form.id+' 待机 '+i+' 高度 '+h+'，参照 '+refs);
      if(h<min){min=h;lowest=form.id}
      count++;
    }
  }
  console.log({forms:forms.length,count,refs,lowest,min});
}
run().catch(e=>{console.error(e);process.exitCode=1});
