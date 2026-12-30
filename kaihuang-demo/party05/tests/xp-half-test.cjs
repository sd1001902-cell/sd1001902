'use strict';
// node tests/xp-half-test.cjs [index.html] [减半前的 index.html]
// 升级经验按原来的 85%：旧存档换算、各个读档入口、新旧两版互读、副本经验、副本 8 级开放、据点进度随档走。
// 只用临时角色和内存存档，不连网。给了第二个参数时，拿真的旧版网页来互读，不给就用抄下来的旧公式。
const fs=require('node:fs'),path=require('node:path'),{webcrypto}=require('node:crypto');
const [,,html=path.join(__dirname,'../index.html'),before]=process.argv;
const head=fs.readFileSync(path.join(__dirname,'world-journey.cjs'),'utf8');
async function inside(file,fn,...args){
  const {src,env,vm}=new Function('require','__dirname','process',head.slice(0,head.indexOf('async function run(){'))+'\nreturn {src,env,vm}')(require,__dirname,{argv:['node',__filename,file]});
  Object.assign(env,{crypto:webcrypto,TextEncoder,TextDecoder,atob,btoa,Blob,Response,CompressionStream,DecompressionStream,sessionStorage:{setItem(){},getItem:()=>null}});
  env.location.reload=()=>{};
  vm.runInNewContext(src.replace('/* party05-end */',()=>';globalThis.job=('+fn.toString()+');'),env,{timeout:35000,filename:file});
  return env.job(...args)
}

async function main(old){
  const now=1798600000000;Date.now=()=>now;
  boot();SND_ON=false;SAVE.set.snd=0;
  const deep=x=>JSON.parse(JSON.stringify(x)),base=L=>(45+12*L)*(L<10?4+1.4*L+.55*L*L:L<20?64+3.6*(L-10):100+2.5*(L-20));
  const was=L=>Math.round(base(L)),first=L=>Math.round((45+12*L)*(L<10?3+2*L+.75*L*L:80+2*(L-10)));
  const near=(a,b,gap,why)=>assert(Math.abs(a-b)<=gap,why+' '+a+' ≠ '+b);
  const hero=(lv,xp,v,more)=>{
    const c=Object.assign(newChar('seal','human','mage','旧档'+lv),{id:'t'+lv+'_'+xp+'_'+(v??0),lv,xp,last:now},more);
    lvLearn(c);if(v===undefined)delete c.khXpV;else c.khXpV=v;return deep(c)
  };
  const file=(...chars)=>({v:1,chars,cur:0,t:now,khRev:3,set:{snd:0,low:0},khWardrobe:1,khOldSupply:1});
  // 四条入口：本机读档；备份文件、换机码、云端都是解包校验后整档替换再重新读档。
  const local=async s=>{localStorage.setItem(SAVE_KEY,JSON.stringify(s));localStorage.removeItem(KH_GUARD_KEY);loadGame();return SAVE.chars.map(deep)};
  const pack=async s=>{
    const raw=khBytes(JSON.stringify(s)),zip=await khCompressed(raw,false);
    const text=['KH05','1','G',kh64(await khDigest(raw)),kh64(zip)].join('.');
    await khInstallSave(await khUnpackSave(text));loadGame();return SAVE.chars.map(deep)
  };

  // 一、门槛是原来的 85%，杀怪经验不动
  for(let L=1;L<LV_CAP;L++){near(xpNeed(L),was(L)*.85,1,L+' 级门槛');assert.equal(khXpWas(L),was(L))}
  for(const [m,L,x] of [[1,1,57],[10,10,165],[20,20,285],[40,40,525],[10,13,83],[10,15,17],[13,10,241]])assert.equal(mobXp(m,L),x);
  assert.equal(newChar('seal','human','mage','新人').khXpV,2);

  // 二、减半前的存档：等级不变，经验条和休息额度的长短不变，只折一次
  for(const load of [local,pack]){
    const rows=[];
    for(let L=1;L<LV_CAP;L++)for(const f of [0,.01,.25,.5,.77,.999])rows.push(hero(L,Math.min(was(L)-1,Math.round(was(L)*f)),1,L%3?{}:{khRestXp:Math.round(was(L)*1.5*f)}));
    for(let i=0;i<rows.length;i+=6){
      const from=rows.slice(i,i+6);khCheckImport(file(...deep(from)),true);
      const got=await load(file(...deep(from)));
      from.forEach((a,k)=>{
        const b=got[k];
        assert.equal(b.lv,a.lv,'等级变了');assert.equal(b.khXpV,2);assert(b.xp<xpNeed(b.lv)&&Number.isSafeInteger(b.xp));
        near(b.xp/xpNeed(b.lv),a.xp/was(a.lv),1.01/xpNeed(b.lv),'经验条');
        if(a.khRestXp)near(b.khRestXp/xpNeed(b.lv),a.khRestXp/was(a.lv),1.01/xpNeed(b.lv),'休息额度');
        assert((b.khRestXp||0)<=khRestCap(b))
      });
      assert(saveGame());khCheckImport(JSON.parse(khReadDisk()));loadGame();
      SAVE.chars.forEach((c,k)=>{assert.equal(c.xp,got[k].xp,'又折了一次');assert.equal(c.khRestXp,got[k].khRestXp)})
    }
  }
  assert.deepEqual((await local(file(hero(LV_CAP,0,1)))).map(c=>[c.lv,c.xp,c.khXpV]),[[LV_CAP,0,2]]);

  // 三、最早的存档没有标记：先照当年的换法，再折到 85%。等级只升不降，和旧版读完再升级到新版一个样
  for(let L=1;L<LV_CAP;L++)for(const f of [.02,.4,.7,.98]){
    const xp=Math.round(first(L)*f),[b]=await local(file(hero(L,xp)));
    let lv=L,x=Math.max(xp,Math.min(was(L)-1,Math.ceil(xp*was(L)/first(L))));
    while(lv<LV_CAP&&x>=was(lv))x-=was(lv++);
    if(lv>=LV_CAP)x=0;
    assert(b.lv>=L);assert.equal(b.lv,lv);if(xp<was(L))assert.equal(b.lv,L,'等级变了');
    near(b.xp,x*.85,2,'最早存档 '+L);assert.equal(b.khXpV,2)
  }

  // 四、没更新的另一台设备按旧门槛存回来：放行，照数升级，一点不丢
  const sum=c=>{let n=c.xp;for(let i=1;i<c.lv;i++)n+=xpNeed(i);return n};
  for(let L=1;L<LV_CAP;L++)for(const load of L%9?[local]:[local,pack]){
    const a=hero(L,was(L)-1,2,{khRestXp:Math.round(was(L)*1.5)}),[b]=await load(file(deep(a)));
    assert.equal(b.lv,L+1);if(b.lv<LV_CAP){assert.equal(sum(b),sum(a),'经验丢了');assert(b.khRestXp<=khRestCap(b)&&b.khRestXp>0)}else assert.equal(b.xp,0);
    assert(saveGame());khCheckImport(JSON.parse(khReadDisk()))
  }
  for(const v of [1,2]){
    assert.throws(()=>khCheckImport(file(hero(12,was(12),v))),/等级或财物/);
    assert.throws(()=>khCheckImport(file(hero(12,0,v,{khRestXp:Math.round(was(12)*1.5)+1}))),/休息经验/)
  }

  // 五、找回删除的角色，直接并进名单，也要折
  {
    const gone=hero(23,Math.round(was(23)*.6),1,{posts:{v:1,qing:{i:2,w:0,on:0,n:{}}}}),mine=hero(5,10,2);
    await local(file(mine));
    const b=document.querySelector('#khRecoverChar');
    khArchiveList=async()=>[{k:'deleted:'+gone.id,t:now}];khArchiveRead=async()=>deep(gone);khArchiveRemove=async()=>{};
    khBackToSlots=()=>{};khPlateHero=()=>{};let btns;KhPlate.page=(t,o,h,list)=>{btns=list};
    await khRestoreButton();b.onclick();await btns[0].fn();
    const c=SAVE.chars[1];assert.equal(c.id,gone.id);assert.equal(c.lv,23);assert.equal(c.khXpV,2);
    near(c.xp/xpNeed(23),.6,.001,'找回');assert.equal(c.posts.qing.i,2)
  }

  // 六、据点进度：没有也放行，坏的拦下，换机、云端都带着，变一格就算有新进度
  {
    const posts={v:1,south:{i:1,w:0,on:1,n:{camp1:3},at:'camp1'}},a=hero(4,50,2,{posts});
    khCheckImport(file(hero(4,50,2)));
    for(const bad of [null,[],{south:1},{south:{i:-1,w:0,on:0,n:{}}},{south:{i:0,w:0,on:2,n:{}}},{south:{i:0,w:0,on:1,n:{a:-1}}},{south:{i:0,w:0,on:1,n:[]}}])
      assert.throws(()=>khCheckImport(file(hero(4,50,2,{posts:bad}))),/据点任务/,JSON.stringify(bad));
    const [b]=await pack(file(deep(a)));assert.deepEqual(b.posts,posts);
    const again=await khUnpackSave(await khPackSave(SAVE));assert.deepEqual(deep(again.chars[0].posts),posts);
    const s1=await kcStateOf(SAVE);assert(kcProgressText(SAVE).includes('camp1'));
    KhPosts.hit('south',SAVE.chars[0],'camp1');
    const s2=await kcStateOf(SAVE);assert(kcChanged(s2,s1),'据点进度变了，云端要跟着存');
    const text=kcProgressText(SAVE);assert.equal(kcProgressText(JSON.parse(khSerialize(SAVE))),text)
  }

  // 七、副本只看等级
  const ch=hero(7,0,2);await local(file(ch));pickChar(0);
  assert(!dgOpen());assert.equal(dgWhy('ruins'),'8 级开放');
  CH.lv=8;assert(dgOpen());assert.equal(dgWhy('ruins'),'');assert(!CH.qd.q11);assert.equal(dgWhy('xiong'),'18 级开放');
  CH.lv=LV_CAP;assert(dgOpen());assert.equal(dgWhy('youdu'),'');

  // 八、副本经验：第一章一趟约 7%，别的本照旧，高等级回来打按怪的等级衰减
  const run=(id,lv)=>{
    const c=hero(lv,0,2),D=DUNGEON[id];let n=0;
    for(const s of D.stages)if(s.boss)n+=khBossXp({kind:'dungeon',dg:D,stage:s,cleared:true},c,s.boss,s===D.stages.at(-1));
    return n
  };
  const total=(a,b)=>{let n=0;for(let i=a;i<b;i++)n+=xpNeed(i);return n};
  onLevelUp=()=>{};feed=()=>{};
  for(const lv of [8,9])near(run('ruins',lv)/total(1,10),.0706,.01,'星陨遗迹 '+lv+' 级');
  assert.equal(run('ruins',10),12*165);assert(run('ruins',10)<xpNeed(10)*.4);assert(run('ruins',13)<=12*83);assert(run('ruins',15)<=12*17);assert.equal(run('ruins',LV_CAP),0);
  for(const [id,lv,a] of [['xiong',18,10],['xiong',19,10],['xuangong',26,20],['xuangong',29,20],['liubo',34,30],['liubo',39,30],['tiangui',38,30]]){
    const L=DUNGEON[id].lv;assert.equal(run(id,lv),50*mobXp(L,L));const k=run(id,lv)/total(a,a+10);assert(k>.041&&k<.1,id+' '+k)
  }

  assert(run('xiong',23)<=50*143);assert(run('xuangong',30)<=50*179);      // 出了本章就衰减，不能拿来刷

  // 九、打通一趟记一次据点任务
  {
    CH.lv=9;CH.xp=0;CH.khLoot=[];
    const seat=()=>{CH.posts={v:1,south:{i:4,w:0,on:1,n:{}}}},count=()=>CH.posts.south.n.ruins1||0;
    seat();
    const go=(id,more)=>{G=Object.assign(newDungeon(charStats(CH),id,7,{}),more);G.ev.length=0;return G};
    const done=(g,k)=>{g.ev.length=0;ev(g,k);metaEvents();g.ev.length=0};
    const last={k:'clear',i:4,boss:'golem',last:1};
    let g=go('ruins');g.stageI=4;g.stage=DUNGEON.ruins.stages[4];g.cleared=true;
    done(g,{k:'clear',i:1,boss:'badger',last:0});assert.equal(count(),0,'没打完不算');
    done(g,last);assert.equal(count(),1);done(g,last);assert.equal(count(),1,'一趟只算一次');
    CH.khLoot=[];g=go('ruins',{ks:{}});done(g,last);assert.equal(count(),1,'秘境里打倒尾王，进度没满还不算');
    done(g,{k:'ksDone',inTime:true});assert.equal(count(),2,'秘境打通算');done(g,{k:'ksDone',inTime:true});assert.equal(count(),2);
    seat();CH.posts.south.on=0;khPostClear(go('ruins'));assert.equal(count(),1,'没接也补上');
    seat();for(const x of [{raid:1},{kind:'arena'},{kind:'bg'}])khPostClear(go('ruins',x));khPostClear(go('xiong'));assert.equal(count(),0);
    G=null
  }

  // 十、和真的旧版网页互读
  if(old){
    const mine=await local(file(hero(14,Math.round(was(14)*.4),1,{posts:{v:1,qing:{i:1,w:0,on:0,n:{}}},khRestXp:900})));
    assert(saveGame());
    const back=JSON.parse(await old(khReadDisk(),0)),c=back.chars[0];      // 旧版只是读进来再存
    assert.equal(c.xp,mine[0].xp);assert.equal(c.khXpV,2);assert.equal(c.khRestXp,mine[0].khRestXp);assert.deepEqual(c.posts,deep(mine[0].posts));
    const grown=JSON.parse(await old(khReadDisk(),Math.round(was(14)*.55)));      // 在旧版里又打了一阵
    assert(grown.chars[0].xp>=xpNeed(14)&&grown.chars[0].lv===14);
    const total=sum(grown.chars[0]),[d]=await pack(grown);
    assert.equal(d.lv,15);assert.equal(sum(d),total,'旧版练的经验丢了');
    const v0=JSON.parse(await old(JSON.stringify(file(hero(9,Math.round(first(9)*.9)))),0)).chars[0],[n0]=await local(file(hero(9,Math.round(first(9)*.9))));
    assert.equal(n0.lv,v0.lv);near(n0.xp,v0.xp*.85,2,'最早存档和旧版一致')
  }
}
(async()=>{
  const old=before&&((raw,more)=>inside(before,async(raw,more)=>{
    Date.now=()=>1798600000000;boot();const s=khCheckImport(JSON.parse(raw),true);localStorage.setItem(SAVE_KEY,JSON.stringify(s));loadGame();pickChar(0);
    if(more)gainXp(CH,more);assert(saveGame());khCheckImport(JSON.parse(khReadDisk()));return khReadDisk()
  },raw,more));
  await inside(html,main,old);
  console.log('通过 · 门槛是原来的 85%，旧档等级和经验条不变，四种读档入口，新旧版互读'+(before?'（真旧版）':'')+'，据点进度随档，副本 8 级开放，副本经验和据点计次')
})().catch(e=>{console.error(e.stack);process.exitCode=1});
