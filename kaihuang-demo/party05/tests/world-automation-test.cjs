'use strict';
// node tests/world-automation-test.cjs index.html --long [warrior|hunter|priest]。固定时间及随机种子，测游戏内 10 分钟。
// 给同级绿装并用正式任务入口和野怪，不改伤害、仇恨、脱战、碰撞、刷怪或攻速。
const sandbox=require('./world-sandbox.cjs');
async function simulate({cls,site,lv,tree,seconds,fac='seal'}){
  const flush=async()=>{for(let j=0;j<32;j++)await Promise.resolve()};
  Date.now=()=>1798500000000;
  Math.random=mkRng(50203);boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
  localStorage.setItem('kh_party05_tut_field','1');
  const ch=newChar(fac,FAC[fac].races[0],cls,'巡山');
  ch.lv=lv;ch.pot=24;
  for(const j of botTrees(cls,tree))for(const t of TREE[cls][j].t)for(let i=0;i<t.max;i++)if(!talAdd(ch,t.id))break;
  for(const s of SLOTS){const id=greenFor(cls,s,tierOf(lv));if(ITEM[id]&&mayEquip(ch,ITEM[id]))ch.eq[s]=id}
  eachSkillBar(ch,lvLearn);assert(addChar(ch));enterCity();await flush();
  const ridge=/^s\d+/.test(site),qing=['sub','snake'].includes(site);
  if(ridge){
    assert(await Journey.warp('youshan'));Ridge.QL.setup(site);
  }else if(qing){
    assert(await Journey.warp('marsh'));QL.setup(site,site==='sub'?QDeep.point(2):null);
  }else{
    South.enter('waste',DT.maps.waste.points[site==='teeth'?'boars':site]);
    if(site==='teeth'){
      Object.assign(G.pine.state.story,{track:'teeth',i:8,kills:{wolf:1}});
    }
  }
  const g=G,p=g.player,tag=[site,cls,lv].join('/');
  khSetMode(2);
  let down=0,kills=0,idle=0,maxIdle=0,last=CH.kills;
  for(let i=0;i<Math.round(seconds/TICK);i++){
    NOW+=TICK;tickG(g);
    for(const e of g.ev){if(e.k==='kill')kills++;if(e.k==='die'&&e.u===p.id)down++}
    metaEvents();drainEvents(g);g.ev.length=0;
    if(!(g.tick%6))slowTick();
    if(g.tick%30===0){
      // 远程职业能够原地击杀。按实际击杀间隔判停滞，原地输出和持续顶墙要区别开。
      if(CH.kills===last)idle+=30*TICK;else idle=0;
      maxIdle=Math.max(maxIdle,idle);last=CH.kills;
      assert(!KH_FAULT.open&&g===G&&g.auto,tag+' 模式或场景异常');
      if(g.pine)assert(DT.free(g.pine.zone,g.pine.p.x,g.pine.p.y),tag+' 穿模');
      if(g.ql||g.ridge)assert((ridge?Ridge.QGeo:QGeo).free(p.x,p.y,!!g.ql?.sub),tag+' 穿模');
    }
    if(site==='teeth'&&g.pine.state.story.kills.boar)break;
  }
  console.log(tag,seconds+'s',CH.kills,'kills',down,'downs','idle='+maxIdle,Math.round(p.x),Math.round(p.y),g.autoOpt.r);
  if(site==='teeth')assert(g.pine.state.story.kills.boar,'逐星荒原巡猎没有打到山膏');
  else{
    assert(CH.kills>=(seconds>=600?11:1),tag+' 击杀不足');
    assert(maxIdle<120,tag+' 两分钟没有击杀');
  }
}
async function run(){
  const long=process.argv.includes('--long'),only=process.argv[4],fail=[];
  const sites={boars:4,pit:6,arch:8,snake:18,sub:18,s02:21,s04:22,s06:23,s10:25};
  for(const [cls,tree] of [['warrior',1],['hunter',0],['priest',2]]){
    if(only&&cls!==only)continue;
    for(const [site,lv] of Object.entries(sites)){
      if(!long&&(cls!=='warrior'||!['boars','snake','sub','s04'].includes(site)))continue;
      try{await sandbox(simulate,{cls,site,lv,tree,seconds:long?600:75})}
      catch(e){fail.push(site+'/'+cls);console.error(e.stack)}
    }
  }
  if(!only)await sandbox(simulate,{cls:'hunter',site:'teeth',lv:5,tree:0,seconds:75,fac:'star'});
  if(fail.length)throw Error('自动战斗不通过 '+fail.join(', '));
}
run().catch(e=>{console.error(e.stack);process.exitCode=1});
