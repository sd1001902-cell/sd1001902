'use strict';
// 只在内存中创建临时队伍，逐组模拟击杀、团灭和重试。用于验证机制，不作为难度或通关时间样本。
const {readFileSync}=require('node:fs');
const {Script}=require('node:vm');
const assert=require('node:assert/strict');

function exercise(){
  loadGame();
  KS_ON=true;
  CH=newChar('star','zhong','mage','词缀试跑');
  CH.lv=LV_CAP; CH.qd.q11=1; CH.eq={weapon:KH_LEGEND.mage};
  for(const part of KH_WEAVE_PARTS.filter(Boolean)) CH.eq[part]='set'+KH_TIERS.at(-1)+'_mage_'+part;
  SAVE.chars=[CH];SAVE.cur=0;
  const ps=charStats(CH);

  const alive=g=>g.units.filter(e=>e.team===1&&e.alive);
  const place=(g,x,y)=>{
    for (const u of g.party){
      u.x=u.px=x;u.y=u.py=y;
      if(u.pet)Object.assign(u.pet,{x,y,px:x,py:y})
    }
  };
  for(const dg of KS_DG){
    const plain=newDungeon(ps,dg,107,{auto:true});
    check.ok(!plain.tw&&!plain.ks&&plain.dg.stages.length>1);
    const stages=[1,3,4],expected=stages.map(i=>[i,DUNGEON[dg].stages[i].boss,i===4?1:0]);
    check.deepEqual(plain.dg.stages.flatMap((s,i)=>s.boss?[i]:[]),stages,'普通本三场首领顺序不变');
    const current=newDungeon(ps,dg,107,{auto:true,ks:{lv:8}});
    check.deepEqual(current.ks.aff,ksAffixes(8));
    check.ok(!current.ks.go&&current.tw.a===5&&current.tw.b===10);
    // 最后一组已脱战，残留毒池才把玩家烧倒。不能让自动队伍永远等在原地。
    const late=G=newDungeon(ps,dg,107,{auto:true,ks:{lv:8,aff:['xiangliu']}});
    const p=late.player;
    p.hp=1;late.ks.go=true;
    late.ks.pools.push({x:p.x,y:p.y,id:1,r:70,t:6,acc:0});
    dungeonTick(late,.5);
    check.ok(!p.alive&&!late.pull&&late.state==='play');
    p.deadT=3;
    dungeonTick(late,TICK);
    check.ok(p.alive&&p.hp===Math.round(p.hpMax*.5),'脱战后倒地应能半血起身');
    check.equal(late.ks.deaths,1);
    for(const a of [3,4,5])for(const b of [9,10]){
      // 同时注入六个词缀，覆盖跨区、未开怪不受影响、召唤与假死判定。
      const g=G=newDungeon(ps,dg,107,{auto:true,ks:{lv:8,aff:Object.keys(KS_AFF),trail:[a,b]}});
      const k=g.ks,q=g.tw,label=dg+' '+a+'/'+b;
      check.equal(k.limit,720);check.ok(!k.go);
      check.ok(!g.party.some(u=>u.pet&&dist(u.pet,u)>1));
      const first=alive(g).filter(e=>e.twIdx===0),other=alive(g).filter(e=>e.twIdx===1);
      const [one,two]=first;
      engage(g,one,g.tank);
      check.ok(first.every(e=>e.combat)&&other.every(e=>!e.combat),label+' 拉怪隔离');
      dungeonTick(g,TICK);
      check.ok(k.go);
      ksJiuying(g,11,true);check.ok(first.some(e=>e.bc?.ks));
      ksFire(g,26,true);check.ok(k.fire);
      two.hp=Math.round(two.hpMax*.4);
      const hp=two.hp;
      kill(g,one,g.player);
      check.ok(k.pools.length&&two.hp>hp);
      dungeonTick(g,TICK);check.equal(k.sup,0);
      for(const u of g.party)kill(g,u,two);
      check.equal(g.state,'wipe');check.equal(k.deaths,5);
      g.t+=3;const time=ksTime(g);
      retryStage(g);
      check.equal(time,ksTime(g));check.equal(k.sup,0);
      check.equal(alive(g).filter(e=>e.twIdx===0).length,first.length-1);
      check.ok(!alive(g).some(e=>e.ksKey===one.ksKey));
      check.ok(!k.fire&&!k.pools.length&&!k.feast.length);
      const allKeys=new Set([one.ksKey]);
      let total=0,clears=0;
      for(let count=0;count<=groups.length&&g.state==='play';count++){
        const i=q.next,[room,X,Y,bp]=groups[i],point=unproj(X,Y);
        place(g,point.x,point.y);
        if(q.where!==room)twVisit(g,room);
        const pack=alive(g).filter(e=>e.twIdx===i);
        check.ok(pack.length,label+' 目标组 '+i+' 应有活怪');
        const encounter=[3,7,10].includes(room);
        if(encounter){
          check.equal(total,[3500,dg==='ruins'?7400:7500,KS_NEED][clears],label+' 首领前主路镇压');
          check.equal(g.stage.boss,expected[clears][1]);
          check.ok(pack.every(e=>e.kind==='boss'&&!e.ksOpt));
          if(g.stage.boss==='qinpi'){
            check.deepEqual(pack.map(e=>e.mob).sort(),['gu','qinpi']);
            if(b===9)pack.reverse(); // 两种击杀顺序都只算一场
          }else check.equal(pack.length,1);
        }
        engage(g,pack[0],g.tank);
        g.t+=2;dungeonTick(g,TICK);
        for(const e of pack){
          check.ok(!allKeys.has(e.ksKey),label+' 重复击杀 '+e.ksKey);allKeys.add(e.ksKey);
          if(e.kind==='boss'){
            e.hp=Math.round(e.hpMax*.2);ksRage(g);check.equal(e.ksRage,1);
            ksKun(g,31,e);
            const adds=alive(g).filter(x=>x.ksKun&&x.sumBy===e.id);
            check.equal(adds.length,2);
            check.ok(adds.every(x=>x.sumBy===e.id&&x.combat&&twFind(g,...plane(x))>=0&&dist(e,x)<e.r+81));
            const before=e.hp;kill(g,adds[0],g.player);check.ok(e.hp<before);
            check.equal(k.sup,total);
          }
          kill(g,e,g.player);
          if(e.down>0){
            dungeonTick(g,TICK);
            check.ok(e.alive&&!q.beaten[i]&&!k.done&&e.hp===1,'双禽垂死不能提前结算');
            check.equal(g.ev.filter(x=>x.k==='clear').length,clears);
          }
          if(e.alive&&e.m6egg){
            dungeonTick(g,TICK);
            check.ok(!q.beaten[i]&&!k.done,'九凤火茧不能提前结算');
            kill(g,e,g.player)
          }
        }
        check.equal(k.sup,total,'不能逐个击杀计镇压');
        dungeonTick(g,TICK);
        if(twBlast(g)){g.t+=7;dungeonTick(g,TICK)}
        check.ok(!alive(g).some(e=>e.ksKun),'首领死亡后不能留下小鲲');
        total=Math.min(KS_NEED,total+bp);
        check.equal(k.sup,total,label+' 清组 '+i+' 计分');
        check.ok(q.beaten[i]);dungeonTick(g,TICK);
        check.equal(k.sup,total);
        if(encounter){
          clears++;
          if(room!==10){
            check.ok(!k.done&&!g.result);
            retryStage(g);dungeonTick(g,TICK);
            check.ok(!alive(g).some(e=>e.twIdx===i),'重试不可复活已击败首领');
          }
          check.deepEqual(g.ev.filter(e=>e.k==='clear').map(e=>[e.i,e.boss,e.last]),expected.slice(0,clears));
        }
      }
      check.equal(clears,3);
      check.equal(g.result,'win',label);check.equal(k.res.sup,KS_NEED);
      check.equal(g.ev.filter(e=>e.k==='ksFull').length,1);
      check.equal(g.ev.filter(e=>e.k==='ksDone').length,1);
      check.deepEqual(g.ev.filter(e=>e.k==='clear').map(e=>[e.i,e.boss,e.last]),expected);
      check.ok(!g.ev.some(e=>e.k==='ksWave'));
      check.equal(ksDebrief(g).stages.length,11);
    }
  }
}

const file=process.argv[2]||'index.html';
const js=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert.ok(js,'未找到 05 程序');
const disk=new Map(), localStorage={getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)};
const math=Object.create(Math);
let seed=733;
math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const env={check:assert,console,Math:math,localStorage,performance:{now:()=>0},
  window:{addEventListener(){}},setInterval(){},document:{hidden:true,querySelectorAll(){return []},head:{insertAdjacentHTML(){}}}};
new Script(js.replace('/* party05-end */',()=>'('+exercise.toString()+')();'),{filename:file}).runInNewContext(env,{timeout:300000});
console.log('通过 · 五秘境 30 条路线逐组镇压、重试、三王奖励事件、六词缀与复盘');
