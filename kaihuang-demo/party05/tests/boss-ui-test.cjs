'use strict';
// 团本首领的界面和共用部分：挑战页、转火进度、小目标点选、画面分层、指路小标、队友支招。
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const raw=fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(raw);
function test(){
  const ids=Object.keys(KH_PLANS);assert.equal(ids.length,23);
  const ch=newChar('seal','human','mage','界面');ch.lv=40;CH=ch;
  // —— 队友支招和频道问答都来自新方案 ——
  const old=/泥潭|喷泥|小鼍|噬心|坍缩|乱舞|御火羽|逆潮|献星|金镜|金索|斩星/;
  for(const id of ids){
    const tips=CREW_RAID_TIPS[id];
    assert(tips?.length>=2&&tips.every(Boolean),id);
    for(const s of [...tips,...SOC_MECH[id].c,...SOC_MECH[id].qa.map(q=>q[1])])
      if(!id.startsWith('nt_'))assert(!old.test(s),id+' 还在教旧打法：'+s);
    if(!id.startsWith('nt_'))assert(tips.includes(KH_PLANS[id].notes[2]),id);
  }
  assert(CREW_RAID_TIPS.nt_dragon.length);
  assert(!Object.values(CREW_FIX).some(s=>old.test(s)));
  assert.equal(khAskBoss('记鼓点怎么走'),'t_tuo');assert.equal(khAskBoss('乘浪站哪'),'tq_kunpeng');
  // —— 挑战页：二十三张都在，按团本分三组，没拿到也写条件 ——
  let html='',title='',said='';
  popup=(t,h)=>{title=t;html=h};toast=s=>{said=s};saveGame=()=>{};sfx=()=>{};
  const hint=KH_PLANS.t_tuo.hardTip;KH_PLANS.t_tuo.hardTip='测试条件';
  bpHonorBook(()=>{});
  assert.equal(title,'团本挑战 · 0 / 23');
  assert.equal(html.split('data-honor=').length-1,23);assert.equal(html.split('<h3>').length-1,3);
  assert(html.includes('测试条件'));assert(!html.includes('tgrid'));
  if(hint)KH_PLANS.t_tuo.hardTip=hint;else delete KH_PLANS.t_tuo.hardTip;
  for(const id of ids)assert(html.includes('<small>'+bpName(id)+'<em>未达成'),id);
  bpHonor(ch,'t_lei');assert.equal(ch.khBossHonors.t_lei,1);assert(said.includes('团本挑战'));
  // —— 转火三秒 ——
  const g=newDungeon(charStats(ch),'youdu',77,{from:0,done:[],heroic:true}),b=g.boss=g.bossU.find(e=>e.mob==='t_taowu'),p=g.player;
  G=g;b.combat=true;b.target=g.tank.id;bpBegin(g,b);
  const s=g.bp,q=ydPolar(b,.4,90),link=mkMob(g,'yd_link',b.lv,q.x,q.y,{sumBy:b.id,pack:b.pack});
  link.hp=link.hpMax=1e6;link.combat=true;s.link=link;
  g.t=50;bpSelect(g,b);assert.equal(bpCall(g),null);
  g.t=51;bpSelect(g,link);g.t=52.5;
  let c=bpCall(g);assert.equal(c.u,link);assert(Math.abs(c.k-.5)<1e-9);assert(c.done<0);assert.equal(bpChoice(g),null);
  const tick=s.plan.tick;s.plan.tick=()=>{};
  g.t=54;bpTick(g,TICK);assert.equal(bpChoice(g),link);assert.equal(bpCall(g).k,1);assert(bpCall(g).done>=0);
  // 从铁链叫回首领，也有进度。
  bpSelect(g,b);g.t=55;assert.equal(bpCall(g).u,b);g.t=57.1;bpTick(g,TICK);assert.equal(bpChoice(g),b);
  s.plan.tick=tick;
  // —— 贴着首领的铁链优先 ——
  VIEW.z=1;CAM.x=b.x;CAM.y=b.y;CAM.sx=CAM.sy=0;LW=844;LH=390;
  const [x,y]=W2S(link.x,link.y);
  for(const [dx,dy] of [[0,0],[20,0],[-28,0],[0,28],[18,18]])assert.equal(khSmallPick(g,x+dx,y+dy),link);
  assert.equal(khSmallPick(g,x+60,y+50),null);
  link.alive=false;assert.equal(khSmallPick(g,x,y),null);link.alive=true;
  g.raid=false;assert.equal(khSmallPick(g,x,y),null);g.raid=true;
  // —— 分层：ground 在下，draw 在上，没写 ground 的照旧 ——
  const cx=new Proxy({},{get:(o,k)=>k in o?o[k]:k==='measureText'?()=>({width:9}):()=>{},set:(o,k,v)=>(o[k]=v,true)});
  const seen=[],draw=s.plan.draw,had=s.plan.ground;
  s.plan.draw=()=>seen.push('draw');delete s.plan.ground;
  bpGround(cx,g,1);assert.deepEqual([...seen],[]);bpTop(cx,g,1);assert.deepEqual([...seen],['draw']);
  s.plan.ground=(c,G,B,S,t)=>{assert.equal(B,b);assert.equal(S,s);assert.equal(t,1);seen.push('ground')};
  bpGround(cx,g,1);bpTop(cx,g,1);assert.deepEqual([...seen],['draw','ground','draw']);
  s.plan.draw=draw;if(had)s.plan.ground=had;else delete s.plan.ground;
  // —— 十六个首领都分了两层，画画不掷随机数、不改战斗状态 ——
  const state=h=>JSON.stringify([h.units.map(u=>[u.id,u.x,u.y,u.hp,u.stun,u.target]),h.bp.hard,h.bp.rounds,h.bp.next,h.bp.cd]);
  HUD.vitals||(HUD.vitals={x:300,y:340,w:240,h:30});HUD.map||(HUD.map={x:700,y:5,w:90,h:70});HUD.retreat||(HUD.retreat={x:40,y:160,w:70,h:30});
  for(const dg of ['youdu','tianqing'])for(const id of raidBosses(dg)){
    assert(KH_PLANS[id].ground&&KH_PLANS[id].draw,id);
    const h=newDungeon(charStats(ch),dg,92,{from:0,done:raidBosses(dg).filter(q=>q!==id),heroic:true}),e=h.bossU.find(u=>u.mob===id);
    G=h;for(const u of h.units)if(u.team===1&&u.kind!=='boss')u.alive=false;
    h.party.forEach((u,i)=>{u.x=u.px=e.x+(i%5-2)*60;u.y=u.py=e.y+120});h.player.target=e.id;h.input.pull=1;
    let shown=0;
    for(let i=0;i<30*80&&h.state==='play';i++){
      for(const u of h.party)if(u.alive)u.hp=u.hpMax;
      if(e.combat)botAI(h,h.player,TICK);
      tickG(h);h.ev.length=0;if(e.hp<e.hpMax*.45)e.hp=e.hpMax*.45;
      if(!h.bp||i%7)continue;
      const was=state(h),rnd=h.rnd;h.rnd=()=>{throw Error(id+' 画画时掷了随机数')};
      bpGround(cx,h,i/30);bpTop(cx,h,i/30);h.rnd=rnd;shown++;
      assert.equal(state(h),was,id)
    }
    assert(shown>100,id+' '+shown)
  }
  // —— 天倾墟指路：八个首领整场取点都不报错，祝融冷着的砧台不指 ——
  for(const id of raidBosses('tianqing')){
    const h=newDungeon(charStats(ch),'tianqing',91,{from:0,done:[],heroic:true}),e=h.boss=h.bossU.find(u=>u.mob===id);
    e.combat=true;e.combatT=h.t;e.target=h.tank.id;if(!h.m7)m7Init(h);bpBegin(h,e);
    const list=KH_PLANS[id].guide||BP_GUIDES[id];
    for(let i=0;i<30*60&&h.bp;i++){
      h.t+=TICK;for(const u of h.party)u.hp=u.hpMax;e.hp=e.hpMax*.6;h.zones.length=0;
      bpTick(h,TICK);if(!h.bp)break;
      for(const [points,label,color] of list(h,e,h.bp)){
        assert.equal(label.length,1);assert(color[0]==='#');
        for(const a of points)assert(Number.isFinite(a.x)&&Number.isFinite(a.y),id)
      }
      h.ev.length=0
    }
    if(id==='tq_zhurong'&&h.bp&&!KH_PLANS[id].guide){
      const f=h.bp.forges;h.player.id===e.target&&(e.target=h.tanks.find(u=>u!==h.player).id);
      f.forEach((q,i)=>{q.ready=0;q.cd=i?9:0});assert.equal(list(h,e,h.bp)[0][0].length,1);
      f[2].ready=5;assert.equal(list(h,e,h.bp)[0][0][0],f[2])
    }
  }
}
const el=()=>({scrollTop:0,style:{},classList:{toggle(){},add(){},remove(){}},appendChild(){},insertAdjacentHTML(){}});
const env={assert,window:{addEventListener(){}},setInterval(){},setTimeout(){},navigator:{},localStorage:{getItem(){return null},setItem(){},removeItem(){}},
  document:{querySelectorAll(){return []},querySelector:el,getElementById:el,createElement:el,head:{insertAdjacentHTML(){}}}};
vm.runInNewContext(raw.replace('/* party05-end */',()=> '('+test+')()'),env,{timeout:60000});
console.log('通过 · 挑战页三组二十三张、转火三秒进度、小目标点选、画面分层、天倾墟指路、二十三个首领的新支招');
