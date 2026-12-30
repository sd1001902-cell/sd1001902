'use strict';
// 只用正式构建和内存画布，逐帧核对上下鞍、反向、中断、外观和按钮。
const {createCanvas,Path2D,Image}=require('@napi-rs/canvas'),fs=require('node:fs'),path=require('node:path');
const root=path.dirname(path.resolve(process.argv[2]||'index.html'));
function Picture(){
  const img=new Image(),put=Object.getOwnPropertyDescriptor(Image.prototype,'src').set;
  Object.defineProperty(img,'src',{set(url){
    const f=url.split('?')[0];
    if(!/^art\/peach\/(peach-moon|run|cast)\.webp$/.test(f))throw Error('仅允许本地桃夭贴图');
    put.call(this,fs.readFileSync(path.join(root,f)))
  }});
  return img
}
require('./world-sandbox.cjs')(async function({createCanvas,Path2D,Picture}){
  globalThis.Path2D=Path2D;globalThis.Image=Picture;document.createElement=()=>createCanvas(1,1);
  const c=createCanvas(360,280).getContext('2d');
  const check=(v,m)=>{if(!v)throw Error(m)};
  const art=khEco.get('art');
  await khPeach.load();
  const pink=(mode)=>{
    c.clearRect(0,0,360,280);
    const dress={...mkLook('mage','human','seal',0),sex:'female',dress:mode};
    khDrawRider(c,182,223,dress,{s:2,t:1.3,world:true,dir:1,anchor:{}},'fox');
    const data=c.getImageData(135,64,94,81).data;
    let n=0;
    for(let i=0;i<data.length;i+=4)if(data[i+3]>150&&data[i]>192&&data[i+2]>120&&data[i]>data[i+1]+25)n++;
    return n
  };
  const control=pink(0),worn=pink(4);
  console.log('灵狐背上粉色衣料像素',worn,'对照',control);
  check(worn>control+90,'桃夭骑乘时换回了基础衣服');
  for(const mix of [0,.25,.5,.75,1])for(const dir of [-1,1]){
    c.clearRect(0,0,360,280);
    check(khPeach.draw(c,180,200,3,{riding:{id:'fox',mix},dir,t:1}),'未绘制侧坐');
    const visible=(y,h)=>c.getImageData(85,y,190,h).data.filter((n,j)=>j%4===3&&n>80).length;
    check(visible(26,43)>530&&visible(69,41)>810&&visible(110,61)>710,'桃夭头部、上身或裙摆裁切错误');
    check(visible(208,70)===0,'裙摆或杖尾伸出脚点');
  }
  check(typeof art.transfer==='function','上下坐骑应经过离鞍与落脚');
  const work={skill:'mine',x:262,y:190,total:1.8,elapsed:0};
  for(const fps of [30,60,120]){
    const a={},dt=1/fps;
    let t=art.transfer(a,'horse',null,dt);check(t.seated===1,'进场应直接就座');
    const samples=[];
    for(let k=1;k<=Math.round(fps*.35);k++){
      t=art.transfer(a,'horse',{...work,elapsed:dt*k},dt);
      samples.push(t.seated);
      check(t.caption!=='下马','落地采集不应显示下马')
    }
    check(samples.every((x,k)=>!k||x<=samples[k-1]),'下马中忽高忽低');
    check(samples[0]>.9&&samples.at(-1)===0&&new Set(samples).size>=8,'缺少足够的过渡帧');
    check(t.caption==='采后骑','骑乘意图错误');
    const delay=t.delay;check(delay>.2&&delay<.36,'未按采集时长预留离鞍时间');
    for(let j=0;j<fps/2;j++)t=art.transfer(a,'horse',{...work,elapsed:.4+j*dt},dt);
    check(t.delay===delay,'持续采集不应反复开始离鞍');
    t=art.transfer(a,'',work,dt);check(t.caption==='采后走'&&!t.seated,'手动关闭回骑失效');
    t=art.transfer(a,'',null,dt);check(!t.seated&&!t.caption,'关闭骑乘后仍然上马');
    for(let k=0;k<fps*.15;k++)t=art.transfer(a,'horse',null,dt);
    const half=t.seated;check(half>.3&&half<.75,'上马未经过中间姿态');
    t=art.transfer(a,'horse',work,dt);
    check(t.seated<half&&t.seated>half-.2,'反向与打断时应连续');
    for(let k=0;k<fps*.4;k++)t=art.transfer(a,'horse',null,dt);
    check(t.seated===1&&!t.caption,'采集完成没有回鞍')
  }
  let n=0;
  for(const id of KH_MOUNT_IDS)for(const cls of CLS_LIST)for(const dir of [-1,1]){
    const L={...mkLook(cls,'human','seal',0),sex:dir===1?'female':'male',dress:cls==='mage'?4:2};
    const r={},prev=JSON.stringify(L);
    art.transfer(r,id,null,1/60);
    let up=null;
    for(let j=0;j<18;j++){
      const phase=art.transfer(r,id,{...work,elapsed:j/60},1/60);
      if(!phase.seated)continue;
      c.clearRect(0,0,360,280);
      const h=khDrawRider(c,180,200,L,{dir,s:1.6,world:true,anchor:r,t:1.4,board:phase},id);
      check(Number.isFinite(h)&&(!up||Math.abs(h-up)<8),'鞍高跳变 '+id);
      check(c.getTransform().a===1&&c.globalAlpha===1,'画布状态泄露');up=h;n++
    }
    check(up<2.5,'未落到地面 '+id);
    check(prev===JSON.stringify(L),'改写了穿戴外观')
  }
  console.log('通过 · 三种帧率、离鞍与回鞍、打断、回骑偏好、桃夭和双向六职业 '+n+' 帧')
},{createCanvas,Path2D,Picture}).catch(e=>{console.error(e.stack.slice(0,520));process.exitCode=1});
