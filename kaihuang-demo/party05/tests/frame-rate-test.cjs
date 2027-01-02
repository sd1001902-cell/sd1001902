'use strict';
// node tests/frame-rate-test.cjs [index.html]。实时帧数显示、副本不限帧、界面单独一层（用户 2027-01-02 定）。
const sandbox=require('./world-sandbox.cjs');
async function run(){
  Math.random=MRND=mkRng(5);boot();SND_ON=false;
  const c=newChar('seal','human','mage','看帧');c.lv=40;c.eq=khGuildStarter({c:'mage'},40);assert(addChar(c));
  G=null;enterDungeon('liubo');uiShow('');PAUSED=false;SAVE.set.quality=0;
  render=()=>{};let huds=0;const hud=drawHud;drawHud=(...a)=>{huds++};
  khDrawOrders=khObjective=ydInfo=drawChatHud=()=>{};
  let now=1e6;const go=(n,ms)=>{for(let i=0;i<n;i++){now+=ms;khFrame(now)}};
  const S=khRate;
  // 手机给 60 就画 60，全自动、站着不动都一样
  setAuto(true);PERF.touch=0;go(600,1000/60);
  assert(S.fps>57&&S.sys>57,'副本全自动要满帧 '+S.fps+' '+S.sys);assert.equal(khRateWhy(),'正常');
  setAuto(false);G.player.mx=G.player.my=0;go(600,1000/60);assert(S.fps>57,'站着不动也满帧 '+S.fps);
  // 系统自己限到 30：写明是手机限的
  go(300,1000/30);assert(S.fps>28&&S.fps<32&&S.sys<32);assert(/手机太热或开了低电量/.test(khRateWhy()),khRateWhy());
  // 手动省电：手机给 60，只画 30
  SAVE.set.quality=2;khApplyQuality();go(600,1000/60);assert(S.sys>57&&S.fps<32,S.fps+' '+S.sys);assert(/省电/.test(khRateWhy()));
  SAVE.set.quality=0;khApplyQuality();go(600,1000/60);assert(S.fps>57);
  // 切出去再回来，停顿不算低帧
  now+=9000;go(90,1000/60);assert(S.fps>55,'停顿不算 '+S.fps);
  // 点一下展开，再点收起；关掉设置就不画也不响应
  const b=khRateBox();assert(khRateTap(b.x,b.y)&&S.open);assert(khRateTap(b.x,b.y)&&!S.open);assert(!khRateTap(b.x-80,b.y));
  let n=0;const t0=txt;txt=(...a)=>{n++};khRateDraw(CX);assert.equal(n,1);S.open=true;khRateDraw(CX);assert(n>8);S.open=false;
  SAVE.set.fps=0;n=0;khRateDraw(CX);assert.equal(n,0);assert(!khRateTap(b.x,b.y));assert(khSettingsPage().includes('显示帧数'));
  SAVE.set.fps=1;txt=t0;
  // 界面一秒画三十次，开关大地图和手指起落当帧重画
  huds=0;go(60,1000/60);assert(huds>=28&&huds<=32,'界面每秒 '+huds);
  huds=0;go(1,1000/60);go(1,1000/60);assert.equal(huds,1);
  PT.set(9,{});huds=0;go(1,1000/60);const a=huds;PT.delete(9);go(1,1000/60);assert(a===1&&huds===2,'手指起落马上画');
  // 离开副本放掉这一层
  assert(khHudLayer);khPilotRelease();assert(!khHudLayer);
  console.log('通过 · 副本满帧、手机限速写明原因、省电三十帧、点开明细、界面一秒三十次')
}
sandbox(run).catch(e=>{console.error(e);process.exitCode=1});
