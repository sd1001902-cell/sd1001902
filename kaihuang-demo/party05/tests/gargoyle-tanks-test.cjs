'use strict';
// node tests/gargoyle-tanks-test.cjs index.html。双生石像鬼：电脑坦克撞完就拉开，并把要拆的那块对过去。不访问玩家存档。
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const raw=fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(raw);
function tanks(){
  function start(cls,heroic,seed){
    const ch=newChar('seal','human',cls,'副坦检查');ch.lv=40;
    const g=newDungeon(charStats(ch),'night',seed,{heroic,from:0,done:[]});
    for(const u of g.units)if(u.team===1&&u.pk)u.alive=false;
    const b=g.bossU[0],p=g.player;
    // 只看走位。人打不死，首领也不掉进后半场。
    b.khRaidTune=[b.khRaidTune[0],.02,.02];b.hpMax*=60;b.hp=b.hpMax;
    g.party.forEach((u,i)=>{u.hpMax*=40;u.hp=u.hpMax;u.x=u.px=b.x+(i%5-2)*60;u.y=u.py=b.y+120+(i/5|0)*45});
    g.t=1;p.target=b.id;g.input.pull=1;
    return {g,b,p}
  }
  function step(r,each){
    const {g,b,p}=r;
    // 石翼风暴和分摊另有测试，这里只看两坦走位。
    if(g.night){NT_TERROR.mute(g.night);g.night.faults=0;if(g.night.court)g.night.court.clock=null}
    botAI(g,p,TICK);g.input.mx=p.mx;g.input.my=p.my;
    for(const u of g.party)u.hp=u.hpMax;
    tickG(g);each?.();g.ev.length=0
  }
  for(const [cls,heroic,seed] of [['mage',true,45119],['mage',false,47030],['warlock',true,62318],['hunter',true,64229]]){
    const r=start(cls,heroic,seed),{g,b}=r,tag=[cls,heroic?'英雄':'普通',seed].join(' ');
    let last=null,free=0,slow=0,turns=0,wrong=0;
    while(g.t<112&&g.state==='play'){
      step(r,()=>{
        const n=g.night,q=n&&g.byId[n.twin];
        if(!q)return;
        if(n.cast?.parts&&!last){turns++;if(n.plan.part&&n.plan.part!==n.cast.part)wrong++}
        if(last&&!n.cast)free=g.t;
        // 撞完八秒还贴着，就会开始吃双翼共鸣
        if(!n.cast&&free&&g.t-free>8&&g.t-free<8+TICK*1.5&&dist(q,b)<140)slow++;
        last=n.cast
      })
    }
    const n=g.night;
    assert.equal(g.state,'play',tag);assert(turns>=4,tag+' 轮数 '+turns);
    assert.equal(slow,0,tag+' 撞完八秒没拉开 '+slow+'/'+turns);
    assert(wrong<=1,tag+' 对错面 '+wrong+'/'+turns);
    assert.deepEqual(Object.keys(n.broken).sort(),['horn','leg','wing'],tag+' 三块没拆完');
  }
  {
    const r=start('mage',true,45119),{g,b}=r;
    while(!g.night?.twin)step(r);
    const q=g.byId[g.night.twin],main=g.tank,off=g.tanks.find(u=>u!==main);
    addBuff(q,'root',4);addBuff(q,'slow',4);q.stun=0;stunMob(q,2);
    assert(!hasBuff(q,'root')&&!hasBuff(q,'slow')&&!q.stun,'石翼不吃队友的定身、减速、击晕');
    addBuff(q,'sunder',4);assert(hasBuff(q,'sunder'),'破甲照常');
    for(const e of [b,q]){e.buffs=e.buffs.filter(z=>z.id!=='taunt');e.target=e===b?main.id:off.id}
    t2taunt(g,off,b,5);t2taunt(g,main,q,5);
    assert.equal(b.target,main.id,'副坦的群嘲不抢石躯');assert.equal(q.target,off.id,'主坦的弹射嘲讽不抢石翼');
    t2taunt(g,off,q,5);assert.equal(hasBuff(q,'taunt').by,off.id);
    main.target=q.id;for(const u of [main,off])u.cds[TANK_TAUNT[u.cls]]=0;main.stun=0;main.dash=null;
    assert.equal(castSk(g,main,TANK_TAUNT[main.cls]),'skip','主坦的单体嘲讽也不抢石翼');
    main.alive=false;t2taunt(g,off,b,5);assert.equal(b.target,off.id,'搭档倒下就全接过来');
  }
  console.log('通过 · 双生石像鬼撞完八秒内拉开、三块弧依次拆完、石翼不吃控制、两坦不互抢')
}
const node={querySelectorAll(){return []},classList:{add(){},remove(){}}};
const env={assert,console,window:{addEventListener(){}},setInterval(){},requestAnimationFrame(){},performance:{now:()=>0},
  document:{head:{insertAdjacentHTML(){}},querySelector(){return node},querySelectorAll(){return []}},localStorage:{getItem(){return null},setItem(){},removeItem(){}}};
vm.runInNewContext(raw.replace('/* party05-end */',()=>'('+tanks.toString()+')();'),env,{timeout:240000});
