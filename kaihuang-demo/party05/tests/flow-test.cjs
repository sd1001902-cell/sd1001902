'use strict';
// node tests/flow-test.cjs [index.html]。野外开着地图、任务对话、行记和任务页时游戏照常走，背包、天赋等页仍会停。
const sandbox=require('./world-sandbox.cjs');
sandbox(async()=>{
  const ch=newChar('seal','human','hunter','行人');ch.sex='male';ch.lv=18;SAVE.chars.length=0;addChar(ch);CH=ch;
  localStorage.setItem('kh_party05_tut_field','1');
  await South.enter('waste');
  assert(G?.pine&&live(),'没进荒原');
  CV=$('#cv');CX=CV.getContext('2d');render=()=>{};drawHud=()=>{};      // 只看时间走没走，不画
  let now=performance.now()+1000;
  const run=()=>{const g=G,t=g.t;LAST=now;for(let i=0;i<30;i++)khFrame(now+=33);return g.t-t};
  const goes=(name,open,close)=>{open();assert(!live(),name+' 应接管操作');assert(run()>.8,name+' 打开时游戏停住了');close();assert(live(),name+' 关掉后没有恢复操作')};
  goes('区域地图',()=>RegionAtlas.open(),()=>RegionAtlas.close());
  goes('世界地图',()=>WorldAtlas.open(),()=>WorldAtlas.close());
  goes('任务对话',()=>G.pine.dialog('试','试一句',[['好',()=>{}]]),()=>G.pine.ui.close());
  goes('行记',()=>G.pine.ui.log(),()=>G.pine.ui.close());
  goes('任务页',()=>openMenu('quest'),()=>closeMenu());
  openMenu('bag');assert(run()===0,'背包页应当停住');closeMenu();
  // 开着对话阵亡：窗口收好，不能卡在暂停
  G.pine.dialog('试','试一句',[['好',()=>{}]]);
  G.player.hp=0;G.player.alive=false;run();
  assert(!PAUSED&&!G.pine.ui.open()&&SCREEN==='play','阵亡后窗口没有收好');
  console.log('通过 · 地图、任务对话、行记、任务页打开时游戏照常走，背包仍停，阵亡自动收窗')
}).catch(e=>{console.error(e);process.exit(1)});
