'use strict';
/* 套装轮廓检查。在 kaihuang-demo/party05 目录下用： node tests/suit-shape-test.cjs [index.html] [出图.png]
   每个职业画四次（初始装、T1、T2、T3），拿掉武器，涂成纯黑，算两两重合多少。同时出一张能看的对比图：左边原色，右边剪影。
   要 @napi-rs/canvas，和 tests/fusion-test.cjs 用的是同一个。只读，不碰存档。 */
const {readFileSync,writeFileSync}=require('node:fs');const {Script}=require('node:vm');
let canvas;for(const p of [process.cwd(),__dirname])try{canvas=require(require.resolve('@napi-rs/canvas',{paths:[p]}));break}catch(e){}
if(!canvas)throw Error('先装 @napi-rs/canvas');
const {createCanvas,Path2D}=canvas,file=process.argv[2]||'index.html',png=process.argv[3];
const js=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1];
function draw(){
  initGlow();
  const W=150,H=170,cv=makeCanvas(W*8,H*6),x=cv.getContext('2d');x.fillStyle='#262230';x.fillRect(0,0,cv.width,cv.height);
  CLS_LIST.forEach((cls,r)=>{
    const sil=[];
    [0,1,2,3].forEach(tier=>{
      const eq=WEAR.setEq(cls,0,0);
      if(tier)for(const s of KH_WEAVE_PARTS.filter(Boolean))eq[s]='set'+tier+'_'+cls+'_'+s;
      const bare={...eq};delete bare.weapon;if(tier)eq.weapon='set'+tier+'_'+cls+'_weapon';
      const pic=(q,shadow)=>{const t=makeCanvas(W,H);FIG.draw(t.getContext('2d'),W/2-2,H-20,WEAR.look(cls,'human','seal',q),{t:1.2,portrait:true,s:2.2,dir:1,noShadow:!shadow});return t};
      x.drawImage(pic(eq,true),tier*W,r*H);
      const b=pic(bare,false),c=b.getContext('2d'),d=c.getImageData(0,0,W,H).data,m=new Uint8Array(W*H);for(let i=0;i<m.length;i++)m[i]=d[i*4+3]>128?1:0;sil.push(m);
      c.globalCompositeOperation='source-in';c.fillStyle='#f2e6c8';c.fillRect(0,0,W,H);x.drawImage(b,(4+tier)*W,r*H);
    });
    const iou=(p,q)=>{let i=0,u=0;for(let k=0;k<p.length;k++){i+=p[k]&q[k];u+=p[k]|q[k]}return Math.round(i/u*100)};
    const v={};for(const [a,b] of [[0,1],[0,2],[0,3],[1,2],[2,3],[1,3]])v[(a?'T'+a:'初始')+'和T'+b]=iou(sil[a],sil[b]);
    rows.push([CLS[cls].n,v]);
  });
  return cv;
}
let seed=572;const math=Object.create(Math);math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const rows=[],env={Path2D,makeCanvas:createCanvas,rows,Uint8Array,Math:math,console,Date:class extends Date{static now(){return 1788015100000}},
  localStorage:{getItem(){return null},setItem(){},removeItem(){},clear(){}},window:{addEventListener(){}},setInterval(){},
  document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}},createElement(){return createCanvas(1,1)}}};
new Script(js.replace('/* party05-end */',()=>'globalThis.run='+draw.toString()+';')+'\nglobalThis.result=run();',{filename:file}).runInNewContext(env,{timeout:120000});
if(png)writeFileSync(png,env.result.toBuffer('image/png'));
let bad=0;for(const [n,v] of rows){const over=Object.entries(v).filter(([,p])=>p>80);bad+=over.length;console.log(n.padEnd(4),Object.entries(v).map(([k,p])=>k+' '+p+'%').join('  '),over.length?'  还有 '+over.length+' 组超过 80%':'  合格')}
console.log(bad?'没过：'+bad+' 组轮廓太像':'全部合格',png?'　图：'+png:'');process.exitCode=bad?1:0;
