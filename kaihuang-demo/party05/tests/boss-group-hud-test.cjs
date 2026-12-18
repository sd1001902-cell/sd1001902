'use strict';
// 多首领同场的顶部血条：沉渊三祝每个祝一条血条、名字分开写，正在打的描金边，点血条可以选中（2026-12-18 玩家反馈）。
// 用记录文字的假画布检查，不需要 @napi-rs/canvas。
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const raw=fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(raw);
function run(){
  const texts=[];
  const ctx=new Proxy({},{get(o,k){
    if(k==='fillText')return s=>texts.push(String(s));
    if(k==='measureText')return s=>({width:String(s).length*7});
    if(k in o)return o[k];
    return ()=>{};
  },set(o,k,v){o[k]=v;return true}});
  const draw=(G,L)=>{texts.length=0;drawBossGroupHud(ctx,G,L);return texts.slice()};
  const ch=newChar('seal','human','mage','试祝');
  ch.lv=40;
  const ps=charStats(ch);
  LW=844;LH=400;hudLayout();
  stRowTarget=()=>0; // 状态栏图标要贴图，这里不画，只看血条和名字。
  function scene(dg,id,heroic=true){
    const done=raidBosses(dg).slice(0,raidBosses(dg).indexOf(id));
    const g=newDungeon(ps,dg,45119,{heroic,from:0,done});
    if(g.dg.m7&&!g.m7)m7Init(g);
    for(const u of g.units)if(u.team===1&&u.pk)u.alive=false;
    const b=g.bossU.find(u=>u.mob===id);
    g.party.forEach((p,i)=>{p.x=p.px=b.x+(i-5)*16;p.y=p.py=b.y+100+i*4});
    g.player.target=b.id;engage(g,b,g.player);raidMapTick(g,TICK);
    return {g,b};
  }
  // 三祝：按击杀顺序潮祝、腥祝、沉祝排开。
  const {g,b}=scene('tianqing','tq_chen');
  G=g;
  const L=khBossGroup(g,g.boss);
  assert.deepEqual(L.map(u=>u.mob),['tq_chao','tq_xing','tq_chen']);
  const [chao,xing,chen]=L;
  for(const u of L)u.m7link=0;
  g.player.target=xing.id;
  let t=draw(g,L);
  for(const n of ['潮祝','腥祝','沉祝'])assert(t.includes(n),'显示 '+n+'：'+t.join('|'));
  assert.equal(t.filter(s=>/%$/.test(s)).length,3,'三条血条各有百分比');
  const bars=HUD.bossBars;
  assert.equal(bars.length,3);
  for(let i=1;i<3;i++)assert(bars[i].x>=bars[i-1].x+bars[i-1].w,'血条不重叠');
  assert(bars[0].x>0&&bars[2].x+bars[2].w<LW,'血条在屏幕内');
  // 两祝靠近时标同源。
  xing.m7link=chen.id;chen.m7link=xing.id;
  t=draw(g,L);
  assert(t.includes('腥祝  同源')&&t.includes('沉祝  同源'));
  xing.m7link=chen.m7link=0;
  // 点血条选中对应的祝。
  g.input.target=0;
  const mid=b=>({x:b.x+b.w/2,y:b.y+b.h/2});
  assert(khBossBarTap(g,mid(bars[0])));assert.equal(g.input.target,chao.id);
  assert(khBossBarTap(g,mid(bars[2])));assert.equal(g.input.target,chen.id);
  assert(!khBossBarTap(g,{x:bars[0].x+bars[0].w/2,y:200}),'点别处不算');
  // 潮祝倒下、沉祝先沉水：仍列三条，分别写已倒、沉水，沉水的点了不选。
  kill(g,chao,g.player);
  dealDmg(g,g.player,chen,chen.hp*10,{raw:1});
  assert(!chao.alive&&chen.m7down);
  const L2=khBossGroup(g,g.boss);
  assert.equal(L2.length,3);
  t=draw(g,L2);
  assert(t.includes('潮祝  已倒')&&t.includes('沉祝  沉水')&&t.includes('腥祝'),t.join('|'));
  assert.equal(t.filter(s=>/%$/.test(s)).length,1,'只有腥祝还显示百分比');
  g.input.target=0;khBossBarTap(g,mid(HUD.bossBars[2]));assert.equal(g.input.target,0,'沉水的祝点不中');
  // 单首领和五人本双首领不走这条。
  {
    const {g:g2}=scene('tianqing','tq_xiqu');
    assert.equal(khBossGroup(g2,g2.boss),null);
  }
  return true;
}
const body=raw.replace('/* party05-end */',()=>';globalThis.run='+run+';');
const disk=new Map(),node={querySelectorAll(){return []},classList:{add(){},remove(){}}};
let seed=455;const math=Object.create(Math);math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const env={assert,console,Math:math,Date,window:{addEventListener(){}},setInterval(){},requestAnimationFrame(){},performance:{now:()=>0},
  document:{head:{insertAdjacentHTML(){}},querySelector(){return node},querySelectorAll(){return []}},
  localStorage:{getItem:k=>disk.get(k)??null,removeItem:k=>disk.delete(k),setItem:(k,v)=>disk.set(k,v)}};
vm.runInNewContext(body,env);
assert(env.run());
console.log('boss-group-hud-test ok');
