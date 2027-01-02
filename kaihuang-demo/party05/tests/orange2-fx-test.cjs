'use strict';
// node tests/orange2-fx-test.cjs index.html [二十四种画面.png]
// 双橙的战斗画面、状态条、技能键提示。全部用假事件和假的 hud，不依赖各职业的战斗代码。只使用内存中的临时角色。
const {createCanvas,Path2D}=require('@napi-rs/canvas'),fs=require('node:fs'),{Script}=require('node:vm'),assert=require('node:assert/strict');
function checkOrange2(){
  initGlow();SAVE.set.impact=1;SCREEN='play';SND_ON=false;
  const WL=['flute','cauldron','nightpass'];
  const KINDS={warrior:['guardcd','wave','whirl','axe','bulwark'],paladin:['bounce','grace','duet','dawn'],hunter:['howl','gale','return'],
    rogue:['shadow','venom','night','knife'],priest:['spirit','rise','atone','lamp','calm'],mage:['phoenix','spike','shatter','echo','orb','haste']};
  const SELF=['guardcd','whirl','bulwark','grace','duet','dawn','howl','gale','night','spirit','rise','calm','haste'];
  const all=Object.values(KINDS).flat();   // 术士三种触发由 warlock-gear、warlock-suit 两项测
  assert.deepEqual(Object.keys(KH_OR_FX).filter(k=>!WL.includes(k)).sort(),[...all].sort(),'KH_OR_FX 要和 ORANGE2.md 的 kind 表一致');
  assert.deepEqual(Object.keys(KH_OR_DRAW).filter(k=>!WL.includes(k)).sort(),[...all].sort(),'每种 kind 都要有画法');
  for(const k of all){
    const [rgb,col,label,sound,size,gap]=KH_OR_FX[k];
    assert.match(rgb,/^\d+,\d+,\d+$/);assert.ok(GLOW[col],k+' 粒子颜色');assert.ok(label&&label.length<=5,k+' 短标签');
    assert.ok(size>=12&&gap>0,k+' 字号和间隔');assert.ok(sfx.toString().includes("case '"+sound+"':"),k+' 音效 '+sound);
  }
  const real=Object.assign(Object.create(null),KH_ORX);
  // 造一场：主角在左，首领在右，旁边两只小怪、两名队友。核心、通用两件都穿着
  function stage(cls,ti=0,tier=2,low=false){
    CH=newChar('seal','human',cls,'望舒');CH.lv=40;lvLearn(CH);
    for(const t of TREE[cls][ti].t)while(talSpent(CH,ti)<5&&talCan(CH,t.id))talAdd(CH,t.id);
    assert.ok(khMainSet(CH,ti));
    CH.khOrT={};
    for(const id of [khOrangeId(cls,ti),khOrangeComId(cls)]){CH.eq[ITEM[id].slot]=id;CH.khOrT[id]=tier}
    SAVE.chars=[CH];SAVE.cur=0;
    G=newDungeon(charStats(CH),'ruins',991,{});G.bar=CH.bar;
    const p=G.player,mates=G.party.filter(u=>u!==p).slice(0,2);G.units=[p,...mates];G.party=[p,...mates];
    p.x=p.px=-120;p.y=p.py=30;p.face=0;mates.forEach((u,i)=>{u.x=u.px=-190-40*i;u.y=u.py=60-70*i});
    const b=G.boss=mkMob(G,'jiuying',LV_CAP,120,20),m=[mkMob(G,'bibi',LV_CAP,190,80),mkMob(G,'bibi',LV_CAP,40,-60)];
    for(const e of [b,...m]){e.px=e.x;e.py=e.y;e.combat=true;e.hp=e.hpMax=1e7}
    p.target=b.id;p.combat=true;G.byId={};for(const u of G.units)G.byId[u.id]=u;
    G.state='play';G.pull=true;LW=844;LH=390;PXS=1;CSSW=LW;CSSH=LH;SAFE.l=SAFE.r=SAFE.b=0;
    CV=canvas(LW,LH);CX=CV.getContext('2d');hudLayout();afterStage();hudMeta();
    fxReset();FX.low=low;VIEW.z=.9;CAM.x=0;CAM.y=0;G.t=30;NOW=9;FDT=0;G.zones=[];b.bc=null;G.ev.length=0;
    assert.equal(p.flags.khOrange,cls+ti);assert.equal(p.flags.khOrCom,cls);
    khOrState(p);khOrCState(p);
    return {p,b,m,mates}
  }
  // 记下画了几张图、写了哪些字、亮了几圈橙光。坐标不是有限数就报错
  function spy(c){
    const log={n:0,im:[],text:[],ring:0},draw=c.drawImage,fill=c.fillText,stroke=c.stroke;
    c.drawImage=function(im,...a){for(const v of a)assert.ok(Number.isFinite(v),'贴图坐标');log.n++;log.im.push(im);return draw.call(c,im,...a)};
    c.fillText=function(s,x,y,...a){assert.ok(Number.isFinite(x+y),'文字坐标 '+s);log.text.push([String(s),x,y,c.font]);return fill.call(c,s,x,y,...a)};
    c.stroke=function(...a){if(/ff9c3e/i.test(String(c.strokeStyle)))log.ring++;return stroke.apply(c,a)};
    log.reset=()=>{log.n=log.ring=0;log.im.length=log.text.length=0};
    return log
  }
  const fresh=()=>{fxReset();for(const k in KH_OR_SAID)delete KH_OR_SAID[k]};
  const fire=(o,kind)=>{
    const {p,b,m,mates}=o,at=SELF.includes(kind)?p:b;
    if(kind==='bounce'){khOrPulse(G,p,m[0],kind,1,{fx:b.x,fy:b.y});khOrPulse(G,p,m[1],kind,2,{fx:m[0].x,fy:m[0].y})}
    else if(kind==='atone')for(const u of [p,...mates])khOrPulse(G,p,u,kind,300,{fx:b.x,fy:b.y,from:b.id});
    else if(kind==='echo')khOrPulse(G,p,null,kind,1,{fx:p.x,fy:p.y,x:p.x+640,y:p.y});
    else khOrPulse(G,p,at,kind,3,{fx:p.x,fy:p.y});
    metaEvents();G.ev.length=0
  };
  const cv=canvas(844,390),c=cv.getContext('2d'),log=spy(c);
  const both=()=>{log.reset();khOrCanvas.back(c,G,VIEW.z,1);const under=log.n;khOrCanvas.front(c,G,VIEW.z);return [under,log.n-under]};
  const count=id=>log.im.filter(x=>x===khOrArt(id)).length;
  // 蓄力与玄霜逐帧核对，随中断与到期清掉，不写回战斗。
  for(const [w,h] of [[844,390],[667,375]])for(const low of [false,true])for(let ti=0;ti<3;ti++)for(const tier of [1,2,3]){
  const o=stage('mage',ti,tier,low),{p,b}=o;
  LW=w;LH=h;
  const state=()=>JSON.stringify([p.khOr,p.khOrC,p.hp,p.res,p.cast,p.stk,G.khProc]);
  const check=()=>{
    const before=state();
    G.rnd=()=>{throw Error("用了内核随机数")};
    const v=both();
    assert.equal(state(),before);assert.equal(c.globalAlpha,1);
    return v
  };
  assert.deepEqual(check(),[0,0]);
  if(ti===0||ti===1){
    p.cast=p.khOr.big={id:ti===0?'m_pyro':'m_bolt',dur:2,t:0};
    for(let i=1;i<=48;i++){
      G.t+=.033;p.cast.t=i*.033;
      const [under,top]=check();
      assert.ok((under>0||(low&&ti===0&&i<=5))&&under<=30,JSON.stringify({w,h,ti,tier,low,under,i}));assert.equal(top,0);
    }
    p.cast=null;assert.deepEqual(check(),[0,0]);
    if(ti===0){
      p.khOr.until=G.t+KH_MG.keep[tier-1];
      assert.deepEqual(check(),[2,0]);G.t=p.khOr.until;assert.deepEqual(check(),[0,0]);
    }else{
      if(!p.sk.includes('m_ice'))p.sk.push('m_ice');
      G.khProc={stacks:1,owner:p.id,stage:G.stage,arena:khProcArena(G),info:{id:'m_ice'},until:G.t+1,legacy:1};
      for(let i=1;i<=5;i++){
        G.khProc.stacks=i;check();assert.equal(count('frostGem'),i)
      }
      G.t+=1;assert.deepEqual(check(),[0,0])
    }
  }
  for(const [dx,dy] of [[100,200],[-270,0],[0,-290],[0,-10],[0,0]]){
    const ray=khOrRay({fx:p.x,fy:p.y,x:p.x+dx,y:p.y+dy,face:Math.PI/2},.9);
    assert.ok(Number.isFinite(ray.x+ray.y+ray.rad+ray.cos+ray.sin+ray.d+ray.end));
    const dist=Math.hypot(dx,dy);
    if(dist>1)assert.ok(Math.abs(ray.d/ray.end-dist/640)<1e-8)
  }
 }

  // 只在橙装的固定猝死窗口出现斧印，旧天赋触发、时间耗尽、换装后都不显示。
  {
    const {p}=stage('warrior',1,3);
    p.khSuddenUntil=p.khSuddenOr=p.khOr.sud=G.t+8;
    both();assert.equal(count('warRune'),1);
    p.khSuddenUntil-=.5;both();assert.equal(count('warRune'),0);
    p.khSuddenUntil=p.khSuddenOr;G.t+=8;both();assert.equal(count('warRune'),0)
  }
  const sheet=canvas(6*300,4*220),sc=sheet.getContext('2d');let cell=0;
  const still={spike:.3,bounce:.3,lamp:.4,echo:.2,atone:.3,phoenix:.42,shadow:.32,dawn:.24,rise:.35};
  /* ---------- 每种 kind：两档画质、预警压底、播完就没、不碰战斗 ---------- */
  for(const cls in KINDS)for(const kind of KINDS[cls]){
    const peak={};
    for(const low of [false,true]){
      const o=stage(cls,kind==='spike'||kind==='echo'?1:kind==='orb'?2:0,2,low),{p,b}=o,t0=G.t;
      if(kind==='spirit')p.khOr.until=0;      // 灵体的持续样子另测，这里只看化灵那一下
      const state=()=>JSON.stringify([p.khOr,p.khOrC,p.cds,p.hp,p.res,b.hp]),frozen=state();
      fresh();fire(o,kind);assert.ok(FX.texts.some(f=>f.s===KH_OR_FX[kind][2]),kind+' 没有跳字');
      G.rnd=()=>{throw Error('特效消耗战斗随机数')};
      peak[low]=0;
      for(let t=0;t<2.2;t+=.07){
        G.t=t0+t;const [,top]=both();peak[low]=Math.max(peak[low],top);
        assert.ok(top<=70,kind+' 一帧画了 '+top+' 张');assert.equal(c.globalAlpha,1,kind+' 透明度没还原');LIGHTS.length=0
      }
      assert.ok(peak[low]>0,kind+' 前景没有画面，低画质 '+low);assert.deepEqual(both(),[0,0],kind+' 播完还在');
      // 地面预警、首领读条时都退到底层
      for(const danger of ['zone','cast']){
        G.t=t0;fresh();fire(o,kind);G.t=t0+.2;
        G.zones=danger==='zone'?[{kind:'circle',x:0,y:0,r:90,t:1,dur:2}]:[];b.bc=danger==='cast'?{id:'x',t:0,dur:2}:null;
        const [under,top]=both();assert.ok(under>0,kind+' 预警下面没有画面');assert.equal(top,0,kind+' 盖住了预警');assert.equal(LIGHTS.length,0,kind+' 预警时还在发光');
        G.zones=[];b.bc=null
      }
      assert.equal(state(),frozen,kind+' 绘制改了战斗状态');
      // 清场、重打、换下通用橙，画面跟着清掉
      for(const clean of [()=>fxReset(),()=>khOrReset(G),()=>{p.khOrC=null}]){
        G.t=t0;khOrState(p);khOrCState(p);fresh();fire(o,kind);G.t=t0+.2;assert.ok(both()[1]>0,kind);
        clean();assert.deepEqual(both(),[0,0],kind+' 清场后残留');LIGHTS.length=0
      }
      if(!low){
        G.t=t0;khOrState(p);khOrCState(p);fresh();fire(o,kind);G.t=t0+(still[kind]||.2);
        c.save();c.fillStyle='#2b2a27';c.fillRect(0,0,844,390);khOrCanvas.back(c,G,.9,1);for(const u of G.units)drawUnit(c,G,u,1,NOW,0);khOrCanvas.front(c,G,.9);c.restore();LIGHTS.length=0;
        const X=cell%6*300,Y=Math.floor(cell/6)*220;cell++;sc.drawImage(cv,130,20,560,411,X,Y,298,218);sc.fillStyle='#f3dfb4';sc.font='700 15px "Noto Sans CJK SC",sans-serif';sc.fillText(kind+' '+KH_OR_FX[kind][2],X+8,Y+20)
      }
    }
    assert.ok(peak[true]<=peak[false],kind+' 低画质没有减量 '+JSON.stringify(peak))
  }
  /* ---------- 同屏上限、合并、去重、队友、飞在路上的火凤 ---------- */
  {
    const o=stage('mage',0,3),{p,b,mates}=o,t0=G.t,raw=(kind,t,key)=>khOrCanvas.pulse(G,{k:'khOr',kind,u:p.id,t:t.id,x:t.x,y:t.y,key});
    for(let i=0;i<30;i++){G.t=t0+i*.004;raw('phoenix',b,'mage0')}
    G.t=t0+.45;both();assert.equal(count('phoenix'),8,'同屏最多 8 个');
    raw('haste',p,'mageC');G.t+=.02;both();assert.equal(count('phoenix'),8,'小图形不能挤掉大招');
    fresh();G.t=t0;khOrPulse(G,mates[0],b,'phoenix',1,{key:'mage0'});const parts=FX.parts.length;
    metaEvents();G.ev.length=0;assert.equal(FX.texts.length,0,'队友不跳字');assert.ok(FX.parts.length>parts&&FX.parts.length-parts<=2,'队友只留一小团光');G.t+=.2;assert.deepEqual(both(),[0,0],'队友不画大招');
    // 小触发连着来：图形半秒内只有一个，字隔一会儿再出
    fresh();G.t=t0;for(let i=0;i<5;i++){fire(o,'haste');G.t+=.05}
    assert.equal(FX.texts.length,1,'同一种小触发短时间只跳一次字');both();assert.equal(count('haste'),1);
    for(const key of ['mage0','mageC']){fresh();G.t=t0;khOrPulse(G,p,b,'orb',1,{fx:p.x,fy:p.y,key});metaEvents();G.ev.length=0;G.t+=.2;assert.ok(both()[1]>0,key+' 的事件没画')}
    // 带着凤羽的炎爆飞在路上画成火凤，命中直接炸开，不再俯冲第二次
    fresh();G.t=t0;assert.equal(khOrCanvas.shot(c,G,{k:'fire',s:p.id},50,50,0,1),false);
    log.reset();assert.equal(khOrCanvas.shot(c,G,{k:'fire',s:p.id,khBoost:{khPlume:1}},50,50,Math.PI,1),true);assert.ok(count('dive')>0);
    assert.equal(khOrCanvas.shot(c,G,{k:'fire',s:mates[0].id,khBoost:{khPlume:1}},50,50,0,1),false,'队友的炎爆照旧');
    G.t+=.03;fire(o,'phoenix');G.t+=.06;both();assert.equal(count('dive'),0);assert.ok(count('phoenix')>0);LIGHTS.length=0
  }
  /* ---------- 冰面、小像：缺字段不报错，雷桩和龙醒已经没有 ---------- */
  for(let ti=0;ti<3;ti++)for(const tier of [1,2,3]){
    const {p,b}=stage('mage',ti,tier),key='mage'+ti,until=G.t+5;
    for(const s of [null,{},{key},{key,list:null},{key,list:[null,{},{x:1,y:2,until}]},{key,list:[],bird:{until}},{key,list:[],bird:{until,tid:b.id}},{key:'mage2',list:[{x:0,y:0,until}],awake:{until,free:2}}]){
      p.khOr=s;log.reset();khOrTerrain(c,G,.9);khOrTrail(c,G,300,200,.9,NOW);
      assert.equal(log.n,tier>1?1:0,'小像只有法师二、三阶');assert.equal(log.text.length,0)
    }
    let ice=0;const fill=c.fill;c.fill=function(...a){ice++;return fill.apply(c,a)};
    p.khOr={key,list:[{x:-120,y:30,dx:1,dy:0,until}]};khOrTerrain(c,G,.9);c.fill=fill;assert.equal(ice,ti===1?1:0,'只有玄冥寒髓铺冰面')
  }
  for(const cls of CLS_LIST){stage(cls,0,3);log.reset();khOrCity(c,CH,200,200,1,NOW,1,null);assert.equal(log.n,2,'主城三阶核心小像与通用印记 '+cls)}
  /* ---------- 牧师的灵体：人淡、有莲、有圈，进度读得到读进度，读不到按事件算 ---------- */
  {
    const o=stage('priest',0,1),{p,mates}=o,t0=G.t,lotus=()=>{both();return [count('lotus')>0,count('bud')>0]};
    khOrDefine('priest0',{hud:(g,u,s)=>({label:'灵体',value:'',fraction:s.sum})});
    assert.equal(khOrGhost(G,p),null);fresh();khOrPulse(G,p,p,'spirit',10);metaEvents();G.ev.length=0;G.t=t0+1.2;
    assert.ok(Math.abs(khOrGhost(G,p).left-8.8)<.01,'没有进度字段时按事件算');assert.deepEqual(lotus(),[false,true]);
    p.khOr.until=G.t+6;p.khOr.sum=.5;assert.equal(khOrGhost(G,p).got,.5);assert.deepEqual(lotus(),[true,true],'莲花按进度点亮');
    // 画人时用过的最高透明度：平时是 1，灵体整个压下来
    const look=()=>{let a=0;const old={};for(const k of ['drawImage','fill','stroke']){old[k]=c[k];c[k]=function(...v){a=Math.max(a,c.globalAlpha);return old[k].apply(c,v)}}drawUnit(c,G,p,1,NOW,0);Object.assign(c,old);return a};
    const soft=look();p.khOr.until=0;assert.ok(soft<.6&&look()>.9,'灵体要变淡 '+soft);
    assert.equal(khOrGhost(G,p),null);delete p.khOr.until;assert.ok(khOrGhost(G,p));fire(o,'rise');assert.equal(khOrGhost(G,p),null,'站起来就结束');
    p.khOr.until=G.t+6;p.alive=false;assert.equal(khOrGhost(G,p),null);p.alive=true;fxReset();delete p.khOr.until;assert.equal(khOrGhost(G,p),null,'清场后没有灵体');
    mates[0].khOr={key:'priest0',until:G.t+5};assert.ok(khOrGhost(G,mates[0]),'队友也变淡');LIGHTS.length=0
  }
  /* ---------- 状态条和技能键 ---------- */
  {
    const {p}=stage('mage',0,2);
    khOrDefine('mage0',{hud:(g,u,s)=>s.on?{label:'凤羽',value:'14 秒',fraction:1,steps:7,hue:'#ff9a55',t:14,tip:'炎爆变成焚天炎爆。',hot:['m_pyro'],swap:{m_pyro:{n:'焚天炎爆'}}}:{label:'焰羽',value:(s.n||0)+'/7',fraction:(s.n||0)/7,steps:7}});
    khOrDefine('mageC',{hud:(g,u,s)=>s.off?undefined:{label:'时空',value:'3.2秒',fraction:.6,t:3.2,hot:['m_blink']}});
    const slot=5,at=CH.bar.indexOf('m_blink');G.bar=CH.bar.slice();if(at<0||at===slot)G.bar[4]='m_blink';G.bar[slot]='m_pyro';
    p.sk=G.bar.concat(CH.bar.length>SK_SLOTS?[]:p.sk.slice(SK_SLOTS));const burst=p.sk[SK_SLOTS];assert.ok(SK[burst]?.burst);
    const core=khOrStatus(G,p),com=khOrStatus(G,p,true);
    assert.equal(core.k,'khOr:mage0');assert.equal(com.k,'khOr:mageC');assert.equal(core.value,'0/7');assert.equal(com.steps,1,'没给格数按一格');
    assert.ok(core.d.includes(KH_ORANGE_UP[khOrangeId('mage',0)][0].d)&&com.d.includes(KH_ORANGE_UP[khOrangeComId('mage')][0].d));
    p.cds.m_pyro=5;p.gcd=.8;p.res=p.resMax;
    const hx=canvas(844,390).getContext('2d'),hud=spy(hx),key=HUD.btn[slot],shot=()=>{
      hud.reset();NOW+=.02;
      const paint=txt;
      // 图标和技能名现在绘制到独立按键缓存，冷却和高亮仍在主画布。
      const labels=[];
      txt=(c,s,x,y,font,...rest)=>{if(c!==hx)labels.push([String(s),x,y,font,c.canvas]);return paint(c,s,x,y,font,...rest)};
      try{drawHud(hx,G)}finally{txt=paint}
      const tile=khPilotHudTiles.get(key);
      if(tile)assert.ok(hud.im.includes(tile.cv),'技能缓存未显示');
      return hud.text.concat(labels.filter(v=>v[4]===tile?.cv).map(v=>v.slice(0,4))).filter(v=>Math.hypot(v[1]-key.x,v[2]-key.y)<key.r+6)
    };
    const place=JSON.stringify([HUD.btn,HUD.buff]),frozen=()=>JSON.stringify([p.khOr,p.khOrC,p.cds,p.gcd,p.res,p.buffs]);
    let text=shot();const plain=text.find(v=>v[0]===SK.m_pyro.n);
    assert.ok(plain,'平时是原来的名字');assert.ok(text.some(v=>v[0]==='5.0'),'平时有冷却数字');assert.deepEqual([...khOrHot(G,p)],['m_blink']);assert.equal(hud.ring,1,'只有瞬步亮着一圈');
    p.khOr.on=1;const was=frozen();text=shot();const swap=text.find(v=>v[0]==='焚天炎爆');
    assert.ok(swap,'变招改了键上的名字');assert.ok(!text.some(v=>v[0]===SK.m_pyro.n));assert.deepEqual(swap.slice(1),plain.slice(1),'名字的位置和字号不动');
    assert.ok(!text.some(v=>v[0]==='5.0'),'变招亮着就不盖冷却');assert.deepEqual([...khOrHot(G,p)].sort(),['m_blink','m_pyro']);assert.equal(hud.ring,2);
    assert.equal(JSON.stringify([HUD.btn,HUD.buff]),place,'键位不跳');assert.equal(frozen(),was,'界面改了战斗状态');
    const rows=HUD.stHit.filter(h=>String(h.e.k).startsWith('khOr:'));
    assert.deepEqual(rows.map(h=>h.e.k),['khOr:mage0','khOr:mageC'],'凤羽和时空均可查看');
    const [feather,move]=rows;
    assert.ok(feather.half&&!move.half&&move.y+move.r<=feather.y-feather.r,'时空缩成图标，不占凤羽的触点');
    assert.ok(statusTap(move));assert.equal(HUD.stTip.k,'khOr:mageC');assert.equal(HUD.stTip.snap.value,'3.2秒');HUD.stTip=null;
    // 读条上写变招的名字
    p.cast={id:'m_pyro',sk:{...SK.m_pyro,n:'焚天炎爆'},t:1,dur:2,cost:0};let name=khOrCastName(p);assert.ok(name.alt&&name.n==='焚天炎爆');
    p.cast.sk=SK.m_pyro;name=khOrCastName(p);assert.ok(!name.alt&&name.n===SK.m_pyro.n);p.cast=null;
    // 爆发键也能亮，倒下时全熄
    khOrDefine('mage0',{hud:()=>({label:'',value:'',hot:[burst]})});shot();assert.equal(hud.ring,2,'爆发键亮着');p.alive=false;shot();assert.equal(hud.ring,0);p.alive=true;
    // hud 没返回就不画也不发亮，竞技场、战场同样
    p.khOrC.off=1;assert.equal(khOrStatus(G,p,true),undefined);assert.ok(!khOrHot(G,p).has('m_blink'));
    for(const kind of ['arena','bg'])for(const common of [false,true])assert.equal(khOrStatus({...G,kind},p,common),undefined);
    assert.equal(khOrHot({...G,kind:'arena'},p).size,0);
    // 从没攒过的人：读状态条不能替他建进度
    p.khOr=p.khOrC=null;khOrStatus(G,p);khOrStatus(G,p,true);khOrHot(G,p);assert.equal(p.khOr,null);assert.equal(p.khOrC,null);
    // 奇怪的数字不会画坏
    for(const h of [{},{label:3,value:0,fraction:NaN,steps:0},{label:'很长很长的名字',value:'123456万',fraction:9,steps:99},{fraction:-1,steps:undefined,t:-3,hot:null,swap:null}]){
      khOrDefine('mage0',{hud:()=>h});const e=khOrStatus(G,p);assert.ok(e.fraction>=0&&e.fraction<=1&&e.steps>=1&&e.steps<=16&&typeof e.value==='string');khOrGauge(hx,p,e,10,30,80);khOrKeys(G,p)
    }
    p.khOrSh=500;p.khOrShT=G.t+3;const sh=khShieldNow(p,G);p.khOrShT=0;assert.equal(sh-khShieldNow(p,G),500,'橙装护盾算进血条')
  }
  for(const k in KH_ORX)delete KH_ORX[k];Object.assign(KH_ORX,real);
  return sheet
}
const src=fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1];
const env={canvas:createCanvas,Path2D,console,assert,window:{addEventListener(){}},setInterval(){},navigator:{connection:{saveData:false}},
  document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}},createElement(){return createCanvas(1,1)}}};
new Script(src.replace('/* party05-end */',()=>'globalThis.sheet=('+checkOrange2.toString()+')();'),{filename:'orange2-fx'}).runInNewContext(env,{timeout:180000});
if(process.argv[3])fs.writeFileSync(process.argv[3],env.sheet.toBuffer('image/png'));
console.log('通过 · 双橙画面 27 种（两档画质、预警压底、播完和清场不残留、同屏 8 个、队友只留光），冰面与小像，灵体，核心格与时空图标，技能键发亮与变招');
