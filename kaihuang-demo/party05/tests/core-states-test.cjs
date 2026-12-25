'use strict';
// node tests/core-states-test.cjs index.html。只用内存里的临时角色。SHOW=1 打印每一套数过哪些数。
// 玩家 2026-12-25 定的规矩：核心增益（两件橙装、套装、主修自己攒的层数）一直画在血条上方、位置不动，日常增益缩成小圆圈。
// 18 个主修 × 三档套装各打一段真战斗，每一小步都看一次排布；再查只有四件时、换屏幕时、点开说明时、竞技场和战场。
const {createCanvas,Path2D}=require('@napi-rs/canvas'),fs=require('node:fs'),{Script}=require('node:vm'),assert=require('node:assert/strict');
function checkCore(){
  initGlow();SAVE.set.impact=1;SCREEN='play';SND_ON=false;
  const temp=canvas(1200,400),ctx=temp.getContext('2d'),parts=KH_WEAVE_PARTS.filter(Boolean);
  function stage(cls,ti,tiers,orange=true){
    CH=newChar('seal','human',cls,'望舒');CH.lv=40;lvLearn(CH);
    for(const branch of botTrees(cls,ti))for(const t of TREE[cls][branch].t)while(talCan(CH,t.id))talAdd(CH,t.id);
    assert.ok(khMainSet(CH,ti));
    for(const s of SLOTS){const id=greenFor(cls,s,19);if(ITEM[id])CH.eq[s]=id}
    tiers.forEach((t,i)=>{if(t)CH.eq[parts[i]]='set'+t+'_'+cls+'_'+parts[i]});
    CH.khOrT={};
    if(orange)for(const id of [khOrangeId(cls,ti),khOrangeComId(cls)]){CH.eq[ITEM[id].slot]=id;CH.khOrT[id]=1}
    SAVE.chars=[CH];SAVE.cur=0;
    G=newDungeon(charStats(CH),'ruins',991,{});
    const p=G.player,b=G.boss=mkMob(G,'jiuying',LV_CAP,145,18),pals=G.party.filter(u=>u!==p).slice(0,2);
    G.bar=CH.bar;G.party=[p,...pals];G.units=[...G.party];pals.forEach((u,i)=>{u.x=u.px=-60;u.y=u.py=20+i*40});
    for(let i=0;i<2;i++){const e=mkMob(G,'t_fei',40,150+i*36,40);e.combat=true;e.hp=e.hpMax=1e9;G.units.push(e)}
    b.combat=true;b.hp=b.hpMax=1e9;G.units.push(b);p.target=b.id;
    const near=CLS[cls].auto?.melee;p.x=p.px=near?b.x-b.r-p.r-6:b.x-230;p.y=p.py=b.y;p.face=0;
    G.byId=Object.fromEntries(G.units.map(u=>[u.id,u]));
    G.ev.length=0;G.t=15;G.state='play';G.pull=true;G.auto=false;G.manual=true;G.khBasic=true;NOW=1.32;FDT=0;HUD.stTip=null;
    return {p,b}
  }
  const size=(w,h,l=0,r=l)=>{LW=w;LH=h;SAFE.l=l;SAFE.r=r;SAFE.b=0;PXS=2;CSSW=w;CSSH=h;NOW++;hudLayout()};
  const isCore=k=>k==='khMain'||k==='khSu6'||k==='khSu4'||String(k).startsWith('khOr:');
  const row=p=>{NOW+=.05;const v=HUD.vitals;stRowMe(ctx,G,p,v.x,v.y-2,v.w);return HUD.stHit.filter(h=>h.half)};
  const circles=()=>HUD.stHit.filter(h=>!h.half).flatMap(h=>h.list||[h.e]);
  const spot=a=>a.map(h=>h.e.k+'@'+h.x.toFixed(2)+','+h.y.toFixed(2)+','+h.half.toFixed(2)).join(' ');
  // 只为技能键和目标栏以外独立的主修层数保留一行
  const MAIN={warrior2:'血怒',paladin0:'壁垒',paladin1:'光蕴',hunter1:'狰啸',
    priest0:'春意',priest1:'神圣屏障',priest2:'共鸣',mage0:'薪火',mage2:'充能'};
  const mobs=mobAI;mobAI=()=>{};
  const out={};
  size(870,400,54);
  for(const cls of CLS_LIST)for(let ti=0;ti<3;ti++)for(const tier of [1,2,3]){
    const key=cls+ti,{p,b}=stage(cls,ti,Array(6).fill(tier)),foes=G.units.filter(u=>u.team===1),seen=new Set(),mains=new Set();
    tickG(G);let first='',hot=0,n=0;
    for(let i=0;i<20/TICK;i++){
      b.hp=b.hpMax*(1-i*TICK/28);p.target=b.id;
      // 隔一会儿挨几下、伙伴掉到半血，坦克和治疗的层数才会动
      if(i%Math.round(.8/TICK)===0){
        // 盾有的只磨掉一点，有的一下打碎
        const smash=i%Math.round(4.8/TICK)===0;
        G.pull=true;for(const u of G.party)dealDmg(G,b,u,smash&&u.shield>0?u.shield*1.5+u.hpMax*.02:u.hpMax*(u===p?.09:.04),{melee:1,phys:1});
        for(const u of G.party){u.hp=Math.max(1,u.hpMax*(u===p?Math.max(.5,p.hp/p.hpMax):.42));u.alive=true}
        if(MAIN[key]==='壁垒')p.x=p.px=b.x-60
      }
      if(p.gcd<=0&&!p.cast)botAct(G,p,b,foes,true);
      tickG(G);G.ev.length=0;
      if(i%4)continue;
      const cells=row(p),at=spot(cells);n++;
      first=first||at;
      assert.equal(at,first,key+' T'+tier+' 第 '+(i*TICK).toFixed(1)+' 秒核心增益的位置跳了');
      for(const h of cells){
        const e=h.e;
        assert.ok(e.label&&e.value.length<=6,key+' '+e.label+' '+e.value);
        assert.doesNotMatch(e.n+e.label+e.value+e.d,/undefined|NaN|null|Infinity|[{}]/,key+' '+e.k);
        if(e.k==='khMain')mains.add(e.num);else if(e.k==='khSu6'){seen.add(e.value);hot+=!!e.hot}
        assert.ok(h.x-h.half>HUD.joy.x+HUD.joy.r&&h.x+h.half<HUD.pot.x-HUD.pot.r,key+' 挤进摇杆或药瓶')
      }
      for(const e of circles())assert.ok(!isCore(e.k),key+' 核心增益掉进了小圆圈 '+e.k)
    }
    const cells=row(p),want=['khOr:'+key,'khOr:'+cls+'C','khSu6'];
    assert.deepEqual(cells.filter(h=>h.e.k!=='khMain').map(h=>h.e.k),want,key+' T'+tier);
    assert.equal(cells.find(h=>h.e.k==='khMain')?.e.label,MAIN[key],key+' 主修');
    assert.ok(seen.size>1,key+' T'+tier+' 套装的数一直没动');
    if(MAIN[key])assert.ok(mains.size>1,key+' '+MAIN[key]+' 一直没动');
    out[key+'T'+tier]=[[...seen].join(' '),hot+'/'+n,MAIN[key]?MAIN[key]+' '+[...mains].join(' '):''].join(' | ')
  }
  /* ---------- 只有四件：有数可数的给四件自己的数，没有的不占格，也不冒充六件 ---------- */
  const FOUR={warrior0:'.石甲护符',warrior1:'..剑气',warrior2:'双刃裂伤赤月',paladin0:'回焰火印.',paladin1:'.灯盏.',paladin2:'光锤圣火.',hunter0:'.风矢月华',hunter1:'.群狼合击',
    hunter2:'蛇牙猎雷毒箭',rogue0:'割伤..',rogue1:'..毒牙',rogue2:'残风飞环夜羽',priest0:'.甘霖.',priest1:'...',priest2:'.余咒.',mage0:'双烛热浪.',mage1:'霜晶.寒弹',mage2:'.雷钉夔鼓'};
  let fours=0;
  for(const key in FOUR){
    const names=FOUR[key].match(/\.|[^.]{2}/g),cls=key.slice(0,-1),ti=+key.slice(-1);
    for(const tier of [1,2,3]){
      const other=tier%3+1,{p,b}=stage(cls,ti,[tier,tier,tier,tier,other,other]),foes=G.units.filter(u=>u.team===1),name=names[tier-1],seen=new Set();
      assert.equal(p.flags.khSu4,tier);assert.ok(!p.flags.khSu6);
      let first='';
      for(let i=0;i<16/TICK;i++){
        b.hp=b.hpMax*(1-i*TICK/28);p.target=b.id;
        if(i%Math.round(.8/TICK)===0){
          G.pull=true;for(const u of G.party){dealDmg(G,b,u,u.hpMax*(u===p?.09:.04),{melee:1,phys:1});u.hp=Math.max(1,u.hpMax*(u===p?Math.max(.5,p.hp/p.hpMax):.42));u.alive=true}
        }
        if(p.gcd<=0&&!p.cast)botAct(G,p,b,foes,true);
        tickG(G);G.ev.length=0;if(i%4)continue;
        const cells=row(p),e=cells.find(h=>h.e.suit)?.e;first=first||spot(cells);
        assert.equal(spot(cells),first,key+' T'+tier+' 四件时位置跳了');assert.ok(!cells.some(h=>h.e.k==='khSu6'));
        assert.equal(e?.label,name==='.'?undefined:name,key+' T'+tier+' 四件');
        if(e){seen.add(e.value);assert.ok(e.d.includes(khSuitText(key,tier,2)),'说明写的是四件');assert.doesNotMatch(e.value+e.d,/undefined|NaN|[{}]/)}
      }
      if(name!=='.'){fours++;assert.ok(seen.size>1,key+' T'+tier+' 四件的数没动：'+[...seen]);out[key+'T'+tier+'x4']=name+' '+[...seen].join(' ')}
    }
  }
  mobAI=mobs;
  /* ---------- 各种屏幕：三格放得下就三格，放不下的退回小圆圈还点得到；三排互不压，也不压开怪键 ---------- */
  const {p,b}=stage('warrior',2,Array(6).fill(1));
  tickG(G);p.stk={id:'fury',n:3,t:5};p.shield=900;p.shieldT=5;p.stun=2;
  for(const id of ['w_shout','p_bless','h_horn'])if(SK[id])G.pb[id]=400;
  for(const [w,h,safe,want] of [[870,400,54,3],[866,400,48,3],[711,400,0,3],[640,445,0,3],[600,340,34,2],[600,340,38,1]]){
    size(w,h,safe);
    const cells=row(p),bar=cells.filter(x=>x.e.k!=='khMain'),main=cells.find(x=>x.e.k==='khMain'),name=w+'×'+h+' ',v=HUD.vitals;
    assert.equal(bar.length,want,name+'格数');assert.ok(main,name+'主修那一排');
    const left=['khOr:warrior2','khOr:warriorC','khSu6'].slice(want);
    for(const k of left)assert.ok(circles().some(e=>e.k===k),name+k+' 放不下也要点得到');
    const mid=v.x+v.w/2,edge=a=>[Math.min(...a.map(x=>x.x-(x.half||x.r))),Math.max(...a.map(x=>x.x+(x.half||x.r)))];
    for(const a of [bar,[main],HUD.stHit.filter(x=>!x.half)]){const [l,r]=edge(a);assert.ok(Math.abs((l+r)/2-mid)<=1.1,name+'和血条共用中线')}
    for(let i=1;i<bar.length;i++)assert.ok(bar[i].x-bar[i].half>=bar[i-1].x+bar[i-1].half,name+'格子叠在一起');
    assert.ok(main.y-bar[0].y>=13&&v.y-main.y>=5,name+'主修小格夹在底板和血条中间');
    for(const hit of HUD.stHit){
      if(!hit.half)assert.ok(bar[0].y-hit.y>=22,name+'小圆圈单独一行');
      assert.ok(hit.y-hit.r>HUD.ctx.y+HUD.ctx.h+6,name+'挤进开怪键');
      assert.ok(statusTap({x:hit.x,y:hit.y}));assert.equal(HUD.stTip.k,hit.e.k,name+'点到旁边去了');
      drawStatusTip(ctx,G);const B=HUD.stTipBox;assert.ok(B&&B.x>=0&&B.x+B.w<=w&&B.y>=0,name+hit.e.k+' 说明卡出了屏幕');HUD.stTip=null
    }
    if(w>=800)assert.equal(v.w,240,name+'放得下就加宽');else if(w>=640)assert.ok(v.w>=216)
  }
  /* ---------- 说明卡：第二行写数字和剩余时间，标题不再写「几层」 ---------- */
  size(870,400,54);
  const words=[],real=ctx.fillText;ctx.fillText=function(s){words.push(s);return real.apply(this,arguments)};
  for(const [k,want] of [['khMain','现在 3/8 · 还剩 5.0 秒'],['khSu6','双刃 · '+p.khSu.gauge.value+'/5']]){
    const hit=row(p).find(x=>x.e.k===k);assert.ok(statusTap(hit));words.length=0;drawStatusTip(ctx,G);HUD.stTip=null;
    assert.ok(words.includes(want),k+' 说明卡写的是 '+words.join('｜'));assert.ok(!words.some(s=>/ 层$/.test(s)))
  }
  ctx.fillText=real;
  // 图标行里没有重复：血怒已经在主修那一排，小圆圈里不再有；脚下也不再写一遍
  assert.ok(!circles().some(e=>e.k==='stk:fury'));
  /* ---------- 全自动：靠主修连携数的层数收起来，自己身上和目标身上的照旧；竞技场、战场都不画 ---------- */
  G.auto=true;assert.equal(khMainStatus(G,p).label,'血怒');
  for(const kind of ['arena','bg'])assert.equal(khMainStatus({...G,kind},p),null);
  const hunter=stage('hunter',1,Array(6).fill(1)).p;tickG(G);
  assert.equal(khMainStatus(G,hunter).label,'狰啸');G.auto=true;assert.equal(khMainStatus(G,hunter),null);
  // 小号：还没点出主修，按学会的那一样给；什么都没学就不占地方
  const low=(cls,flags)=>khMainStatus({...G,auto:false,khPathState:null},{...hunter,cls,stk:null,flags})?.label;
  assert.equal(low('warrior',{fury:1}),'血怒');assert.equal(low('warrior',{sunder:1}),undefined);assert.equal(low('warrior',{}),undefined);
  assert.equal(low('mage',{charge:1}),'充能');assert.equal(low('paladin',{seal:1}),undefined);assert.equal(low('priest',{}),undefined);
  // 换一系以后主修只认自己的，别的树里顺手点出来的血怒、充能留在小圆圈里
  assert.equal(low('warrior',{khBranch:1,fury:1}),undefined);assert.equal(low('mage',{khBranch:2,charge:1}),undefined);
  /* ---------- 消除重复以后，检查技能盘、目标和小屏的实际绘制与点击 ---------- */
  const make=(cls,ti,gear=true)=>{
    const a=stage(cls,ti,gear?Array(6).fill(3):[],gear);
    size(870,400,54);HUD.stF=-1;CV=temp;CX=ctx;afterStage();hudMeta();tickG(G);
    return a
  };
  const onScreen=k=>HUD.stHit.some(h=>h.e.k===k);
  const draw=()=>{
    NOW+=.05;words.length=0;
    const old=txt;txt=(c,s,...args)=>{words.push(String(s));old(c,s,...args)};
    try{drawHud(ctx,G);drawSys(ctx,G,NOW)}finally{txt=old}
  };
  {
    const {p}=make('mage',1);
    assert.deepEqual(row(p).map(h=>h.e.label),['寒髓','瞬步','龙息']);
    const v=HUD.vitals;
    assert.equal(row(p)[0].y,v.y-2-3-ST_SZ.me/2,'去掉细条也不留空位');
    const path=khPath(G,p);khArcIce(G,p,path,3);
    path.s.iceUntil=G.t+5;
    for(const n of [3,1]){
      khReady(G,'m_ice').stacks=n;draw();
      assert.ok(words.includes('×'+n),'技能键显示剩余 '+n+' 发');
      assert.ok(!onScreen('khMain')&&!circles().some(e=>e.k==='khProc:m_ice'));
      assert.ok(onScreen('path:ice'),'冰川爆裂另有独立时间');
    }
    const id=p.sk[SK_SLOTS];G.khBurst={id,owner:p.id,until:G.t+5};draw();
    assert.ok(words.includes('生效中'));assert.ok(!circles().some(e=>e.k.startsWith('burst:')));
    khClear(G,'m_ice');draw();assert.ok(!words.includes('×1'));
    const plain=make('mage',1,false).p;assert.equal(row(plain).length,0,'没有装备不留一条空底板')
  }
  {
    const {p}=make('mage',0);
    khOffer(G,p,{id:'m_pyro',reset:true});assert.ok(khReady(G,'m_pyro'));p.hot=1;p.flags.hotstreak=1;
    draw();assert.ok(!onScreen('khProc:m_pyro')&&!onScreen('hotstreak')&&!words.includes('炎爆 · 瞬发'));
    G.mode='pvp';words.length=0;ctx.fillText=function(s){words.push(s);return real.apply(this,arguments)};
    drawSys(ctx,G,NOW);ctx.fillText=real;assert.ok(words.includes('炎爆 · 瞬发'),'对战提示保留')
  }
  for(let ti=0;ti<3;ti++){
    const {p}=make('rogue',ti),path=khPath(G,p),slot=G.bar.indexOf('r_exec');
    p.cp=4;let count=0;const dial=khComboDial;
    khComboDial=(...args)=>{count=args[4];dial(...args)};draw();khComboDial=dial;
    assert.equal(count,4);assert.ok(!onScreen('khMain')&&!onScreen('combo'));
    if(ti===1){
      assert.ok(!onScreen('path:seep'));path.s.ticks=4;row(p);assert.ok(onScreen('path:seep'));
      path.s.ticks=0;row(p);assert.ok(!onScreen('path:seep'))
    }
    G.bar[slot]=p.sk[slot]='';row(p);assert.equal(circles().find(e=>e.k==='combo')?.st,4);
    p.cp=0;row(p);assert.ok(!onScreen('combo'))
  }
  for(const [cls,ti,id] of [['warrior',1,'sunder'],['paladin',2,'seal']]){
    const {p,b}=make(cls,ti),other=G.units.find(u=>u.team===1&&u!==b),k=id+':'+p.id;
    const paint=()=>{
      NOW+=.05;stRowTarget(ctx,G,b,350,34,78);
      const v=HUD.vitals;stRowMe(ctx,G,p,v.x,v.y-2,v.w);
      return HUD.stHit.filter(h=>h.e.k===k)
    };
    for(let i=0;i<7;i++)addBuff(b,id,9,{by:100+i,n:3});
    addBuff(b,id,9,{by:p.id,n:2});addBuff(other,id,8,{by:p.id,n:1});
    let hits=paint();assert.equal(hits.length,1);assert.equal(hits[0].e.st,2);assert.ok(!onScreen('khMain'));
    p.target=other.id;hits=paint();assert.equal(hits.length,2);
    const one=hits.find(h=>h.u===other.id);assert.equal(one.e.st,1);assert.ok(statusTap(one));
    assert.equal(HUD.stTip.u,other.id);drawStatusTip(ctx,G);HUD.stTip=null;
    other.alive=false;assert.equal(paint().length,1);
    if(cls==='warrior'){
      p.target=b.id;p.flags.t_warpath=1;p.khSuddenUntil=G.t+8;p.cds.w_rend=0;
      draw();assert.ok(words.includes('免费 8'));assert.ok(!onScreen('khSudden'));
      p.cds.w_rend=3;draw();assert.ok(!onScreen('khSudden')&&HUD.stHit.some(h=>h.e.label==='猝死'));
      const plain=make('warrior',1,false).p;
      plain.flags.t_warpath=1;plain.khSuddenUntil=G.t+8;plain.cds.w_rend=3;
      draw();assert.ok(onScreen('khSudden'),'无橙装且技能冷却挡住免费计时时保留小图标');
      plain.cds.w_rend=0;draw();assert.ok(!onScreen('khSudden')&&words.includes('免费 8'))
    }
  }
  {
    const {p}=make('mage',1);size(600,340,34);
    G.pb.w_shout=500;G.marks=[{id:p.id,t:4,dur:6}];G.r3={gather:{id:p.id,t:3,dur:6}};
    for(const id of ['wall','immune','burn','scar','gnaw','dot'])addBuff(p,id,6,{n:1,pct:.04});
    row(p);
    for(const k of ['mk:marks','mk:gather','more:g','more:b','pblist'])assert.ok(onScreen(k),'窄屏 '+k);
    assert.ok(circles().some(e=>e.k==='khSu6'),'套装折叠后仍可查看');
    assert.ok(statusTap(HUD.stHit.find(h=>h.e.k==='mk:gather')));assert.equal(HUD.stTip.k,'mk:gather')
  }
  out.sum=Object.keys(MAIN).length+' 个主修有独立层数，'+fours+' 套四件';
  return out
}
const src=fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1];
const env={canvas:createCanvas,Path2D,console,assert,window:{addEventListener(){}},setInterval(){},navigator:{connection:{saveData:false}},document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}},createElement(){return createCanvas(1,1)}}};
new Script(src.replace('/* party05-end */',()=> 'globalThis.result=('+checkCore.toString()+')();'),{filename:'core-states'}).runInNewContext(env,{timeout:170000});
if(process.env.SHOW)for(const k in env.result)console.log(k.padEnd(12),env.result[k]);
console.log('通过 · 核心增益：54 套各打 20 秒位置不跳、数字会动，'+env.result.sum+'，六种屏幕排布和点击，说明卡，全自动、小号、竞技场和战场');
