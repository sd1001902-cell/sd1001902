'use strict';
// node tests/ground-walk-test.cjs [index.html]
// 每一种地图点一下空地人都要走过去，打着架也一样；坐骑按钮在能骑的地方都在，骑不了的地方变灰写原因。
const assert=require('node:assert/strict');
require('./world-sandbox.cjs')(async function exercise(){
 const flush=async()=>{for(let j=0;j<60;j++)await Promise.resolve()};
 MRND=mkRng(977);boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
 LW=CSSW=844;LH=CSSH=390;ROT=false;SAFE.l=SAFE.r=SAFE.b=0;
 for(const k of ['field','dg','raid','night'])localStorage.setItem('kh_party05_tut_'+k,k==='night'?NT_HERO_GUIDE:'9');
 const ch=newChar('seal','human','mage','走路员');ch.lv=LV_CAP;ch.qd.q11=1;eachSkillBar(ch,lvLearn);
 assert(addChar(ch));khMountGrant(ch,'horse');assert(khMountChoose(ch,'horse'));
 popup=()=>{};
 const seen=[];
 const ev=(id,x,y,type)=>({pointerId:id,pointerType:'touch',type,button:0,clientX:x,clientY:y,preventDefault(){}});
 const press=(x,y,ms=60)=>{onDown(ev(4,x,y,'pointerdown'));NOW+=ms/1000;onUp(ev(4,x,y,'pointerup'))};
 const ready=()=>{SCREEN='play';PAUSED=false;HUD.mapBig=false;CAM.x=G.player.x;CAM.y=G.player.y;CAM.sx=CAM.sy=0;hudLayout()};
 // 和主循环一样的一拍：先替玩家推摇杆，再走战斗，过后还原。
 const step=(n=1)=>{for(let i=0;i<n&&G.state==='play';i++){
  NOW+=TICK;const I=G.input,mx=I.mx,my=I.my,led=khWalk.step(G);
  tickG(G);if(led){I.mx=mx;I.my=my}G.ev.length=0
 }};
 const quiet=()=>{for(const u of G.units)if(u.team===1&&u.kind!=='boss'&&G.kind!=='arena'&&G.kind!=='bg'){u.x=u.px=u.x+9e4}};
 function free(){      // 屏幕上挑一处没有按键、没有怪、站得住的空地
  const p=G.player,out=[];
  for(const r of [90,120,60])for(let i=0;i<8;i++){
   const a=i*TAU/8,x=LW/2+Math.cos(a)*r,y=LH/2+Math.sin(a)*r*.7;
   if(khJoyZone({x,y})||khWalk.nearKeys({x,y})||x>LW-170||y>LH-70)continue;
   if(HUD.ctxOn&&Math.abs(x-LW/2)<110&&Math.abs(y-HUD.ctx.y)<40)continue;
   out.push([x,y,a])
  }
  return out
 }
 function walks(name,need=2){
  ready();let ok=0,tried=0;
  for(const [x,y,a] of free()){
   if(tried>=8||ok>=need)break;tried++;
   khWalk.stop();G.player.hp=G.player.hpMax=9e7;G.player.stun=0;G.player.cast=null;G.input.target=0;
   const p=G.player,o={x:p.x,y:p.y};press(x,y);step(20);
   const dx=p.x-o.x,dy=p.y-o.y,d=Math.hypot(dx,dy);
   if(d>25&&(dx*Math.cos(a)+dy*Math.sin(a))/d>.45)ok++;
   ready()
  }
  assert(ok>=need,name+' 点空地走不过去 '+ok+'/'+tried);seen.push(name)
 }
 const badge=(name,halt='')=>{ready();G.khFoot=G.khRideHit=0;if(G.kind==='dungeon'){G.calm=9;G.seal=0;for(const u of G.units)u.combat=false;if(G.boss)G.boss.combat=false}assert(khMountAvailable(G),name+' 坐骑按钮不见了');assert.equal(khMountHalt(G),halt,name+' 坐骑按钮写的字不对')};
 // —— 野外 ——
 enterCity();await flush();walks('主城');badge('主城');
 assert(await Journey.warp('marsh'));await flush();quiet();walks('青岚泽');badge('青岚泽');
 // 打着架照样能点地走，怪没真打到人不算打架
 G.khRideHit=G.t+60;khWalk.stop();walks('青岚泽交手中');G.khRideHit=0;
 // 推摇杆马上停；摇杆圈里轻点算点地，按住不放不算
 {const [x,y]=free()[0];press(x,y);assert(khWalk.goal,'没有记下落点');step(2);G.input.mx=1;khWalk.step(G);assert(!khWalk.goal,'推摇杆没有停下');G.input.mx=0}
 ready();press(HUD.joy.x+24,HUD.joy.y-24,60);assert(khWalk.goal,'摇杆圈里轻点没反应');khWalk.stop();
 press(HUD.joy.x+24,HUD.joy.y-24,700);assert(!khWalk.goal,'拇指搁在摇杆上也走了');
 G.khRideHit=G.t+9;press(HUD.joy.x+24,HUD.joy.y-24,60);assert(!khWalk.goal,'打着架轻点摇杆圈不该走');G.khRideHit=0;
 // 技能键边上没按准，不当成点地
 {const b=HUD.btn[1];press(b.x-b.r-11,b.y);assert(!khWalk.goal,'点歪的技能键变成走路了')}
 await QL.jump('sub',QDeep.point(0));await flush();quiet();walks('青岚泽水下',1);step(30);badge('青岚泽水下','水中');
 await QL.jump('bridge');await flush();
 // 从渡口进凶水泽：以前整趟都没有坐骑按钮
 QFerry.enter();await flush();assert(G.qlFerry,'没有进渡口的凶水泽');quiet();badge('渡口进的凶水泽');
 assert(khMountTap(G,HUD.mount),'按钮点不动');assert(!khRideOf(ch)&&!G.khRide,'没有下马');assert(khMountTap(G,HUD.mount));assert(G.khRide,'没有上马');
 {const a=khAtlas(G),p=G.player,q=unproj(...a.xy(744,524));p.x=p.px=q.x;p.y=p.py=q.y;badge('凶水泽水里','水中');
  const m=ch.khMounted;assert(khMountTap(G,HUD.mount));assert.equal(ch.khMounted,m,'水里点一下把坐骑收掉了')}
 G=null;await Journey.warp('marsh');await flush();
 for(const [z,n] of [['youshan','雪山'],['zhuolu','草原']]){
  assert(await Ridge.QL.enter(z));await flush();quiet();
  walks(n);badge(n);G.khRideHit=G.t+60;walks(n+'交手中');G.khRideHit=0
 }
 // —— 副本、团本、战场、竞技场 ——
 for(const id of ['ruins','xiong','xuangong','liubo','tiangui']){
  G=newDungeon(charStats(ch),id,1097,{auto:false,ks:{lv:3}});G.bar=ch.bar;khMountSync(G,ch);hudLayout();afterStage();hudMeta();badge('秘境 '+id)
 }
 for(const id of ['youdu','tianqing','night']){
  G=newDungeon(charStats(ch),id,77,{from:0,done:[]});G.bar=ch.bar;khMountSync(G,ch);hudLayout();afterStage();hudMeta();
  quiet();walks('团本 '+id);badge('团本 '+id)
 }
 const T=bgTeams(ch,mkRng(8));G=newBg(T.a,T.b,71,{});G.bar=ch.bar;khMountSync(G,ch);hudLayout();for(let i=0;i<600&&G.bg.cd>0;i++)step();walks('战场');
 G=newArena(arenaStats(ch),arenaFoe(ch,mkRng(9),{cls:'mage',tree:1,tier:3}).ps,33,{lvl:3,lvlP:1});G.bar=ch.bar;hudLayout();
 for(let i=0;i<600&&G.arena.cd>0;i++)step();walks('竞技场',1);assert(!khMountAvailable(G),'竞技场不该有坐骑按钮');
 console.log('点地走路 '+seen.join('、')+' 通过')
}).catch(e=>{console.error(e);process.exit(1)});
