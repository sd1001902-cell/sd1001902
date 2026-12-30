'use strict';
// 用松风村正式点位测试停止提示与下一次采集的衔接，仅使用隔离的内存角色。
const sandbox=require('./world-sandbox.cjs');
async function suite(){
  Math.random=MRND=mkRng(47);boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
  localStorage.setItem('kh_party05_tut_field','1');
  const ch=Object.assign(newChar('seal','human','hunter','听林'),{lv:21});
  eachSkillBar(ch,lvLearn);assert(addChar(ch));
  South.enter('pine');khSetMode(0);
  const g=G,m=khEco.get('gather'),p=g.player;
  const teach=(...skills)=>assert(khEco.tx(ch,d=>{d.gather.skills=skills;return true}));
  const site=key=>khEco.nodes(g).find(n=>n.id==='field14pine'+key);
  function stand(n){
    g.pine.stop();
    CAM.x=p.px=p.x=n.x-32;CAM.y=p.py=p.y=n.y;
    g.pine.p.x=p.x/g.pine.K;g.pine.p.y=p.y/g.pine.KY
  }
  const tap=n=>assert(m.tap(g,...W2S(n.x+(n.dx||0),n.y+(n.dy||0))));
  const action=()=>{m.draw(CX,g);return m.motion(g)?.skill};
  const stopAndRestart=(n,reason)=>{
    assert.match(FX.toast.s,reason);
    tap(n);m.tick(g,.1);
    assert.equal(action(),n.skill);
    assert.equal(FX.toast,null,n.skill+' 已重新开始，仍显示 '+FX.toast?.s)
  };
  for(const [key,skill,line] of [['02','wood','伐木'],['03','mine','采矿'],['01','herb','采药'],['05','fish','钓鱼']]){
    teach(skill);
    const n=site(key);stand(n);
    tap(n);m.tick(g,.3);tap(n);
    stopAndRestart(n,skill==='fish'?/提早收线/:new RegExp('已取消'+line));
    g.input.mx=1;m.tick(g,.1);g.input.mx=0;
    stopAndRestart(n,new RegExp(line+'中断'));
    if(skill==='fish'){m.tick(g,20);stopAndRestart(n,/鱼跑了/)}
    tap(n);
    assert(!khEco.read(ch).mats[skill+'1']&&!khEco.read(ch).gather.xp?.[skill]);
    console.log('通过',line,'停止、移动中断和立即重试')
  }
  teach('wood','skin');
  const tree=site('06');stand(tree);
  tap(tree);m.tick(g,.1);tap(tree);
  const notice=FX.toast;assert.equal(notice.s,'已取消伐木');
  toast(notice.s);const other=FX.toast; // 相同文字、不同来源
  tap(tree);assert.equal(FX.toast,other);m.tick(g,.1);tap(tree);
  p.combat=true;tap(tree);p.combat=false;
  assert.match(FX.toast.s,/脱离战斗/);
  const blocked=FX.toast;
  tap(tree);assert.equal(FX.toast,blocked);m.tick(g,2);
  assert.equal(khEco.read(ch).mats.wood1,1);assert.match(FX.toast.s,/松木/);
  const next=site('02');stand(next);
  const reward=FX.toast;tap(next);assert.equal(FX.toast,reward);tap(next);
  const corpse={x:p.x+12,y:p.y,tier:1,id:'wolf47'};
  assert(m.skin(ch,corpse));assert.match(FX.toast.s,/\+1/);assert.equal(action(),'skin');assert.equal(khEco.read(ch).mats.skin1,1);
  assert(!m.skin(ch,corpse));assert.match(FX.toast.s,/已.*剥/);assert.equal(khEco.read(ch).mats.skin1,1);
  console.log('通过 同文新提示、失败原因、收获提示、剥皮动作和防重')
}
sandbox(suite).catch(e=>{console.error(e.stack);process.exitCode=1});
