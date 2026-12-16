'use strict';
// 离线核对主城 NPC 关系和分会。只把临时角色写进内存。
// node tests/kin-test.cjs [index.html]
process.env.TZ='Asia/Ho_Chi_Minh';
const {readFileSync}=require('node:fs'),{Script}=require('node:vm'),assert=require('node:assert/strict');
const file=process.argv[2]||'index.html';
const js=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
const marker='/* party05-end */';
assert.ok(js);
const script=new Script(js.replace(marker,()=>'globalThis.test=('+scenario.toString()+');'),{filename:file});
function page(){
  const disk=new Map(),localStorage={
    getItem(k){return disk.get(k)??null},
    setItem(k,v){if(this.full&&k==='kh_party05_save_v2')throw Error('模拟空间不足');disk.set(k,v);},
    removeItem(k){disk.delete(k)}
  };
  const env={assert,console,performance,localStorage,crypto,TextEncoder,TextDecoder,atob,btoa,Blob,CompressionStream,DecompressionStream,window:{addEventListener(){}},document:{head:{insertAdjacentHTML(){}}},setInterval(){}};
  script.runInNewContext(env,{timeout:5000});return env.test;
}
function scenario(phase){
  let now=new Date(2026,11,16,21,30).getTime();Date.now=()=>now;
  Math.random=mkRng(1234);loadGame();addChar(newChar('seal','human','warrior','测试旅人'));
  CH.lv=LV_CAP;CH.qd.q11=1;
  const W=socWorld();khSagaStart(W,now);
  function advance(d){
    now=socT(d+1,0)-1;
    const s=W.life.serial;
    khKinDay(W,d,now);
    assert(khSagaValid(W),'save day '+d);
    assert(!khKinDay(W,d,now));
    for(const e of W.life.events){
      if(e.n>s&&e.j!==-1){
        assert(socOnline(W,W.P[e.i],e.t),'A not online '+e.i);
        assert(socOnline(W,W.P[e.j],e.t),'B not online '+e.j);
      }
    }
    now+=1;socDays(W,d+1)
  }
  if(phase==='pair'){
    now+=55000;assert(khKinVisit(W,now));assert(!khKinVisit(W,now));
    assert(khSagaValid(W));assert.equal(W.life.kin.edges.length,2);
    const counts={};let max=0;
    for(let i=0;i<120;i++){
      advance(W.d);
      const K=W.life.kin;
      for(const e of K.edges)counts[e.k]=Math.max(counts[e.k]||0,K.edges.filter(f=>f.k===e.k).length);
      max=Math.max(max,JSON.stringify(K).length);
      assert(K.edges.length<=144);
    }
    for(const k of ['rival','friend','school','grad','rift','mend'])assert(counts[k]>0,k);
    assert( khKinStandings(W,'seal').length>=1 );
    assert( khKinStandings(W,'star').length>=1 );
    console.log('PASS 120日同阵营真实作息、师徒传承、竞争和解、独立公会',counts,'最大字符',max);
  }else if(phase==='mediate'){
    const [p,q]=W.P.filter(p=>p.f==='seal');
    for(const a of [p,q])Object.assign(a,{s:3,a:1,L:30,g:0,u:-1});
    khRelPerson(CH,p,true);
    const K=W.life.kin;
    K.edges=[{a:p.i,b:q.i,k:'rift',n:2,d:W.d-2}];
    assert(khKinValid(W));
    assert(khKinAffinity(W,p,[q])<0);
    const req=khKinChoice(W,p,CH);assert(req&&req.options[0].act());
    assert(!req.options[0].act());
    assert(khSagaValid(W));
    advance(W.d);
    assert(khKinAffinity(W,p,[q])>0);
    assert(khKinLinks(W,p,now).some(x=>x.label==='老友'));
    console.log('PASS mediate');
    const old=W.life.kin.edges;
    W.life.kin.edges=[{a:p.i,b:q.i,k:'school',n:2,d:W.d-2,start:10},{a:q.i,b:p.i,k:'grad',n:2,d:W.d-2,start:11}];
    assert(!khKinValid(W));W.life.kin.edges=old;
    khCheckImport(JSON.parse(JSON.stringify(SAVE)));
  }else{
    const [p,q]=W.P.filter(p=>p.f==='seal');for(const a of [p,q])Object.assign(a,{s:3,a:1,L:a===p?40:20,g:0,u:-1});
    guildNew(CH,'测试会',0,0);const g=CH.guild;
    g.mem=[{j:W.d,i:p.i,office:'vice',autoLed:2},{i:q.i,j:W.d}];
    assert.equal(khKinAgenda(W,CH).length,1);
    const req=khKinChoice(W,p,CH);assert(req);
    const json=JSON.stringify(W.life);
    localStorage.full=true;
    assert(!req.options[0].act());assert.equal(json,JSON.stringify(W.life));
    localStorage.full=false;
    assert(req.options[0].act());
    assert(!req.options[0].act());assert(khSagaValid(W));
    assert.equal(khKinAgenda(W,CH).length,0);
    for(let i=0;i<7;i++){for(const a of [p,q])a.a=1;advance(W.d)}
    assert(W.life.kin.plans[0].runs>0);
    const offer=khKinChoice(W,p,CH);
    const opt=offer.options.find(x=>x.label===phase);
    const old=JSON.stringify(W.life);
    localStorage.full=true;
    assert(!opt.act());
    assert.equal(JSON.stringify(W.life),old);
    localStorage.full=false;
    assert(opt.act());assert(!opt.act());
    assert(khSagaValid(W));
    for(let n=0;n<14;n++){
      for(const a of [p,q]){a.a=1;a.s=3}
      advance(W.d);
      assert(khSagaValid(W));
      assert(khGuildOwn(CH,p));assert(khGuildOwn(CH,q));
    }
    if(phase==='留队带人')assert(!W.life.kin.schools?.length);
    else{
      const b=W.life.kin.schools[0];assert(b&&b.joint>0);
      assert(khKinGuild(W,p,now).includes('主持'));
      assert(khKinStandings(W,'seal').some(o=>o.i===p.i));
      assert.equal(b.ally,phase==='结盟共建');
      const copy=JSON.parse(JSON.stringify(W));
      copy.life.kin.schools[0].ids=[p.i];
      assert.equal(khKinValid(copy),false);
    }
    khCheckImport(JSON.parse(JSON.stringify(SAVE)));
    console.log('PASS',phase,khKinGuild(W,p,now));
  }
}
page()('pair');page()('支持独立');page()('结盟共建');page()('留队带人');page()('mediate')
