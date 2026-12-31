'use strict';
// node tests/skill-art-test.cjs [index.html]。只对本地可信入口运行，离屏实绘，不启动游戏或读取存档。
const check=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {Script}=require('node:vm');
const {createCanvas,Path2D}=require('@napi-rs/canvas');
const file=process.argv[2]||'index.html';
const boundary='/* party05-end */';
const raw=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
check.ok(raw,'入口缺少程序边界');
const env={Path2D,document:{head:{insertAdjacentHTML(){}},querySelectorAll(){return []}},
  window:{addEventListener(){}},setInterval(){}};
new Script(raw.replace(boundary,'globalThis.art={ICO,SK,TAL,talIc,talCol,khBarName,khBarArt};'),{filename:file})
  .runInNewContext(env,{timeout:30000});
const {ICO,SK,TAL,talIc,talCol,khBarName,khBarArt}=env.art;
const all=Object.entries(SK).map(([id,{ic,n,col}])=>({id,ic,n,col}));
// 战报归类用的几行不上技能栏：异兽借凶兽突袭的图标，夜哭、吞魂、痛极借各自那道咒的
const skills=all.filter(e=>!['wl_beast','wl_cry','wl_devour','wl_agony'].includes(e.id));
check.equal(all.length,114);check.equal(skills.length,110);check.equal(Object.values(SK).filter(s=>s.burst).length,20);
const target={alive:true,hp:29,hpMax:100};
const execute=khBarArt('pl_blade',SK.pl_blade,{},target);
check.equal(khBarName('pl_blade',SK.pl_blade,{},target),'天罚之锤');
skills.push({id:'hammerPhase',n:'天罚之锤',ic:execute.ic,col:execute.col});
target.hp=30;
check.equal(khBarName('pl_blade',SK.pl_blade,{},target),'圣光之刃');
check.equal(khBarArt('pl_blade',SK.pl_blade,{},target).ic,SK.pl_blade.ic);
for(const [id,t,name] of [
  ['w_taunt','w19','回旋盾'],['w_cleave','w29','横岳'],['pl_ground','l29','圣泉'],
  ['p_bloom','p1b','灵木'],['p_prayer','p39','咒焰'],['p_prayer','p29','众护'],['p_ward','p19','春芽'],
  ['r_cut','r39','风刃'],['m_bolt','m29','寒弹'],['m_ring','m19','炎环'],['m_counter','m39','雷锁']
]){
  const flags={[TAL[t].flag]:1},sk=SK[id],art=khBarArt(id,sk,flags);
  check.equal(khBarName(id,sk,flags),name,id+' 的变招名称');
  check.notEqual(art.ic,sk.ic,name+' 不应与原招共用图标');
  check.equal(khBarArt(id,sk,{}).ic,sk.ic,id+' 未激活天赋时应还原');
  skills.push({id:t,n:name,ic:art.ic,col:art.col})
}
const talents=Object.values(TAL).map(t=>({id:t.id,n:t.n,ic:talIc(t),col:t.col||talCol(t)}));
check.equal(skills.length,122);check.equal(talents.length,226);
for(const list of [skills,talents]){
  check.equal(new Set(list.map(e=>e.ic)).size,list.length,'同页出现重复图标编号');
  for(const e of list){
    check.ok(ICO.has(e.ic)&&e.ic!=='gem',e.id+' 未注册专用图标');
    check.match(e.col,/^#[\da-f]{6}$/i,e.id+' 图标配色')
  }
}
// 圆心以内取亮度、去掉边框，量化至 16 级。同一招式在技能栏和天赋树重复出现是有意的，两类各自验重。
function draw(row,size,dim){
  const cv=createCanvas(size,size),c=cv.getContext('2d'),r=size/2;
  c.translate(r,r);c.scale(size/27,size/27);
  try{ICO.skill(c,row.ic,dim?'#6a645a':row.col,dim)}
  catch(error){throw Error(row.id+' '+row.n+' 绘制失败，'+error.message)}
  const pix=c.getImageData(0,0,size,size).data;
  let key='',min=15,max=0;
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    if(Math.hypot(x+.5-r,y+.5-r)>size*.39)continue;
    const i=(y*size+x)*4;
    check.ok(pix[i+3]>=245,row.id+' 圆心区域应完全上色');
    const v=Math.floor((.299*pix[i]+.587*pix[i+1]+.114*pix[i+2])/16);
    key+=v.toString(16);min=Math.min(min,v);max=Math.max(max,v)
  }
  check.ok(max-min>=3,row.id+' 缺少可见主体');
  return key
}
for(const t of Object.values(TAL))if(t.learn)check.equal(talIc(t),SK[t.learn].ic,t.id+' 学会技能的图不一致');
let count=0;
for(const size of [24,40])for(const dim of [false,true]){
  const variants=new Map();
  for(const list of [skills,talents]){
    const seen=new Map();
    for(const e of list){
      const key=draw(e,size,dim);count++;
      check.ok(!seen.has(key),size+'px '+(dim?'灰阶':'正色')+' 重复绘图 '+seen.get(key)+' / '+e.id);
      seen.set(key,e.id);
      if(list===skills&&TAL[e.id])variants.set(e.id,key);
      if(list===talents&&variants.has(e.id))check.equal(key,variants.get(e.id),e.n+' 天赋树与轮盘显示不同')
    }
  }
  check.equal(variants.size,11);
}
console.log('通过 · 技能 110 项（含 20 项爆发）、12 个变招、226 个天赋节点，24/40 px 正色与灰阶共 '+count+' 次绘图验重');
