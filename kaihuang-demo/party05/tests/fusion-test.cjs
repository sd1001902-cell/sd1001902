'use strict';
// Node.js 22+，与 battle-test.cjs --art 共用 @napi-rs/canvas。
// 只在独立内存环境中加载可信本地构建。用法  node tests/fusion-test.cjs [index.html]
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {Script} = require('node:vm');
const {createHash} = require('node:crypto');
const {createCanvas,Path2D} = require('@napi-rs/canvas');

function smoke(){
  const counters={combinations:0,gear:0,actions:0,npcs:0};
  const frame=makeCanvas(424,336);
  const ctx=frame.getContext('2d');
  const starter=new Set(),equipped=new Set();
  const slots=[...KH_WEAVE_PARTS.filter(Boolean),'weapon','back'];
  check(slots.length===8&&slots.includes('shoulder'),'可见装备栏不全');
  // 每次画在相同的透明底和相同的时刻，只有被测部位或动作发生变化。
  function shot(label,look,pose={},mounted=false){
    const opts={s:2.55,t:1.2,ph:0,mv:0,dir:1,noShadow:true,portrait:true,...pose};
    ctx.clearRect(0,0,frame.width,frame.height);
    ctx.save();
    try{
      if(mounted)khDrawRider(ctx,212,280,look,opts,'horse');
      else FIG.draw(ctx,212,280,look,opts);
      return fingerprint(frame,label);
    }catch(e){throw Error(label+' / '+e.message,{cause:e})}
    finally{ctx.restore()}
  }
  function figure(ch,label,pose,mounted){
    const before=JSON.stringify(ch);
    const image=shot(label,heroLook(ch),pose,mounted);
    check(JSON.stringify(ch)===before,label+' 绘制改动了角色数据');
    return image;
  }
  function compareActors(hero,name,idle){
    const pose={portrait:false,battle:true,s:1.6};
    function draw(action,extra={},mounted=false){
      counters.actions++;
      return figure(hero,name+'/'+action,{...pose,...extra},mounted);
    }
    const still=draw('站姿');
    check(draw('翻身',{dir:-1})!==still,name+' 朝向未切换');
    const walk=(ph)=>draw('步态'+ph,{ph,mv:1});
    const left=walk(1.15),right=walk(4.29);
    check(left!==right&&left!==still&&right!==still,name+' 步态静止');
    check(draw('受击',{hit:.72})!==still,name+' 受击无变化');
    check(draw('骑姿',{riding:true})!==still,name+' 骑姿无变化');
    const saddle=draw('骑乘',{mv:1,walk:.8},true);
    check(draw('骑乘转身',{dir:-1,mv:1,walk:.8},true)!==saddle,name+' 骑乘未翻身');
    const k=heroLook(hero).O.act;
    check(['slash','shoot','cast'].includes(k),name+' 缺少职业动作');
    const poseA=draw(k+'蓄势',{act:{k,p:.27}});
    const poseB=draw(k+'出手',{act:{k,p:.68}});
    check(still!==poseA&&still!==poseB&&poseA!==poseB,name+' '+k+' 姿态无变化');
    check(figure(hero,name+'/复原')===idle,name+' 动作影响了后续站姿');
  }
  function wear(ch,slot,label){
    const id=slot==='back'?greenFor(ch.cls,'back',4):'set3_'+ch.cls+'_'+slot;
    check(ITEM[id]?.slot===slot&&mayEquip(ch,ITEM[id]),label+' 无法穿戴 '+id);
    ch.eq[slot]=id;
  }
  function replacement(ch,label){
    const base=figure(ch,label+'/逐件基线');
    function swap(slot,id){
      const sample={...ch,eq:{...ch.eq}};
      if(id===null)delete sample.eq[slot];
      else if(id)sample.eq[slot]=id;
      else wear(sample,slot,label);
      const sig=figure(sample,label+'/'+slot+'/'+(sample.eq[slot]||'空手'));
      check(sig!==base,label+' '+slot+' 更换 '+(sample.eq[slot]||'空手')+' 后外观未变化');
      counters.gear++;
      return sig;
    }
    for(const slot of slots)swap(slot);
    const legendary=swap('weapon',KH_LEGEND[ch.cls]);
    check(swap('weapon',null)!==legendary,label+' 传说武器未显示');
    check(figure(ch,label+'/换回初装')===base,label+' 换装污染缓存');
  }
  initGlow();
  for(const [fac,F] of Object.entries(FAC)){
    for(const [r,race] of F.races.entries())for(const cls of CLS_LIST){
      const name=[fac,race,cls].join('/');
      const ch=newChar(fac,race,cls,'试装');
      const first=figure(ch,name+'/初装');
      starter.add(first);
      ch.lv=LV_CAP;
      if(!r)replacement(ch,name);
      for(const slot of slots)if(slot!=='back')wear(ch,slot,name);
      check(khSetCount(ch,3)===6,name+' 六件套不完整');
      const full=figure(ch,name+'/永夜套装');
      check(first!==full,name+' 初装和满套相同');
      equipped.add(full);
      if(!r)compareActors(ch,name,full);
      counters.combinations++;
    }
  }
  check(counters.combinations===36,'应覆盖两个阵营的 36 个种族职业组合');
  check(starter.size===counters.combinations&&equipped.size===counters.combinations,'出现重复的种族职业形象');
  for(const [id,look] of Object.entries(LOOK)){
    const label='NPC/'+id;
    const first=shot(label,look);
    check(first!==shot(label+'/转身',look,{dir:-1}),label+' 朝向未切换');
    shot(label+'/移动',look,{battle:true,portrait:false,mv:1,ph:1.2,s:1.4});
    counters.npcs++;
  }
  check(counters.npcs>0,'缺少 LOOK 角色');
  const named=new Set();
  for(const [fac,list] of Object.entries(NPC))for(const n of list){
    const look=mkLook(n.look,n.race,fac,0,n.id),key=fac+'/'+n.id;
    check(look.race===n.race&&look.local?.job===n.id.replace(/\d+$/,''),key+' 身份不匹配');
    const pic=shot(key,look);
    check(!named.has(pic),key+' 与其他营地人物重复');
    named.add(pic);
  }
  check(named.size>=24,'营地人物未覆盖');
  counters.named=named.size;
  return counters;
}

function main(file){
  const html=readFileSync(file,'utf8');
  const js=html.match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
  assert.ok(js,'没有找到游戏程序');
  let seed=572,writes=0,frames=0;
  const math=Object.create(Math);
  math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const vm={
    Path2D,makeCanvas:createCanvas,check:assert.ok,Math:math,
    Date:class extends Date{static now(){return 1788015100000}},
    localStorage:{getItem(){return null},setItem(){writes++},removeItem(){writes++},clear(){writes++}},
    window:{addEventListener(){}},setInterval(){},
    document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}},createElement(tag){assert.equal(tag,'canvas');return createCanvas(1,1)}},
    fingerprint(cv,label){
      const w=cv.width,h=cv.height,pixels=cv.getContext('2d').getImageData(0,0,w,h).data;
      let count=0;
      for(let i=3;i<pixels.length;i+=4)if(pixels[i]>24){
        const pos=i>>2;
        if(pos<w||pos>=w*(h-1)||pos%w===0||pos%w===w-1)throw Error(label+' 超出测试画布');
        count++;
      }
      assert.ok(count>150,label+' 角色未绘制');
      frames++;
      return createHash('sha256').update(pixels).digest('hex');
    }
  };
  const code=js.replace('/* party05-end */',()=> 'globalThis.run='+smoke.toString()+';');
  new Script(code+'\nglobalThis.result=run();',{filename:file}).runInNewContext(vm,{timeout:60000});
  const {combinations,gear,actions,npcs,named}=vm.result;
  assert.equal(writes,0,'绘制尝试写入存储');
  console.log('PASS 融合人物 · '+combinations+' 组初装和满套、'+gear+' 次单件替换、'+actions+' 个动作、'+npcs+' 种人形与 '+named+' 名营地 NPC，共 '+frames+' 帧，无角色和存储写入');
}
try{main(process.argv[2]||'index.html')}catch(e){console.error(e.message);process.exitCode=1}
