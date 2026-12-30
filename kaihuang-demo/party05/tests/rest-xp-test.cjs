'use strict';
// node tests/rest-xp-test.cjs index.html。使用正式构建、临时存档、模拟时钟及横屏画布。
const sandbox=require('./world-sandbox.cjs');
async function run(){
 let now=1798500000000;
 const hour=3600e3;
 Date.now=()=>now;
 boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
 const hero=(lv=20)=>Object.assign(newChar('seal','human','hunter','长风'),{lv,last:now});
 const progress=c=>JSON.stringify([c.lv,c.xp,c.kills,c.gold,c.bag,c.eq,c.pot,c.q,c.qd]);
 for(const lv of [1,9,10,19,20,30,39,40]){
  for(const h of [1,4,8,16,24,48]){
   const c=hero(lv),before=progress(c),end=now+h*hour;
   const rest=idleCalc(c,end),expected=lv===40?0:Math.round(xpNeed(lv)*Math.min(h,24)/16);
   assert.equal(progress(c),before,'离线不发经验、金币或道具，也不代打');
   assert.equal(khRestLeft(c),expected);assert.equal(rest?.added||0,expected);
   assert.equal(idleCalc(c,end),null);assert.equal(idleCalc(c,now),null);assert.equal(c.last,end);
   assert.equal(khRestLeft(c),expected);
  }
 }
 const ch=hero(),other=hero(3);
 assert(addChar(other));assert(addChar(ch));
 const before=progress(ch),pack=()=>JSON.parse(khSerialize(SAVE));
 assert(khCheckImport(pack()),'旧档无休息字段也可导入');
 now+=8*hour;
 const earn=khWakeRest(),left=Math.round(xpNeed(ch.lv)/2);
 assert.equal(earn.added,left);assert.equal(progress(ch),before);
 assert.equal(khRestLeft(other),0);assert.equal(khWakeRest(),null);
 assert(khCheckImport(pack()));
 for(const v of [-1,.5,'100',khRestWas(ch)+1]){
  const bad=pack();bad.chars[bad.cur].khRestXp=v;
  assert.throws(()=>khCheckImport(bad),/休息经验/);
 }
 // 减半前攒的额度最多是现在的两倍，读得进来，读完压到现在的上限
 {const old=pack();old.chars[old.cur].khRestXp=khRestWas(ch);assert(khCheckImport(old));const c=old.chars[old.cur];khMigrateXp(c);assert.equal(c.khRestXp,khRestCap(c))}
 loadGame();pickChar(SAVE.cur);
 assert.equal(khRestLeft(CH),left);assert.equal(khWakeRest(),null);
 assert.equal(khRestLeft(CH),left,'重开时已结算的时间不能再计');
 gainXp(CH,300);assert.equal(CH.xp,300);assert.equal(khRestLeft(CH),left,'普通经验不消耗休息额度');
 const wild={mob:'boar',lv:CH.lv},base=fieldKillXp(wild,CH.lv);
 const k=onKill(CH,wild,false);
 assert.equal(k.bonus,base);assert.equal(k.xp,2*base);assert.equal(khRestLeft(CH),left-base);
 const summon={...wild,sum:true};
 assert.equal(onKill(CH,summon,false).xp,fieldKillXp(summon,CH.lv));
 assert.equal(onKill(CH,wild,true).xp,0);assert.equal(khRestLeft(CH),left-base);
 const dg={kind:'dungeon',dg:{lv:CH.lv,size:5},stage:{boss:'golem'},cleared:true};
 assert.equal(khBossXp({...dg,cleared:false},CH,'golem',false),0);
 assert.equal(khBossXp({...dg,raid:true},CH,'golem',true),0);
 assert.equal(khBossXp(dg,CH,'other',false),0);assert.equal(khRestLeft(CH),left-base);
 const boss=mobXp(CH.lv,CH.lv)*14;
 assert.equal(khBossXp(dg,CH,'golem',false),2*boss);
 assert.equal(khRestLeft(CH),left-base-boss);
 const c=hero();idleCalc(c,now+24*hour);const full=khRestLeft(c);
 c.xp=xpNeed(20)-5;
 const cross=gainKillXp(c,10);
 assert.equal(cross.up,1);assert.equal(c.lv,21);assert.equal(c.xp,15);
 assert.equal(khRestLeft(c),full-10,'上一等级未用完的休息经验按点数保留');
 gainXp(c,xpNeed(21)-15);
 assert.equal(c.lv,22);assert.equal(khRestLeft(c),full-10);
 c.khRestXp=7;assert.equal(gainKillXp(c,12).v,19);assert.equal(khRestLeft(c),0);
 assert.equal(gainKillXp(c,12).v,12);
 const atCap=hero(39);atCap.xp=xpNeed(39)-1;idleCalc(atCap,now+hour);
 gainKillXp(atCap,1);assert.equal(atCap.lv,40);assert.equal(atCap.xp,0);assert(!atCap.khRestXp);
 assert.equal(gainKillXp(atCap,1).v,0);
 console.log('通过 · 休息额度、旧档和异常档、野怪及五人本首领、任务与无经验击杀、跨级和满级');
 const saved=khRestLeft(CH);
 now+=8*hour;enterCity();
 for(let i=0;i<24;i++)await Promise.resolve();
 assert.equal(khRestLeft(CH),saved,'在线停留后回城不能积攒休息经验');
 // 横屏、竖屏旋转和带安全区手机，实际绘制的蓝条和游标只能占用原有的底边。
 await Journey.north();for(let i=0;i<24;i++)await Promise.resolve();assert(G?.ridge);
 for(const [w,h] of [[480,320],[568,320],[667,375],[844,390],[390,844]]){
  window.innerWidth=w;window.innerHeight=h;resize();hudLayout();
  for(const fr of [0,.5,.9999]){
   CH.xp=Math.floor(xpNeed(CH.lv)*fr);hudMeta();
   const rects=[],c=document.createElement('canvas').getContext('2d');
   c.getTransform=()=>({a:1,d:1,b:0,c:0,e:0,f:0});
   c.fillRect=(x,y,width,height)=>{if(['#4dc0ff','#8de6ff','#22577c'].includes(c.fillStyle))rects.push([x,y,width,height])};
   drawHud(c,G);
   assert.equal(rects.length,3,'应画出已获经验、可用额度和终点标识');
   for(const [x,y,r,b] of rects){
    assert(x>=0&&x+r<=LW+1e-6);
    assert(y>=LH-5&&y+b<=LH+1e-6);
   }
   for(const a of [HUD.joy,HUD.mount,HUD.cyc,HUD.pot,...HUD.btn])assert(a.y+a.r<=LH-5,'经验条不能遮挡操作键');
   assert(HUD.vitals.y+24<=LH-5);
  }
 }
 console.log('通过 · 5 种手机尺寸及旋转布局，蓝条和标记均在经验条内，避开摇杆、技能与生命条');
}
// 用实际选择角色、登录、保存及重读流程验证，单测 idleCalc 无法发现后续保存把 last 写早。
async function rollback(){
 const hour=3600e3,at=1798500000000;
 let now=at;
 Date.now=()=>now;boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
 assert(addChar(newChar('seal','human','warrior','留守')));
 const c=newChar('seal','human','hunter','归途');c.sex='male';c.lv=15;assert(addChar(c));
 const disk=()=>JSON.parse(localStorage.getItem(SAVE_KEY));
 async function login(h,expected){
  now=at+h*hour;
  toTitle();loadGame();toTitle();
  $('#slots').children[1].onclick();$('#tgo').onclick();
  for(let i=0;i<32;i++)await Promise.resolve();
  assert.equal(CH.id,c.id);assert.equal(khRestLeft(CH),expected,'同一段离线时间不能再次结算');
  const save=disk();
  assert.equal(save.t,now,'存档时间仍为本次保存时刻');
  assert.equal(save.chars[0].last,at,'不改其他角色的休息时间');
  assert.equal(save.chars[1].khRestXp,expected);
  assert(khCheckImport(save));
 }
 const half=Math.round(xpNeed(15)/2);
 await login(8,half);
 await login(7,half);
 assert.equal(disk().chars[1].last,at+8*hour,'回拨登录不能改早已结算时间');
 khSuspendGame();assert.equal(disk().chars[1].last,at+8*hour);khResumeGame();
 await login(8,half);
 await login(-48,half);await login(8,half);
 const later=half+Math.round(xpNeed(15)/16);
 await login(9,later);
 // 同周回拨后不能重领。误快两周则从校正时间重新计，恢复原时刻也不补发两周。
 await login(9-14*24,later);
 const corrected=later+Math.round(xpNeed(15)/16);
 await login(10-14*24,corrected);await login(9,corrected);
 assert(!Object.hasOwn(CH,'khRestFence'));
 await login(80,Math.round(xpNeed(15)*1.5));
 assert.equal(CH.xp,0);assert.equal(CH.kills,0);assert.equal(CH.gold,0);
 // 写盘失败时只截获导出快照，不产生文件，也不改内存时钟。
 now-=hour;
 const write=localStorage.setItem;
 localStorage.setItem=()=>{throw Error('空间不足')};
 assert.equal(saveGame(),false);localStorage.setItem=write;
 let backup;khBackupFile=async copy=>{backup=copy};
 await $('#khRescueFile').onclick();
 assert.equal(backup.t,now);assert.equal(backup.chars[1].last,at+80*hour);
 assert.equal(backup.chars[0].last,at);assert.equal(SAVE.t,at+80*hour);
 console.log('通过 · 回拨后重复登录、后台保存、跨号隔离、恢复计时、超长离线封顶与应急导出');
}
sandbox(run).then(()=>sandbox(rollback)).catch(e=>{console.error(e.stack);process.exitCode=1});
