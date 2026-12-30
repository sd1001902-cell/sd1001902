'use strict';
// node tests/leveling-test.cjs [index.html]。临时角色，内存存档。升级路上的规矩，四章通用：
// 五人本提示和招式数据一致，离线只给休息额度，据点奖励只发一次、满包不丢，老角色按等级对到据点，每章的副本都接得上据点。
// 真走真打的计时在 level-posts.cjs / leveling-sim.cjs，各章的摆怪和带路在各章自己的 posts-*.cjs。
const {run}=require('./posts-lib.cjs')(process.argv[2]);
run(async()=>{
  let now=1798500000000;Date.now=()=>now;Math.random=mkRng(5001);
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
  const CHAPS=['south','qing','youshan','zhuolu'].filter(c=>KhPosts.book(c)&&KhPosts.chain(c,{fac:'seal'}).length);
  assert(CHAPS.includes('south'));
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
  MRND=mkRng(4545);
  for(const lv of [1,9,10,16,29,39,40]){
    const ch=newChar('seal','human','mage','夜归');ch.lv=lv;
    const now=ch.last+24*3600e3;
    const grant=idleCalc(ch,now);
    assert.equal(ch.lv,lv);assert.equal(ch.xp,0);assert.equal(ch.gold,0);assert.equal(ch.bag.length,0);
    if(lv===LV_CAP){assert.equal(grant,null);assert.equal(khRestLeft(ch),0)}
    else{
      assert.equal(grant.h,24);assert.equal(grant.total,Math.round(xpNeed(lv)*1.5));
      assert.equal(grant.added,grant.total);assert.equal(khRestLeft(ch),grant.total)
    }
    assert.equal(idleCalc(ch,now),null);assert.equal(ch.last,now);
  }

  // 据点奖励：交一次发一次。背包满了进待领取，原来的东西一件不少
  onLevelUp=()=>{};let btns=null;KhPlate.page=(t,o,h,b)=>{btns=b};
  const big=()=>{const b=btns.find(b=>b.big);btns=null;b.fn()};
  let waves=0;
  for(const chap of CHAPS)for(const fac of ['seal','star'])for(const cls of Object.keys(CLS)){
    const book=KhPosts.book(chap),ch=newChar(fac,FAC[fac].races[0],cls,'山行');
    ch.lv=book.from;ch.posts={v:1,[chap]:{i:0,w:0,on:0,n:{}}};CH=ch;G=null;
    const host={chap,after(){},save(){},go(){}},keep='set3_priest_head';
    for(const post of KhPosts.chain(chap,ch))for(const [w,wave] of post.waves.entries()){
      ch.lv=Math.min(book.to-1,Math.max(book.from,Math.floor(post.lv[0])));ch.xp=0;
      let v=KhPosts.view(chap,ch);assert.equal(v.post.id,post.id);assert.equal(KhPosts.state(chap,ch).w,w);
      if(v.phase==='offer'){assert(KhPosts.talk(host));big()}      // 上一轮交完会顺手接上下一轮
      v=KhPosts.view(chap,ch);if(v.phase==='offer'){KhPosts.talk(host);big();v=KhPosts.view(chap,ch)}
      assert.equal(v.phase,'work',post.id+' 接不上');
      for(const j of v.jobs)if(j.k==='kill')for(let n=0;n<j.need;n++)KhPosts.kill(chap,ch,j.mobs[n%j.mobs.length],j.trip);else if(j.k==='dungeon')for(let n=0;n<j.need;n++)KhPosts.clear(j.dg);else KhPosts.hit(chap,ch,j.id,j.need);
      v=KhPosts.view(chap,ch);assert.equal(v.phase,'turnin',post.id+' 做满了还不能交');
      const r=KhPosts.prize(v,ch);if(wave.gift?.gear)assert(r.item&&(mayEquip(ch,ITEM[r.item])||canUse(cls,ITEM[r.item])&&ITEM[r.item].lv<=post.lv[1]),post.id+' '+cls+' 的奖励装备穿不上');
      ch.bag=Array(khBagCap(ch)).fill(keep);delete ch.khStash;delete ch.khGear;
      const gold=ch.gold,lv=ch.lv;let sum=0,all=ch.xp;
      KhPosts.talk(host);const turn=btns;big();btns=null;
      for(let l=lv;l<ch.lv;l++)sum+=xpNeed(l);sum+=ch.xp-all;
      assert.equal(sum,ch.lv>=LV_CAP?sum:r.xp,post.id+' 任务经验不对');assert.equal(ch.gold,gold+r.gold);
      assert.equal(ch.bag.filter(x=>x===keep).length,khBagCap(ch),'满包时动了原来的东西');
      if(r.item)assert.deepEqual((ch.khStash||[]).map(a=>a.id),[r.item],post.id+' 满包时奖励没进待领取');
      const paid=JSON.stringify([ch.gold,ch.xp,ch.lv,ch.khStash]);
      turn.find(b=>b.big).fn();btns=null;assert.equal(JSON.stringify([ch.gold,ch.xp,ch.lv,ch.khStash]),paid,post.id+' 重复发奖');
      waves++
    }
    // 据点全交完，等级没到就指去再打一趟副本，到了本章末级才算走完。
    const v=KhPosts.view(chap,ch);
    if(ch.lv<KhPosts.book(chap).to){assert(v.again&&v.at.k==='dungeon',chap+' 章末没有指路');assert.equal(KhPosts.view(chap,{...ch,lv:KhPosts.book(chap).to}).phase,'end')}
    else assert.equal(v.phase,'end')
  }
  // 老角色按等级对号入座；坏掉的进度读得过来；过了本章等级就算走完
  for(const chap of CHAPS){
    const book=KhPosts.book(chap),ch=newChar('seal','human','mage','老友');let prev=-1;
    for(let lv=1;lv<=LV_CAP;lv++){
      ch.lv=lv;delete ch.posts;const v=KhPosts.view(chap,ch),i=ch.posts[chap].i;
      assert(i>=prev,'等级高了反而退回前面的据点');prev=i;
      if(lv<book.from)assert.equal(i,0);if(lv>=book.to)assert.equal(v.phase,'end');else assert.equal(v.phase,'offer');
      assert(KhPosts.check(ch.posts))
    }
    ch.lv=book.from;for(const bad of [{i:99,w:0,on:0,n:{}},{i:0,w:9,on:1,n:{}},{i:'x'},null]){ch.posts={v:1,[chap]:bad};assert(KhPosts.view(chap,ch).post);assert(KhPosts.check(ch.posts))}
    // 末尾据点的副本：人到了那个等级要进得去，打通就记数，别的本不串
    const dg=KhPosts.chain(chap,ch).flatMap(p=>p.waves.flatMap(w=>w.jobs.filter(j=>j.k==='dungeon').map(j=>[p,j])));
    for(const [p,j] of dg){
      const D=DUNGEON[j.dg];assert(D&&!D.raid,j.dg);assert((D.min||8)<=p.lv[0],p.name+' 按 '+p.lv[0]+' 级设计，'+D.n+' 要 '+D.min+' 级才能进')
    }
  }
  console.log('通过 · 15 个首领提示、休息额度、'+CHAPS.length+' 章 '+waves+' 次据点交付（七职业两阵营，满包、防重发）、老角色对号入座、副本门槛')
}).catch(e=>{console.error(e.stack);process.exitCode=1});
