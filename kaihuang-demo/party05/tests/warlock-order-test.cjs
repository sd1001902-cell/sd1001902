'use strict';
// node tests/warlock-order-test.cjs [index.html]。核对每一段实际出手的基础伤害，排除暴击、天赋和装备倍率。
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const file=process.argv[2]||'index.html';
const raw=fs.readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(raw,'找不到 05 版程序');
function run(){
  const c=CH=newChar('seal','human','warlock','试号令');c.lv=40;
  assert(khTalTop(c,1));
  const g=G=newDungeon(charStats(c),'ruins',37,{}),p=g.player;
  g.auto=false;g.khBasic=false;g.rnd=()=>.99;
  for(const u of g.units)if(u!==p)u.alive=false;
  const [main,side]=[0,40].map(dx=>{
    const e=mkMob(g,'wolf',40,p.x+dx,p.y-150,{});
    e.hp=e.hpMax=1e9;e.combat=true;return e;
  });
  p.target=main.id;
  const cast=id=>assert.equal(castSk(g,p,id,true),'ok',id);
  const step=()=>{for(let i=0;i<Math.round(1.3/TICK);i++){
    khTickPaths(g,TICK);unitUpdate(g,p,TICK);g.t+=TICK;g.tick++;
  }};
  const seq=[],hit=khWlHit;
  khWlHit=function(g,u,b,t,amt,kind,all,quake){
    const ok=hit.apply(this,arguments);
    if(ok&&u===p&&(kind==='order'||kind==='wl_zheng'))
      seq.push([kind,quake?'quake':b.k,t===main?'主':t===side?'副':'其他',amt]);
    return ok;
  };
  try{
    cast('wl_king');cast('wl_order');step();
    const amounts=(kind,key,target='主')=>seq.filter(([k,b,t])=>k===kind&&b===key&&t===target).map(row=>row[3]);
    assert.deepEqual(amounts('order','bi'),[230]);
    assert.deepEqual(amounts('order','bi','副'),[138]);
    for(const t of ['主','副'])assert.deepEqual(amounts('order','quake',t),[150]);
    assert.deepEqual(amounts('order','qi'),[280],'穷奇主砸');
    assert.deepEqual(amounts('order','zheng'),[70,70,70],'狰三连咬');
    assert.equal(seq.length,8,'副目标只受喷火和震地');
    cast('wl_zheng');step();
    assert.deepEqual(amounts('wl_zheng','zheng'),[100,100,100,100,100],'共鸣五咬独立');
    assert.deepEqual(amounts('wl_zheng','qi'),[480],'共鸣扑杀独立');
    assert.equal(seq.length,14);
  }finally{khWlHit=hit}
  console.log('兽王号令逐段验证通过，主砸 280，三咬各 70，喷火、震地与共鸣五咬扑杀保持原值。');
}
vm.runInNewContext(require('./field-fixture.cjs')(raw).replace('/* party05-end */',()=>';('+run.toString()+')();'),{
  assert,console,document:{head:{insertAdjacentHTML(){}},querySelectorAll(){return []},querySelector(){return null}},
  window:{addEventListener(){}},setInterval(){}
},{filename:file,timeout:60000});
