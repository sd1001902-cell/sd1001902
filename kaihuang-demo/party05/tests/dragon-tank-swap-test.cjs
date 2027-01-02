'use strict';
// 这组用例的固定时间设在 +07:00 正午。固定集合石时段，避免测试机时区改变在线队员。KH_TEST_TZ=UTC 可复跑凌晨阵容。
process.env.TZ=process.env.KH_TEST_TZ||'Asia/Ho_Chi_Minh';
// node tests/dragon-tank-swap-test.cjs [index.html]
// 黑龙噬咬换坦后，接手的坦克仇恨要压过全队。首领打着输出时，副坦等玩家不超过两秒半。
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const raw=fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(raw);
function swap(){
  let rounds=0;
  function battle(cls,heroic,seed){
    const ch=newChar('seal','human',cls,'断桥');ch.lv=40;lvLearn(ch);
    const list=raidBosses('night'),done=list.slice(0,list.indexOf('nt_dragon'));
    // 旧版单次噬咬触发强制换坦。正式两层换坦与延迟接怪见文件末尾。
    const g=newDungeon(charStats(ch),'night',seed,{crown:false,from:0,done,heroic});
    const b=g.bossU.find(u=>u.mob==='nt_dragon'),p=g.player;
    g.t=4;
    for(const u of g.units)if(u.team===1&&u.pk)u.alive=false;
    g.party.forEach((u,i)=>{u.x=u.px=b.x+(i-5)*18;u.y=u.py=b.y+118+i*3});
    p.target=b.id;engage(g,b,p);raidMapTick(g,TICK);
    g.seal.closed=1;for(const u of g.party)u.sealIn=1;
    ntStart(g,b);NT_TERROR.mute(g.night);return {g,b,p,n:g.night};
  }
  for(const cls of ['warrior','paladin'])for(const heroic of [false,true]){
    const {g,b,p,n}=battle(cls,heroic,31);
    assert(isTank(g,p)&&g.tanks.length===2);
    // 其余机制往后推，只看噬咬。输出的仇恨高过两名坦克，跟实战后半程一样。
    n.next=n.beat=n.aftershock=1e6;n.stage=2;
    const dps=g.party.filter(u=>!isTank(g,u));
    dps.forEach((u,i)=>b.threat[u.id]=900000-i*1000);
    for(const u of g.tanks)b.threat[u.id]=200000;
    let last=0;
    for(let k=0;k<4;k++){
      for(const u of g.party)u.hp=u.hpMax;
      g.t=n.bite+.01;ntDragon(g,b,n,TICK);
      const u=g.byId[b.target];
      assert(isTank(g,u)&&u.id!==last,'噬咬应换到另一名坦克');last=u.id;
      const top=Math.max(...g.party.filter(v=>v!==u).map(v=>b.threat[v.id]||0));
      assert(b.threat[u.id]>=top*1.2-1,cls+' 第 '+(k+1)+' 次换坦仇恨只有 '+Math.round(b.threat[u.id])+'，最高 '+Math.round(top));
      // 强制的三秒过去，首领仍然打他。
      rmBuff(b,'taunt');
      for(let i=0;i<30;i++)assert.equal(pickTarget(g,b).id,u.id,'换坦三秒后又去打 '+g.byId[b.target].cls);
    }
    const d=g.khDuty,sk=cls==='warrior'?'w_taunt':'pl_taunt';
    assert(p.sk.includes(sk));p.cds[sk]=6;g.tank=p;
    const wait=(u,why)=>{d.taunt=0;b.target=u.id;khDutyEvent(g,{k:'tauntMe',why});return d.taunt-g.t};
    const loose=wait(dps[0],'loose');
    assert(loose>0&&loose<=2.5,'首领在打输出，副坦还要等 '+loose.toFixed(1)+' 秒');
    assert.equal(+wait(g.tanks.find(u=>u!==p),'swap').toFixed(3),8,'正常换坦的等待不变');
    rounds++;
  }
  return rounds;
}
const env={assert,window:{addEventListener(){}},setInterval(){},document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}}}};
vm.runInNewContext(raw.replace('/* party05-end */',()=> 'globalThis.rounds=('+swap+')()'),env,{timeout:30000});
console.log('通过 · 旧版战士、圣骑士当坦克打普通和英雄黑龙，换坦后仇恨稳住，共',env.rounds,'组');

// 正式入口固定阵容，从桥头走进开场，比较正常换坦和故意延误一次接怪。
const probe=(fault)=>JSON.parse(require('node:child_process').execFileSync(process.execPath,
  [require('node:path').join(__dirname,'crown-balance.cjs'),process.argv[2]||'index.html'],
  {encoding:'utf8',env:{...process.env,Q:'1',SEED:'58',ROLE:'hunter',SPEC:'0',PLAN:'auto',OMIT:fault}}));
const normal=probe(''),late=probe('late'),d=late.probe;
// 只看换坦。单个种子的输赢跟着招式时机变，胜率另外成批量。
assert(normal.stats.swaps>=2&&normal.maxStacks===2,'正常换坦应能在两层交接');
assert(d.occurred&&d.needAt<=d.blockedAt&&d.blockedAt<d.biteAt&&d.retakeAt>=d.biteAt);
assert(d.victim===d.tank&&d.tank!==d.relief&&d.stacks===3&&late.maxStacks>=3,'延误会让原坦吃到第三层碎甲');
assert(late.swaps.some(([t,id])=>t>=d.biteAt&&t<=d.retakeAt+.1&&id===d.relief),'解除延误后应由副坦接手');
console.log('通过 · 正式黑龙正常换坦',normal.stats.swaps,'次，延误接怪时原坦吃到第三层碎甲');
