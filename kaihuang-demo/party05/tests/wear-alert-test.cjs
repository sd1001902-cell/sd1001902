'use strict';
// node tests/wear-alert-test.cjs [index.html]。装备耐久低于 50% 主画面要有预警（用户 2027-01-01）。只用内存里的临时角色。
const {readFileSync}=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const file=process.argv[2]||'index.html';
const raw=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(raw,'找不到 05 版程序');
function run(){
  const {ok,equal:eq}=assert;
  const ch=newChar('seal','human','warrior','耐久');ch.lv=40;ch.gold=9999;CH=ch;SAVE.chars=[ch];SAVE.cur=0;
  const worn=()=>{const d=khGearEnsure(ch);return SLOTS.map(s=>d.eq[s]).filter(Boolean)},set=(...v)=>{worn().forEach((p,i)=>p.dur=v[i]??v.at(-1));khWearMemo.at=-9};
  ok(worn().length>=3);
  const said=[];toast=s=>said.push(s);sfx=()=>{};khReleaseControls=()=>{};syncHero=()=>{};uiShow=()=>{};saveGame=()=>true;let pop=null;popup=(t,h,b)=>pop={t,h,b};
  LW=CSSW=874;LH=CSSH=402;PXS=2;SCREEN='play';
  const c=CV.getContext('2d');let paints=0;const paint=khWearPaint;khWearPaint=(...a)=>{paints++;return paint(...a)};
  const g=G=newField(charStats(ch),ch.fac,7,{zone:'wastes'});hudLayout();let t=100;g.units.push(mkMob(g,'wolf',40,g.player.x+60,g.player.y,{}));const mobs=on=>{for(const e of g.units)if(e.team===1)e.combat=on};mobs(false);
  const draw=(n=1)=>{for(let i=0;i<n;i++){t+=1.01;khWearDraw(c,g,t)}return HUD.wearOn};
  // 正好 50% 不亮，49% 亮
  set(100);eq(draw(),null);set(50);eq(draw(),null);eq(paints,0);eq(khWearTap(g,HUD.wear),false,'没亮的时候不能挡住别的点按');
  set(49,80);let s=draw();eq(s.lv,1);eq(s.min,49);eq(s.rows.length,1);ok(paints>0);eq(said.length,1);ok(/49%/.test(said[0]));
  draw(20);eq(said.length,1,'同一档反复唠叨');
  set(20,49);eq(draw().lv,2);eq(said.length,2);ok(/绿字失效/.test(said[1]));
  // 打着的时候图标照亮，话留到打完再说
  mobs(true);set(0,0,30);s=draw();eq(s.lv,3);eq(s.off,2);eq(said.length,2,'打着的时候弹字挡视线');khWearTap(g,{x:HUD.wear.x,y:HUD.wear.y});eq(pop,null,'打着的时候不能弹窗');eq(said.length,3);
  mobs(false);draw();eq(said.length,4);ok(/^2 件装备耐久归零/.test(said[3]));
  // 点开：野外给清单和回城键，点按范围不碰菜单键和小地图
  g.calm=9;ok(!khWearTap(g,{x:HUD.menu.x,y:HUD.menu.y}));ok(!khWearTap(g,{x:HUD.map.x+40,y:HUD.map.y+60}));ok(khWearTap(g,{x:HUD.wear.x,y:HUD.wear.y+15}));
  eq(pop.b.map(b=>b.t).join(),'回主城去修,知道了');eq((pop.h.match(/khMend /g)||pop.h.match(/class="khMend/g)).length>=worn().length,true);ok(PAUSED);pop.b[1].fn();ok(!PAUSED);
  let went=0;enterCity=()=>{went++};khWearTap(g,HUD.wear);g.calm=1;pop.b[0].fn();eq(went,0,'还在脱战时不能回城');g.calm=9;khWearTap(g,HUD.wear);pop.b[0].fn();eq(went,1);ok(khWearGo);khWearGo=null;
  // 主城点开就是维修，修完图标灭，下次再低重新提醒
  khTownField=x=>x===g;khTownBusy=()=>false;g.pine={};pop=null;khWearTap(g,HUD.wear);eq(pop.t,'主城铁匠');ok(/^全部修复/.test(pop.b[0].t));const gold=ch.gold;pop.b[0].fn();ok(ch.gold<gold);ok(worn().every(p=>p.dur===100));
  khWearMemo.at=-9;eq(draw(),null);const n=said.length;set(40);draw();eq(said.length,n+1);ok(/点右上角的胸甲图标就能修/.test(said.at(-1)));
  // 竞技场、战场不掉耐久，也不显示；副本里只有「知道了」
  eq((khWearDraw(c,{...g,kind:'arena'},t),HUD.wearOn),null);khTownField=()=>false;
  const d=G=newDungeon(charStats(ch),'youdu',7,{landOwner:ch});set(30);khWearDraw(c,d,t+=2);eq(HUD.wearOn.min,30);pop=null;ok(khWearTap(d,HUD.wear));eq(pop.b.map(b=>b.t).join(),'知道了');
  // 真打一场，耐久真的会掉，掉过线图标自己亮
  G=g;delete g.pine;PAUSED=false;set(50);mobs(true);g.player.alive=true;let k=0;for(;k<30*400&&worn()[0].dur===50;k++)khGearRepair.tick(g);ok(k<30*400,'打了几分钟耐久没掉');eq(draw().min,49);
  console.log('耐久预警通过：50% 以下亮图标、三档各说一句、打着不弹字、野外回城、主城直接修，打 '+Math.round(k/30)+' 秒掉 1 点')
}
const ctx=()=>{const o={};return new Proxy(o,{get:(o,k)=>k in o?o[k]:k==='measureText'?()=>({width:9}):k==='getTransform'?undefined:typeof k==='string'&&k.startsWith('create')?()=>({addColorStop(){}}):()=>{},set:(o,k,v)=>(o[k]=v,true)})};
const canvas=()=>{const c=ctx();return {width:300,height:150,style:{},classList:{add(){},remove(){},toggle(){}},addEventListener(){},setAttribute(){},getContext:()=>c}};
vm.runInNewContext(require('./field-fixture.cjs')(raw).replace('/* party05-end */',()=>';CV=document.createElement();('+run.toString()+')();'),{
  assert,console,setTimeout,document:{createElement:canvas,head:{insertAdjacentHTML(){}},querySelectorAll(){return []},querySelector(){return null}},window:{addEventListener(){}},setInterval(){}
},{filename:file,timeout:120000});
