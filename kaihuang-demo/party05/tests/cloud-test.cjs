'use strict';
// Node.js 22+，在 party05 目录运行 node tests/cloud-test.cjs index.html。
// 仅读取本地游戏构建。两个隔离 VM 使用内存存储、手动时钟和模拟 RPC，绝不联机。
const {readFileSync} = require('node:fs');
const {Script} = require('node:vm');
const assert = require('node:assert/strict');
const file = process.argv[2] || 'index.html';
const key = 'kh_party05_save_v2', guard = key+'_guard23', prior = key+'_previous', meta = key+'_cloud05';
const savedKeys = [key,guard,prior,meta,meta+'_previous'];
const clone = v => JSON.parse(JSON.stringify(v));

function compile() {
  const js = readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
  assert.ok(js?.includes('function khCloudSync('), '请先构建含云存档的 05 版');
  return new Script(js.replace('/* party05-end */', `
    globalThis.api = {
      KC, kcHistory, kcParents, kcRead, kcKeys, kcFormat, kcParse, kcChoose, khInstallSave, khRelTraits,
      async legacy404(){
        // 旧版写第 404 笔时只留下 403 至 4，漏掉仍可见的第一笔。其余加密与回执均走正式入口。
        const old=kcParents;
        try{kcParents=()=>Array.from({length:400},(_,i)=>403-i);await khCloudSync()}
        finally{kcParents=old}
      },
      sync:khCloudSync, round:kcSyncRound,
      get save(){return SAVE},
      get packed(){return JSON.parse(khSerialize(SAVE))},
      kcUrgent,kcBeforeResume,khArchiveRead,khArchiveList,
      city(){pickChar(SAVE.cur);G=null;SCREEN='city';return saveGame()},
      field(){pickChar(SAVE.cur);G={kind:'field'};SCREEN='play'},
      chat(){const W=socWorld();socSay(W,CH.fac,-1,'<VIP>');return khWriteDisk()},
      get gold(){return SAVE.chars[SAVE.cur]?.gold},
      open(){
        loadGame(); CH=G=null; SCREEN='home';
        KC.source=localStorage.getItem(KC_META);
        KC.meta=JSON.parse(KC.source||'null'); KC.active=true;
      },
      start(){
        // 只去掉屏幕绘制和声音。保存、后台切换、联网唤醒及启动核对均走正式入口。
        khAudioBoot=initGlow=bakeVignette=resize=buildTitle=buildCity=()=>{};
        popup=(title,html,btns)=>{this.shown=title;this.buttons=btns;uiShow('pop')};
        boot();
      },
      get town(){return khTownField(G)&&G.pine.zone},get paused(){return PAUSED},
      get game(){return G}, get screen(){return SCREEN},
      close(){PAUSED=false;uiShow('')},
      select:pickChar, write:saveGame, kcProgressText, kcScene, khTownBusy, khCityQuiet,
      beginRest(){khPaintMode='play';PERF.active=0},
      visit(id){pickChar(id);G=null;uiShow('city')},
      kun(){khMountPortrait=()=>{};khKunDialog(()=>{})},
      trade(){return khTradeKun(SAVE,CH)},
      service(){CH.khKunScales=6;CH.gold=12500;CH.keystone={dg:KS_DG[0],lv:7};return saveGame()},
      stone(id){return khShopWrite(CH,()=>khUtility(CH,'stone',id))},
      rel(){const W=socWorld(),now=socNow();khRelTick(W,now);return KH_REL_CLOCK.get(CH)===now},
      get working(){return khWorking},get last(){return CH.last},
      get rest(){return khRestLeft(CH)},
      exercise(){const n=khRestLeft(CH);if(!n)throw Error('没有休息额度');gainKillXp(CH,n);if(khRestLeft(CH))throw Error('未消耗休息额度');saveGame()},
      sit(screen){pickChar(SAVE.cur);G=null;this.shown='';uiShow(screen);return CH.gold},
      touch(n){CH.gold=n;CH.khFinds={...CH.khFinds,note:{at:1,extra:'存盘会精简掉'}}},
      expedition(){
        pickChar(SAVE.cur);
        // 挑装等最低的一位：世界是随机的，碰上满身顶级装备的会员就只剩英雄装和封存橙武能提升，那两样都不能按普通掉落赠出
        const worn=v=>khGuildIl(khGuildKit(v,LV_CAP)?.eq||{});
        const p=SAVE.soc.P.filter(v=>v.f===CH.fac&&v.n!==CH.name).sort((x,y)=>worn(x)-worn(y))[0];
        p.L=LV_CAP;
        if(!khInviteAccept(CH,p.i))throw Error('会员未加入');
        const g={kind:'dungeon',dgId:'ruins',dg:DUNGEON.ruins,t:17,tick:41,
          party:[{kind:'bot',soc:p.i,name:p.n,cls:p.c,race:p.r}]};
        const boss=g.dg.stages.find(s=>s.boss).boss;
        khRelEnter(g);khRelBattle(g,boss,false,false,2.1);
        g.tick++;khRelBattle(g,boss,true,true);
        // 固定箱内物品和掷点顺序，赠予和领取用正式结算。第二件留给两端处理。
        const member={guildId:p.i,n:p.n,cls:p.c,choice:'pass',v:0,dice:[]};
        const gift=Object.keys(ITEM).find(id=>{
          if(ITEM[id].heroic||khSealed(id))return false;
          const upgrade=khGuildUpgrade(CH,{id},member);
          return upgrade&&!upgrade.stored; // 只可留作备用的套装不能由队长赠出。
        });
        if(!gift)throw Error('找不到会员可用的提升装备');
        const rolls=[gift,'set3_mage_hands'].map(id=>{
          const row={id,boss,kills:1,rolls:[{me:1,n:CH.name,cls:CH.cls,choice:'',v:0,dice:[]},{...member}]};
          if(!khDecideRoll(CH,row,'greed',()=>.86)||!row.won)throw Error('未获分配权');
          return row
        });
        CH.khLoot=[{boss,index:0,rolls}];
        if(!khGuildGrant(CH,CH.khLoot[0],rolls[0],rolls[0].rolls[1],true))throw Error('公会赠装失败');
        CH.khLoot[0].index++;
        return p.i
      },
      progress(turn){
        pickChar(SAVE.cur);
        const id='set'+(turn+1)+'_mage_chest';
        if(addItem2(CH,id)!=='bag'||!equip(CH,CH.bag.indexOf(id)))throw Error('穿戴失败');
        if(!talAdd(CH,TREE[CH.cls][turn].t[0].id))throw Error('天赋加点失败');
        guildAddPts(CH.guild,turn*7);
        if(!khVanityApply(CH,{chest:{id:'set2_mage_chest',dye:turn===1?'jade':'ember'}}))throw Error('幻化失败');
        // 此处有意不手动保存，验证浏览器后台及离页事件实际写盘。
      },
      claim(how){
        pickChar(SAVE.cur);
        const q=CH.khLoot[0],r=q.rolls[1];
        if(!khClaimRoll(CH,r,how))return false;
        q.index++;return saveGame()
      },
      seed(){
        addChar(newChar('seal','human','warrior','测试甲'));
        const c=newChar('star','zhong','mage','测试乙');
        addChar(c); c.lv=LV_CAP; c.gold=721;
        c.khSaddle=Object.keys(KH_MOUNTS)[0]; c.mounts={[c.khSaddle]:true};
        if(!talAdd(c,TREE[c.cls][0].t[0].id))throw Error('测试天赋初始化失败');
        raidMark(c,raidBosses('night')[0]); guildNew(c,'测试公会',0,0);
        // 先执行一次旧角色技能栏和图鉴迁移，隔离云端往返与本机首次读档的变化。
        if(!saveGame())return false;
        loadGame(); return saveGame();
      },
      fillSlots(){
        for(const cls of ['hunter','priest','paladin','rogue']){
          if(!addChar(newChar('seal','human',cls,CLS[cls].n)))throw Error('无法创建'+cls);
        }
        khAppendTrial(khRoguePreset('seal'),'khRogueGift');
        khAppendTrial(khLowPaladinPreset('seal'),'khLowPaladinGift');
        pickChar(7);if(!saveGame())return false;
        loadGame();return saveGame()
      },
      dress(active){
        CH=SAVE.chars[SAVE.cur];
        const id='set1_'+CH.cls+'_chest';
        if(active)khRemember(CH,id);
        return khVanityApply(CH,active?{chest:{id,dye:'jade'}}:{})&&saveGame()
      },
      change(n){ CH=SAVE.chars[SAVE.cur]; CH.gold=n; return saveGame() },
      quiet(){ SAVE.chars[SAVE.cur].guild.pts++; return khWriteDisk() },
      removeAll(){while(SAVE.chars.length)delChar(0)},
      async preview(value,idx=0){
        const old=SCREEN;
        SCREEN='transfer';
        try{await kcPreview(kcParse(value),idx)}
        catch(e){SCREEN=old;throw e}
      },
      async pair(value){
        await this.preview(value);
        await kcChoose(false);
      }
    };
  `), {filename:file});
}

function disk(){
  const data=new Map();
  return {
    get length(){return data.size},key(i){return Array.from(data.keys())[i]},
    getItem(k){return data.get(k)??null},
    setItem(k,v){if(this.fail===k)throw Error('模拟本机空间不足');data.set(k,String(v))},
    removeItem(k){data.delete(k)},
    snapshot(){return savedKeys.map(k=>this.getItem(k))}
  };
}

// 只追加密文。同步读列表后，让两台设备的写请求在同一屏障放行。
function rpc(){
  const rows=[], calls=[];
  let gate=null;
  const reply=(body,status=200)=>({ok:status===200,status,json:async()=>clone(body)});
  const server={
    rows,calls,
    list(addr){return rows.filter(r=>r.addr===addr).map(({id,meta})=>({id,meta})).reverse()},
    race(){gate={...Promise.withResolvers(),remaining:2}},
    async fetch(url,opt){
      const fn=url.split('/').pop(), q=JSON.parse(opt.body);
      if(server.hold)await server.hold.promise;
      calls.push({fn,q,keepalive:opt.keepalive});
      if(server.offline)throw Error('offline');
      if(server.status)return reply(null,server.status);
      if(fn==='cs_list')return reply(server.badList??server.list(q.p_code));
      if(fn==='cs_get'){
        const row=rows.find(r=>r?.addr===q.p_code&&r.id===q.p_id);
        return reply(row?{data:row.data}:null);
      }
      if(fn!=='cs_put')throw Error('unexpected RPC');
      if(gate){
        const current=gate;
        if(--current.remaining===0){gate=null;current.resolve()}
        await current.promise;
      }
      const id=rows.length+1;
      rows.push({id,addr:q.p_code,data:q.p_data,meta:q.p_meta});
      if(server.onPut){const hook=server.onPut;server.onPut=null;hook()}
      if(server.dropAck){server.dropAck=false;throw Error('lost acknowledgement')}
      return reply({id});
    }
  };
  return server;
}

const game=compile();
// 弹窗挂在 body 上。click() 和浏览器一样先过文档的捕获监听，换页 0.14 秒内会被挡掉。
function screen(document,ver){
  const kids=[];
  document.createElement=()=>{
    const el={innerHTML:'',replaceChildren(){this.innerHTML=''},setAttribute(){},remove(){const i=kids.indexOf(el);if(i>=0)kids.splice(i,1)},
      querySelectorAll(){return el.buttons??=[...el.innerHTML.matchAll(/<button[^>]*>(.*?)<\/button>/g)].map(m=>({textContent:m[1]}))}};
    return el;
  };
  document.body={appendChild:el=>kids.push(el)};
  document.getElementById=id=>kids.find(el=>el.id===id);
  document.querySelector('meta[name="kh-ver"]').content=ver;
  return kids;
}
function page(server,store=disk(),start=false,ver=''){
  const timers=new Map(),nodes=new Map();
  let sequence=0, reloads=0;
  let now=Date.now();
  const env={Date:class extends Date{static now(){return now}},
    localStorage:store,sessionStorage:disk(),crypto,TextEncoder,TextDecoder,atob,btoa,Blob,
    CompressionStream,DecompressionStream,AbortController,URLSearchParams,
    performance:{now:()=>0},requestAnimationFrame(){},
    window:Object.assign(new EventTarget(),{innerWidth:864,innerHeight:400,devicePixelRatio:1}),
    Image:class{set src(v){this.naturalWidth=this.naturalHeight=64;this.complete=true;this.onload?.()}},
    getComputedStyle:()=>({paddingLeft:0,paddingRight:0,paddingBottom:0,paddingTop:0}),
    document:Object.assign(new EventTarget(),{hidden:false,head:{insertAdjacentHTML(){}},querySelectorAll(){return []},
      querySelector(s){
        if(!nodes.has(s))nodes.set(s,{dataset:{},style:{setProperty(){},removeProperty(){}},classList:{toggle(k,on){this[k]=on},add(k){this[k]=true},remove(k){this[k]=false},contains(k){return !!this[k]}},
          querySelector(q){return env.document.querySelector(s+' '+q)},querySelectorAll(){return []},replaceChildren(){},appendChild(){},insertAdjacentHTML(){},addEventListener(){},getContext(){},remove(){},setAttribute(){},
          click(){
            const e=new Event('click');let stop=false;e.stopPropagation=()=>{stop=true};
            env.document.dispatchEvent(e);if(!stop)this.onclick?.(e);
          }});
        return nodes.get(s);
      }
    }),
    location:{protocol:'https:',search:'',reload(){reloads++}},fetch:server.fetch,setInterval(){},
    setTimeout(fn,ms){timers.set(++sequence,{fn,ms});return sequence},
    clearTimeout(id){timers.delete(id)}
  };
  const covers=ver?screen(env.document,ver):[];
  game.runInNewContext(env,{timeout:5000});
  const a=env.api;
  a.covers=covers;a.timers=timers;
  a.press=text=>{
    const b=covers.flatMap(el=>el.querySelectorAll('button')).find(b=>b.textContent===text);
    assert.ok(b,'没有按钮 '+text);b.onclick();
  };
  a.calm=async()=>{
    const end=Date.now()+30000;
    do await new Promise(ok=>setTimeout(ok,2));while((a.KC.busy||a.KC.checking||a.working)&&Date.now()<end);
    assert.ok(Date.now()<end,'一直没停下来 '+a.KC.notice);
  };
  if(start)a.start();else a.open();
  a.store=store;
  a.advance=ms=>{now+=ms};
  a.node=s=>env.document.querySelector(s);
  a.reloads=()=>reloads;
  a.reopen=()=>page(server,store);
  a.fire=(name,hidden=env.document.hidden)=>{
    env.document.hidden=hidden;
    const target=name==='visibilitychange'?env.document:env.window;
    target.dispatchEvent(new Event(name));
  };
  a.settle=async()=>{while(a.KC.busy)await a.KC.busy};
  a.tick=async()=>{
    const id=a.KC.timer, task=timers.get(id);
    assert.ok(task,'应有待执行的同步');
    assert.ok(task.ms>=0);
    now+=task.ms;
    timers.delete(id);
    task.fn();
    await a.KC.busy;
    return task.ms;
  };
  return a;
}
async function fixture(){
  const server=rpc(), a=page(server);
  assert.ok(a.seed());
  const before=a.store.getItem(key);
  await a.tick();
  assert.equal(server.rows.length,1,a.KC.notice);
  assert.equal(a.KC.meta.base,1);
  assert.equal(a.store.getItem(key),before);
  const code=a.kcFormat(a.KC.meta.code);
  const target=page(server);
  await target.pair(code);
  assert.equal(target.reloads(),1);
  const b=target.reopen();
  assert.notEqual(a.KC.meta.dev,b.KC.meta.dev);
  assert.equal(b.KC.meta.base,1);
  assert.deepEqual(clone(b.save.chars),JSON.parse(before).chars);
  return {server,a,b,code};
}

async function eightSlots(){
  const {a,b}=await fixture();
  assert.ok(a.fillSlots());
  assert.equal(a.save.chars.length,8);assert.equal(a.save.cur,7);
  await a.sync();await b.sync();
  const peer=b.reopen();
  assert.equal(peer.save.cur,7);
  assert.deepEqual(clone(peer.save.chars),clone(a.save.chars));
  assert.ok(peer.change(876));await peer.sync();await a.sync();
  const restored=a.reopen();
  assert.equal(restored.gold,876);assert.equal(restored.save.cur,7);
  assert.deepEqual(clone(restored.save.chars),clone(peer.save.chars));
  console.log('通过 · 八人双端同步、第八栏兑换角色进度回传与其余七人隔离');
}

async function roundTrip(){
  const {server,a,b}=await fixture();
  assert.match(server.rows[0].data,/^JY2\.KH05\./);
  for(const secret of [a.KC.meta.code,'测试乙','测试公会'])assert.ok(!JSON.stringify(server.calls).includes(secret));
  const before=b.store.getItem(key);
  assert.ok(a.change(801));await a.sync();
  await b.sync();
  assert.equal(b.reloads(),1);
  assert.equal(b.gold,801);
  assert.equal(b.store.getItem(prior),before);
  assert.equal(b.store.getItem(guard),b.store.getItem(key));
  const pc=b.reopen();
  const t=pc.save.t;
  assert.ok(pc.quiet());
  assert.equal(pc.save.t,t);
  await pc.tick();
  const phone=a.reopen();
  await phone.sync();
  assert.equal(phone.reloads(),1);
  assert.equal(phone.save.chars[1].guild.pts,pc.save.chars[1].guild.pts);
  const clean=phone.reopen();
  assert.ok(clean.change(801));await clean.sync();
  assert.equal(server.rows.length,3,'仅时钟和本地修订变化不应重复传档');
  console.log('通过 · 双端加密往返、公会静默保存、备份、时钟去重');
}

async function retry(){
  const {server,a}=await fixture();
  const id=a.KC.meta.base;
  server.offline=true;
  assert.ok(a.change(802));
  await a.tick();
  assert.equal(a.KC.meta.base,id);
  assert.equal(server.rows.length,1);
  assert.equal(JSON.parse(a.store.getItem(key)).chars[1].gold,802);
  const delay=a.KC.delay;
  assert.ok(delay>0);
  server.offline=false;server.status=429;
  assert.equal(await a.tick(),delay);
  assert.ok(a.KC.delay>delay);
  assert.equal(server.rows.length,1);
  server.status=0;server.dropAck=true;
  await a.tick();
  assert.equal(server.rows.length,2);
  assert.equal(a.KC.meta.base,id);
  assert.equal(JSON.parse(a.store.getItem(meta)).sending.op,server.rows[1].meta.op);
  const next=a.reopen();
  await next.sync();
  assert.equal(next.KC.meta.base,2);
  assert.ok(!next.KC.meta.sending);
  assert.equal(server.rows.length,2,'先写后丢回执不可重传同一笔');
  server.onPut=()=>next.change(804);
  next.change(803);await next.sync();await next.tick();
  assert.equal(server.rows.length,4);
  const dst=page(server);
  await dst.pair(next.kcFormat(next.KC.meta.code));
  assert.equal(dst.gold,804,'上传期间的新进度必须补传');
  console.log('通过 · 断网、限频退避、丢回执重开去重、上传期间再次保存');
}

async function conflict(){
  const {server,a,b}=await fixture();
  a.change(811);b.change(812);
  server.race();
  await Promise.all([a.sync(),b.sync()]);
  const history=a.kcHistory(server.list(server.rows[0].addr));
  assert.equal(history.heads.length,2);
  const keys=await a.kcKeys(a.KC.meta.code);
  const branches=await Promise.all(history.heads.map(h=>a.kcRead(keys,h)));
  assert.deepEqual(branches.map(v=>v.chars[v.cur].gold).sort(),[811,812]);
  for(const d of [a,b]){
    const raw=d.store.getItem(key),reloaded=d.reopen();
    await reloaded.sync();
    assert.ok(reloaded.KC.block);
    assert.equal(reloaded.reloads(),0);
    assert.equal(d.store.getItem(key),raw);
  }
  assert.equal(server.rows.length,3);
  const chooser=a.reopen(), code=a.kcFormat(a.KC.meta.code);
  await chooser.preview(code);
  const first=chooser.KC.review.save.chars[1].gold;
  await chooser.preview(code,1);
  assert.notEqual(first,chooser.KC.review.save.chars[1].gold);
  assert.equal(chooser.gold,811,'预览不得修改本机');
  await chooser.kcChoose(false);
  assert.equal(chooser.reloads(),1);
  assert.equal(server.rows.length,4);
  assert.equal(chooser.kcHistory(server.list(server.rows[0].addr)).heads.length,1);
  const peer=b.reopen();
  await peer.sync();
  assert.equal(peer.gold,chooser.gold);
  const other=await fixture();
  other.b.change(850);other.a.change(840);
  await other.a.sync();await other.b.sync();
  assert.ok(other.b.KC.block);
  assert.equal(other.b.gold,850);
  assert.equal(other.server.rows.length,2);
  await other.b.preview(other.code);
  other.a.change(841);await other.a.sync();
  await assert.rejects(other.b.kcChoose(true),/重新预览/);
  assert.equal(other.b.gold,850);
  assert.equal(other.server.rows.length,3);
  await other.b.preview(other.code);
  await other.b.kcChoose(true);
  assert.equal(other.b.KC.block,false);
  const fresh=other.a.reopen();await fresh.sync();
  assert.equal(fresh.gold,850);
  console.log('通过 · 并发分支保留、分歧暂停、预览过期拒绝、选择本机或云端');
}

async function trimmedHistory(){
  const {server,a,b}=await fixture();
  a.change(921);b.change(922);
  server.race();
  await Promise.all([a.sync(),b.sync()]);
  const source=a.KC.meta.base===2?a:b;
  const stale=source.reopen(),before=stale.store.snapshot();
  // 两笔的父版本都是 1。重开时列表漏了本机已确认的 2，不能把兄弟分支 3 当作续档。
  server.badList=server.list(server.rows[0].addr).filter(r=>r.id!==2);
  await stale.sync();
  assert.ok(stale.KC.block,'云端更高的序号不能证明延续了本机分支');
  assert.equal(stale.reloads(),0);
  assert.deepEqual(stale.store.snapshot(),before);
  assert.equal(server.rows.length,3);
  await stale.preview(stale.KC.meta.code);
  assert.doesNotMatch(stale.node('#kcWhich').textContent,/推荐/);
  assert.equal(stale.node('#kcUse').classList['kh-relic'],false);

  const clean=await fixture();
  clean.a.change(931);await clean.a.sync();
  // 旧行 1 已裁掉，后续上传只看到 2 及之后的历史。仍能沿 4 → 2 → 1 找到本机基准。
  const list=clean.server.list;
  clean.server.list=addr=>list(addr).filter(r=>r.id>1);
  clean.a.change(932);await clean.a.sync();
  clean.a.change(933);await clean.a.sync();
  assert.deepEqual(clean.server.rows[3].meta.parents,[3,2,1]);
  await clean.b.sync();
  assert.equal(clean.b.KC.block,false);
  assert.equal(clean.b.reloads(),1);
  assert.equal(clean.b.gold,933);
  console.log('通过 · 版本缺失时拦截并行分支，正常裁剪后沿父版本继续恢复');
}

async function longHistory(){
  const {server,a,b,code}=await fixture();
  // 列表只保留首份和最近三份。超过 400 笔也只能有一个末端，不能把早期快照挤出去。
  const first=server.rows[0],visible=[first];
  for(let id=2;id<=1200;id++){
    const list=a.kcHistory(visible),parents=a.kcParents(list);
    assert.equal(list.key,String(id-1));
    assert.ok(parents.includes(1)&&parents.includes(id-1)&&parents.length<=400);
    visible.push({id,meta:{...first.meta,parents}});
    if(visible.length>4)visible.splice(1,1);
  }
  // 从已被旧版本卡住的真实密文恢复。只需首笔与第 404 笔，省略已被裁掉的中间行。
  server.rows.length=403;
  a.change(1742);await a.legacy404();
  assert.ok(a.KC.block);assert.equal(a.KC.meta.base,404);
  const p=a.reopen();await p.sync();assert.ok(p.KC.block);
  assert.equal(p.gold,1742);assert.equal(p.reloads(),0);
  await p.preview(code);
  assert.equal(p.KC.review.row.id,404);
  assert.match(p.node('#kcWhich').textContent,/上次同步/);
  assert.doesNotMatch(p.node('#kcWhich').textContent,/推荐/);
  await p.preview(code,1);
  assert.equal(p.KC.review.row.id,1);
  assert.match(p.node('#kcWhich').textContent,/较早上传/);
  assert.doesNotMatch(p.node('#kcWhich').textContent,/推荐/);
  assert.equal(p.node('#kcUse').classList['kh-relic'],false);
  assert.equal(p.node('#kcLocal').classList['kh-relic'],false);
  assert.match(p.node('#kcWarning').textContent,/早于本机/);
  p.change(1753);await assert.rejects(p.kcChoose(false),/重新预览/);
  assert.equal(p.gold,1753);assert.equal(p.reloads(),0);
  await p.preview(code);await p.kcChoose(true);
  assert.equal(p.KC.block,false);assert.equal(p.KC.meta.base,405);
  assert.equal(p.kcHistory(server.list(first.addr)).key,'405');
  assert.ok(server.rows.at(-1).meta.parents.includes(1));
  assert.equal((await p.khArchiveList('cloud:')).length,2);
  p.change(1764);await p.sync();
  assert.equal(p.KC.meta.base,406);
  await b.sync();assert.equal(b.gold,1764);
  console.log('通过 · 1200 笔长历史、旧版 404 假冲突、备份并保留本机、后续跨设备同步');
}

async function backgroundPull(){
  const {server,a,b}=await fixture();
  const idle=page(server,b.store,true);
  await idle.settle();
  a.change(936);await a.sync();
  idle.fire('visibilitychange',true);
  await idle.settle();
  assert.equal(idle.reloads(),0);
  assert.equal(idle.gold,721);
  assert.equal(idle.KC.block,false,'首页切后台不应制造存档冲突');
  idle.fire('visibilitychange',false);
  await idle.tick();
  assert.equal(idle.reloads(),1);
  assert.equal(idle.gold,936);
  assert.equal(server.rows.length,2);
  console.log('通过 · 首页后台发现云端进度，回到前台自动恢复');
}

async function invalid(){
  const {server,a,b,code}=await fixture();
  const original=b.store.snapshot();
  assert.throws(()=>b.kcParse('KH05-0000'));
  const wrong=(a.KC.meta.code[0]==='A'?'B':'A')+a.KC.meta.code.slice(1);
  await assert.rejects(b.pair(b.kcFormat(wrong)));
  const row=a.kcHistory(server.list(server.rows[0].addr)).heads[0];
  // 仅替换解密密钥，仍从正确测试地址取得密文。
  const keys=await a.kcKeys(wrong);
  keys.addr=server.rows[0].addr;
  await assert.rejects(a.kcRead(keys,row));
  await assert.rejects(b.kcRead(await b.kcKeys(b.KC.meta.code),{...row,parents:[99]}));
  for(const list of [{},[{id:1,meta:{}}],[{id:1,meta:{...server.rows[0].meta,parents:[1]}}]]){
    server.badList=list;
    await assert.rejects(b.round());
  }
  server.badList=null;
  assert.throws(()=>b.khInstallSave({v:1,cur:-1,chars:[]}));
  assert.throws(()=>b.khInstallSave({...clone(b.save),cur:90}));
  a.change(860);await a.sync();
  for(const packet of ['JY2.KH1.bad','JY2.KH05.x',server.rows[1].data.slice(0,-6)]){
    server.rows[1].data=packet;
    await assert.rejects(b.round());
    await assert.rejects(b.pair(code));
    assert.deepEqual(b.store.snapshot(),original);
  }
  server.badList=[];
  await b.sync();assert.ok(b.KC.block);
  assert.equal(b.reloads(),0);
  const empty=page(server);
  await empty.sync();assert.equal(empty.store.getItem(meta),null);
  a.removeAll();await a.sync();
  assert.ok(a.KC.block);
  assert.equal(server.rows.length,2);
  console.log('通过 · 错误配对码、密文损坏、非法历史、空档与失踪云档保护');
}

async function storage(){
  const {server,a,b}=await fixture();
  const stale=a.reopen();
  assert.ok(a.change(901));await a.sync();
  const latest=a.store.snapshot();
  assert.equal(stale.change(902),false);
  await stale.sync();
  assert.deepEqual(a.store.snapshot(),latest);
  const before=b.store.snapshot();
  for(const k of savedKeys.filter(k=>k!==guard)){
    b.store.fail=k;
    await assert.rejects(b.round());
    assert.deepEqual(b.store.snapshot(),before,'失败回滚 '+k);
    assert.equal(b.gold,721);
    assert.equal(b.reloads(),0);
  }
  b.store.fail=guard;
  await b.sync();
  assert.equal(b.gold,901);
  assert.equal(b.reopen().gold,901);
  a.store.fail=key;
  assert.equal(a.change(950),false);
  await a.sync();
  assert.equal(a.store.getItem(key),latest[0]);
  assert.equal(server.rows.length,3);
  const rescue=b.reopen();await rescue.sync();
  assert.equal(rescue.gold,950,'本机写满仍应传递内存进度');
  const full=a.reopen();await full.sync();
  assert.equal(server.rows.length,3,'重开不可把旧主档回传覆盖云端');
  a.store.fail=meta;
  assert.ok(a.change(951));
  await a.sync();
  assert.equal(server.rows.length,3);
  assert.equal(JSON.parse(a.store.getItem(key)).chars[1].gold,951);
  a.store.fail=null;
  await a.sync();
  assert.equal(server.rows.length,4);
  console.log('通过 · 旧标签拦截、主档写满云端续存、同步信息回滚、副本不足仍保留主档');
}

async function clockRescue(){
  const {a,b}=await fixture();
  a.select(0);assert.ok(a.write());await a.sync();
  const settled=a.last,other=a.save.chars[1].last;
  a.advance(-3600000);a.store.fail=key;
  assert.equal(a.change(901),false);
  await a.sync();await b.sync();
  const peer=b.reopen();
  assert.equal(peer.gold,901);
  assert.equal(peer.save.t,settled-3600000);
  assert.equal(peer.save.chars[0].last,settled,'云端补传不能改早休息结算时间');
  assert.equal(peer.save.chars[1].last,other);
  console.log('通过 · 时钟回拨、本机写满后云端接档保留结算时间');
}

async function separate(){
  const {server,a}=await fixture();
  const raw=a.store.getItem(key), bound=a.store.getItem(meta);
  const legacy={kh_cloud:'offline-legacy-fixture',kh_dev:'offline-device'};
  for(const [k,v] of Object.entries(legacy))a.store.setItem(k,v);
  const imported=JSON.parse(raw);
  imported.chars[1].gold=999;
  a.khInstallSave(imported);
  assert.equal(a.store.getItem(meta),null);
  assert.equal(a.store.getItem(meta+'_previous'),bound);
  assert.equal(a.store.getItem(prior),raw);
  const next=a.reopen();
  await next.sync();
  assert.equal(server.rows.length,2);
  assert.notEqual(server.rows[0].addr,server.rows[1].addr);
  assert.notEqual(next.KC.meta.code,a.KC.meta.code);
  const original=page(server);
  await original.pair(a.kcFormat(a.KC.meta.code));
  assert.equal(original.gold,721);
  assert.equal(next.gold,999);
  for(const [k,v] of Object.entries(legacy))assert.equal(next.store.getItem(k),v);
  console.log('通过 · 导入另开云档、原云档可取回、旧版存储键保持不变');
}

async function cosmeticTransfer(){
  const {a,b}=await fixture();
  const current=x=>x.save.chars[x.save.cur];
  const worn=clone(current(b).eq),bag=clone(current(b).bag);
  assert.equal(current(b).vanity,undefined);
  assert.ok(a.dress(true));
  await a.sync();await b.sync();
  const receiver=b.reopen();
  assert.deepEqual(clone(current(receiver).vanity),{chest:{id:'set1_mage_chest',dye:'jade'}});
  assert.deepEqual(clone(current(receiver).eq),worn);
  assert.deepEqual(clone(current(receiver).bag),bag);
  assert.ok(receiver.dress(false));
  await receiver.sync();
  const sender=a.reopen();await sender.sync();
  assert.equal(current(sender).vanity,undefined);
  assert.deepEqual(clone(current(sender).eq),worn);
  assert.deepEqual(clone(current(sender).bag),bag);
  console.log('通过 · 两端幻化染色、重新载入与反向还原，实穿和背包保持不变')
}

async function offlineJourney(){
  const {server,a,b,code}=await fixture();
  const open=async d=>{
    const x=page(server,d.store,true);
    await x.settle();
    assert.ok(x.KC.active,x.KC.notice);
    assert.equal(x.KC.block,false,x.KC.notice);
    return x;
  };
  const current=d=>d.save.chars[d.save.cur];
  const phone=await open(a);
  server.offline=true;
  const friend=phone.expedition();
  phone.progress(1);
  const progress=d=>{
    const {eq,bag,tal,guild,khLoot,khRel,vanity,khFinds}=current(d);
    const member=d.save.soc.P[friend],traits=d.khRelTraits(member);
    return clone({eq,bag,tal,guild,khLoot,khRel,vanity,khFinds,member,traits});
  };
  const outward=progress(phone),rel=outward.khRel.people[friend];
  assert.equal(outward.eq.chest,'set2_mage_chest');
  assert.equal(outward.vanity.chest.dye,'jade');
  assert.equal(rel.gifts,1);
  for(const k of ['meet','wipe','first','gift'])assert.ok(rel.mem.some(m=>m.k===k),k);
  assert.equal(outward.member.kit.log[0].by,'gift');
  assert.equal(outward.khLoot[0].rolls[0].claim,'guild');
  assert.equal(outward.khLoot[0].rolls[0].guildAward.i,friend);
  const old=phone.store.getItem(key);
  const from=server.calls.length;
  phone.fire('visibilitychange',true);
  assert.notEqual(phone.store.getItem(key),old);
  phone.fire('pagehide');
  await phone.settle();
  assert.ok(server.calls.slice(from).some(c=>c.fn==='cs_list'&&c.keepalive));
  assert.equal(server.rows.length,1);
  assert.equal(phone.store.getItem(key),phone.store.getItem(guard));
  const reopened=await open(phone);
  assert.deepEqual(progress(reopened),outward);
  const delay=reopened.KC.delay;
  assert.ok(delay>0);
  server.offline=false;
  reopened.fire('online');
  assert.ok(await reopened.tick()<delay,'联网后应优先续传');
  assert.equal(reopened.KC.meta.base,2,reopened.KC.notice);
  assert.equal(server.rows.length,2);

  const receive=await open(b);
  assert.equal(receive.reloads(),1);
  const desktop=await open(receive);
  assert.deepEqual(progress(desktop),outward);
  desktop.progress(2);
  const inward=progress(desktop);
  assert.equal(inward.eq.chest,'set3_mage_chest');
  assert.equal(inward.vanity.chest.dye,'ember');
  assert.notDeepEqual(inward.tal,outward.tal);
  assert.equal(inward.guild.pts,outward.guild.pts+14);
  desktop.fire('pagehide');
  await desktop.settle();
  assert.equal(server.rows.length,3,desktop.KC.notice);
  const returned=await open(reopened);
  assert.equal(returned.reloads(),1);
  const left=await open(returned),right=await open(desktop);
  assert.deepEqual(progress(left),inward);

  // 两端分别穿戴和收下同一件装备。选择云端后，整份进度替换，不能将两个背包相加。
  assert.ok(left.claim('wear'));assert.ok(right.claim('bag'));
  await left.sync();await right.sync();
  assert.ok(right.KC.block);
  assert.equal(server.rows.length,4);
  await right.preview(code);await right.kcChoose(false);
  assert.equal(right.reloads(),1);
  right.fire('pagehide',true);
  const chosen=await open(right);
  assert.deepEqual(progress({save:chosen.packed,khRelTraits:chosen.khRelTraits}),progress({save:left.packed,khRelTraits:left.khRelTraits}));
  const item='set3_mage_hands',ch=current(chosen);
  assert.equal(ch.eq.hands,item);
  assert.ok(!ch.bag.includes(item));
  assert.equal(ch.khLoot[0].index,2);
  assert.equal(ch.khLoot[0].rolls[1].claim,'wear');
  assert.equal(chosen.claim('bag'),false);
  assert.equal(chosen.save.soc.P[friend].kit.log.length,1);
  assert.equal(ch.khRel.people[friend].gifts,1);
  assert.equal(server.rows.length,4);
  console.log('通过 · 离线后台存盘与关页重开、联网续传、双向装备天赋与幻化、公会赠装和故交回忆、冲突后防重复领奖');
}

async function handoff(){
  const {server,a,b}=await fixture();
  assert.equal(a.KC.meta.mark[1].gold,721);
  assert.ok(a.city());assert.ok(a.chat());
  assert.equal(a.save.soc.log.star.at(-1).x,'＜VIP＞');
  b.change(1234);await b.sync();
  let entered=0;
  await a.kcBeforeResume(()=>entered++);
  assert.equal(entered,0,'回前台应先接档');
  assert.equal(a.reloads(),1);assert.equal(a.gold,1234);
  const c=a.reopen();
  const list=server.list;
  server.list=addr=>list(addr).slice(0,3);
  for(let i=0;i<10;i++){b.change(1240+i);await b.sync()}
  await c.sync();assert.equal(c.gold,1249);assert.equal(c.KC.block,false);
  const idle=await fixture();
  idle.a.city();idle.a.chat();await idle.a.sync();
  idle.b.change(760);await idle.b.sync();
  assert.equal(idle.b.KC.block,false);assert.equal(idle.server.rows.length,3);
  const both=await fixture();
  both.a.change(811);both.b.change(845);await both.a.sync();
  both.b.field();await both.b.sync();
  assert.equal(both.b.KC.block,false,'战斗中不应弹层');
  both.b.city();await both.b.sync();assert.ok(both.b.KC.block);
  await both.b.preview(both.code);
  assert.match(both.b.node('#kcHere').textContent,/\+124 金币/);
  assert.match(both.b.node('#kcThere').textContent,/\+90 金币/);
  await both.b.kcChoose(true);
  const [old]=await both.b.khArchiveList('cloud:');
  assert.equal((await both.b.khArchiveRead(old.k)).chars[1].gold,811);
  both.b.advance(7*86400000);
  assert.equal((await both.b.khArchiveList('cloud:')).length,0);
  console.log('通过 · 主城回前台先接档、聊天无假冲突、短历史十次续传、战斗延迟、双端差值和七天备份');
}
async function prompts(){
  const {server,a,b}=await fixture();
  b.change(845);a.change(811);await a.sync();
  const p=page(server,b.store,true,'aaaaaaaaaaaa');
  await p.calm();
  assert.ok(p.KC.block);assert.equal(p.covers.length,1);
  assert.match(p.covers[0].innerHTML,/云存档需要核对/);
  // 弹窗里点「比较进度」要直接开始核对，不能替玩家去点刚换页时会被挡掉的按钮。
  p.press('比较进度');await p.calm();
  assert.equal(p.covers.length,0);
  assert.equal(p.KC.review?.row.id,2,'点了没有反应');
  assert.match(p.node('#kcHere').textContent,/\+124 金币/);
  assert.equal(p.gold,845);

  // 另一台换了新版，它存的进度这一页读不了。弹一次说清楚，云端和本机都不动。
  const c=await fixture();
  c.a.node('meta[name="kh-ver"]').content='bbbbbbbbbbbb';
  c.a.change(901);await c.a.sync();
  c.server.rows[1].data=c.server.rows[1].data.slice(0,-6);
  const old=page(c.server,c.b.store,true,'aaaaaaaaaaaa');
  await old.calm();
  assert.ok(old.KC.upgrade);assert.equal(old.KC.block,false);
  assert.match(old.covers[0]?.innerHTML||'没有弹窗',/这一页是旧版/);
  old.press('先接着玩');assert.equal(old.covers.length,0);
  old.sit('city');old.change(777);
  for(let i=0;i<3;i++)await old.sync();
  assert.equal(old.covers.length,0,'只弹一次');
  assert.equal(c.server.rows.length,2,'读不了的云档不能被旧页盖掉');
  const again=page(c.server,c.b.store,true,'aaaaaaaaaaaa');
  await again.calm();again.sit('city');
  again.store.fail=key;again.touch(790);
  again.press('换上新版');assert.equal(again.reloads(),0,'没存上就不重开');
  again.store.fail=null;again.KC.told=false;
  await again.sync();again.press('换上新版');
  assert.equal(again.reloads(),1);
  assert.equal(JSON.parse(again.store.getItem(key)).chars[1].gold,790,'重开前先存眼前的进度');
  console.log('通过 · 弹窗里直接比较两端进度，旧版页面读不了新档时弹一次、存好再换上新版');
}
async function away(){
  const {server,a,b}=await fixture();
  const p=page(server,a.store,true,'aaaaaaaaaaaa');
  await p.calm();
  p.visit(0);p.write();await p.sync(); // 以未满级角色验证休息额度。
  const lock=async(screen,hours)=>{
    const gold=p.sit(screen);
    p.fire('visibilitychange',true);await p.calm();
    p.advance(hours*3600000);p.fire('visibilitychange',false);
    return gold;
  };
  for(const screen of ['city','menu','npc','pop','soc','meet','bonds','arena','bg']){
    const gold=await lock(screen,8);
    assert.ok([...p.timers.values()].some(t=>t.ms===6000),'先核对云端，再结算');
    assert.equal(p.gold,gold);
    await p.calm();
    assert.equal(p.gold,gold,'休息不发金币');
    assert.ok(p.rest>0,'开着 '+screen+' 锁屏 8 小时，没有休息经验');
    assert.equal(p.shown,'休息经验');
    assert.equal(p.rest,p.packed.chars[0].khRestXp);
    p.exercise();
  }
  let gold=await lock('menu',.1);await p.calm();
  assert.equal(p.gold,gold);assert.equal(p.shown,'','离开 6 分钟不关页面');
  // 回来还没核对完又锁屏，奖励留到下次。
  gold=p.sit('menu');p.fire('visibilitychange',true);await p.calm();
  p.advance(8*3600000);server.hold=Promise.withResolvers();
  p.fire('visibilitychange',false);assert.ok(p.KC.checking);
  p.fire('visibilitychange',true);
  server.hold.resolve();server.hold=null;await p.calm();
  assert.equal(p.gold,gold);
  p.advance(60000);p.fire('visibilitychange',false);await p.calm();
  assert.equal(p.gold,gold);assert.ok(p.rest>0,'又锁了一次屏，额度丢了');
  // 在后台挂了几小时才关页，上次在线仍是切走那一刻。
  p.sit('menu');p.touch(5000);p.fire('visibilitychange',true);await p.calm();
  const left=p.last;
  p.advance(8*3600000);p.fire('pagehide',true);await p.calm();
  assert.equal(JSON.parse(p.store.getItem(key)).chars[0].last,left);
  // 离开期间另一台玩过，先接回那边的进度，不会因为休息经验变成两边冲突。
  p.fire('visibilitychange',false);await p.calm();await p.sync();
  await b.sync();const peer=b.reopen();
  assert.ok(p.rest>0);
  assert.equal(peer.save.chars[0].khRestXp,p.rest,'换设备应接回相同的休息额度');
  assert.equal(peer.save.chars[0].last,p.last,'换设备应接回结算时间，防止重复积攒');
  p.sit('menu');p.fire('visibilitychange',true);await p.calm();
  peer.change(9100);await peer.sync();
  p.advance(8*3600000);p.fire('visibilitychange',false);await p.calm();
  assert.equal(p.reloads(),1);assert.equal(p.KC.block,false);assert.equal(p.gold,9100);
  console.log('通过 · 九种页面锁屏 8 小时都先核对云端再积攒休息经验，中途又锁屏、后台关页不丢，另一台玩过先接档');
}
async function throttle(){
  const {a,server}=await fixture();
  a.field();
  for(let i=0;i<20;i++){
    a.advance(3000);a.change(800+i);
    await a.sync(false,true);
  }
  assert.equal(server.rows.length,1,'60 秒野外不重复上传');
  a.advance(30000);await a.sync(false,true);assert.equal(server.rows.length,2);
  a.kcUrgent();a.city();a.change(990);assert.equal(await a.tick(),0);
  assert.equal(server.rows.length,3);
  a.chat();a.advance(295000);await a.sync(false,true);
  assert.equal(server.rows.length,3);
  a.advance(5000);await a.sync(false,true);assert.equal(server.rows.length,4);
  a.change(991);await a.sync(true);assert.equal(server.rows.length,5);
  a.change(992);await a.sync();assert.equal(server.rows.length,6);
  console.log('通过 · 野外自动 60 秒 0 次、90 秒 1 次，回城、聊天 5 分钟、后台与立即同步');
}
async function run(){
  for(const test of [longHistory,handoff,prompts,away,throttle,roundTrip,eightSlots,retry,conflict,trimmedHistory,backgroundPull,invalid,storage,clockRescue,separate,cosmeticTransfer,offlineJourney])await test();
}
// 屏障任一侧提前退出，未解决的 Promise 不应让 Node 以成功状态结束。
if(require.main===module){
process.exitCode=1;
run().then(()=>{process.exitCode=0}).catch(e=>console.error(e.stack?.slice(0,1200)||e.message));
}else module.exports={fixture,page,key,clone,prior};
