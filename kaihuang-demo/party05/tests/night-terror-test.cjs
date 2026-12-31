'use strict';
// 永夜王庭压场招式（2026-12-19 重做）：八个首领的全场招式覆盖范围、安全区、队友躲避、承伤圈、失误进烙印、熟练度和画面。
// 用记录调用的假画布，不需要 @napi-rs/canvas。
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const raw=fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(raw);
function run(){
  let calls=0;
  const ctx=new Proxy({},{get(o,k){
    if(k==='measureText')return s=>({width:String(s).length*7});
    if(k in o)return o[k];
    return ()=>{calls++};
  },set(o,k,v){o[k]=v;return true}});
  LW=844;LH=400;hudLayout();
  const PLAN={
    nt_gargoyle:['stoneGale'],nt_wolf:[],nt_count:[],nt_witch:['prism'],
    nt_rider:['rideVolley','rideCross','rideBack'],nt_siren:[],nt_king:[],
    nt_dragon:['dragonSweep','wingStorm','dragonStar']
  };
  function scene(id,heroic,seed=45119){
    const ch=newChar('seal','human','mage','压场演练');ch.lv=40;
    const list=raidBosses('night');
    // 直接跳过开场演出只用于旧压场技能，正式入场与换场见 crown-full-route。
    const g=newDungeon(charStats(ch),'night',seed,{crown:!['nt_king','nt_dragon','nt_rider'].includes(id),from:0,done:list.slice(0,list.indexOf(id)),heroic});
    if(!g.m7)m7Init(g);
    for(const u of g.units)if(u.team===1&&u.pk)u.alive=false;
    const b=g.bossU.find(u=>u.mob===id),p=g.player;
    g.t=17;
    g.party.forEach((u,i)=>{u.x=u.px=b.x+(i-5)*22;u.y=u.py=b.y+110+(i%3)*18});
    p.target=b.id;engage(g,b,p);raidMapTick(g,TICK);
    g.seal.closed=1;for(const u of g.party)u.sealIn=1;
    ntStart(g,b);NT_TERROR.mute(g.night);
    return {g,b,p,n:g.night};
  }
  // 半场第一波安全的远端队友会向中线预走，但不会提前穿进危险半场。
  {
    const {g,b,n}=scene('nt_witch',true);
    const u=g.party.find(p=>p.kind==='bot'&&!isTank(g,p));
    const w=NT_TERROR.launch(g,b,n,'mirrorHalf'),h=w.waves[0].shapes[0];
    const c=dcos(h.a),s=dsin(h.a);
    u.x=h.x-260*c;u.y=h.y-260*s;u.mx=u.my=0;
    u.khCrewXP={nt_witch:10};
    w.late[u.id]=1;
    assert.equal(NT_TERROR.duty(g,b,n,u),0);
    w.late[u.id]=0;
    assert.equal(NT_TERROR.duty(g,b,n,u),1);
    assert(u.mx*c+u.my*s>.95);
    u.x=h.x-60*c;u.y=h.y-60*s;u.mx=u.my=0;
    assert.equal(NT_TERROR.duty(g,b,n,u),2);
    w.waves[0].done=true;
    assert.equal(NT_TERROR.duty(g,b,n,u),1);
    assert(u.mx*c+u.my*s>0);
  }
  // 英雄棱光两波里，近战够得着女巫的一圈都有缝：不用跑出去，转半格就行。
  {
    const {g,b,n}=scene('nt_witch',true);
    const u=g.party.find(p=>CLS[p.cls].auto?.melee)||g.party[0],w=NT_TERROR.launch(g,b,n,'prism');
    assert.equal(w.waves.length,2);
    for(const v of w.waves){
      assert.equal(v.shapes.length,6);assert.equal(v.shapes[0].hw,42);
      const r=b.r+u.r+MELEE_R-12;let safe=0,lit=0;
      for(let i=0;i<360;i++){
        const x=b.x+dcos(i*TAU/360)*r,y=b.y+dsin(i*TAU/360)*r;
        if(v.shapes.some(s=>NT_TERROR.inside(s,x,y,u.r*.4+4)))lit++;else safe++;
      }
      assert(safe>=90&&lit>=90,'贴身的缝 '+safe);
    }
  }
  // 场地里均匀取点，看形状盖住多少。
  function grid(a){
    const pts=[];
    for(let x=-a.r;x<=a.r;x+=24)for(let y=-a.r;y<=a.r;y+=24)if(x*x+y*y<=(a.r-30)**2)pts.push({x:a.x+x,y:a.y+y});
    return pts;
  }
  const inAny=(list,p,pad=0)=>list.some(s=>NT_TERROR.inside(s,p.x,p.y,pad));
  let count=0;
  {
    loadGame();
    CH=newChar('seal','human','mage','问路');CH.lv=40;
    const target={i:0,p:0,n:'小鱼',c:'warrior'};
    const reply=khTalkReply;
    khTalkReply=(chn,p,body)=>body;
    for(const [id,moves] of Object.entries(PLAN)){
      assert.deepEqual(NT_TERROR.MOVES[id].slice().sort(),moves.slice().sort());
      for(const key of moves){
        const name=NT_TERROR.NAME[key],x=name+'怎么躲',asked=khAskBoss(x);
        assert.equal(asked,id,name);
        const help=NT_TERROR.REVIEW[key][1];
        assert.equal(KH_REVIEW[key][1],help,name);
        assert(socMechA(SOC_MECH[id],x,true)[0].includes(help),name);
        assert(khTalkGuide({x,chn:'g',target,asked,pool:[],now:123}).includes(help),name);
        count++;
      }
    }
    khTalkReply=reply;
    for(const [id,key] of [['nt_gargoyle','拆石翼'],['nt_count','拦血'],['nt_witch','拾镜'],['nt_witch','倒影']]){
      assert(socMechA(SOC_MECH[id],key+'怎么做',true)[0].includes(KH_PLANS[id].notes[2]),key);
    }
  }
  // 避息圈临时离开、重新接手，同一轮只判一次。新任务能重新判，英雄仍直接响应。
  for(const xp of [0,12]){
    const {g,n}=scene('nt_dragon',false);
    const u=g.party.find(u=>u.kind==='bot'&&roleOf(u)==='dps');
    u.skill={k:.62,me:.38};u.khCrewXP={nt_dragon:xp};u.khCrewStyle=null;
    const job=()=>({kind:'breath',walls:[{x:u.x+140,y:u.y,r:30}]});
    let ok=0;const size=2500;
    for(let i=0;i<size;i++){
      g.t+=5;const cur=n.cast=job();mechDuty(g,u);
      const first=u.ai.sk.d;
      assert.equal(first.task,cur);assert.equal(first.key,'breath');
      g.t+=.5;
      if(mechDuty(g,u))ok++;
      n.cast=null;g.t+=.9;mechDuty(g,u);
      n.cast=cur;mechDuty(g,u);
      assert.equal(u.ai.sk.d,first);assert(Math.abs(first.t0-(g.t-1.4))<.001);
    }
    console.log('普通避息分工，熟练度',xp,'半秒内行动',ok+'/'+size);
    assert(ok/size>=(xp?.95:.85)&&ok/size<=(xp?.99:.92));
    g.heroic=true;n.cast=job();assert(mechDuty(g,u));
    assert.notEqual(u.ai.sk.d.task,n.cast);
    count++;
  }
  for(const heroic of [false,true]){
    const {g,b,p,n}=scene('nt_witch',heroic);
    dealDmg(g,b,p,10*p.hpMax,{raw:1,av:1});
    assert(p.alive&&p.hp>=Math.floor(.1*p.hpMax));
    n.brand=2;n.brandK=(heroic?NT_BLOW.heroic:NT_BLOW.normal).brand;p.hp=p.hpMax;
    dealDmg(g,b,p,10*p.hpMax,{raw:1,av:1});
    assert(!p.alive);
    for(const u of g.party)u.cds.test=17;
    g.khRetreat='manual';raidRespawn(g);assert(g.party.every(u=>u.cds.test===17));
    raidRespawn(g);assert(g.party.every(u=>!u.cds.test));
    count++;
  }
  for(const heroic of [false,true])for(const [id,keys] of Object.entries(PLAN))for(const key of keys){
    const {g,b,n}=scene(id,heroic);
    if(key==='rideCross'||key==='stoneCross'||key==='wolfHowl'||key==='bloodRose'||key==='shardRain'||key==='wail'||key==='starTower'||key==='dragonStar')n.stage=2;
    if(key==='rideBack'){n.head=1}
    const w=NT_TERROR.launch(g,b,n,key);
    if(key==='rideBack')n.head=0;
    assert(w&&w.waves.length,id+' '+key);
    const a=b.arena,pts=grid(a);
    // 每一波都留有安全的地方；直线、环、半场这类全场招合起来要盖住大半个场地。
    let union=0;
    for(const v of w.waves){
      if(v.soak){assert(v.soak.every(s=>s.need>=2&&dist(s,a)<a.r));continue}
      const cover=pts.filter(p=>inAny(v.shapes,p)).length/pts.length;
      assert(cover<.8,id+' '+key+' 一波盖住 '+cover.toFixed(2)+'，要留安全区');
      union=Math.max(union,cover);
    }
    if(!w.spread&&!w.waves[0].soak&&!/Rain|Fall|ghostFire|Pounce/.test(key)){
      const all=w.waves.flatMap(v=>v.shapes);
      const total=pts.filter(p=>inAny(all,p)).length/pts.length;
      assert(total>.6,id+' '+key+' 合起来只盖住 '+total.toFixed(2));
    }
    // 画面：每波都画得出来，不抛错。
    VIEW.cx=b.x;VIEW.cy=b.y;calls=0;
    NT_TERROR.ground(ctx,g,n,b,g.t);
    assert(calls>0,id+' '+key+' 没画');
    count++;
  }
  // 骑士骑阵：用户说「整个画面那么大，只冲很小的两个位置」，现在两波合起来盖满全场，单数道和双数道错开。
  for(const heroic of [false,true]){
    const {g,b,n}=scene('nt_rider',heroic);
    const w=NT_TERROR.launch(g,b,n,'rideVolley'),pts=grid(b.arena);
    const c0=pts.filter(p=>inAny(w.waves[0].shapes,p)).length/pts.length;
    const c1=pts.filter(p=>inAny(w.waves[1].shapes,p)).length/pts.length;
    const both=pts.filter(p=>inAny(w.waves[0].shapes,p)&&inAny(w.waves[1].shapes,p)).length;
    const all=pts.filter(p=>inAny([...w.waves[0].shapes,...w.waves[1].shapes],p)).length/pts.length;
    assert(c0>.4&&c1>.4&&all>.97&&both===0,[c0,c1,all,both].join(' '));
    assert(w.waves[0].shapes.length+w.waves[1].shapes.length>=9,'至少九条道');
    count++;
  }
  // 队友照指示躲：不犯错的队伍（不设水平）全躲开，承伤圈人数够。
  for(const heroic of [false,true])for(const [id,keys] of Object.entries(PLAN))for(const key of keys){
    if(key==='rideBack')continue;
    const {g,b,n}=scene(id,heroic,46000+count);
    if(/Cross|Howl|Rose|shard|wail|Tower|dragonStar/.test(key))n.stage=2;
    for(const u of g.party){u.hp=u.hpMax;delete u.skill}
    const w=NT_TERROR.launch(g,b,n,key),end=w.end+.7;
    b.stun=99;
    while(g.t<end&&g.state==='play'){
      for(const u of g.party){
        if(!u.alive)continue;
        u.mx=u.my=0;NT_TERROR.duty(g,b,n,u);
        u.x+=u.spd*u.mx*TICK;u.y+=u.spd*u.my*TICK;
      }
      g.t+=TICK;NT_TERROR.tick(g,b,n);
    }
    assert.equal(w.hits,0,id+' '+key+' 不犯错的队伍也被打中 '+w.hits);
    assert(!w.fail,id+' '+key+' 承伤圈人数不够');
    count++;
  }
  // 站着不动的队伍：多人中招算一次关键失误，叠永夜烙印，记进复盘。
  for(const heroic of [false,true]){
    const {g,b,n}=scene('nt_witch',heroic);
    g.khDuty.review={};
    const w=NT_TERROR.launch(g,b,n,'mirrorHalf');
    const end=w.end+.7;
    while(g.t<end&&g.state==='play'){g.t+=TICK;NT_TERROR.tick(g,b,n)}
    assert(w.hits>=3,'镜裂半场站着不动应该中很多人 '+w.hits);
    assert.equal(n.brand,1);assert.equal(n.faults,1);
    assert(g.khDuty.review.mirrorHalf>0);
    assert(KH_REVIEW.mirrorHalf);
    count++;
  }
  // 承伤圈没人去：全团挨打，算失误。
  {
    const {g,b,n}=scene('nt_king',true);
    for(const u of g.party)u.x=b.arena.x+b.arena.r*.9,u.y=b.arena.y;
    const w=NT_TERROR.launch(g,b,n,'starTower');w.pct=.15;     // 三个塔全空会直接团灭，走不到计失误那一步
    while(g.t<w.end+.7&&g.state==='play'){g.t+=TICK;NT_TERROR.tick(g,b,n)}
    assert(w.fail&&n.faults===1);
    count++;
  }
  // 熟练度：同一个普通水平的队友，0 级比 12 级更常漏看压场招式，12 级仍会偶尔漏。
  {
    const rate=xp=>{
      const {g,b,n}=scene('nt_rider',true,47000+xp);
      const bots=g.party.filter(u=>u!==g.player);
      for(const u of bots){u.kind='bot';u.skill=.62;u.skp=null;u.khCrewXP={nt_rider:xp}}
      let miss=0,all=0;
      for(let i=0;i<120;i++){
        const w=NT_TERROR.launch(g,b,n,'rideVolley'),warn=w.waves[0].at-g.t;
        for(const u of bots){all++;if(w.late[u.id]>=warn*.8)miss++}
        n.tr.list.length=0;
      }
      return miss/all;
    };
    const r0=rate(0),r12=rate(12);
    assert(r0>r12*2.5&&r12>0,'熟练 0 漏看 '+r0.toFixed(3)+'，12 级 '+r12.toFixed(3));
    count++;
  }
  // 仅保留的压场招式可以自动出招。原有读条时不出，放完前原有机制顺延。
  for(const id of ['nt_gargoyle','nt_wolf','nt_count','nt_king']){
    const {g,b,n}=scene(id,false);
    n.tr.next=g.t;n.cast={kind:'wolf'};
    NT_TERROR.tick(g,b,n);assert.equal(n.tr.list.length,0,'原有读条时不出');
    n.cast=null;n.next=g.t+30;
    NT_TERROR.tick(g,b,n);
    assert.equal(n.tr.list.length,id==='nt_gargoyle'?1:0,id);
    if(id==='nt_gargoyle'){
      const w=n.tr.list[0];n.next=g.t+1;
      NT_TERROR.tick(g,b,n);assert(n.next>=w.end,'原有机制顺延到招式放完');
    }
    count++;
  }
  return count;
}
const env={assert,console,window:{addEventListener(){}},setInterval(){},requestAnimationFrame(){},performance:{now:()=>0},
  document:{querySelectorAll(){return []},querySelector(){return {classList:{add(){},remove(){}},querySelectorAll(){return []}}},head:{insertAdjacentHTML(){}}},
  localStorage:{getItem(){return null},setItem(){},removeItem(){}}};
vm.runInNewContext(raw.replace('/* party05-end */',()=>'\nglobalThis.result=('+run+')()'),env,{timeout:120000});
console.log('通过 · 永夜王庭压场招式 '+env.result+' 组：覆盖全场、留安全区、队友躲避、承伤圈、烙印、熟练度、画面');
