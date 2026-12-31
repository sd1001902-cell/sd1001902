'use strict';
// node tests/own-pull-test.cjs [index.html]。打着 A 组时，自己选中 B 组出手，要有伤害、有仇恨、整组进战（用户 2027-01-01）。
// 三座团本三种推进策略，五座五人本和秘境，八种打法。走近、溅射和基础自动照旧不多拉。只用内存里的临时角色。
const {readFileSync}=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const file=process.argv[2]||'index.html';
const raw=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(raw,'找不到 05 版程序');
function run(){
  const {ok,equal:eq}=assert,put=(p,x,y)=>{p.x=p.px=x;p.y=p.py=y};
  const hero=(cls,ti)=>{const c=newChar('seal','human',cls,'合拉');c.lv=40;khTalTop(c,ti);CH=c;SAVE.chars=[c];SAVE.cur=0;return c};
  const specs=[['warlock',0],['warlock',1],['mage',0],['hunter',1],['priest',2],['warrior',1],['rogue',0],['paladin',2]];
  let n=0;
  for(const id of ['youdu','tianqing','night'])for(const pace of ['careful','standard','bold'])for(const [cls,ti] of pace==='standard'?specs:specs.slice(0,2)){
    const c=hero(cls,ti),g=G=newDungeon(charStats(c),id,517,{landPace:pace,courtPace:pace,courtOwner:id==='night'?c:undefined}),p=g.player;g.auto=false;g.khBasic=false;
    const packs=id==='night'?g.courtMarch.post.map(k=>g.ntLife.groups[k.life]).filter(t=>t?.length):g.landForces.post.map(k=>k.team);
    const elite=t=>(t[0].pk.forceKind||t[0].pk.courtKind)==='elite',first=packs[0],reg=first[0].pk.reg;
    // 同一区里找一队精英当第二组，原来这一种在谨慎和标准下拉不动
    const second=packs.find(t=>t!==first&&t[0].pk.reg===reg&&elite(t)&&t[0].pk.o!==8&&!t.some(e=>e.courtReserve));ok(second,id+' 没有同区精英');
    const why=[id,pace,cls+ti].join(' ');
    for(const e of first){e.combat=true;e.combatT=g.t;e.hp=Math.max(1,Math.round(e.hpMax*.05));e.target=g.tank.id}g.pull=true;
    const b=second[0];
    for(const [dx,dy] of [[0,60],[60,0],[-60,0],[0,-60]]){put(p,b.x+dx,b.y+dy);clampMap(g,p);p.px=p.x;p.py=p.y;if((id!=='youdu'||ydFree(p.x,p.y,b.x,b.y,0))&&(id!=='tianqing'||cragFree(g.map,p.x,p.y,b.x,b.y))&&(id!=='night'||!ntTerrainPath(g,b,p.x,p.y))&&regionAt(g.map,p.x,p.y)?.id===reg)break}
    // 走近、别人的目标、溅射：标准和谨慎照旧不惊动
    p.target=first[0].id;engage(g,b,p);if(pace!=='bold'){ok(!b.combat,why+' 走近就惊动了');eq(dealDmg(g,p,b,50,{raw:1}),0,why+' 溅射拉到了旁组')}
    if(!b.combat){const mate=g.party.find(u=>u!==p&&u.alive);eq(dealDmg(g,mate,b,50,{raw:1}),0,why+' 队友替玩家多拉')}
    // 自己选中、自己出手
    p.target=b.id;p.res=p.resMax;p.gcd=0;p.face=Math.atan2(b.y-p.y,b.x-p.x);
    const hp=second.reduce((s,e)=>s+e.hp,0);let cast='';
    for(const sk of p.sk){if(!sk||SK[sk]?.tg!=='enemy'||SK[sk].burst||sk==='wl_hush'||sk==='w_taunt'||sk==='pl_taunt')continue;p.gcd=0;p.res=p.resMax;const r=castSk(g,p,sk,true);if(r==='ok'){cast=sk;break}}
    ok(cast,why+' 出不了手');
    for(let i=0;i<30*3;i++){for(const u of g.party){u.hp=u.hpMax;if(u!==p){u.stun=9}}for(const e of first)e.stun=9;for(const e of second)if(e.combat){e.stun=9;e.bc=null}tickG(g);g.ev.length=0}
    ok(second.every(e=>e.combat||!e.alive||e.courtReserve),why+' '+cast+' B 组没有整组进战');ok(second.reduce((s,e)=>s+Math.max(0,e.hp),0)<hp,why+' '+cast+' 没有伤害');ok(b.threat[p.id]>0,why+' 没有仇恨');n++
  }
  // 五座五人本和秘境：任意两组小怪，打着一组再选另一组
  const five=[];
  for(const id of ['ruins','xiong','xuangong','liubo','tiangui'])for(const ks of [0,1])for(const [cls,ti] of specs.slice(0,4)){
    const c=hero(cls,ti),g=G=newDungeon(charStats(c),id,517,ks?{ks:{lv:3}}:{}),p=g.player;g.auto=false;g.khBasic=false;
    const all=g.tw.packs.filter(t=>t.length&&t[0].kind!=='boss'&&!t.some(e=>e.combat));ok(all.length>3,id+' 怪组不够');
    let tried=0;
    for(let j=1;j<all.length&&tried<4;j++){
      const a=all[0],b=all[j][0],pack=all[j];if(a.every(e=>!e.alive))break;
      for(const e of a){e.combat=true;e.combatT=g.t;e.hp=e.hpMax*.05;e.target=g.tank.id;e.stun=99}g.pull=true;
      let seen=0;for(const [dx,dy] of [[0,70],[70,0],[-70,0],[0,-70]]){put(p,b.x+dx,b.y+dy);if(twFree(g,...plane(p),...plane(b))){seen=1;break}}if(!seen)continue;
      for(const u of g.party)if(u!==p){u.stun=99}
      p.target=b.id;p.res=p.resMax;p.cds={};p.gcd=0;p.cast=p.queue=p.dash=null;const hp=pack.reduce((s,e)=>s+e.hp,0);let cast='',why='';
      for(const sk of p.sk){if(!sk||SK[sk]?.tg!=='enemy'||SK[sk].burst||/hush|taunt|kick|counter/.test(sk))continue;p.gcd=0;p.res=p.resMax;why=castSk(g,p,sk,true);if(why==='ok'){cast=sk;break}}
      ok(cast,[id,ks,cls,groups[b.twIdx]?.pack].join(' ')+' 出不了手 '+why);
      for(let i=0;i<90;i++){for(const u of g.party){u.hp=u.hpMax;if(u!==p)u.stun=9}for(const e of a){e.stun=9;e.hp=e.hpMax*.05;e.combat=true}for(const e of pack)if(e.combat){e.stun=9;e.bc=null}p.target=b.id;tickG(g);g.ev.length=0}
      const w=[id,ks?'秘境':'普通',cls,cast,j].join(' ');
      ok(pack.every(e=>e.combat||!e.alive),w+' 没有整组进战');ok(pack.reduce((s,e)=>s+Math.max(0,e.hp),0)<hp,w+' 没有伤害');ok(!b.alive||b.threat[p.id]>0,w+' 没有仇恨');
      for(const e of pack){e.combat=false;e.alive=false}tried++;n++
    }
    ok(tried,id+' 一组都没试到');five.push(tried)
  }
  { // 瘟疫蔓延：旁边那组没交战也传过去
    const c=hero('warlock',0),g=G=newDungeon(charStats(c),'youdu',517,{landPace:'standard'}),p=g.player,packs=g.landForces.post.map(k=>k.team),a=packs[0],b=packs.find(t=>t!==a&&t[0].pk.reg===a[0].pk.reg&&t[0].pk.forceKind==='elite');
    put(p,a[0].x+40,a[0].y+50);engage(g,a[0],p);p.target=a[0].id;for(const x of WL_IDS){p.gcd=0;eq(castSk(g,p,x,true),'ok')}
    b.forEach((e,i)=>put(e,a[0].x+60+i*20,a[0].y-40));p.gcd=0;p.res=p.resMax;eq(castSk(g,p,'wl_plague',true),'ok');
    ok(b.some(e=>e.combat&&hasBuff(e,'wl_rot',p.id)),'瘟疫没传到旁组');
  }
  console.log('打着一组再开一组通过：'+n+' 种场合，走近、溅射、队友仍不多拉，瘟疫蔓延传得过去')
}
vm.runInNewContext(require('./field-fixture.cjs')(raw).replace('/* party05-end */',()=>';('+run.toString()+')();'),{
  assert,console,document:{head:{insertAdjacentHTML(){}},querySelectorAll(){return []},querySelector(){return null}},window:{addEventListener(){}},setInterval(){}
},{filename:file,timeout:170000});
