'use strict';
// 真实市场分帧补算时，后台互赠须等结算完成。外部主动改账仍必须丢弃过期草稿。
const sandbox=require('./world-sandbox.cjs');
async function test(){
  let now=new Date(2027,0,6,20,30).getTime();
  Date.now=()=>now;Math.random=MRND=mkRng(31301);
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
  const ch=Object.assign(newChar('seal','human','mage','南桥'),{lv:40,gold:300});
  eachSkillBar(ch,lvLearn);assert(addChar(ch));enterCity();
  for(let i=0;i<50;i++)await Promise.resolve();
  const w=socWorld(),m=khEco.get('market'),aid=khEco.get('aid');
  assert(await m.prepare());
  assert.equal(m.preparing(),false);
  const step=n=>{now+=n*21600000;SOC.shift-=n*21600000};
  const [p,q]=w.P.filter(v=>v.f===ch.fac&&socOnline(w,v,socNow()));
  w.life.kin.edges=[{a:p.i,b:q.i,k:'friend',n:3,d:w.d}];
  const acct=i=>m.resident(i,SAVE);
  const fund=(i,n)=>assert(m.adjustResident(SAVE,i,{gold:acct(i).reserve+n-acct(i).gold}));
  fund(p.i,2000);fund(q.i,-19);
  const start=SAVE.khMarket.tick;
  step(28);
  const before=SAVE.khMarket,ready=m.prepare();
  assert(m.preparing());assert.strictEqual(m.prepare(),ready);
  aid.tick(w);
  assert.strictEqual(SAVE.khMarket,before);assert(!SAVE.khAid);
  assert(await ready);assert.equal(SAVE.khMarket.tick,start+28);assert(!m.preparing());
  // 核账没有提前用掉互赠的访问时机。
  fund(p.i,2000);fund(q.i,-19);
  const totals=()=>acct(p.i).gold+acct(q.i).gold;
  const n=totals();aid.tick(w);aid.tick(w);
  assert.equal(SAVE.khAid?.rows.length,1);
  assert.equal(SAVE.khAid.rows[0].n,19);assert.equal(totals(),n);
  step(1);
  const old=m.prepare();
  assert(m.adjustResident(SAVE,p.i,{gold:-1}));
  const live=SAVE.khMarket;
  assert.equal(await old,false);assert.strictEqual(SAVE.khMarket,live);
  assert.equal(totals(),n-1);assert(!m.preparing());
  assert(await m.prepare());assert.equal(SAVE.khMarket.tick,start+29);
  assert(m.validWorld(SAVE));assert(khCheckImport(JSON.parse(khReadDisk())));
  console.log('离线 28 期无中断，互赠一次，外部写入未被过期草稿覆盖，重算读回通过');
}
sandbox(test).catch(e=>{console.error(e.stack?.slice(-1200)||e);process.exitCode=1});
