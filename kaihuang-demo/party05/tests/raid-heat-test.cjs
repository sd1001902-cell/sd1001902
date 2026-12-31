'use strict';
// node tests/raid-heat-test.cjs [index.html]。团本发烫（用户 2027-01-01）：看不见的底层不画，小地图一秒最多重画九次，镜厅不动的部分只烘一次。只用内存里的临时角色。
const {readFileSync}=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const file=process.argv[2]||'index.html';
const raw=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(raw,'找不到 05 版程序');
function run(){
  const {ok,equal:eq}=assert,out=[];
  const ch=newChar('seal','human','mage','省电');ch.lv=40;khTalTop(ch,0);CH=ch;SAVE.chars=[ch];SAVE.cur=0;
  LW=CSSW=874;LH=CSSH=402;PXS=2;SCREEN='play';VIEW.z=.68;
  khPilotPan=()=>false;const pic={naturalWidth:1500,naturalHeight:1000,complete:true};khVistaPic=()=>pic;
  // 王庭：首领场上底下那层街区，不是不画就是只画窄窄一条；镜头挪出实景就老实画全
  {const g=G=newDungeon(charStats(ch),'night',7,{courtOwner:ch});let saved=0;const calls=[];
   const real=ntSpireGround;ntSpireGround=(c,g,S,x0,y0,x1)=>calls.push(x1-x0);
   const c=new Proxy({},{get:(t,k)=>k in t?t[k]:k.startsWith('create')?()=>({addColorStop(){}}):()=>{},set:(t,k,v)=>(t[k]=v,true)});
   crownHorizon=crownOuter=crownPalace=ntSpireFacade=()=>{};crownTile=()=>({width:1500,height:1000});
   const look=(x,y)=>{calls.length=0;CAM.x=x;CAM.y=y;const hw=LW/2/VIEW.z,hh=LH/2/(VIEW.z*KY);crownGround(c,g,{},x-hw-3,y-hh-4,x+hw+3,y+hh+4);return calls.reduce((s,v)=>s+v,0)/(2*hw+6)};
   for(const [id,key] of Object.entries(CROWN_PLATE)){if(+id===13)continue;const z=g.map.zones[id-1],part=look(z.x,z.y);ok(part<.2,z.n+' 底层还画了 '+part.toFixed(2));saved++}
   for(const a of g.map.arenas){const p=look(a.x,a.y-46);ok(p<=1.01)}
   ok(look(-7050,-960)>0,'实景以外的一条不能漏画');ok(look(g.map.zones[4].x,g.map.zones[4].y)>.99,'没有实景的街区要画全');
   ntSpireGround=real;out.push('王庭 '+saved+' 处实景不画底层')}
  // 天倾墟：石台盖住的地方不画云海
  {const g=G=newDungeon(charStats(ch),'tianqing',7,{landOwner:ch});khCragSource=()=>pic;SCENE.tiles={};const stop=Symbol('到此');khVistaRoom=()=>{throw stop};
   let area=0,clip=null;const st=[];khVistaDepth=()=>{area+=clip?clip[2]*clip[3]:LW*LH};
   const c=new Proxy({save(){st.push(clip)},restore(){clip=st.pop()},rect(...r){clip=r}},{get:(t,k)=>k in t?t[k]:()=>{},set:(t,k,v)=>(t[k]=v,true)});
   const part=[];for(const a of g.map.arenas){area=0;clip=null;CAM.x=a.x;CAM.y=a.y;CAM.sx=CAM.sy=0;try{khVistaGround(c,g,LW/2/VIEW.z,LH/2/(VIEW.z*KY))}catch(e){if(e!==stop)throw e}part.push(area/(LW*LH));ok(area/(LW*LH)<.75,a.boss+' 云海还画了 '+(area/(LW*LH)).toFixed(2))}
   out.push('天倾云海平均只画 '+Math.round(part.reduce((s,v)=>s+v,0)/part.length*100)+'%')}
  // 小地图：两秒 120 帧，重画不超过 18 次；换分区、有新路线立刻重画
  {const g=G=newDungeon(charStats(ch),'youdu',7,{landOwner:ch});hudLayout();let n=0;drawRaidMap=()=>n++;
   const c=CV.getContext('2d');c.lineJoin='miter';c.lineCap='butt';c.getTransform=()=>({a:2,b:0,c:0,d:2,e:0,f:0});
   for(let i=0;i<120;i++){NOW+=1/60;khRaidMini(c,g,NOW)}ok(n>=14&&n<=18,'两秒重画了 '+n+' 次');n=0;g.ntRoute={x:0,y:0,zone:{n:'甲'}};khRaidMini(c,g,NOW);eq(n,1);out.push('小地图一秒 8 次')}
  console.log('团本省电通过：'+out.join('，'))
}
const ctx=()=>{const t={};return new Proxy(t,{get:(o,k)=>k in o?o[k]:k==='measureText'?()=>({width:9}):k==='getTransform'?undefined:typeof k==='string'&&k.startsWith('create')?()=>({addColorStop(){}}):()=>{},set:(o,k,v)=>(o[k]=v,true)})};
const canvas=()=>{const c=ctx();return {width:300,height:150,style:{},classList:{add(){},remove(){},toggle(){}},addEventListener(){},setAttribute(){},getContext:()=>c}};
vm.runInNewContext(require('./field-fixture.cjs')(raw).replace('/* party05-end */',()=>';CV=document.createElement();('+run.toString()+')();'),{
  assert,console,document:{createElement:canvas,head:{insertAdjacentHTML(){}},querySelectorAll(){return []},querySelector(){return null}},window:{addEventListener(){}},setInterval(){}
},{filename:file,timeout:120000});
