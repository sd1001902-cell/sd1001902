'use strict';
// 旧档只交已经领到的事。任务刚做完、做了一半、接了还没动都要认得。
const {run}=require('./posts-lib.cjs')(process.argv[2]);
run(()=>{
  boot();SND_ON=false;SAVE.set.snd=0;popup=()=>{};
  let waves=0,expanded=0;
  for(const fac of ['seal','star']){
    SAVE.chars.length=0;SAVE.cur=0;G=null;
    const ch=newChar(fac,FAC[fac].races[0],CLS_LIST[0],'行路');assert(addChar(ch));CH=ch;
    const reload=()=>{
      assert(saveGame());const s=JSON.parse(localStorage.getItem(SAVE_KEY));khCheckImport(s);
      ch.posts=s.chars[s.cur].posts
    };
    for(const chap of ['south','qing','youshan','zhuolu']){
      const list=KhPosts.chain(chap,ch),v=()=>KhPosts.view(chap,ch);
      for(const [i,p] of list.entries())for(const [w,wave] of p.waves.entries()){
        const old=wave.jobs.filter(j=>!j.route),extra=wave.jobs.filter(j=>j.route);
        if(!extra.length)continue;
        expanded+=extra.length;
        assert(old.length>0&&wave.jobs.length<=3,chap+'/'+p.id);
        assert.deepEqual(wave.jobs,[...old,...extra]);
        ch.lv=Math.floor(p.lv[0]);ch.xp=0;
        const count=j=>['boss','look'].includes(j.k)?1:j.n;
        const make=()=>{ch.posts={v:1,[chap]:{i,w,on:1,n:{}}};return ch.posts[chap]};
        make();reload();
        assert.deepEqual(v().jobs.map(j=>j.id),old.map(j=>j.id));
        assert.equal(KhPosts.hit(chap,ch,extra[0].id),null);
        for(const j of old)assert(KhPosts.hit(chap,ch,j.id,count(j)));
        reload();assert.equal(v().phase,'turnin');
        const r=KhPosts.turnin(chap,ch);
        assert.equal(r.xp,old.reduce((sum,j)=>sum+KhPosts.worth(chap,j,p),0));
        assert.equal(KhPosts.turnin(chap,ch),null);
        make().on=0;assert(KhPosts.accept(chap,ch));reload();
        assert.deepEqual(v().jobs.map(j=>j.id),wave.jobs.map(j=>j.id));
        for(const j of old)assert(KhPosts.hit(chap,ch,j.id,count(j)));
        assert.equal(v().phase,'work');assert.equal(v().at.id,extra[0].id);
        assert.equal(KhPosts.turnin(chap,ch),null);
        for(const j of extra)assert(KhPosts.hit(chap,ch,j.id,count(j)));
        reload();assert.equal(v().phase,'turnin');assert(KhPosts.turnin(chap,ch));
        assert.equal(KhPosts.state(chap,ch).route,undefined);
        waves++
      }
    }
  }
  assert(waves>0,'未接入补充路线');
  console.log('新旧路线逐轮交付和读档通过，共',waves,'轮，新增目标计两阵营',expanded)
});
