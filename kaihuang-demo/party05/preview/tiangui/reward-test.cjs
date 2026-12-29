'use strict';
// node preview/tiangui/reward-test.cjs
// 引擎内构造首领末击时序，真实执行团灭弹窗回调、重整、掉落判定和整趟结算。
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),check=require('node:assert/strict');
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8');
const game=require('../../build.cjs').reference().match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
check.ok(game,'未找到 05 入口');
const modules=['habitat','terrain','geometry','encounters','movement','focus','swim','play'].map(s=>read(s+'.js')).join('\n');
const el=()=>({style:{setProperty(){}},classList:{toggle(){},add(){},remove(){},contains(){return false}},dataset:{},
  insertBefore(){},appendChild(){},replaceChildren(){},remove(){},querySelector(){return null},querySelectorAll(){return []},
  insertAdjacentHTML(){},getContext(){return null},addEventListener(){}});
const env={console,check,performance:{now:()=>0},setTimeout,clearTimeout,
  Image:class{set src(v){this.naturalWidth=this.naturalHeight=64;this.complete=true;this.onload?.()}},
  document:{hidden:true,head:el(),createElement:el,querySelector:el,querySelectorAll(){return []}},
  window:{addEventListener(){}},setInterval(){},requestAnimationFrame(){}};
const init='Date.now=()=>Date.UTC(2026,11,29,8);let seed=371;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);\n';
const src=game.replace('const KH_DETAIL =',()=>read('isolation.js')+'\nconst KH_DETAIL =')
  .replace('/* party05-end */',()=>modules+'\n('+exercise.toString()+')();');
// 与寻路回归一致，网格采样使用此 VM 内的局部 Math 和 Number，避免每次取值穿过上下文代理。
new vm.Script('((Math,Number)=>{'+init+src+'\n})(Math,Number)',{filename:'tiangui-reward.js'}).runInNewContext(env,{timeout:180000});

function exercise(){
  loadGame();
  const ch=newChar('star','zhong','mage','天柜试行');
  ch.lv=LV_CAP;ch.qd.q11=1;lvLearn(ch);check.ok(addChar(ch));
  SND_ON=false;LW=CSSW=640;LH=CSSH=400;
  sceneFiveMap=buildCity=paintLook=()=>{};
  let retry,counts,done;
  ksResultPopup=(g,title,body,buttons)=>{retry=buttons.find(b=>b.t==='本区重来').fn};
  // 统计实际收到的事件和随机判定次数，不依赖本次是否掷出橙装。
  const roll=khOrangeRoll;
  khOrangeRoll=function(ch,boss,ks,...args){
    if(ks)counts[boss].rolls++;
    return roll(ch,boss,ks,...args)
  };
  function events(){
    for(const e of G.ev){
      if(e.k==='clear')counts[e.boss].clears++;
      if(e.k==='ksDone')done++
    }
    metaEvents();G.ev.length=0
  }
  function step(){G.t+=TICK;twTick(G,TICK);events()}
  const failures=[];
  for(const lv of [3,15,20])for(const wipe of [false,true]){
    counts={};done=0;
    CH.keystone={dg:'tiangui',lv,wk:weekKey(Date.now())};
    check.ok(ksStart());
    const g=G,k=g.ks,q=g.tw,p=g.player;
    check.equal(k.lv,lv);
    for(const zone of [7,12,15]){
      const i=q.bossGroups[zone],boss=q.packs[i][0],id=boss.mob;
      counts[id]={clears:0,rolls:0};
      check.ok(khOrangeEligible(ch,id,true)&&tgCanPull(g,boss));
      for(const u of g.party){u.x=u.px=boss.x;u.y=u.py=boss.y}
      engage(g,boss,p);step();check.ok(boss.combat&&g.boss===boss);
      if(zone===15){
        k.sup=KS_NEED; // 第一帧就满足结算条件，不能让结算吞掉最后一次首领判定。
        kill(g,boss,p);check.ok(boss.alive&&boss.m6egg&&!k.done);
        check.ok(!k.khOr?.[id])
      }
      kill(g,boss,p);check.ok(!boss.alive);
      if(wipe){
        for(const u of g.party)if(u.alive)kill(g,u,null);
        check.equal(g.state,'wipe');events();
        const show=PEND.fn;PEND=null;retry=null;show();check.ok(PAUSED);
        retry();check.ok(!PAUSED&&g.state==='play');
        khRegroup() // 首帧前再次重整，不能丢掉上一次补记的击杀。
      }
      step();check.ok(q.beaten[i]&&!q.packs[i].some(e=>e.alive));
      khRegroup();step(); // 已发奖后重整或通关后再点，不能回放旧击杀。
      check.equal(done,zone===15?1:0);
      if(zone===15)check.ok(k.done&&k.paid&&k.saved&&g.result==='win')
    }
    check.equal(k.deaths,wipe?15:0);
    for(const [id,r] of Object.entries(counts)){
      const label=[lv+'层',id,wipe?'同拍团灭':'正常击杀'].join(' ');
      console.log(label,'clear',r.clears,'判定',r.rolls,'已记账',+!!k.khOr?.[id]);
      if(r.clears!==1||r.rolls!==1||!k.khOr?.[id])failures.push(label)
    }
  }
  check.deepEqual(failures,[],'漏判或重复发奖');
  console.log('正常击杀 9/9，同拍团灭 9/9，连续重整与尾王同拍结算通过')
}
