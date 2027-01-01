'use strict';
// node tests/warlock-formation-test.cjs [index.html]。仅在 VM 中读正式异兽绘制队列，不开浏览器，不读写存档。
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const file=path.resolve(process.argv[2]||path.join(__dirname,'../index.html'));
const raw=fs.readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(raw,'找不到 05 版程序');
function run(){
  CH=newChar('seal','human','warlock','试围攻');CH.lv=40;assert(khTalTop(CH,1));
  const g=G=newDungeon(charStats(CH),'ruins',37,{}),u=g.player;
  for(const e of g.units)if(e!==u)e.alive=false;
  const enemy=(dx,r)=>{
    const t=mkMob(g,r===14?'wolf':'bifang',40,u.x+dx,u.y-125,{});
    t.combat=true;t.r=r;t.hp=t.hpMax=1e9;
    return t;
  };
  const wolf=enemy(160,14),boss=enemy(-180,50),other=enemy(0,14);
  function near(b,t,a){
    const d=t.r+(b.k==='bi'?52:26);
    b.tid=t.id;b.x=b.px=t.x+d*Math.cos(a);b.y=b.py=t.y+d*Math.sin(a);
    b.face=a+Math.PI;b.leap=null;
  }
  function group(t,a){
    u.target=t.id;u.wl.beasts=['qi','zheng','bi'].map(k=>khWlBeast(u,k,k==='qi'?0:20));
    for(const b of u.wl.beasts)near(b,t,a);
  }
  function frame(){
    const rows=[],byKind={},before=JSON.stringify(u.wl);
    khWlCanvas.list(g,rows,1,()=>true);
    assert.equal(JSON.stringify(u.wl),before,'画面站位改写了战斗坐标、目标或连击');
    for(const [y,key,r] of rows){
      if(key!==66||r.u!==u||!r.b)continue;
      assert([r.x,r.y,r.z,r.ph].every(Number.isFinite)&&Math.abs(r.dir)===1,'位置、相位或朝向无效');
      assert.equal(y,r.y,'排序必须使用显示脚点');byKind[r.b.k]=r;
    }
    assert.equal(Object.keys(byKind).length,u.alive?u.wl.beasts.length:0,'异兽遗漏或离场后仍可见');
    g.t+=TICK;return byKind;
  }
  function settle(){
    let r;for(let i=0;i<Math.round(1.5/TICK);i++)r=frame();return r;
  }
  function spread(t,{qi,zheng,bi},label){
    const dx=r=>r.x-t.x;
    assert(dx(qi)*dx(zheng)<0&&Math.abs(qi.x-zheng.x)>Math.max(t.r,28),label+' 穷奇和狰没分在目标两侧');
    assert(Math.abs(dx(bi))>25&&(bi.y-t.y)*KY-bi.z<-24,label+' 毕方未飞至斜上方');
    for(const r of [qi,zheng,bi])if(Math.abs(dx(r))>8)assert(dx(r)*r.dir<0,label+' '+r.b.k+' 背对目标');
  }
  for(let i=0;i<8;i++){
    FX.low=!!(i%2);group(wolf,i*Math.PI/4);spread(wolf,settle(),'小怪方向 '+i);
  }
  group(boss,0);spread(boss,settle(),'首领');
  group(wolf,Math.PI);
  const initial=settle(),home=u.x;
  u.x=wolf.x+90;
  const crossed=settle();
  for(const k of ['qi','zheng','bi'])assert.equal(crossed[k].dir,initial[k].dir,'主人过中线导致异兽换边');
  u.x=home;
  // 真实号令逐拍推进。合击时可以离位，结束后还要能回到围攻位置。
  khWlOrder(g,u,wolf);
  let attacked=false;
  for(let i=0;i<60;i++){khWlUpdate(g,u,TICK);if(frame().qi.act==='attack')attacked=true}
  assert(attacked&&!u.wl.combo.length,'号令动作没有正常收尾');spread(wolf,settle(),'号令后');
  // 三只各打一个目标，不能继续围着主人的目标。
  const [q,z,b]=u.wl.beasts;near(z,boss,0);near(b,other,0);
  const split=settle();
  for(const r of Object.values(split)){
    const t=g.byId[r.b.tid];assert(Math.hypot(r.x-t.x,r.y-t.y)<t.r+85,'分目标后跟错怪');
  }
  u.wl.beasts=[q];const solo=settle().qi;
  assert(Math.hypot(solo.x-q.x,solo.y-q.y)<25,'只剩穷奇时仍被拉向原编队');
  group(wolf,0);settle();wolf.alive=false;
  for(let i=0;i<15;i++){
    for(const r of u.wl.beasts){r.px=r.x;r.x+=8;r.mv=1}
    const running=frame();
    if(i===14)for(const r of Object.values(running))assert.equal(r.x,r.b.x,'失去目标后仍拖慢奔跑');
  }
  for(const r of Object.values(settle()))assert(Math.hypot(r.x-r.b.x,r.y-r.b.y)<5,'目标死亡后站位没松开');
  u.alive=false;frame();
  console.log('术士围攻通过，小怪八方向、首领、号令归位、分目标、单兽、离场、排序和战斗数据隔离。');
}
vm.runInNewContext(raw.replace('/* party05-end */',()=>';('+run.toString()+')();'),{
  assert,console,document:{head:{insertAdjacentHTML(){}},querySelectorAll(){return []},querySelector(){return null}},
  window:{addEventListener(){}},setInterval(){}
},{filename:file,timeout:30000});
