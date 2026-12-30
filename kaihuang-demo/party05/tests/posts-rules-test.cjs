'use strict';
// node tests/posts-rules-test.cjs [index.html]。据点任务的规矩，只算账不跑图：四章、两阵营、七职业把名册从头交到尾。
// 没接不算、打错不算、打多不算、重复接交不多给、存档随时能存能读、任务栏没有坏字、奖励穿得上、副本计数、旧角色按等级入座、坏存档挡得住。
// 真跑图、真打怪的整章走查在 posts-south.cjs、posts-qing.cjs、posts-ridge.cjs。
const {run}=require('./posts-lib.cjs')(process.argv[2]);
run(()=>{
  boot();SND_ON=false;SAVE.set.snd=0;popup=()=>{};
  const LV={south:1,qing:10,youshan:20,zhuolu:30},CHAPS=Object.keys(LV),DG={};
  const save=()=>{assert(saveGame());const s=JSON.parse(localStorage.getItem(SAVE_KEY));khCheckImport(s);return s.chars[s.cur]};
  const clean=(s,why)=>assert(s&&!/undefined|NaN|null|\[object/.test(s),why+' '+s);
  let waves=0,gifts=0;
  for(const [n,cls] of CLS_LIST.entries())for(const fac of ['seal','star']){
    const race=FAC[fac].races[n%FAC[fac].races.length];
    SAVE.chars.length=0;SAVE.cur=0;G=null;
    const ch=newChar(fac,race,cls,'据点');assert(addChar(ch));CH=ch;
    for(const chap of CHAPS){
      ch.lv=LV[chap];ch.xp=0;
      const B=KhPosts.book(chap),list=KhPosts.chain(chap,ch),ids=new Set(),view=()=>KhPosts.view(chap,ch);
      assert(list.length>=4&&list.length<=5,chap+' 据点数');assert.equal(KhPosts.state(chap,ch).i,0,chap+' 刚到等级应从头开始');
      for(const [i,post] of list.entries())for(const [w,wave] of post.waves.entries()){
        ch.lv=Math.max(ch.lv,Math.min(B.to-1,Math.floor(post.lv[0])));waves++;
        const s=KhPosts.state(chap,ch),tag=chap+'/'+post.id+'/'+w,jobs=wave.jobs;
        assert.deepEqual([s.i,s.w,s.on],[i,w,0],tag);assert.equal(view().phase,'offer');assert.equal(KhPosts.mark(view()),'!');
        assert(jobs.length>=1&&jobs.length<=3,tag+' 每轮最多三项');
        for(const t of [wave.say,wave.done,post.name,post.npc.name])clean(t,tag);
        const lines=()=>{const L=KhPosts.lines(chap,ch);assert(L.length>=1&&L.length<=4,tag);for(const r of L)clean(r.txt,tag);return L};
        assert.equal(lines().length,2);
        // 没接的不算
        for(const j of jobs)assert.equal(j.k==='kill'?KhPosts.kill(chap,ch,j.mobs[0],j.trip):KhPosts.hit(chap,ch,j.id),null,tag+' 没接也计数');
        assert.equal(KhPosts.turnin(chap,ch),null);
        assert.equal(KhPosts.accept(chap,ch),true);assert.equal(KhPosts.accept(chap,ch),false);assert.equal(KhPosts.mark(view()),'…');
        assert.equal(KhPosts.kill(chap,ch,'没有的怪'),null);assert.equal(KhPosts.hit(chap,ch,'没有的任务'),null);
        for(const [k,j] of jobs.entries()){
          assert(!ids.has(j.id),j.id+' 编号重复');ids.add(j.id);clean(j.t,tag);
          const need=j.k==='look'||j.k==='boss'?1:j.n;assert(need>0&&(j.at||j.trip)||j.k==='pick'||j.k==='dungeon'||j.packs?.length,tag+' '+j.id);
          if(j.k==='kill'){
            assert(j.mobs.every(m=>MOB[m]&&!MOB[m].boss),j.id+' 怪名');
            assert(KhPosts.focus(chap,ch,j.id));const pr=KhPosts.prey(chap,ch);
            // 特色地方的怪：人没到那里、没变身，自动战斗不去找，打死也不算
            if(j.trip){assert(!pr?.some(m=>j.mobs.includes(m))||jobs.some(o=>!o.trip&&o.k==='kill'),j.id+' 没到地方就去打');if(!jobs.some(o=>!o.trip&&o.k==='kill'&&j.mobs.some(m=>o.mobs.includes(m))))assert.equal(KhPosts.kill(chap,ch,j.mobs[0]),null,j.id+' 没到地方也算')}
            else assert.deepEqual([...pr].sort(),[...j.mobs].sort(),j.id+' 自动战斗挑的怪');
          }
          if(j.k==='boss')assert(MOB[j.mob],j.id);
          for(let q=1;q<=need;q++){
            const r=j.k==='kill'?KhPosts.kill(chap,ch,j.mobs[q%j.mobs.length],j.trip):KhPosts.hit(chap,ch,j.id);
            assert(r&&r.job.id===j.id,j.id+' 第 '+q+' 下没算');assert.equal(r.have,q);assert.equal(r.need,need);
            assert.equal(r.full,q===need);assert.equal(!!r.all,q===need&&k===jobs.length-1);
          }
          assert.equal(KhPosts.hit(chap,ch,j.id),null,j.id+' 打满还在加');assert.equal(KhPosts.focus(chap,ch,j.id),false);
          if(j.k==='dungeon')DG[j.dg]=1;
          assert.equal(lines().length,k===jobs.length-1?2:jobs.length+1);
          // 做到一半存盘读回，进度一样
          assert.equal(JSON.stringify(save().posts),JSON.stringify(ch.posts),tag+' 存档');
        }
        const v=view(),due=KhPosts.prize(v,ch);assert.equal(v.phase,'turnin');assert.equal(KhPosts.mark(v),'?');
        assert(Number.isInteger(due.xp)&&due.xp>=0&&Number.isInteger(due.gold)&&due.gold>=0,tag);
        if(wave.gift?.gear){const it=ITEM[due.item];assert(it&&(mayEquip(ch,it)||canUse(cls,it)&&it.lv<=v.post.lv[1]),tag+' '+cls+' 的奖励穿不上 '+due.item);gifts++}
        const r=KhPosts.turnin(chap,ch);
        assert.deepEqual([r.xp,r.gold,r.pot,r.item],[due.xp,due.gold,due.pot,due.item]);
        assert.equal(KhPosts.turnin(chap,ch),null,tag+' 交了两次');
        assert.equal(!!r.left,w===post.waves.length-1);
      }
      // 据点交完等级还差一点：指去再打一趟副本，不记数也不给奖励。升到了就算走完。
      if(ch.lv<B.to){
        const v=view(),had=JSON.stringify(KhPosts.state(chap,ch));
        assert(v.again&&v.phase==='work'&&v.jobs.length===1&&DUNGEON[v.at.dg],chap+' 章末没有指路');for(const r of KhPosts.lines(chap,ch))clean(r.txt,chap);
        KhPosts.clear(v.at.dg);assert.equal(KhPosts.turnin(chap,ch),null);assert.equal(JSON.stringify(KhPosts.state(chap,ch)),had,chap+' 再打一趟改了进度');save();
        ch.lv=B.to
      }
      assert.equal(view().phase,'end');assert.equal(KhPosts.mark(view()),'');assert.equal(KhPosts.turnin(chap,ch),null);save()
    }
  }
  // 等级已过本章的旧角色直接算走完；本章中途来的按等级坐到对应据点，后面的不越级。
  for(const chap of CHAPS){
    const ch=newChar('star','zhong','hunter','旧人');ch.lv=KhPosts.book(chap).to;
    assert.equal(KhPosts.view(chap,ch).phase,'end');
    let last=-1;
    for(let lv=LV[chap];lv<KhPosts.book(chap).to;lv++){const c={...ch,lv,posts:undefined},i=KhPosts.state(chap,c).i;assert(i>=last,chap+' 入座倒退');assert(KhPosts.chain(chap,c)[i].lv[0]<=lv+1,chap+' '+lv+' 级坐过了头');last=i}
    // 进度坏了就按等级重排，不报错
    for(const bad of [{i:-1},{i:99,w:0,on:0,n:{}},[],7,{i:0,w:55,on:1,n:{}}]){const c={...ch,lv:LV[chap],posts:{v:1,[chap]:bad}};assert.equal(KhPosts.view(chap,c).phase,'offer',chap)}
  }
  for(const bad of [7,[],{south:7},{south:{i:0,w:0,on:2,n:{}}},{south:{i:0,w:0,on:0,n:{a:-1}}},{south:{i:.5,w:0,on:0,n:{}}}])assert.equal(KhPosts.check(bad),false);
  assert(KhPosts.check(undefined)&&KhPosts.check({v:1}));
  // 副本：没去接也自动补上；等级够了打一趟就能交。
  for(const chap of CHAPS){
    const ch=CH=SAVE.chars[SAVE.cur],list=KhPosts.chain(chap,ch),i=list.length-1,w=list[i].waves.findLastIndex(w=>w.jobs.some(j=>j.k==='dungeon')),job=list[i].waves[w]?.jobs.find(j=>j.k==='dungeon');
    assert(job&&DUNGEON[job.dg],chap+' 末尾没有副本');
    ch.lv=KhPosts.book(chap).to-1;ch.posts={v:1,[chap]:{i,w,on:0,n:{}}};
    for(const o of list[i].waves[w].jobs)for(let q=0;q<(o.k==='dungeon'?o.n:0);q++)KhPosts.clear(o.dg);
    assert.equal(KhPosts.view(chap,ch).phase,'turnin',chap+' 副本打完还不能交')
  }
  console.log('通过 · 四章据点任务 '+waves+' 轮、'+gifts+' 件奖励：不接不算、不重复发、存读一致、旧档入座、坏档挡住、副本计数')
});
