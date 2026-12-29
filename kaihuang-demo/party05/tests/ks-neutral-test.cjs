'use strict';
// node tests/ks-neutral-test.cjs index.html
// 隔离验证同配装坦克的刑天承伤和真实小鲲回流事件，不改动游戏代码或用户存档。
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const file=path.resolve(process.argv[2]||'index.html');
const game=require('./linear-trail.cjs')(file).match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1];
const src=fs.readFileSync(path.join(path.dirname(file),'tests','heroic-gear-sim.cjs'),'utf8');
const start=src.indexOf('  function outfit('),end=src.indexOf('  function fight(',start);
assert(start>=0&&end>start);
function exercise(){
  loadGame();KS_ON=true;
  function fresh(mode,lv){
    const ai=mode==='AI',tank=outfit('T2','warrior',0);
    tank.race='dwarf';
    CH=ai?outfit('T2','mage',0):tank;
    SAVE.chars=[CH];SAVE.cur=0;
    const g=G=newDungeon(charStats(CH),'ruins',17,{auto:mode==='自动',ks:{lv,aff:['xingtian','kunhua']}});
    const t=g.tank;
    assert.equal(t.kind,ai?'bot':'pc');
    if(ai){
      const p={n:t.name,c:t.cls,r:t.race,f:t.fac};
      khPartyBind(t,{eq:{...tank.eq},lv:40,log:[]},0,40,'neutral',p);
    }
    assert.equal(t.cls,'warrior');assert.equal(roleOf(t),'tank');
    twSetGoal(g,groups.findIndex(s=>s[0]===3));twVisit(g,3);
    const b=g.boss;
    assert(b.alive&&b.ksBig&&g.ks.has.xingtian&&g.ks.has.kunhua);
    b.combat=true;b.combatT=g.t;g.pull=true;
    return g;
  }
  const errors=[];
  function verify(ok,msg){if(!ok)errors.push(msg)}
  function hit(mode,lv,stale){
    const g=fresh(mode,lv),b=g.boss,t=g.tank;
    const desc=lv+' 层 '+mode+(stale?' 残留状态':'');
    const opts={raw:1,nocrit:1,melee:1,phys:1};
    const base=ksHitK(g,b,t,opts);
    b.hp=Math.floor(b.hpMax*.29);
    let rolls=0;
    const rng=g.rnd;
    g.rnd=()=>{rolls++;return rng()};
    ksRage(g);
    g.rnd=rng;
    assert.equal(b.ksRage,1);assert(b.atkK>=1.2);
    verify(!rolls,desc+' 狂怒不应替坦克额外掷骰');
    verify(!(t.ksGuardT>g.t),desc+' 意外获得额外减伤');
    if(stale)t.ksGuardT=g.t+8;
    verify(Math.abs(ksHitK(g,b,t,opts)/base-1.3)<1e-9,desc+' 狂怒普攻应只增加三成');
    const hp=t.hp;
    const dmg=dealDmg(g,b,t,400,opts),loss=hp-t.hp;
    assert(loss>0&&t.alive,desc+' 须有实际非致命扣血');
    assert.equal(loss,dmg);
    return {stats:[t.race,t.hpMax,t.armor,t.pow],loss};
  }
  for(const lv of [5,19,20]){
    const normal=hit('手动',lv,false);
    for(const mode of ['手动','自动','AI'])for(const stale of [false,true]){
      if(mode==='手动'&&!stale)continue;
      const row=hit(mode,lv,stale);
      assert.deepEqual(row.stats,normal.stats,'同种族同装坦克面板');
      verify(row.loss===normal.loss,lv+' 层 '+mode+(stale?' 残留状态':'')+' 实扣 '+row.loss+'，手动基准 '+normal.loss);
    }
  }
  // 每轮生成两只，累计回流八只。前六只含满血、溢出和最后一个有效名额。
  const g=fresh('手动',20),b=g.boss;
  const full=Math.round(b.hpMax*ksBite(g,'kunhua','heal'));
  assert(KS_KUN_MAX===6&&full>7&&full*2<b.hpMax);
  const expected=[[0,0,0],[7,7,0],[full*2,full,full],[full*2,0,0]];
  for(const [missing,first,second] of expected){
    b.hp=b.hpMax-missing;
    const prev=b.hp,n=g.ev.length;
    g.t+=30-g.ks.kunT;ksKun(g,30-g.ks.kunT,b);
    assert.equal(g.units.filter(u=>u.alive&&u.ksKun).length,2);
    g.t+=KS_KUN_BACK;ksKun(g,KS_KUN_BACK,b);
    const rows=g.ev.slice(n).filter(e=>e.k==='ksKunBack');
    assert.equal(rows.length,2);assert.equal(b.hp-prev,first+second);
    for(const [i,h] of [first,second].entries()){
      assert.equal(rows[i].u,b.id);
      verify(rows[i].healed===h,'第 '+(g.ks.kunBack-1+i)+' 只回流应报告实际回血 '+h+'，得到 '+rows[i].healed);
    }
  }
  assert.equal(g.ks.kunBack,8);
  assert.equal(errors.length,0,errors.join('\n'));
  console.log('通过 · 18 例刑天同装坦克承伤（手动、自动、AI 与旧状态）及 8 次小鲲回流，含满血、溢出、正常和超限。');
}
const node={querySelectorAll(){return []},classList:{add(){},remove(){}}};
const env={assert,console,window:{addEventListener(){}},setInterval(){},requestAnimationFrame(){},performance:{now:()=>0},
  document:{head:{insertAdjacentHTML(){}},querySelector(){return node},querySelectorAll(){return []}},
  localStorage:{getItem(){return null},removeItem(){},setItem(){}}};
vm.runInNewContext(game.replace('/* party05-end */',()=>src.slice(start,end)+';('+exercise+')()'),env,{timeout:60000});
