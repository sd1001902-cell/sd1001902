'use strict';
// node tests/save-spare-test.cjs index.html。伙伴的备用装备乱了（已经穿在身上、同一档两件、职业不对），云档和备份也要读得回来。独立内存角色。
const sandbox=require('./world-sandbox.cjs');
async function run(){
  Math.random=MRND=mkRng(915);
  boot();SND_ON=false;SAVE.set.snd=0;
  const ch=newChar('seal','human','mage','备份');ch.lv=40;assert(addChar(ch));socWorld();
  const p=SAVE.soc.P.find(p=>p.c==='warrior'),eq=khGuildStarter(p,40);
  const own=Object.values(ITEM).filter(it=>it.slot==='chest'&&it.q!==4&&khCanSlot({cls:'warrior',lv:LV_CAP,eq},it,'chest')&&it.id!==eq.chest);
  const plain=own.filter(it=>!it.setTier),set=own.find(it=>it.setTier);
  assert(plain.length>2&&set);
  const alien=Object.values(ITEM).find(it=>it.slot==='chest'&&it.setCls==='mage');
  const bad=()=>({eq:{...eq},lv:40,log:[],reserve:[plain[0].id,plain[1].id,eq.chest,alien.id,set.id,'没有这件']});
  p.kit=bad();ch.khCrewGear={['warrior|human|老友']:bad()};
  const disk=()=>JSON.parse(JSON.stringify(SAVE));
  assert.throws(()=>khCheckImport(disk()),/伙伴备用装备异常/);
  const back=khCheckImport(disk(),true),want=[plain[0].id,set.id];
  const list=s=>[...s];
  assert.deepEqual(list(back.soc.P[p.i].kit.reserve),want);
  assert.deepEqual(list(back.chars[0].khCrewGear['warrior|human|老友'].reserve),want);
  khCheckImport(JSON.parse(JSON.stringify(back)));
  // 云档和备份文件都走带修复的这一条。
  assert(khUnpackSave.toString().includes('khCheckImport(data,true)'));
  // 全都不能留时，连空列表也去掉。好的不动。
  p.kit={...bad(),reserve:[eq.chest]};delete ch.khCrewGear;
  assert.equal(khCheckImport(disk(),true).soc.P[p.i].kit.reserve,undefined);
  p.kit={...bad(),reserve:want.slice()};
  assert.deepEqual(list(khCheckImport(disk(),true).soc.P[p.i].kit.reserve),want);
  console.log('通过 · 伙伴备用装备乱了也能自己理顺，云档、备份文件读得回来')
}
sandbox(run).catch(e=>{console.error(e);process.exitCode=1});
