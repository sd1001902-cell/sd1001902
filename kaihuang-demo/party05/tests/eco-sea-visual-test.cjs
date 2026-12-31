'use strict';
// node tests/eco-sea-visual-test.cjs index.html
// 用实际地图表和正式入口，检查手工摆件、坐骑和秘境击杀，不读用户存档。
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=(dir,name)=>fs.readFileSync(path.join(__dirname,'..','preview',dir,name+'.js'),'utf8');

const marsh=vm.runInNewContext(source('xiong','habitat')+
  '\n;({props:xiongProps,bed:xiongWater,rect:xiongGroveRects})');
function dryBase(bed,x,y,w,h){
  assert(bed(x,y)>=0,'底座中心涉水 '+[x,y]);
  for(let j=0;j<24;j++){
    const a=j*Math.PI/12;
    assert(bed(x+.9*w*Math.cos(a),y+.9*h*Math.sin(a))>=0,'底座边缘涉水 '+[x,y,j])
  }
}
const palace=vm.runInNewContext(source('palace','habitat')+'\n;({props:jadeProps,bed:xiongWater})');
for(const [x,y,w,h,t] of palace.props)if(t<=2)dryBase(palace.bed,x,y,w,h);
for(const p of marsh.props){
  if(p.t<4)dryBase(marsh.bed,p.x,p.y,p.rx,p.ry);
  assert(p.w>0&&p.h>0&&marsh.rect[p.t]);
}
for(const [x,y,rx,ry] of [[177,502,44*.166,44*.14],[530,568,39*.148,39*.116],[1256,783,58*.29,58*.129]]){
  const p=marsh.props.find(v=>v.x===x&&v.y===y);
  assert(p.wet&&p.t===5&&p.rx===rx&&p.ry===ry,'换岩石不可改变原来的可走边界');
}
for(const [x,y,rx,ry] of [[1021,542,57*.29,57*.129],[994,815,51*.13,51*.11],[487,547,45*.29,45*.129]]){
  const p=marsh.props.find(v=>v.x===x&&v.y===y);
  assert(p.t>=4&&p.rx===rx&&p.ry===ry,'岸边换景不可挪动脚点');
}
const sea=vm.runInNewContext([source('liubo-full','habitat'),
  'const visible=[];function jadeCover(){return {begin(){visible.length=0},add(p){visible.push(p)}}}function liuboUndertow(){}',
  source('liubo-full','relief'),
  '({draw:liuboDecor,list:visible,props:jadeProps,water:xiongWater})'
].join('\n'));
const ctx={globalAlpha:1,save(){},restore(){},translate(){},scale(){},drawImage(){},fillRect(){},
  beginPath(){},moveTo(){},lineTo(){},closePath(){},clip(){},quadraticCurveTo(){},stroke(){},
  createRadialGradient(){return {addColorStop(){}}}};
let layout;
for(const t of [0,6,12,18,24,36,48]){
  sea.draw(ctx,{t},null,0,0,1600,1120,false);
  const fixed=JSON.stringify(sea.list);
  if(layout)assert.equal(fixed,layout,'潮位不应切换灯桩或移动礁石');
  layout=fixed;
  const lamps=sea.list.filter(p=>p.i===5);
  assert.equal(lamps.length,4);
  for(const p of lamps){
    const [,y]=sea.props.find(([x])=>x===p.x);
    for(let x=-p.w*.44;x<=p.w*.44;x+=1)for(let v=y;v<=p.y;v++)
      assert(sea.water(p.x+x,v,t)>0,'盘绳底座涉水 '+[p.x,y,t]);
  }
  for(const x of [344,747])assert(sea.list.some(p=>p.x===x&&p.i===3),'断桅港、断龙骨使用原位低礁');
}
console.log('水岸 6 处换景保留原脚点，玄宫和凶水泽逐个核对底座，7 个潮位均为 2 处低礁和 4 处干岸灯桩');

require('./world-sandbox.cjs')(function exercise(){
  loadGame();LW=CSSW=880;LH=CSSH=420;SND_ON=false;SAVE.set.snd=0;
  const ch=newChar('star','zhong','mage','渡川');
  ch.lv=LV_CAP;ch.qd.q11=1;lvLearn(ch);assert(addChar(ch));socWorld();
  khMountGrant(ch,'horse');assert(khMountChoose(ch,'horse'));
  const loot=khEco.get('loot');
  for(const [id,x,y,shallow,deep] of [['xiong',833,524,775,744],['xuangong',454,878,506,545],['liubo',193,728,217,270]]){
    const g=G=newDungeon(charStats(ch),id,1097,{auto:false,ks:{lv:3}});
    g.bar=ch.bar;khMountSync(g,ch);hudLayout();afterStage();hudMeta();
    const a=khAtlas(g),p=g.player;
    g.t=0;g.calm=10;
    for(const [u,d] of [[x,0],[shallow,1],[deep,2],[x,0]]){
      const pos=unproj(...a.xy(u,y));p.x=p.px=pos.x;p.y=p.py=pos.y;
      assert.equal(a.depth(g,p,p.x,p.y),d,id+' 水深异常 '+u);
      assert(khMountAvailable(g));assert.equal(khMountHalt(g),d===0?'':'水中');
      assert.equal(khRideSpeed(g,p),d===0?1.35:1);
      assert.equal(khRideOf(ch),'horse');
    }
    // 取本图已有小怪的击杀事件，检查实际结算代码和重复派发，避免把残影当作第二份掉落。
    const e=g.units.find(u=>u.team===1&&u.alive&&u.mob&&!MOB[u.mob].boss&&!u.sum);
    assert(e);kill(g,e,p);
    const dead=g.ev.find(v=>v.k==='kill'&&v.mob===e.mob);assert(dead);
    const gold=ch.gold,rows=ch.khCorpses?.rows?.length||0;
    const first=onKill(ch,dead,true,g);
    assert(first.gold>0&&!first.pending);assert.equal(ch.gold,gold+first.gold);
    assert.equal(onKill(ch,dead,true,g),null);
    assert.equal(loot.tap(g,...W2S(dead.x,dead.y)),false);
    assert.equal(ch.gold,gold+first.gold);assert.equal(ch.khCorpses?.rows?.length||0,rows);
    console.log(id,'干地、浅水、深水、上岸及镇石击杀入账一次通过')
  }
}).catch(e=>{console.error(e);process.exitCode=1});
