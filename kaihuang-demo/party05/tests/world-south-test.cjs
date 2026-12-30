'use strict';
// 主线只加载到待测段落。自动战斗不抬伤害、不注入位移，不手动选怪。
const sandbox=require('./world-sandbox.cjs');
async function suite({fac,cls,seed}){
  Date.now=()=>1798500000000+seed;Math.random=mkRng(seed);
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;localStorage.setItem('kh_party05_tut_field','1');
  const ch=newChar(fac,FAC[fac].races[0],cls,'巡河');assert(addChar(ch));
  const home=fac==='seal'?'pine':'peach';
  South.enter(home,DT.maps[home].points.watch);
  let d=G.pine,s=d.state.story;
  assert.equal(s.i,0);assert(d.story.interact('main'));
  assert.equal(s.i,1);assert(d.bubble&&d.bubble.body.length<=40&&!PAUSED);
  let pop=0,bubbles=1;
  const choose=(q,buttons)=>{
    assert(buttons.length>=3,q+' 单项叙事不应弹窗');
    assert(buttons.every(b=>!b.big),q+' 多选不应暗示答案');
    const names=buttons.map(b=>b.t);
    const hit=buttons.find(b=>['立起缠绳的支柱','压下木杆','打开支渠','翻开湿草','拨开落花','先减速再拉开','留出冲锋距离','先淬毒再撕裂'].includes(b.t));
    (hit||buttons[0]).fn();pop++;return names
  };
  popup=(title,body,buttons)=>{
    assert(body.slice(body.indexOf('<div class="pineTalk">')).replace(/<[^>]*>/g,'').length<=40,title+' 对话过长');
    return choose(title,buttons)
  };
  // 逐步走完村中所有叙事任务。这里只加速村内战斗，荒原下两段按正式速度实战。
  for(let step=0;step<65&&s.i<6;step++){
    const q=d.story.info(),at=dFocus(home,q.at);
    assert(q.zone===home&&at,q.title+' 缺位置');
    South.enter(home,at);d=G.pine;s=d.state.story;
    if(q.label){
      assert(d.story.interact('main'),q.title+' 无交互');
      if(d.bubble){assert(d.bubble.body.length<=40,q.title+' 过长');bubbles++}
    }else{
      for(let i=0;i<120;i++){
        NOW+=TICK;tickG(G);
        for(const u of G.units.slice())if(u.alive&&u.pineActor?.story)d.story.event('kill',u.pineActor);
        metaEvents();drainEvents(G);G.ev.length=0;
        if(i%6===0&&d.story.info().title!==q.title)break
      }
    }
  }
  assert.equal(s.i,6,'村中主线未通过 '+d.story.info().title);
  assert(pop<=8&&pop>=4&&bubbles>=9,fac+' 选择 '+pop+' 气泡 '+bubbles);
  console.log(fac,cls,'村内弹窗',pop,'气泡',bubbles);
  if(fac==='star')return;
  for(const [i,step,lv,name,x,y] of [[6,1,3,'西坡救援',375,1143],[19,3,9,'船上的守夜人',517,205]]){
    ch.lv=lv;ch.xp=0;ch.pot=6;
    for(const slot of SLOTS){const id=greenFor(cls,slot,tierOf(lv));if(ITEM[id]&&mayEquip(ch,ITEM[id]))ch.eq[slot]=id}
    eachSkillBar(ch,lvLearn);
    Object.assign(s,{i,part:0,track:'',basin8:{done:{[i]:step},flags:{},wins:{}}});ch.southV1.hp=0;
    South.enter('waste',DT.snap('waste',x,y));d=G.pine;s=d.state.story;khSetMode(2);
    assert.equal(d.story.info().title,name);
    let elapsed=0;for(;elapsed<150&&s.basin8.done[i]===step;elapsed+=TICK){
      NOW+=TICK;tickG(G);metaEvents();drainEvents(G);G.ev.length=0;if(!(G.tick%6))slowTick();
      assert(DT.free('waste',d.p.x,d.p.y));assert(!KH_FAULT.open&&G.auto);
    }
    assert(s.basin8.done[i]>step,name+' 卡在 '+Math.round(d.p.x)+','+Math.round(d.p.y));
    console.log(name,cls,seed,elapsed.toFixed(2)+'s');
  }
}
(async()=>{for(const [fac,cls,seed] of [['seal','warrior',41],['seal','rogue',43],['star','mage',47]])await sandbox(suite,{fac,cls,seed})})()
 .catch(e=>{console.error(e.stack);process.exitCode=1});
