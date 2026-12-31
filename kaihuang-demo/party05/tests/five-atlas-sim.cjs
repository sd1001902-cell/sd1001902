'use strict';
// 普通五人本（和秘境同一张图）自动战斗抽样：
//   node tests/five-atlas-sim.cjs index.html ruins hunter[:主修] [从第几个种子起] [几把] [--up=2] [--ride] [--trace] [--basic]
// 刚到入口等级、穿同级绿装、队友自动配的一队，走正式入口 enterDungeon，全自动打到通关。
// 团灭就点「本区重试」，结算、掷点弹窗都点大按钮。最后一行 JSON 是汇总，供云端收集。
const fs=require('node:fs'),path=require('node:path'),{webcrypto}=require('node:crypto');
const head=fs.readFileSync(path.join(__dirname,'world-journey.cjs'),'utf8');
async function play(o){
  const {id,cls,tree,seed,up,trace,mode,ride}=o;
  const settle=async()=>{for(let j=0;j<30;j++)await Promise.resolve()};
  let frames=0,click=null;
  Date.now=()=>1798500000000+Math.round(frames*TICK*1000);Math.random=MRND=mkRng(seed);
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
  localStorage.setItem('kh_party05_tut_field','1');
  const press=btns=>{click=(btns.find(b=>b.big)||btns[0]).fn};
  KhPlate.page=(t,o,h,btns)=>press(btns);popup=(t,h,btns)=>press(btns);
  const lv=DUNGEON[id].min+up,fac=seed%2?'seal':'star';
  const ch=newChar(fac,FAC[fac].races[0],cls,'初行');
  Object.assign(ch,{lv,gold:lv*20,pot:12});
  for(const s of SLOTS){const g=greenFor(cls,s,tierOf(lv));if(ITEM[g]&&mayEquip(ch,ITEM[g]))ch.eq[s]=g}
  for(const j of botTrees(cls,tree))for(const t of TREE[cls][j].t)for(let i=0;i<t.max;i++)if(!talAdd(ch,t.id))break;
  if(!khSpec(ch))khMainSet(ch,tree);
  eachSkillBar(ch,lvLearn);if(ride){khMountGrant(ch,'horse',{});ch.khSaddle='horse';ch.khMounted=1}assert(addChar(ch));
  enterCity();await settle();click=null;PAUSED=false;
  const xp0=ch.xp,gold0=CH.gold;
  enterDungeon(id);await settle();
  const g=G;assert.equal(g?.kind,'dungeon');assert(g.tk?.lite&&!g.ks&&g.tw,'普通本没有走新图');
  khSetMode(mode??2);
  const log=[],per={},kills=[];const fell=[];let pushes=0,wipes=0,wiped=false,deaths=0,boss='',at=0,walk=0,last=0,mobs=0;
  while(G===g&&g.state!=='done'){
    if(click){const f=click;click=null;f();await settle();if(G===g&&khMode(g)!==(mode??2))khSetMode(mode??2);continue}
    frames++;NOW+=TICK;tickG(g);
    for(const e of g.ev){
      if(e.k==='die'&&g.byId[e.u]?.team===0)deaths++;
      if(e.k==='kill'&&!e.sum&&!e.boss)mobs++;
      if(e.k==='clear')per[e.boss]=Math.round(g.t-at);
      if(e.k==='twEnter'&&trace)log.push(Math.round(g.t)+' 到 '+e.place);
    }
    const b=g.tw.activeBoss!=null&&g.boss?.mob||'';
    if(b&&b!==boss){at=g.t;if(trace)log.push(Math.round(g.t)+' 开 '+b)}
    boss=b;
    if(!g.pull)walk++;
    metaEvents();if(G===g)drainEvents(g);
    const n=g.tw.beaten.filter(Boolean).length;
    if(n!==last){last=n;if(trace)log.push(Math.round(g.t)+' 清 '+g.tw.beaten.map((v,i)=>v?rooms[groups[i][0]].zone+':'+groups[i].pack:'').filter(Boolean).join(' '))}
    g.ev.length=0;
    if(!(g.tick%6)){slowTick();if(mode===1&&HUD.ctxOn&&!PEND){pushes++;HUD.ctxOn.fn()}}      // 基础自动：看见「自动寻路」就点
    if(PEND&&(PEND.t-=TICK)<=0){const f=PEND.fn;PEND=null;f()}
    if(g.state==='wipe'){if(!wiped){wipes++;fell.push(g.boss?.mob||g.stage.n);if(trace)log.push(Math.round(g.t)+' 团灭 '+(g.boss?.mob||'小怪')+' '+(g.boss?Math.round(g.boss.hp/g.boss.hpMax*100)+'%':''))}wiped=true}else wiped=false;
    if(KH_FAULT.open||KH_FAULT.rows?.length)throw Error('游戏报错 '+JSON.stringify(KH_FAULT.rows?.slice(0,2)));
    if(g.t>1500||wipes>8)break;
  }
  const won=g.result==='win';
  if(trace)console.log(log.join('\n'));
  assert.equal(g.ks,undefined);if(lv<LV_CAP)assert.equal(ch.keystone||null,null,'没满级不该给镇石');
  return {id,cls,tree,seed,lv,won,clean:won&&!wipes,sec:Math.round(g.t),walk:Math.round(walk*TICK),wipes,deaths,per,packs:g.tw.beaten.filter((v,i)=>v&&groups[i][3]).length,mobs,pushes,
    fell,where:won?'':rooms[g.tw.where].name+' '+(g.boss?.mob||''),bosses:Object.keys(CH.dg).length,gold:CH.gold-gold0}
}
async function one(file,o){
  const {src,env,vm}=new Function('require','__dirname','process',head.slice(0,head.indexOf('async function run(){'))+'\nreturn {src,env,vm}')(require,__dirname,{argv:['node',__filename,file]});
  Object.assign(env,{crypto:webcrypto,TextEncoder,TextDecoder,atob,btoa,Blob,Response,CompressionStream,DecompressionStream,sessionStorage:{setItem(){},getItem:()=>null}});
  env.location.reload=()=>{};
  vm.runInNewContext(src.replace('/* party05-end */',()=>';globalThis.job=('+play.toString()+');'),env,{timeout:60000,filename:file});
  return env.job(o)
}
async function main(){
  const args=process.argv.slice(2),flag=k=>args.find(a=>a.startsWith('--'+k+'='))?.split('=')[1];
  const [file='index.html',id='ruins',who='hunter',from='1',count='1']=args.filter(a=>!a.startsWith('--')),[cls,tree='0']=who.split(':');
  const rows=[];
  for(let i=0;i<+count;i++){
    const r=await one(path.resolve(file),{id,cls,tree:+tree,seed:(+from+i)*977+13,up:+(flag('up')||0),trace:args.includes('--trace'),ride:args.includes('--ride'),mode:args.includes('--basic')?1:undefined});
    rows.push(r);console.log(JSON.stringify(r))
  }
  const avg=k=>Math.round(rows.reduce((n,r)=>n+r[k],0)/rows.length);
  console.log('SUM '+JSON.stringify({id,who,up:+(flag('up')||0),n:rows.length,win:rows.filter(r=>r.won).length,clean:rows.filter(r=>r.clean).length,sec:avg('sec'),walk:avg('walk'),deaths:Math.round(rows.reduce((n,r)=>n+r.deaths,0)/rows.length*10)/10,wipes:rows.reduce((n,r)=>n+r.wipes,0),packs:avg('packs')}))
}
main().catch(e=>{console.error(e.stack||e);process.exitCode=1});
