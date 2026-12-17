'use strict';
// 第七、八战。使用临时角色，模拟输入和时间推进，拒绝跨场残留。
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const raw=fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(raw);
function throne(){
  let rounds=0;
  function battle(mob,seed,heroic,cls='mage'){
    const ch=newChar('seal','human',cls,'断桥');ch.lv=40;lvLearn(ch);
    const list=raidBosses('night'),done=list.slice(0,list.indexOf(mob));
    const g=newDungeon(charStats(ch),'night',seed,{from:0,done,heroic});
    const b=g.bossU.find(u=>u.mob===mob),p=g.player;
    g.t=4;
    for(const u of g.units)if(u.team===1&&u.pk)u.alive=false;
    g.party.forEach((u,i)=>{u.x=u.px=b.x+(i-5)*18;u.y=u.py=b.y+118+i*3});
    p.target=b.id;engage(g,b,p);raidMapTick(g,TICK);
    g.seal.closed=1;for(const u of g.party)u.sealIn=1;
    ntStart(g,b);return {g,b,p,n:g.night};
  }
  const tap=(g,i)=>assert(ntEncounterTap(g,ntEdictRect(g.night.cast,i)));
  for(const heroic of [true,false])for(const late of [true,false])for(const cls of ['warrior','mage','priest','rogue']){
    for(let seed=1;seed<=6;seed++){
      const {g,b,n,p}=battle('nt_king',seed,heroic,cls);
      if(late)b.hp=Math.round(b.hpMax*.46);
      n.memory={name:'暗潮',power:2,role:'tank'};
      ntBegin(g,b);const j=n.cast;
      assert(!n.memory && j.echo.name==='暗潮' && j.signs.length===(late?4:3));
      assert.equal(ntEncounterTap(g,{x:5,y:5}),false);
      tap(g,0);tap(g,0);assert.equal(j.picked,-1);
      const hp=b.hp;
      const cut=j.signs.indexOf('斩');
      assert.notEqual(cut,0);
      tap(g,0);tap(g,cut);
      if(late && !j.lock){tap(g,j.pieces.indexOf(0));tap(g,j.signs.indexOf('渊'))}
      assert(j.lock && j.pieces[cut]===b.id);
      g.t+=.6;ntTickCast(g,b,n,j,TICK);
      assert(!n.cast&&n.won===1&&b.hp<hp&&n.weak>g.t);
      assert(!ntEncounterTap(g,{x:LW/2,y:LH/2}));rounds++;
    }
  }
  for(const role of ['tank','heal','dps']){
    const {g,b,n,p}=battle('nt_king',47,true);
    n.memory={name:'窃取',role,power:2};b.hp=Math.round(b.hpMax*.38);
    ntBegin(g,b);const j=n.cast,hp=b.hp;
    g.t=j.until;ntTickCast(g,b,n,j,TICK);
    assert(n.miss===1&&!n.cast);
    assert(role==='tank'?n.armor>0:role==='heal'?b.hp>hp:p.hp<p.hpMax);
  }
  for(const heroic of [true,false])for(const cls of ['warrior','mage','priest','rogue']){
    const {g,b,n,p}=battle('nt_dragon',12,heroic,cls);
    b.hp=ntFloor(n,b);
    const shoot=()=>ntEncounterTap(g,{x:ntThroneCenter(),y:LH/2+43});
    for(let turn=0;turn<2;turn++){
      ntBegin(g,b);let j=n.cast;
      assert.equal(j.side,turn===0?-1:1);
      if(turn===0){
        shoot();shoot();assert.equal(j.shots,1);assert(!j.hit);
        g.t+=.65;
      }
      while(Math.abs(ntAim(g,j)-j.aim)>.125 && g.t<j.until)g.t+=TICK;
      assert(shoot()&&j.hit);g.t+=.34;ntTickCast(g,b,n,j,TICK);
      assert.equal(n.shards,turn+1);
      g.t=n.breath+.1;ntDragon(g,b,n,TICK);j=n.cast;
      assert.equal(j.kind,'breath');
      assert.equal(j.walls[turn].r,118);
      for(const u of g.party)Object.assign(u,{x:j.walls[turn].x,y:j.walls[turn].y});
      const hp=p.hp;
      g.t=j.until;ntTickCast(g,b,n,j,TICK);
      assert(!n.cast&&p.hp===hp&&n.zones.length);
    }
    ntDragon(g,b,n,TICK);assert.equal(n.stage,2);assert.equal(n.zones.length,0);
    ntBegin(g,b);const j=n.cast;
    assert.equal(j.kind,'wing');
    const m=j.marks.find(q=>q.by===p.id);
    assert(m);
    for(const q of j.marks){const u=g.byId[q.by];u.x=q.x;u.y=q.y}
    const y=p.y;g.t=j.t0+1.2;ntTickCast(g,b,n,j,TICK);assert.notEqual(p.y,y);
    const wind=j.wind;
    g.t=j.t0+3.6;ntTickCast(g,b,n,j,TICK);assert(wind*j.wind<0);
    for(let i=0;i<65&&n.cast;i++){
      p.y=m.y;g.t+=TICK;ntTickCast(g,b,n,j,TICK);
    }
    assert.equal(n.wing,1);b.hp=ntFloor(n,b);ntDragon(g,b,n,TICK);
    assert.equal(n.stage,3);assert(!n.split);
    b.hp=ntFloor(n,b);
    for(let i=0;i<4;i++){
      g.t=n.final-39.9+i*10;ntDragon(g,b,n,TICK);
      const q=n.cast.marks[0],u=g.byId[q.by];
      assert.equal(u===p,i%2===1);
      for(let k=0;k<6&&n.cast;k++){
        u.x=q.x;u.y=q.y;u.moving=1;
        g.t+=TICK;ntTickCast(g,b,n,n.cast,TICK);
      }
      assert.equal(n.lights,i+1);
    }
    g.t=n.final;ntDragon(g,b,n,TICK);assert.equal(n.stage,4);assert.equal(n.perfect,heroic);
    assert.equal(n.until,g.t+15);
    g.t=n.until+.01;ntDragon(g,b,n,TICK);
    assert(n.reason.includes('龙心未碎'));rounds++;
  }
  for(const k of ['scale','wing','bell']){
    const {g,n,b}=battle('nt_dragon',92,true);
    if(k==='wing')ntAdvance(g,b,n,2);
    if(k==='bell'){ntAdvance(g,b,n,3);g.t+=5.1;ntDragon(g,b,n,TICK)}
    else ntBegin(g,b);
    const j=n.cast;assert.equal(j.kind,k);
    g.t=j.until+.01;ntTickCast(g,b,n,j,TICK);
    assert.equal(n.miss,1);assert(!n.cast);
    g.khRetreat='manual';retryStage(g);
    assert(!g.night&&!g.khDuty&&!g.seal);
  }
  return rounds;
}
const env={assert,window:{addEventListener(){}},setInterval(){},document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}}}};
vm.runInNewContext(raw.replace('/* party05-end */',()=> 'globalThis.rounds=('+throne+')()'),env,{timeout:30000});
console.log('窃星棋局与断桥四阶段通过',env.rounds,'组，另测三类反噬、射失补发、逆风、失误与重整。');
