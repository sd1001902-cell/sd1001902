'use strict';
// node tests/siren-pillars-test.cjs index.html。唱诗女妖：电脑坦克会把她带到四柱正中，队友会分柱子、会钻缺口，两档是同一套走法。不访问玩家存档。
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const raw=fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(raw);
const source=fs.readFileSync(path.join(__dirname,'../src/boss/nt_siren.js'),'utf8');
assert.equal((source.match(/\bg\.heroic/g)||[]).length,1,'难度只许出现在选数值表那一处，队友走法不分难度');
function siren(){
  function start(cls,heroic,seed){
    const ch=newChar('seal','human',cls,'躲柱检查');ch.lv=40;
    const list=raidBosses('night');
    const g=newDungeon(charStats(ch),'night',seed,{heroic,from:0,done:list.slice(0,list.indexOf('nt_siren'))});
    for(const u of g.units)if(u.team===1&&u.pk)u.alive=false;
    const b=g.bossU.find(u=>u.mob==='nt_siren'),p=g.player;
    // 只看走位。人打不死，首领也打不死。
    b.hpMax*=60;b.hp=b.hpMax;
    g.party.forEach((u,i)=>{u.hpMax*=60;u.hp=u.hpMax;u.skill=.62;u.khCrewXP={nt_siren:8};u.x=u.px=b.x+(i%5-2)*60;u.y=u.py=b.y+120+(i/5|0)*45});
    g.t=1;p.target=b.id;g.input.pull=1;
    return {g,b,p}
  }
  function step({g,b,p},still){
    if(g.night){g.night.faults=0;if(g.night.court)g.night.court.clock=null}
    if(still)g.input.mx=g.input.my=0;
    else{botAI(g,p,TICK);g.input.mx=p.mx;g.input.my=p.my}
    for(const u of g.party)u.hp=u.hpMax;
    tickG(g);g.ev.length=0
  }
  const sum={};
  for(const heroic of [true,false])for(const [cls,seed] of [['mage',45119],['warrior',47030],['rogue',62318]]){
    const r=start(cls,heroic,seed),{g,b}=r,tag=[cls,heroic?'英雄':'普通',seed].join(' ');
    let off=0,sung=0,last=null,used=0;
    while(g.t<190&&g.state==='play'){
      step(r);const n=g.night;if(!n)continue;
      if(n.cast?.kind==='dirge'&&last!==n.cast){sung++;if(dist(b,n.spot)>60)off++}
      if(n.cast?.kind==='dirge'&&n.cast.at-g.t<TICK*1.5)used+=new Set(Object.values(n.cast.come).map(o=>o.p.i)).size>=3;
      last=n.cast
    }
    const L=g.night.songLog;
    assert.equal(g.state,'play',tag);assert(sung>=4,tag+' 轮数 '+sung);assert.equal(off,0,tag+' 开唱时女妖没在金圈里 '+off);
    assert(used>=sung-1,tag+' 没有分到三根柱子后面');
    for(const k in L)sum[k]=(sum[k]||0)+L[k];
  }
  // 熟练 8 的队友每招九成以上做对
  assert((sum.没躲住||0)/sum.躲柱人次<.06,'没躲住 '+sum.没躲住+'/'+sum.躲柱人次);
  assert((sum.撞圈||0)/sum.过圈人次<.10,'撞圈 '+sum.撞圈+'/'+sum.过圈人次);
  assert(sum.失声>=sum.声浪*.6,'失声 '+sum.失声+'/'+sum.声浪);
  // 玩家占了哪根，那根满了就有人让开。
  {
    const r=start('mage',true,45119),{g,b,p}=r;
    while(g.night?.cast?.kind!=='dirge')step(r);
    const n=g.night,q=n.posts.map(q=>({q,c:Object.values(n.cast.plan).filter(v=>v.s.p===q).length})).sort((x,y)=>y.c-x.c)[0].q;
    const l=dist(q,b),x=b.x+(q.x-b.x)*(l+66)/l,y=b.y+(q.y-b.y)*(l+66)/l;
    while(n.cast.kind==='dirge'){p.x=p.px=x;p.y=p.py=y;step(r,true);if(n.cast.at-g.t<TICK*1.5)break}
    const same=Object.values(n.cast.come).filter(o=>o.p===q).length;
    assert(n.cast.come[p.id]?.p===q&&same<=4,'玩家那根挤了 '+same);
    step(r,true);step(r,true);assert(!(p.ntMuteUntil>g.t),'玩家占到的位置被挤掉')
  }
  // 站着不动一定中。
  for(const seed of [45119,50332,54101]){
    const r=start('mage',true,seed),{g}=r;
    while(g.night?.cast?.kind!=='dirge')step(r);
    while(g.night.cast?.kind==='dirge')step(r);
    while(g.night.cast)step(r,true);
    assert(g.night.songLog.玩家撞圈>=2,'站着不动只中了 '+g.night.songLog.玩家撞圈)
  }
  // 修女念完一次碎一根石柱。打完状态清干净。
  {
    const r=start('mage',true,45119),{g,b}=r;
    while(!g.night?.nuns?.length){step(r)}
    const n=g.night,q=n.nuns[0],s=g.byId[q.id],first=q.post;assert.equal(s.mob,'nt_choir');
    for(let i=0;i<400&&!first.gone&&g.night.nuns.length;i++){for(const u of g.party){u.target=0;for(const k of Object.values(INTR_SK))u.cds[k]=9;u.stun=1}s.hp=s.hpMax;step(r,true)}
    assert(first.gone&&n.posts.filter(p=>p.gone).length===1&&q.post!==first,'祷词没有碎柱');
    b.hp=1;dealDmg(g,g.player,b,1e9,{raw:1});for(let i=0;i<4;i++)step(r,true);
    assert(!b.alive&&!g.night&&!g.pillars.length);assert(!g.units.some(u=>u.ntOwner===b.id&&u.alive));assert(g.party.every(u=>!u.ntMuteUntil))
  }
  console.log('通过 · 唱诗女妖',JSON.stringify(sum))
}
const node={querySelectorAll(){return []},classList:{add(){},remove(){}}};
const env={assert,console,window:{addEventListener(){}},setInterval(){},requestAnimationFrame(){},performance:{now:()=>0},
  document:{head:{insertAdjacentHTML(){}},querySelector(){return node},querySelectorAll(){return []}},localStorage:{getItem(){return null},setItem(){},removeItem(){}}};
vm.runInNewContext(raw.replace('/* party05-end */',()=>'('+siren.toString()+')();'),env,{timeout:600000});
