'use strict';
// node tests/map-guide-test.cjs index.html
// 发布页内存测试。实际创建副本，禁止查阅手册消耗随机数、改变战斗或写入存档。
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const raw=fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(raw?.includes('function khMapLootHtml('),'请先构建游戏入口');
function test(){
  const seen=new Set(),random=Math.random,roll=MRND;
  let checks=0,cards=0,words=0;
  function snapshot(g){
    const visited=new WeakSet();
    return JSON.stringify([SAVE,g],(k,x)=>{
      if(x&&typeof x==='object'){
        if(visited.has(x))return;
        visited.add(x);
      }
      return x;
    });
  }
  function check(g,id){
    const k=g.ks,guide=g.raid?khMapRaidGuide(g,id):khMapFiveGuide(g,id);
    const text=s=>typeof s==='string'&&s.trim().length>0;
    assert(guide&&[guide.key,guide.tank,guide.heal,guide.dps].every(text),id+' 缺少打法或职责');
    // 首领手册（用户 2027-01-01：不能简单描述，和猜谜一样）。每个技能都要写清样子、做法、后果，页面排得出来
    const book=KH_BOSS_BOOK[id==='gu'?'qinpi':id==='tq_chao'||id==='tq_xing'?'tq_chen':id];
    assert(book,id+' 没有手册');assert(guide.lose.length>=3&&guide.lose.every(text),id+' 缺少打不过先查什么');
    assert(guide.moves.length>=4&&guide.moves.every(m=>[m.n,m.who,m.at,m.see].every(text)&&m.act.length&&m.act.every(text)&&(m.bad||m.good)),id+' 技能没写全');
    assert(guide.moves.every(m=>!m.only||(m.only==='hero')===!!g.heroic),id+' 难度串了');
    if(g.raid&&g.heroic)assert(book.moves.some(m=>m.only==='hero'||m.hx),id+' 英雄没有单独说明');
    if(g.raid)assert(!/undefined|NaN/.test(guide.extra));
    const page=khBookMovesHtml(guide)+khBookLoseHtml(guide)+[guide.key,guide.tank,guide.heal,guide.dps].map(khBookText).join('');
    assert(!/[{}]|undefined|NaN/.test(page.replace(/style="[^"]*"/g,'')),id+' 页面上有没换掉的记号');
    assert.equal((page.match(/<section/g)||[]).length,guide.moves.length);
    words+=page.replace(/<[^>]+>/g,'').length;
    if(!g.raid){
      assert.equal(guide.extra.includes(TW_HIGH_RULES[g.dgId][0]),!!k&&k.lv>=15);
      assert.equal(guide.extra.includes('55%'),!!k&&k.lv>=18&&id===ksLastBoss(g.dgId));
      if(k?.has.kunhua)assert(guide.extra.includes(KS_AFF.kunhua.n));
    }
    const h=khMapLootHtml(g,id);
    assert(!/NaN|undefined|<button/.test(h),id);
    const actual=[...h.matchAll(/data-(?:it|kml-ride)="([^"]+)"/g)].map(m=>m[1]);
    const expected=k?KS_BASE[g.dgId].filter(x=>canUse(CH.cls,ITEM[x]))
      .map(x=>ksItemId(x,ksLootLv(k.lv,ksTime(g)>k.limit))):
      khJournalLoot(CH,{boss:id,place:{}},g.party,g.heroic).rows.map(r=>r.id);
    if(khOrangeEligible(CH,id,!!k))expected.push(khOrangePick(CH));
    assert(actual.length&&h.includes('<details'),id+' 无可展开掉落');
    assert.deepEqual(actual.sort(),expected.sort(),id+' 掉落池不符');
    seen.add(id);checks++;cards+=actual.length;
  }
  for(const cls of CLS_LIST){
    CH=newChar('seal','human',cls,'巡使');CH.lv=LV_CAP;SAVE.chars=[CH];SAVE.cur=0;
    const ps=charStats(CH);
    for(const [dg,d] of Object.entries(DUNGEON)){
      const modes=d.raid?[{heroic:false},{heroic:true}]:[{}, {ks:{lv:9,aff:[]}}, {ks:{lv:18,aff:['kunhua']}}];
      for(const mode of modes){
        const g=G=newDungeon(ps,dg,517,mode);
        assert(d.raid?g.raid:g.tw,dg);
        if(g.ks?.lv===18){g.ks.go=true;g.t=g.ks.limit+1}
        const before=snapshot(g),rnd=g.rnd;
        g.rnd=Math.random=MRND=()=>assert.fail('查阅时使用随机数');
        for(const id of raidBosses(dg))check(g,id);
        g.rnd=rnd;Math.random=random;MRND=roll;
        assert.equal(snapshot(g),before,dg+' 查阅改动了存档或战斗');
      }
    }
  }
  assert.equal(seen.size,39);
  assert.deepEqual(khMapFiveGuide(null,'gu'),khMapFiveGuide(null,'qinpi'));
  for(const id of ['tq_chao','tq_xing'])assert.deepEqual(khMapRaidGuide(null,id),khMapRaidGuide(null,'tq_chen'));
  CH.dg.nt_dragon=KH_MOUNT_PITY;CH.khOrPity=KH_ORANGE_PITY;
  CH.raid={wk:weekKey(Date.now()),done:['nt_dragon']};
  const preview=heroic=>khMapLootHtml(newDungeon(charStats(CH),'night',517,{heroic}),'nt_dragon');
  const h=preview(true).replace(/<[^>]+>/g,' ');
  assert.match(h,/烬翼幼龙\s*个人坐骑\s*100%/);
  assert.match(h,/个人橙装.{0,30}100%/);
  assert(!h.includes('本周已结算'));
  assert.match(preview(false),/本周已结算/);
  CH.bag.push(...[0,1,2].map(i=>khOrangeId(CH.cls,i)));
  assert(preview(true).includes('晨星碎片 ×'+KH_ORANGE_SHARDS));
  return {bosses:seen.size,checks,cards,averageWords:Math.round(words/checks)};
}
const env={assert,window:{addEventListener(){}},setInterval(){},
  document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}}}};
vm.runInNewContext(raw.replace('/* party05-end */',()=> 'globalThis.result=('+test+')()'),env,{timeout:60000});
console.log('小地图首领手册通过，已核对职责、技能、掉落与只读性',env.result);
