'use strict';
// node tests/core-states-test.cjs index.html。只用内存里的临时角色。SHOW=1 打印每一套数过哪些数。
// 玩家 2026-12-25 定的规矩：血条上方只保留一排至多三格，短暂效果不挤占核心格，日常增益缩成小圆圈。
// 18 个主修 × 三档套装各打一段真战斗，每一小步都看一次排布；再查只有四件时、换屏幕时、点开说明时、竞技场和战场。
const {createCanvas,Path2D}=require('@napi-rs/canvas'),fs=require('node:fs'),{Script}=require('node:vm'),assert=require('node:assert/strict');
function checkCore(){
  initGlow();SAVE.set.impact=1;SCREEN='play';SND_ON=false;
  const temp=canvas(1200,400),ctx=temp.getContext('2d'),parts=KH_WEAVE_PARTS.filter(Boolean);
  function stage(cls,ti,tiers,orange=true,orangeTier=1){
    CH=newChar('seal','human',cls,'望舒');CH.lv=40;lvLearn(CH);
    for(const branch of botTrees(cls,ti))for(const t of TREE[cls][branch].t)while(talCan(CH,t.id))talAdd(CH,t.id);
    assert.ok(khMainSet(CH,ti));
    for(const s of SLOTS){const id=greenFor(cls,s,19);if(ITEM[id])CH.eq[s]=id}
    tiers.forEach((t,i)=>{if(t)CH.eq[parts[i]]='set'+t+'_'+cls+'_'+parts[i]});
    CH.khOrT={};
    if(orange)for(const id of [khOrangeId(cls,ti),khOrangeComId(cls)]){CH.eq[ITEM[id].slot]=id;CH.khOrT[id]=orangeTier}
    SAVE.chars=[CH];SAVE.cur=0;
    G=newDungeon(charStats(CH),'ruins',991,{});
    const p=G.player,b=G.boss=mkMob(G,'jiuying',LV_CAP,145,18),pals=G.party.filter(u=>u!==p).slice(0,2);
    G.bar=CH.bar;G.party=[p,...pals];G.units=[...G.party];pals.forEach((u,i)=>{u.x=u.px=-60;u.y=u.py=20+i*40});
    for(let i=0;i<2;i++){const e=mkMob(G,'t_fei',40,150+i*36,40);e.combat=true;e.hp=e.hpMax=1e9;G.units.push(e)}
    b.combat=true;b.hp=b.hpMax=1e9;G.units.push(b);p.target=b.id;
    const near=CLS[cls].auto?.melee;p.x=p.px=near?b.x-b.r-p.r-6:b.x-230;p.y=p.py=b.y;p.face=0;
    G.byId=Object.fromEntries(G.units.map(u=>[u.id,u]));
    G.ev.length=0;G.t=15;G.state='play';G.pull=true;G.auto=false;G.manual=true;G.khBasic=true;NOW=1.32;FDT=0;HUD.stTip=null;HUD.stF=-1;
    return {p,b}
  }
  const size=(w,h,l=0,r=l)=>{LW=w;LH=h;SAFE.l=l;SAFE.r=r;SAFE.b=0;PXS=2;CSSW=w;CSSH=h;NOW++;hudLayout()};
  const isCore=k=>k==='khMain'||k==='khSu6'||k==='khSu4'||String(k).startsWith('khOr:')||String(k).startsWith('khHunt:');
  const row=p=>{NOW+=.05;const v=HUD.vitals;stRowMe(ctx,G,p,v.x,v.y-2,v.w);return HUD.stHit.filter(h=>h.half)};
  const circles=()=>HUD.stHit.filter(h=>!h.half).flatMap(h=>h.list||[h.e]);
  const spot=a=>a.map(h=>h.e.k+'@'+h.x.toFixed(2)+','+h.y.toFixed(2)+','+h.half.toFixed(2)).join(' ');
  // 刺客的连击点和技能键同步，其他主修保留独立层数。
  const MAIN={warrior2:'血怒',paladin0:'壁垒',paladin1:'光蕴',hunter1:'狰啸',
    rogue0:'连击点',rogue1:'连击点',rogue2:'连击点',
    priest0:'春意',priest1:'神圣屏障',priest2:'共鸣',mage0:'薪火',mage2:'充能'};
  // 一阶双橙的常驻格，套装外的自动效果和普通冷却不允许补空位。
  const CORE=new Set(['warrior1','paladin1','hunter1','mage0','mage1','mage2','priest1','priest2']);
  // 每档穿满时预期保留的真实读数。4 表示四件资源，6 表示六件进度，46 表示两者独立展示。
  const FULL={warrior0:['6','46','46'],warrior1:['','6','46'],warrior2:['6','4','46'],
    paladin0:['46','6','6'],paladin1:['','6',''],paladin2:['6','6','46'],
    hunter0:['6','4','6'],hunter1:['6','4','6'],hunter2:['4','6','6'],
    rogue0:['6','','6'],rogue1:['6','6','4'],rogue2:['4','4','4'],
    mage0:['6','6','6'],mage1:['6','','6'],mage2:['6','6','6'],
    priest0:['','6','4'],priest1:['','','6'],priest2:['6','6','6']};
  function checkRow(cells,key){
    const ids=cells.map(h=>h.e.k);
    assert.ok(cells.length<=3&&new Set(ids).size===ids.length,key+' 超过三格或重复');
    for(const h of cells){
      assert.equal(h.y,HUD.vitals.y-2-3-ST_SZ.me/2,key+' 多出一排');
      assert.ok(!h.e.quiet&&!h.e.minor&&!['没带','就绪','等残血','等斩杀','已用','待发'].includes(h.e.value),key+' 空占格位');
      assert.ok(Number.isFinite(h.e.fraction)&&h.e.fraction>=0&&h.e.fraction<=1,key+' 进度')
    }
    for(const e of circles())if(isCore(e.k))assert.ok(e.minor&&!ids.includes(e.k),key+' 重复或无效提示 '+e.k)
  }
  const mobs=mobAI;mobAI=()=>{};
  const out={};
  size(870,400,54);
  for(const cls of CLS_LIST)for(let ti=0;ti<3;ti++)for(const tier of [1,2,3]){
    const key=cls+ti,{p,b}=stage(cls,ti,Array(6).fill(tier)),foes=G.units.filter(u=>u.team===1),seen=new Set(),mains=new Set();
    tickG(G);let first=null,hot=0,n=0;
    for(let i=0;i<20/TICK;i++){
      b.hp=b.hpMax*(1-i*TICK/28);p.target=b.id;
      // 隔一会儿挨几下、伙伴掉到半血，坦克和治疗的层数才会动
      if(i%Math.round(.8/TICK)===0){
        // 盾有的只磨掉一点，有的一下打碎
        const smash=i%Math.round(4.8/TICK)===0;
        // 护佑的单体庇护在坦克没盾时才放。全队都残着只会反复群愈套小盾，所以头五秒过后伙伴留八成血，重击也要压过金钟的减伤。
        const ward=MAIN[key]==='神圣屏障'&&i*TICK>5,heavy=ward?4:1.5;
        G.pull=true;for(const u of G.party)dealDmg(G,b,u,smash&&u.shield>0?u.shield*heavy+u.hpMax*.02:u.hpMax*(u===p?.09:.04),{melee:1,phys:1});
        for(const u of G.party){u.hp=Math.max(1,u.hpMax*(u===p?Math.max(.5,p.hp/p.hpMax):ward?.8:.42));u.alive=true}
        if(MAIN[key]==='壁垒')p.x=p.px=b.x-60
      }
      if(p.gcd<=0&&!p.cast)botAct(G,p,b,foes,true);
      tickG(G);G.ev.length=0;
      if(i%4)continue;
      const cells=row(p),at=spot(cells);n++;
      first=first??at;
      assert.equal(at,first,key+' T'+tier+' 第 '+(i*TICK).toFixed(1)+' 秒核心增益的位置跳了');
      for(const h of cells){
        const e=h.e;
        assert.ok(e.label&&e.value.length<=6,key+' '+e.label+' '+e.value);
        assert.doesNotMatch(e.n+e.label+e.value+e.d,/undefined|NaN|null|Infinity|[{}]/,key+' '+e.k);
        if(e.k==='khMain')mains.add(e.num);else if(e.k==='khSu6'){seen.add(e.value);hot+=!!e.hot}
        assert.ok(h.x-h.half>HUD.joy.x+HUD.joy.r&&h.x+h.half<HUD.pot.x-HUD.pot.r,key+' 挤进摇杆或药瓶')
      }
      checkRow(cells,key);
      const raw=khSuStates(G,p)[0];assert.ok(raw&&raw.k==='khSu6');seen.add(raw.value);
      const suit=cells.find(h=>h.e.k==='khSu6');
      if(suit)assert.equal(suit.e.value,raw.value,'保留原六件读数')
    }
    const cells=row(p),want=[];
    if(MAIN[key])want.push('khMain');
    if(CORE.has(key))want.push('khOr:'+key);
    if(key==='hunter2')want.push('khHunt:trap');
    const suite=FULL[key][tier-1];
    if(cls==='rogue'||cls==='priest'&&!(suite&&want.length===2))want.push('khOr:'+cls+'C');
    for(const n of suite)want.push('khSu'+n);
    assert.deepEqual(cells.map(h=>h.e.k),want,key+' T'+tier);
    assert.equal(cells.find(h=>h.e.k==='khMain')?.e.n,MAIN[key],key+' 主修');
    assert.ok(seen.size>1,key+' T'+tier+' 套装的数一直没动');
    if(MAIN[key])assert.ok(mains.size>1,key+' '+MAIN[key]+' 一直没动');
    out[key+'T'+tier]=[[...seen].join(' '),hot+'/'+n,MAIN[key]?MAIN[key]+' '+[...mains].join(' '):''].join(' | ')
  }
  /* ---------- 护佑手动走一整轮：庇护被打碎后立刻再放算一次，三次攒成，下一次金钟多撑两秒 ---------- */
  {
    const {p,b}=stage('priest',1,[],false),pal=G.party[1],shown=[];tickG(G);
    const num=()=>row(p).find(h=>h.e.k==='khMain').e.num;
    const cast=id=>{p.gcd=0;p.cds[id]=0;p.res=p.resMax;p.ftarget=pal.id;assert.equal(castSk(G,p,id),'ok',id);G.ev.length=0};
    cast('p_bell');const plain=hasBuff(pal,'bell').t;rmBuff(pal,'bell');
    // 第五次庇护是全队普护，不算单体，所以要多放两下。
    for(let i=0;i<12&&!khReady(G,'p_bell',p);i++){
      cast('p_ward');if(num()!==shown.at(-1))shown.push(num());
      pal.hp=pal.hpMax;dealDmg(G,b,pal,pal.shield*4,{raw:1,nocrit:1});pal.hp=pal.hpMax;pal.alive=true;assert.equal(pal.shield,0)
    }
    assert.deepEqual(shown,[0,1,2,0],'神圣屏障按 1、2 往上数，满三归零');
    cast('p_bell');assert.ok(Math.abs(hasBuff(pal,'bell').t-plain-2)<1e-6,'攒成以后金钟多撑两秒');
    assert.ok(!khReady(G,'p_bell',p))
  }
  /* ---------- 只有四件：有数可数的给四件自己的数，没有的不占格，也不冒充六件 ---------- */
  const FOUR={warrior0:'.石甲护符',warrior1:'.断岳剑气',warrior2:'双刃裂伤赤月',paladin0:'回焰火印.',paladin1:'.灯盏.',paladin2:'光锤圣火烈日',hunter0:'.风矢月华',hunter1:'.强袭合击',
    hunter2:'蛇牙猎雷毒箭',rogue0:'割伤..',rogue1:'..毒牙',rogue2:'残风飞环连斩',priest0:'.甘霖愈合',priest1:'...',priest2:'.余咒.',mage0:'双烛热浪.',mage1:'霜晶.寒弹',mage2:'.雷钉夔鼓'};
  let fours=0;
  for(const key in FOUR){
    const names=FOUR[key].match(/\.|[^.]{2}/g),cls=key.slice(0,-1),ti=+key.slice(-1);
    for(const tier of [1,2,3]){
      const other=tier%3+1,{p,b}=stage(cls,ti,[tier,tier,tier,tier,other,other]),foes=G.units.filter(u=>u.team===1),name=names[tier-1],seen=new Set();
      assert.equal(p.flags.khSu4,tier);assert.ok(!p.flags.khSu6);
      let first=null;
      for(let i=0;i<16/TICK;i++){
        b.hp=b.hpMax*(1-i*TICK/28);p.target=b.id;
        if(i%Math.round(.8/TICK)===0){
          G.pull=true;for(const u of G.party){dealDmg(G,b,u,u.hpMax*(u===p?.09:.04),{melee:1,phys:1});u.hp=Math.max(1,u.hpMax*(u===p?Math.max(.5,p.hp/p.hpMax):.42));u.alive=true}
        }
        if(p.gcd<=0&&!p.cast)botAct(G,p,b,foes,true);
        tickG(G);G.ev.length=0;if(i%4)continue;
        const cells=row(p),e=khSuStates(G,p)[0];first=first??spot(cells);checkRow(cells,key);
        const shown=cells.find(h=>h.e.suit)?.e;
        assert.equal(shown?.label,name==='双刃'?undefined:e?.label,key+' 筛选四件');
        if(shown)assert.equal(shown.value,e.value);
        assert.equal(spot(cells),first,key+' T'+tier+' 四件时位置跳了');assert.ok(!cells.some(h=>h.e.k==='khSu6'));
        assert.equal(e?.label,name==='.'?undefined:name,key+' T'+tier+' 四件');
        if(e){seen.add(e.value);assert.ok(e.d.includes(khSuitText(key,tier,2)),'说明写的是四件');assert.doesNotMatch(e.value+e.d,/undefined|NaN|[{}]/)}
      }
      if(name!=='.'){fours++;assert.ok(seen.size>1,key+' T'+tier+' 四件的数没动：'+[...seen]);out[key+'T'+tier+'x4']=name+' '+[...seen].join(' ')}
    }
  }
  // 升六件后依然由同一个四件库存驱动。手动改变六件进度、开始六件动画均不能污染读数。
  for(const [cls,ti,tier,field,label,value] of [
    ['hunter',2,1,'hook','蛇牙','2/2'],['hunter',0,2,'wind','风矢','×7'],
    ['warrior',2,2,'wounds','裂伤','4秒'],['rogue',2,2,'discs','飞环','2/2'],
    ['rogue',1,3,'fangs','毒牙','2/2'],['hunter',1,2,'strong','强袭','2/2'],
    ['priest',0,3,'instant','愈合','瞬发']
  ]){
    for(const count of [4,6]){
      const {p,b}=stage(cls,ti,Array(count).fill(tier),false);tickG(G);
      const s=p.khSu,cur=()=>row(p).find(h=>h.e.label===label);
      const prev=cur();assert.ok(prev,label+' '+count+'件，无橙也能看到');
      s[field]=field==='wounds'?{[b.id]:{left:4}}:field==='wind'?7:field==='instant'?true:2;
      if(count===6){s.fxUntil=G.t+8;s.fxDur=8;khV2Gauge(p,7,9,'六件')}
      const before=JSON.stringify(s),h=cur();
      assert.equal(spot([prev]),spot([h]));assert.equal(h.e.k,'khSu4');
      assert.equal(h.e.value,value,label);assert.ok(!h.e.t);
      assert.ok(h.e.d.includes(khSuitText(cls+ti,tier,2)));assert.ok(statusTap(h));assert.equal(HUD.stTip.k,'khSu4');
      assert.equal(JSON.stringify(s),before,'读数不能写回战斗');
      if(field==='wounds'){p.target=G.units.find(u=>u!==b&&u.team===1).id;assert.equal(cur().e.value,'没挂')}
    }
  }
  {
    const full=(cls,ti,tier)=>{const {p}=stage(cls,ti,Array(6).fill(tier),true,3);tickG(G);return p};
    const find=(p,k)=>row(p).find(h=>h.e.k===k)?.e;
    let p=full('warrior',0,2);
    p.khSu.plates=[40,40];p.khSu.broken=1;khSuTick(G,p);
    assert.deepEqual(row(p).filter(h=>h.e.suit).map(h=>[h.e.label,h.e.value]),[['石甲','2/3'],['石壁','1/3']]);
    p=full('warrior',1,2);
    p.khSu.riftReady=G.t+9;
    assert.equal(find(p,'khSu6').value,'9秒');
    p.khSu.riftReady=0;p.khSu.rifts={[p.target]:{until:G.t+5}};
    assert.equal(find(p,'khSu6').label,'裂隙');assert.equal(find(p,'khSu6').value,'5秒');
    G.t+=6;assert.equal(find(p,'khSu6').value,'—');
    p=full('rogue',2,3);p.khSu.spent4=3;assert.equal(find(p,'khSu4').value,'3/4');
    p.khSu.double=2;assert.equal(find(p,'khSu4').value,'×2');
    p=full('hunter',0,3);p.sk[p.sk.indexOf('h_pierce')]='';
    assert.equal(find(p,'khSu4').label,'月华');assert.equal(find(p,'khSu4').value,'3/5');
    p.flags.t_hundred=0;assert.ok(!find(p,'khSu4'));
    p=full('hunter',2,3);
    p.khSu.field={n:4,end:G.t+5};p.khSu.fxUntil=G.t+5;p.khSu.fxDur=8;
    assert.ok(Math.abs(find(p,'khSu6').t-5)<1e-6);
    p.khSu.field=null;assert.ok(!find(p,'khSu6').t,'猎矛提前引爆时不继续计时');
  }
  // 无橙、无套、两件混搭与三阶双橙都按实际装备选格，窄屏另测。
  for(const cls of CLS_LIST)for(let ti=0;ti<3;ti++)for(const n of [2,4,6])for(const tier of n===2?[0]:[1,2,3]){
    const {p}=stage(cls,ti,n===2?[1,1,2,2,3,3]:Array(n).fill(tier),n!==2,3);
    tickG(G);const cells=row(p);checkRow(cells,cls+ti+' T'+tier+' ×'+n);
    assert.ok(cells.every(h=>!h.e.suit||h.e.suit===tier));
    if(n===2)assert.ok(!cells.some(h=>h.e.k.startsWith('khOr:')));
    assert.equal(new Set(cells.map(h=>h.e.label)).size,cells.length,'不能同名占两格')
  }
  mobAI=mobs;
  /* ---------- 各种屏幕：三格放得下就三格，放不下的退回小圆圈还点得到；两排互不压，也不压开怪键 ---------- */
  const {p:thunder}=stage('mage',2,Array(6).fill(3));
  tickG(G);thunder.stk={id:'charge',n:4,t:3};thunder.shield=900;thunder.shieldT=5;thunder.stun=2;
  for(const id of ['w_shout','p_bless','h_horn'])if(SK[id])G.pb[id]=400;
  for(const [w,h,safe,want] of [[870,400,54,3],[866,400,48,3],[711,400,0,3],[640,445,0,3],[600,340,34,2],[600,340,38,1]]){
    size(w,h,safe);
    const bar=row(thunder),main=bar[0],name=w+'×'+h+' ',v=HUD.vitals;
    assert.equal(bar.length,want,name+'格数');assert.equal(main.e.label,'充能');assert.equal(main.e.value,'4/7');
    const left=['khMain','khOr:mage2','khSu6'].slice(want);
    for(const k of left)assert.ok(circles().some(e=>e.k===k),name+k+' 放不下也要点得到');
    const mid=v.x+v.w/2,edge=a=>[Math.min(...a.map(x=>x.x-(x.half||x.r))),Math.max(...a.map(x=>x.x+(x.half||x.r)))];
    for(const a of [bar,HUD.stHit.filter(x=>!x.half)]){const [l,r]=edge(a);assert.ok(Math.abs((l+r)/2-mid)<=1.1,name+'和血条共用中线')}
    for(let i=1;i<bar.length;i++)assert.ok(bar[i].x-bar[i].half>=bar[i-1].x+bar[i-1].half,name+'格子叠在一起');
    assert.ok(bar.every(h=>h.y===main.y&&h.r===11),name+'主修和其他格同排');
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
  const {p}=stage('warrior',2,Array(6).fill(1));tickG(G);HUD.stF=-1;p.stk={id:'fury',n:3,t:5};
  const words=[],real=ctx.fillText;ctx.fillText=function(s){words.push(s);return real.apply(this,arguments)};
  for(const [k,want] of [['khMain','现在 3/8 · 还剩 5.0 秒'],['khSu6','双刃 · '+p.khSu.gauge.value+'/5']]){
    const hit=row(p).find(x=>x.e.k===k);assert.ok(statusTap(hit));words.length=0;drawStatusTip(ctx,G);HUD.stTip=null;
    assert.ok(words.includes(want),k+' 说明卡写的是 '+words.join('｜'));assert.ok(!words.some(s=>/ 层$/.test(s)))
  }
  ctx.fillText=real;
  // 图标行里没有重复：血怒已经占用核心格，小圆圈里不再有；脚下也不再写一遍
  assert.ok(!circles().some(e=>e.k==='stk:fury'));
  /* ---------- 全自动仍有主修连携，面板保留当前目标对应的层数。竞技场、战场都不画 ---------- */
  G.auto=true;assert.equal(khMainStatus(G,p).label,'血怒');
  for(const kind of ['arena','bg'])assert.equal(khMainStatus({...G,kind},p),null);
  const hunter=stage('hunter',1,Array(6).fill(1)).p;tickG(G);
  const chain=khPath(G,hunter).s;
  chain.prey=hunter.target;chain.bites=3;
  const shown=khMainStatus(G,hunter);
  assert.equal(shown.label,'狰啸');assert.equal(shown.value,'3/5');
  G.auto=true;assert.deepEqual(khMainStatus(G,hunter),shown);
  hunter.target=0;assert.equal(khMainStatus(G,hunter).value,'0/5');
  hunter.target=chain.prey;assert.equal(khMainStatus(G,hunter).value,'3/5');
  for(const kind of ['arena','bg'])assert.equal(khMainStatus({...G,kind},hunter),null);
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
    assert.deepEqual(row(p).map(h=>h.e.label),['寒髓','龙息']);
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
    p.khSu.instant=2;draw();assert.ok(words.includes('×2'),'四件瞬发留在寒弹技能键');
    assert.deepEqual(row(p).map(h=>h.e.label),['寒髓','龙息']);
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
    assert.equal(count,4);assert.equal(HUD.stHit.find(h=>h.e.k==='khMain').e.value,'4/5');
    assert.ok(!onScreen('combo'));
    if(ti===1){
      assert.ok(!onScreen('path:seep'));path.s.ticks=4;row(p);assert.ok(onScreen('path:seep'));
      path.s.ticks=0;row(p);assert.ok(!onScreen('path:seep'))
    }
    G.bar[slot]=p.sk[slot]='';assert.equal(row(p)[0].e.value,'4/5');assert.ok(!onScreen('combo'));
    p.cp=0;assert.equal(row(p)[0].e.value,'0/5');assert.ok(!onScreen('combo'))
  }
  for(let ti=0;ti<3;ti++){
    const {p,b}=stage('rogue',ti,Array(6).fill(1));tickG(G);
    const start=row(p);
    assert.deepEqual(start.map(h=>h.e.label),['连击点','藏锋',['割伤','毒刺','残风'][ti]]);
    if(ti===2)assert.ok(circles().some(e=>e.label==='刀阵'));
    if(ti===1){
      b.hp=b.hpMax*.35;row(p);assert.ok(!onScreen('khOr:rogue1'));
      b.hp--;assert.equal(spot(row(p)),spot(start));assert.equal(circles().find(e=>e.k==='khOr:rogue1')?.value,'+70%');
      p.target=0;row(p);assert.ok(!onScreen('khOr:rogue1'));p.target=b.id
    }
    p.cp=0;khComboFill(G,p);const full=row(p);
    assert.equal(full[0].e.value,'5/5');assert.ok(full[0].e.hot);assert.equal(full[1].e.value,'1/1');
    assert.equal(spot(full),spot(start));assert.ok(statusTap(full[0]));assert.equal(HUD.stTip.snap.n,'连击点');HUD.stTip=null;
    for(const [safe,n] of [[34,2],[38,1]]){
      size(600,340,safe);const narrow=row(p);
      assert.equal(narrow.length,n);assert.equal(narrow[0].e.value,'5/5');assert.ok(!onScreen('combo'));
      assert.ok(narrow[0].x-narrow[0].half>HUD.joy.x+HUD.joy.r);
      assert.ok(narrow.at(-1).x+narrow.at(-1).half<HUD.pot.x-HUD.pot.r)
    }
    size(870,400,54)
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
    const {p}=make('mage',2);size(600,340,34);
    G.pb.w_shout=500;G.marks=[{id:p.id,t:4,dur:6}];G.r3={gather:{id:p.id,t:3,dur:6}};
    for(const id of ['wall','immune','burn','scar','gnaw','dot'])addBuff(p,id,6,{n:1,pct:.04});
    row(p);
    for(const k of ['mk:marks','mk:gather','more:g','more:b','pblist'])assert.ok(onScreen(k),'窄屏 '+k);
    assert.ok(circles().some(e=>e.k==='khSu6'),'套装折叠后仍可查看');
    assert.ok(statusTap(HUD.stHit.find(h=>h.e.k==='mk:gather')));assert.equal(HUD.stTip.k,'mk:gather')
  }
  /* ---------- 三阶橙装、无橙无套装、临时窗口和换下技能 ---------- */
  size(870,400,54);
  for(const cls of CLS_LIST)for(let ti=0;ti<3;ti++){
    const key=cls+ti;
    for(const tier of [0,1,2,3]){
      const {p}=stage(cls,ti,tier?Array(6).fill(3):[],!!tier,tier||1);
      HUD.stF=-1;tickG(G);G.t=Math.ceil(G.t);
      const frozen=()=>JSON.stringify([p.khOr,p.khOrC,p.cds,p.stk,p.cp,p.res,p.khSu?.gauge]);
      const before=frozen(),cells=row(p),labels=cells.map(h=>h.e.label);
      checkRow(cells,key);assert.equal(frozen(),before,key+' 绘制不得修改战斗');
      if(!tier)assert.ok(cells.every(h=>h.e.k==='khMain'||key==='hunter2'&&h.e.k==='khHunt:trap')&&!circles().some(e=>isCore(e.k)));
      if(key==='warrior0'||key==='hunter0'){
        const tank=cls==='warrior',label=tank?'盾击':'连羽';
        assert.equal(labels.includes(label),tier>=2,key+' 二阶才有独立蓄力');
        if(tier>=2){
          khOrState(p).n=2;p.cds[tank?'w_wall':'h_focus']=8;
          const full=row(p);assert.equal(spot(cells),spot(full));
          assert.equal(full.find(h=>h.e.label===label).e.value,tank?'2/3':'2/5');
          p.sk[p.sk.indexOf(tank?'w_bash':'h_pierce')]='';assert.ok(!row(p).some(h=>h.e.label===label));
        }
      }
      if(!tier)continue;
      if(key==='mage2'){
        assert.deepEqual(labels,['充能','雷球','夔鼓']);
        p.stk={id:'charge',n:4,t:2};khOrState(p).n=3;
        KH_ORX.mageC.after(G,p,khOrCState(p),'m_blink');
        const now=row(p);assert.equal(spot(now),spot(cells));assert.ok(circles().some(e=>e.label==='时空'));
        assert.equal(now[0].e.value,'4/7');assert.ok(!circles().some(e=>e.k==='stk:charge'));
        p.flags.t_discharge=0;assert.deepEqual(row(p).map(h=>h.e.label),['充能']);
      }
      if(key==='rogue0'){
        const state=khOrState(p);KH_ORX.rogue0.after(G,p,state,'r_step');
        p.cp=0;G.t+=1;assert.equal(spot(row(p)),spot(cells));
        const fill=circles().find(e=>e.label==='攒满');assert.equal(fill.t,2);assert.equal(fill.T,3);
        p.cp=5;assert.equal(spot(row(p)),spot(cells));
        const wait=circles().find(e=>e.label==='三影');assert.equal(wait.t,5);assert.equal(wait.T,6);
        G.t+=6;row(p);assert.ok(!circles().some(e=>e.k==='khOr:rogue0'));
      }
      if(key==='priest2'||key==='priest1'){
        assert.equal(cells.length,3);assert.ok(!circles().some(e=>e.k==='khOr:priestC'));
        khOrCState(p).until=G.t+4;assert.equal(spot(row(p)),spot(cells));
        assert.ok(circles().some(e=>e.label==='静心'&&e.t===4),'静心只在生效时补图标');
      }
    }
  }
  out.sum=Object.keys(MAIN).length+' 个主修层数并入同排，'+fours+' 套四件';
  return out
}
const src=fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1];
const env={canvas:createCanvas,Path2D,console,assert,window:{addEventListener(){}},setInterval(){},navigator:{connection:{saveData:false}},document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}},createElement(){return createCanvas(1,1)}}};
new Script(src.replace('/* party05-end */',()=> 'globalThis.result=('+checkCore.toString()+')();'),{filename:'core-states'}).runInNewContext(env,{timeout:170000});
if(process.env.SHOW)for(const k in env.result)console.log(k.padEnd(12),env.result[k]);
console.log('通过 · 核心增益：54 套各打 20 秒位置不跳、数字会动，'+env.result.sum+'，六种屏幕排布和点击，说明卡，无橙无套装、三阶橙装、全自动、小号、竞技场和战场');
