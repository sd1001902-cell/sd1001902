'use strict';
// 临时角色。离线结算只给经验提速，双阵营新任务按实际掉落和交付流程验收。
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
function run(){
  // 任务里说的方向：从本阵营的营地看过去，和真实坐标差不到 45 度，跟世界频道答的一致
  {
    const angle={东:0,东南:45,南:90,西南:135,西:180,西北:225,北:270,东北:315};let said=0;
    for(const Q of QUEST)for(const [fac,text] of [['seal',Q.s],['star',Q.t]]){
      const words=[...(text||'').matchAll(/(?:^|[，。去])(东北|西北|东南|西南|东|西|南|北)(?=边|的|坡|岸|那|是|松)/g)];
      if(!words.length||Q.obj.k==='talk')continue;
      const Z=ZONES[qZone(Q)],camp=Z.camp[fac],ch={fac,lv:40,qd:{},q:{[Q.id]:{n:0,got:[]}}};
      let [x,y]=qWhere(ch,Q);
      if(x===camp[0]&&y===camp[1])({x,y}=Z.areas.slice().sort((a,b)=>b.mobs.filter(m=>Q.obj.mobs.includes(m)).length-a.mobs.filter(m=>Q.obj.mobs.includes(m)).length)[0]);
      for(const [,word] of words){
        const off=Math.abs(((Math.atan2(y-camp[1],x-camp[0])*180/Math.PI-angle[word])%360+540)%360-180);
        assert(off<=45,Q.id+' '+fac+' 说'+word+'，差 '+Math.round(off)+' 度');said++;
      }
    }
    assert(said>=30,'只查到 '+said+' 句');
  }
  // 满包交任务：卖一件最便宜的杂物腾位，没有杂物就进待领取。奖励、心爱的装备都不会被卖
  {
    const keep='set3_priest_head',turn=junk=>{
      const ch=CH=newChar('seal','human','mage','满包');
      ch.lv=5;ch.qd={q1:1,q2:1};ch.eq.head='g_cloth_head_2';ch.q.q5={n:1,got:[]};
      ch.bag=[...junk,...Array(khBagCap(ch)-junk.length).fill(keep)];
      assert(junk.every(id=>isJunk(ch,id))&&!isJunk(ch,keep));
      const gold=ch.gold,r=qTurnIn(ch,'q5');SAVE.chars=[ch];SAVE.cur=0;
      assert.equal(ch.bag.filter(id=>id===keep).length,khBagCap(ch)-junk.length);assert.equal(qTurnIn(ch,'q5'),null);
      khCheckImport(JSON.parse(khSerialize(SAVE)));
      return {ch,r,paid:ch.gold-gold-QBY.q5.rew.gold};
    };
    const reward='b_q5_staff',cheap='w_staff',dear='g_cloth_head_1';
    assert(ITEM[cheap].price<ITEM[dear].price);
    let {ch,r,paid}=turn([dear,cheap]);
    assert(r.worn&&!r.held);assert.equal(ch.eq.weapon,reward);assert.equal(paid,ITEM[cheap].price);assert.equal(r.sold,paid);
    assert(ch.bag.includes(dear)&&!ch.khStash);assert.match(turnMsg(QBY.q5,r),/已换上.*卖掉一件杂物腾位/);
    ({ch,r,paid}=turn([]));
    assert(r.held&&!r.sold&&!r.worn);assert.equal(paid,0);assert.deepEqual(ch.khStash.map(x=>x.id),[reward]);
    assert.equal(ch.khFinds[reward].source,'任务 · 灰鬃');assert.match(turnMsg(QBY.q5,r),/已放进「待领取」/);
    ch.bag.pop();assert(khStashTake(ch,ch.khStash[0]));assert(ch.bag.includes(reward)&&!ch.khStash);
  }
  // 五人本首领的一句打法：15 个都有，写到的招名、数字和招式数据一致
  {
    const five=DG_LIST.filter(id=>!DUNGEON[id].raid).flatMap(id=>DUNGEON[id].stages.map(s=>s.boss).filter(Boolean));
    assert.equal(five.length,15);assert.deepEqual(Object.keys(KH_FIVE_TIPS).sort(),five.slice().sort());
    const move=(id,k)=>['abil','m4','m5','m6'].flatMap(m=>MOB[id][m]||[]).find(a=>a.k===k);
    for(const id of five){
      const names=['abil','m4','m5','m6'].flatMap(m=>MOB[id][m]||[]).map(a=>a.n);
      for(const [,n] of KH_FIVE_TIPS[id].matchAll(/「(.+?)」/g))assert(names.includes(n),id+' 没有「'+n+'」这一招');
      assert(KH_FIVE_TIPS[id].length<=34,id+' 太长');
    }
    for(const [id,want] of [['golem',[move('golem','pads').need+' 秒','四成血']],['qinpi',[MOB.qinpi.swap.down+' 秒']],
      ['gudiao',[move('gudiao','snatch').t+' 秒']],['tg_jiufeng',[move('tg_jiufeng','rebirth').t+' 秒']]])
      for(const s of want)assert(KH_FIVE_TIPS[id].includes(s),id+' '+s);
    assert.equal(Math.round(move('golem','pads').pct*10),4);assert(move('bifang','los').pct>=1);
    assert.equal(move('jiuying','chain').cnt,3);assert.equal(move('kui','ring').cnt,3);
  }
  loadGame();MRND=mkRng(4545);
  for(const lv of [1,9,10,16,29,39,40]){
    const ch=newChar('seal','human','mage','夜归');ch.lv=lv;
    const now=ch.last+24*3600e3;
    assert.equal(idleCalc(ch,ch.last+60e3),null);
    const expected=newChar('seal','human','mage','对照');expected.lv=lv;
    const g=gainXp(expected,12*65*mobXp(lv,lv));
    const grant=idleCalc(ch,now);
    assert.equal(grant.h,12);assert.equal(grant.xp,g.v);
    assert.equal(ch.lv,expected.lv);assert.equal(ch.xp,expected.xp);
    assert.equal(grant.gold,Math.round(48*(1+lv*.5)*1.5));assert.equal(grant.items.length,4);
    assert.equal(idleCalc(ch,now),null);assert.equal(ch.last,now);
  }
  for(const fac of ['seal','star'])for(const [lv,id] of [[16,'m15'],[19,'m16'],[29,'y15'],[39,'z16']]){
    const q=QBY[id],z=ZONES[qZone(q)],a=z.areas.find(a=>a.id===q.obj.at);
    assert.equal(q.lv,lv);assert(a&&q.obj.mobs.every(m=>a.mobs.includes(m)));
    const ch=CH=newChar(fac,FAC[fac].races[0],'mage','营地');ch.lv=lv-1;ch.qd[q.pre]=1;
    assert(!qAccept(ch,id));ch.lv++;assert(qAccept(ch,id));
    assert.deepEqual(qWhere(ch,q),[a.x,a.y]);assert(qPic(q,66,66));
    qOnKill(ch,'wolf');assert.equal(ch.q[id].n,0);
    for(let i=0;i<100&&qState(ch,q)!=='ready';i++)qOnKill(ch,q.obj.mobs[i%q.obj.mobs.length]);
    assert.equal(qState(ch,q),'ready');assert(qWhere(ch,q).every(Number.isFinite));
    const xp=khQuestXp(ch,q),r=qTurnIn(ch,id);
    assert(r.xp>0&&r.xp===xp&&r.gold===q.rew.gold);
    assert.equal(qState(ch,q),'done');assert.equal(qTurnIn(ch,id),null);
  }
  // 蛇谷一窝一只。脆的职业穿同级绿装全自动，18、19 级不能打着打着老倒。
  for(const [cls,tree] of [['mage',0],['mage',1],['hunter',0]])for(const lv of [18,19])for(const seed of [11000,22000]){
    const ch=newChar('seal','human',cls,'历练');ch.lv=lv;
    for(const j of botTrees(cls,tree))for(const t of TREE[cls][j].t)for(let i=0;i<t.max;i++)if(!talAdd(ch,t.id))break;
    lvLearn(ch);
    for(const s of SLOTS){const id=greenFor(cls,s,tierOf(lv));if(ITEM[id]&&mayEquip(ch,ITEM[id]))ch.eq[s]=id}
    const a=ZONES.marsh.areas.find(a=>a.id==='snake');
    const g=newField(charStats(ch),ch.fac,seed+lv,{auto:true,zone:'marsh',at:[a.x,a.y]});
    g.autoOpt={ax:a.x,ay:a.y,r:AUTO_R,mobs:null,hold:false};
    let down=0,kills=0;
    for(let i=0;i<45/TICK;i++){
      tickG(g);
      for(const e of g.ev){if(e.k==='kill')kills++;if(e.k==='die'&&e.u===g.player.id)down++}
      g.ev.length=0;
    }
    assert(kills>0);assert.equal(down,0,cls+tree+' '+lv+' 级在蛇谷倒了 '+down+' 次');
  }
  console.log('离线经验、12 小时上限、重复结算、金币和装备数量、双阵营 16/19/29/39 级任务指引与交付、蛇谷挂机不倒通过');
}
const source=fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1];
const node={querySelectorAll(){return []},classList:{add(){},remove(){}}};
vm.runInNewContext(source.replace('/* party05-end */',()=>';('+run+')();'),{
  assert,console,window:{addEventListener(){}},setInterval(){},requestAnimationFrame(){},performance:{now:()=>0},
  document:{head:{insertAdjacentHTML(){}},querySelector(){return node},querySelectorAll(){return []}},
  localStorage:{getItem(){return null},removeItem(){},setItem(){}}},{timeout:15000});
