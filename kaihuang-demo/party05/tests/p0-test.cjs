'use strict';
// Node.js 22+ 与 @napi-rs/canvas。仅在内存中运行可信的本地构建。
// node tests/p0-test.cjs [index.html]
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const {Script} = require('node:vm');
const {createHash} = require('node:crypto');
const {createCanvas,Path2D} = require('@napi-rs/canvas');

function exercise(){
  check(typeof KH_FUSION.progress==='function','缺少套装外观进度接口 KH_FUSION.progress');
  const moves={
    warrior:['slash','w_slash','w_bash'],paladin:['cast','pl_light','pl_ward'],
    priest:['cast','p_smite','p_mend'],mage:['cast','m_bolt','m_ice'],
    rogue:['slash','r_cut','r_exec'],hunter:['shoot','h_aim','h_rain']
  };
  const parts=KH_WEAVE_PARTS.filter(Boolean);
  check(parts.length===6&&new Set(parts).size===6&&parts.includes('feet')&&!parts.includes('weapon'),'六件套部位异常');
  const result={heroes:0,progress:0,thresholds:0,skills:0,previews:0};
  const canvas=makeCanvas(496,356),ctx=canvas.getContext('2d');
  initGlow();

  function draw(look,label,act){
    const opts={s:2.65,t:1.2,ph:0,mv:0,dir:1,noShadow:true,portrait:true,act};
    const before=JSON.stringify(act);
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.save();
    try{
      FIG.draw(ctx,205,280,look,opts);
      check(JSON.stringify(act)===before,label+' 改写了技能输入');
      return pixels(canvas,label);
    }finally{ctx.restore()}
  }
  function verify(look,label,tier,pieces,rank){
    const p=KH_FUSION.progress(look);
    check(p?.tier===tier&&p.pieces===pieces&&p.rank===rank,
      label+' 应为 T'+tier+'、'+pieces+' 件、'+rank+' 件外观，实际 '+JSON.stringify(p));
    result.progress++;
  }
  function skills(ch,look,label,idle){
    const ids=khExamples[ch.cls],preview=makeCanvas(288,280),pc=preview.getContext('2d');
    check(ids.length===3&&new Set(ids).size===3,label+' 应有三招可演示');
    const u={id:900+result.heroes,cls:ch.cls,alive:true,act:'atk'};
    const g={t:0,state:'play'},r=rs(u);
    for(const id of ids){
      check(SK[id]&&CLS[ch.cls].sk.includes(id),label+' 预览技能不属于本职业 '+id);
      khArmCue(g,u,id);
      const cue=khSkillPose(g,u,r,0);
      check(cue?.skill===id,label+' 出手未跟随技能 '+id);
      khDemoFrame(pc,look,ch.cls,id,cue.k==='cast'?.62:.5);
      pixels(preview,label+'/预览/'+id);
      g.t+=1;
      u.actId=id;
      check(!khSkillPose(g,u,r,0),label+' 收招后普攻残留 '+id);
      result.previews++;
    }
    RS.delete(u.id);
    const [k,first,second]=moves[ch.cls];
    const hit=k==='cast' ? .62 : .5;
    function sample(skill){
      check(SK[skill]&&CLS[ch.cls].sk.includes(skill),label+' 无此技能 '+skill);
      const shot=p=>draw(look,label+'/'+skill+'@'+p,{k,p,skill});
      const windup=shot(.28),release=shot(hit),recover=shot(.78);
      check(release!==idle&&windup!==release&&release!==recover,label+' '+skill+' 动作阶段缺失');
      check(shot(hit)===release,label+' '+skill+' 重画出手帧不一致');
      result.skills++;
      return [windup,release,recover];
    }
    // 两组截图只改变技能 id，防止通用攻击和施法的差异误作技能差异。
    const a=sample(first),b=sample(second);
    check(a.some((v,i)=>v!==b[i]),label+' '+first+' 和 '+second+' 三个阶段均相同');
    check(draw(look,label+'/收势')===idle,label+' 技能改变了后续站姿');
  }

  for(const fac of ['seal','star'])for(const cls of CLS_LIST){
    const label=fac+'/'+cls;
    const ch=newChar(fac,FAC[fac].races[0],cls,'外观自测');
    ch.lv=LV_CAP;
    CH=ch;SAVE.cur=0;SAVE.chars=[ch];
    const initial={...ch.eq};
    function setId(tier,slot){
      const id='set'+tier+'_'+cls+'_'+slot;
      check(ITEM[id]?.slot===slot&&mayEquip(ch,ITEM[id]),label+' 无法穿戴 '+id);
      return id;
    }
    function inspect(name,tier,pieces,rank,extra){
      const key=label+'/'+name;
      const before=JSON.stringify(SAVE),look=heroLook(ch);
      const gear=JSON.stringify(look.G);
      verify(look,key,tier,pieces,rank);
      if(extra)extra(look,key);
      check(CH===ch&&SAVE.chars[0]===ch&&JSON.stringify(SAVE)===before,key+' 改写了角色或存档');
      check(JSON.stringify(look.G)===gear,key+' 改写了装备外观数据');
    }
    let starter;
    inspect('初装',0,0,0,(look,key)=>{starter=draw(look,key)});
    for(const tier of [1,2,3]){
      ch.eq={...initial,weapon:setId(tier,'weapon')};
      inspect('T'+tier+' 单件武器',0,0,0);
      ch.eq.ring=setId(tier,'ring');
      ch.eq.trinket=setId(tier,'trinket');
      inspect('T'+tier+' 武器、戒指和饰品',0,0,0);
      // 全程保留三件同名散件，特别检查 1、3、5 件防具时不会提早进阶。
      const stages=new Set();
      let previous;
      for(const [i,slot] of parts.entries()){
        ch.eq[slot]=setId(tier,slot);
        const n=i+1,rank=n-n%2;
        check(khSetCount(ch,tier)===n,label+' 与角色套装计数不符');
        inspect('T'+tier+'/'+n,tier,n,rank,(look,key)=>{
          const image=draw(look,key);
          if(n%2){previous=image;return}
          check(image!==previous,key+' 换上 '+slot+' 后外观未改变');
          check(!stages.has(image),key+' 与前一阶段外观相同');
          stages.add(image);
          result.thresholds++;
          if(tier===3&&n===6)skills(ch,look,label,image);
        });
      }
    }
    ch.eq={...initial,weapon:KH_LEGEND[cls]};
    inspect('单件传说',0,0,0);
    for(const [order,tier,n,rank] of [
      [[1,2,3,1,2,3],3,6,6],[[1,1,1,2,3,2],1,6,6],
      [[2,3,2,3,2,3],3,6,6],[[2,2,3,2,3,2],2,6,6]
    ]){
      parts.forEach((slot,i)=>{ch.eq[slot]=setId(order[i],slot)});
      inspect('混搭 '+order.join(''),tier,n,rank);
    }
    ch.eq={...initial};
    inspect('换回初装',0,0,0,(look,key)=>check(draw(look,key)===starter,key+' 进阶效果残留'));
    result.heroes++;
  }
  check(result.heroes===12&&result.thresholds===108&&result.skills===24,'六职业双阵营覆盖不足');
  return result;
}

function main(file){
  const html=readFileSync(file,'utf8');
  const source=html.match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
  assert.ok(source,'没有找到游戏程序');
  let seed=763,writes=0,frames=0;
  const math=Object.create(Math);
  math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const env={
    Path2D,makeCanvas:createCanvas,check:assert.ok,Math:math,
    Date:class extends Date{static now(){return 1788015100000}},
    localStorage:{getItem(){return null},setItem(){writes++},removeItem(){writes++},clear(){writes++}},
    window:{addEventListener(){}},setInterval(){},
    document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}},createElement(tag){assert.equal(tag,'canvas');return createCanvas(1,1)}},
    pixels(cv,label){
      const a=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;
      let visible=0;
      for(let i=3;i<a.length;i+=4)if(a[i]>24)visible++;
      assert.ok(visible>150,label+' 角色未绘制');
      frames++;
      return createHash('sha256').update(a).digest('hex');
    }
  };
  const code=source.replace('/* party05-end */',()=> 'globalThis.run='+exercise.toString()+';');
  new Script(code+'\nglobalThis.result=run();',{filename:file}).runInNewContext(env,{timeout:60000});
  assert.equal(writes,0,'外观测试尝试写入存储');
  const r=env.result;
  console.log('PASS P0 · '+r.heroes+' 组阵营职业、'+r.progress+' 次进度核验、'+r.thresholds+' 组进阶对照、'+r.skills+' 组技能、'+r.previews+' 次演示，共 '+frames+' 帧，角色与存档未改变');
}
try{main(process.argv[2]||join(__dirname,'..','index.html'))}catch(e){console.error(e.message);process.exitCode=1}
