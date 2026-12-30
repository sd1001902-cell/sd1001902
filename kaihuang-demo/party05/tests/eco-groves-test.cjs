'use strict';
// node tests/eco-groves-test.cjs [index.html]
// 取正式 05 的地图与障碍，按画稿脚点核对新树、旧树位和伸出去的树冠。
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const check=require('node:assert/strict'),root=path.resolve(__dirname,'..');
function census(dir,id){
  const read=n=>fs.readFileSync(path.join(root,'preview',dir,n),'utf8');
  const data=JSON.parse(fs.readFileSync(path.join(root,'art/atlas',id,'stands.json'),'utf8'));
  const list=vm.compileFunction(read('habitat.js')+';return tgStands')();
  const code=read('habitat.js')+'\n'+read('terrain.js').split('const tgArt=')[0]+'\n'+
    read('scenery.js').replace("'@@TG_STANDS@@'",()=>JSON.stringify(data))+
    '\nreturn {tgScenery,tgXY,XSCALE}';
  class Sprite{decode(){return Promise.resolve()}}
  let ox,oy;
  const projection=(x,y)=>[x+ox,y*.62+oy];
  const {tgScenery,tgXY,XSCALE}=vm.compileFunction(code,
    ['Image','SX','SY','KY','unproj','VIEW','LW','LH','W2S','clamp'])(
      Sprite,0,0,.62,(x,y)=>({x,y:y/.62}),{z:1},844,390,projection,(v,a,b)=>Math.max(a,Math.min(b,v)));
  for(const row of Object.values(data)){
    const file=path.join(root,'art/atlas',id,row[3]+'.webp'),buf=fs.readFileSync(file);
    check.equal(buf.toString('ascii',0,4),'RIFF');check.equal(buf.length,buf.readUInt32LE(4)+8)
  }
  const trees=list.filter(([kind])=>dir==='starfall'?/maple|ginkgo/i.test(kind):[0,10,11].includes(kind));
  for(const [kind,x,y] of trees){
    const [px,py]=tgXY(x,y);ox=422-px;oy=195-py;
    const queue=[];tgScenery.queue(queue);
    const row=queue.find(([,,p])=>Math.abs(p.x-px)<.01&&Math.abs(p.y*.62-py)<.01);
    check.ok(row);const p=row[2];check.equal(p.kind,kind);
    function opacity(dx,dy){
      const player={alive:true,x:p.x+dx*p.w,y:p.y+dy*p.h/.62,team:0};
      let result;
      const c={globalAlpha:1,save(){},restore(){},translate(){},scale(){},drawImage(){result=this.globalAlpha}};
      tgScenery.draw(c,{player,units:[player]},p,1,0);
      return result
    }
    check.equal(opacity(0,.01),1);check.equal(opacity(1,-.2),1);
    check.ok(opacity(0,-.32)<.4,'树后未淡出 '+[x,y]);
    if(kind==='leanMaple'||kind===11){
      const side=(p.flip?1-p.a:p.a)<.5?1:-1;
      check.ok(opacity(side*.57,-.28)<.65,'长枝压人 '+[x,y]);
      check.equal(opacity(-side*.63,-.28),1,'树外误淡 '+[x,y])
    }
  }
  console.log(dir,list.length,'处立件，',trees.length,'棵树前后遮挡和偏冠边界通过');
  return {list,data}
}
const ruins=census('starfall','ruins'),snow=census('tiangui','tiangui');
const group=ruins.list.filter(([k,x,y])=>/maple/i.test(k)&&x<445&&y<390).sort((a,b)=>a[1]-b[1]);
check.equal(group.length,3);
check.equal(new Set(group.map(([k])=>ruins.data[k][3])).size,3);
check.ok(Math.max(...group.map(s=>s[2]))-Math.min(...group.map(s=>s[2]))>=30);
check.ok(new Set(group.map(s=>s[3])).size===3&&group[1][3]>group[0][3]*1.6);
check.deepEqual(snow.list.filter(([,x,y])=>x>650&&x<910&&y>1820).map(s=>s[0]),[9,12]);
check.equal(new Set(snow.list.filter(([k,x,y])=>[2,13,14].includes(k)&&x<430&&y>710&&y<810).map(s=>s[0])).size,3);
// 这些区域可以有风吹来的散叶，不能把树根埋进完整的方砖、星纹或矿岩。
const noTrees=[
  ['破碎广场南缘',840,1855,1204,1945],
  ['残破山门东沿',573,655,710,929],
  ['星陨大道窄沿',473,1115,530,1200]
];
for(const [kind,x,y] of ruins.list){
  if(!/maple|ginkgo/i.test(kind))continue;
  for(const [zone,l,t,r,b] of noTrees)check.ok(x<l||x>r||y<t||y>b,zone+'不宜种树 '+[x,y]);
  if(kind==='maple'||kind==='ginkgo')check.deepEqual([x,y],[210,1213],'野树不能带祭坛石座')
}
check.ok(!snow.list.some(([,x,y])=>x>=544&&x<=576&&y>=295&&y<=320),'云台火纹上不能叠放积雪石块');
// 画稿自带飘带。以两张图的桥幡、落叶与横雪为准，避免同一场景背向吹风。
for(const [k,x,y,,flip] of ruins.list){
  if(k==='lamp'||k==='standard')check.ok(flip,'路边幡带逆风 '+[x,y]);
  check.notEqual(k,'skip','矿道外的满载矿车');
}
for(const [k,x,y,,flip] of snow.list){
  if(k===7||k===9||k===12)check.equal(!!flip,k!==7,'雪地幡带逆风 '+[x,y])
}
const broken=ruins.list.find(([k])=>k==='spill');
check.ok(broken&&Math.hypot(broken[1]-1423,broken[2]-405)<52,'翻车与断轨脱节');
check.equal(ruins.list.filter(([k])=>k==='wagon').length,1);
check.equal(ruins.list.filter(([k])=>k==='wreck').length,1);
check.deepEqual(snow.list.filter(([,x,y])=>x>1100&&x<1260&&y>743&&y<782).map(p=>p[0]),[4,16]);
const field=vm.compileFunction(fs.readFileSync(path.join(root,'preview/starfall/habitat.js'),'utf8')+';return tgField')();
for(let y=488;y<=506;y++)for(let x=674;x<=701;x++)check.ok(field(x,y,true)<0,'西矿接缝穿孔');
for(let y=1425;y<=1557;y++)check.ok(field(605+(y-1400)*1.03,y,true)>9,'两条内路中途连通');
check.ok(field(578,1390,true)<-4&&field(778,1585,true)<-4,'裂谷两端硬截断');
const run=require('./live-atlas-test.cjs');
run(process.argv[2]||path.join(root,'index.html'),function(){
  const ps=charStats(newChar('star','zhong','hunter','行山'));
  for(const id of ['ruins','tiangui']){
    const g=G=newDungeon(ps,id,44551,{ks:{lv:3,aff:[]}}),a=khAtlas(g);
    const solid=(x,y)=>a.solid(...a.xy(x,y));
    for(const pt of footChecks[id])assert.ok(solid(...pt),'立件缺落脚碰撞 '+pt);
    if(id==='ruins'){
      for(const pt of [[265,339],[399,359],[304,287],[798,1468],[1423,405],
        [1118,1922],[916,1920],[611,884],[649,699],[500,1165],
        [478,423],[755,423],[1552,384],[1708,1276],[833,1850],[1215,1850],[688,497]]){
        assert.ok(!solid(...pt),'原位残留或道路受阻 '+pt)
      }
      for(let x=899;x<=1134;x+=2)assert.ok(!solid(x,1920),'广场南侧有旧树根碰撞 '+x);
      for(let y=299;y<=369;y++)assert.ok(!solid(296,y),'幼枫和主树间堵路')
    }else{
      assert.ok(!solid(555,307),'云台西沿残留石堆碰撞');
      assert.ok(!solid(967,465),'台阶灯具旁残留碰撞');
      for(let x=743;x<808;x++)assert.ok(!solid(x,1860),'海口两船间堵路')
    }
    khLeaveAtlas()
  }
  console.log('正式秘境落脚、旧位、通路及海口出生区通过')
},env=>{env.footChecks={ruins:ruins.list.filter(([k])=>k!=='arch'&&k!=='armillary').map(([,x,y])=>[x,y]),
  tiangui:snow.list.map(([,x,y])=>[x,y])}});
