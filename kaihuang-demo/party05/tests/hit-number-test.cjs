'use strict';
// node tests/hit-number-test.cjs [index.html]。伤害跳字全职业一套规矩：术士的咒、生魂、异兽、号令和别人的普通一击比，字体、字号、合并都一样，只有颜色不同：咒和生魂紫，异兽红橙，亲手打的白，绿只给毒伤。亮着的咒打出来的（lit:）跟别的职业的触发一样，用招式色。
const {readFileSync}=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const file=process.argv[2]||'index.html';
const raw=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(raw,'找不到 05 版程序');
function run(){
  const {ok,equal:eq,deepEqual:same}=assert,WHITE='#f4efe4',GOLD='#ffd766',GREEN='#a4ff56',PURPLE='#cda2ff',BEAST='#ff8f4a';
  LW=844;LH=390;PXS=1;CSSW=LW;CSSH=LH;SCREEN='play';SND_ON=false;
  function stage(cls,ti){
    CH=newChar('seal','human',cls,'木桩');CH.lv=40;khTalTop(CH,ti);SAVE.chars=[CH];SAVE.cur=0;
    const g=G=newDungeon(charStats(CH),'ruins',991,{}),p=g.player;
    g.tw=null;g.boss=null;g.units=[p];g.party=[p];g.byId={[p.id]:p};p.x=p.px=0;p.y=p.py=60;p.hpMax=p.hp=1e8;
    const foes=[[0,-60],[-50,-90],[50,-90],[-28,-130],[28,-130]].map(([x,y])=>{
      const e=mkMob(g,'badger',40,x,y);e.kind='mob';e.elite=0;e.abil=[];e.hp=e.hpMax=1e9;e.combat=true;if(!g.units.includes(e))g.units.push(e);g.byId[e.id]=e;return e});
    p.target=foes[0].id;p.combat=true;g.state='play';g.pull=true;g.t=20;g.ev.length=0;
    fxReset();CAM.x=CAM.y=0;VIEW.z=1;return {g,p,foes};
  }
  // 一条伤害单独跳出来是什么样
  const show=(g,e)=>{fxReset();CAM.x=CAM.y=0;VIEW.z=1;g.ev=[e];drainEvents(g);const a=FX.texts.map(f=>({s:f.s,col:f.col,size:f.size,type:f.type,life:f.life,dx:f.dx,dy:f.dy,vx:f.vx,vz:f.vz,showAt:f.showAt}));g.ev=[];return a};
  const seen={};
  for(const ti of [0,1]){
    const {g,p,foes}=stage('warlock',ti);let roll=0;g.rnd=()=>(roll=(roll+1)%5)?.9:.001;      // 五下里暴击一下
    if(ti)khWlKing(g,p);
    const all=[];
    for(let i=0;i<30*40;i++){
      g.t+=TICK;g.ev.length=0;
      if(!(p.gcd>0)&&!(p.cast&&ti)){
        const lack=id=>!((hasBuff(foes[0],id,p.id)?.t||0)>2),up=id=>!(p.cds[id]>0)&&castSk(g,p,id,false)==='ok';
        if(ti)up('wl_zheng')||up('wl_bifang')||p.res>=khSkillCost(g,p,'wl_order')&&up('wl_order')||up('wl_pounce')||up('wl_bolt');
        else WL_IDS.find(id=>lack(id)&&up(id))||i>240&&up('wl_plague')||p.cast||up('wl_drain');
      }
      for(const u of g.units){u.px=u.x;u.py=u.y}
      for(const u of g.units)unitUpdate(g,u,TICK);
      for(const q of g.proj.splice(0)){const t=g.byId[q.tid];if(t?.alive)khProjectileDamage(g,p,t,q)}
      for(const e of g.ev)if(e.k==='dmg'&&e.s===p.id&&e.v>0)all.push({...e});
    }
    ok(all.length>200,'木桩只挨了 '+all.length+' 下');
    for(const e of all){
      const {wl,...plain}=e;if(wl==='wl_husk')delete plain.khTint;
      const a=show(g,e),b=show(g,plain);
      eq(a.length,1);eq(a[0].type,e.crit?'crit':'hit');ok(a[0].size>=(e.crit?19:14));
      eq(a[0].col,wl?wl.startsWith('lit:')?e.khTint:wl.startsWith('wl_')?PURPLE:BEAST:e.crit?GOLD:WHITE,(wl||'直接伤害')+' 的颜色');
      const bare=v=>v.map(({col,poison,...x})=>x);same(bare(a),bare(b),(wl||'直接伤害')+' 的跳字和别的职业不一样');
      seen[(wl||'direct')+(e.t===p.target?'':'旁边')+(e.crit?'暴击':'')]=1;
    }
    // 三咒、生魂同一刻跳的并成一个数；过了 0.14 秒就另起一个。旁边的怪也一样
    if(!ti)for(const t of [foes[0],foes[1]]){
      fxReset();const hit=(v,wl,crit)=>({k:'dmg',s:p.id,t:t.id,v,abs:0,crit:!!crit,wl});
      g.ev=[hit(100,'wl_rot'),hit(45,'wl_husk'),hit(80,'wl_soul')];drainEvents(g);same(FX.texts.map(f=>f.s),['225']);
      FX.texts[0].t=.13;g.ev=[hit(10,'wl_pain')];drainEvents(g);same(FX.texts.map(f=>f.s),['235']);
      FX.texts[0].t=.15;g.ev=[hit(10,'wl_pain'),hit(300,'wl_pain',1)];drainEvents(g);same(FX.texts.map(f=>f.s),['235','10','300']);
      // 亲手打的和咒同一刻到，各写各的，不并成一个
      fxReset();g.ev=[hit(100,'wl_rot'),hit(50,'')];drainEvents(g);same(FX.texts.map(f=>[f.s,f.col]),[['100',PURPLE],['50',WHITE]]);g.ev=[];
    }
  }
  for(const k of ['wl_rot','wl_pain','wl_soul','wl_husk','wl_rot旁边','wl_soul旁边','wl_pain暴击','wl_pain旁边暴击','qi','zheng','bi','bi旁边','order:qi','order:zheng','order:bi','order:bi旁边'])ok(seen[k],'没打出 '+k+'：'+Object.keys(seen).join(' '));
  // 整张表只有这几种字样，谁都不能再单开一种
  same(Object.keys(KH_NUM),['hit','crit','heal','block','loss','avoid']);
  // 别的职业还是原来的规矩：猎人契兽是白字，流血白字，刺客的毒是绿字
  {const {g,p,foes}=stage('hunter',0),t=foes[0];g.ev.length=0;g.rnd=()=>.99;dealDmg(g,p,t,60,{raw:1,khFrom:'pet'});const e=g.ev.find(e=>e.k==='dmg');ok(!e.wl);eq(show(g,e)[0].col,WHITE)}
  // 猎人强化契兽和术士异兽同一种红橙，不能是绿的
  {const {g,p,foes}=stage('hunter',1);same(show(g,{k:'dmg',s:p.id,t:foes[0].id,v:900,abs:0,crit:false,khTint:'#8fe581'}).map(f=>f.col),[BEAST])}
  {const {g,p,foes}=stage('rogue',1),t=foes[0];g.ev.length=0;g.rnd=()=>.99;dealDmg(g,p,t,60,{raw:1,khPoison:1,khPeriodic:'poison'});const e=g.ev.find(e=>e.k==='dmg');eq(show(g,e)[0].col,GREEN)}
  // 数字站的位置（用户 2027-01-01）：照原来的冒法，从怪身上右侧起、往上飘、往上叠；只有快钻进小地图时往左收住。压低起点、换到左边的做法他不要
  let placed=0,plain=0;
  for(const [w,h,kind,ks] of [[874,402,'youdu'],[844,390,'ruins'],[874,402,'xiong',1],[1180,820,'night'],[667,375,'tianqing']]){
    LW=CSSW=w;LH=CSSH=h;CH=newChar('seal','human','mage','木桩');CH.lv=40;khTalTop(CH,0);
    const g=G=newDungeon(charStats(CH),kind,991,{courtOwner:kind==='night'?CH:undefined,...(ks?{ks:{lv:3}}:{})}),p=g.player;hudLayout();
    const boss=raidBosses(kind)?.[0]||'golem',m=HUD.map,Z=VIEW.z=.9,bottom=m.y+m.h;
    for(const id of ['badger',boss])for(let sx=30;sx<w-20;sx+=61)for(let sy=20;sy<h-20;sy+=47)for(const slope of [0,.12]){
      fxReset();CAM.x=p.x;CAM.y=p.y;CAM.sx=CAM.sy=0;
      const e=mkMob(g,id,40,CAM.x+(sx-w/2)/Z,CAM.y+(sy-h/2)/(Z*KY));e.kind=id===boss?'boss':'mob';
      for(const [k,n] of [['hit',812],['crit',21076],['hit',95],['crit',3310]])khNumber(e,k,n,false,'',p.pow,0,false,false),FX.texts.length&&(FX.texts.at(-1).t=.2);
      const top=sy-(e.kind==='boss'?utop(e)*.62:utop(e)+20)*Z,off=e.kind==='boss'?clamp(khBossWidth(e,Z)*.46,41,142):12,why0=[kind,id,sx,sy].join(' ');
      if(!FX.texts.length)continue;
      const first=FX.texts[0],rowMax=62+2*39+1;
      eq(first.vx,12);ok(FX.texts.every(f=>f.vz===46));
      if(top>=62){eq(first.dy,0,why0+' 起点被挪低了');if(top>=62+3*39)ok(FX.texts.every(f=>f.dy<=0),why0+' 往下排了');ok(FX.texts.every(f=>f.dy<=2*39),why0+' 掉得太低');if(sx+off+120<m.x){eq(first.dx,off,why0+' 离小地图还远，位置却变了');plain++}}
      else ok(FX.texts.every(f=>top+f.dy<=rowMax),why0+' 掉得太低');
      for(const f of FX.texts)for(const t of [0,.43,.85]){
        const px=Math.min(36,f.size),hw=f.s.length*px*.31,[X,Y]=W2S(f.x+f.vx*t,f.y),y0=Y-(f.z+f.vz*t)*Z+f.dy;
        const [x,y]=khSamplePoint(khNumFit(X+f.dx,y0,hw,px,slope),y0,slope),why=[why0,slope,f.s,t,Math.round(x),Math.round(y)].join(' ');
        ok(x+hw<=w-SAFE.r+(slope?6:0),why+' 出了右边');if(y>0)ok(!(x+hw>m.x+(slope?6:0)&&y-px*.76<bottom),why+' 压到小地图');placed++
        // 不在半路上横着跳：一开始就给小地图让好了位置
        if(!slope)ok(Math.abs(x-(X+f.dx))<.01,why+' 飘到一半横跳')
      }
    }
  }
  ok(plain>200);
  console.log('数字落点通过：'+placed+' 处不进小地图，'+plain+' 处和原来的冒法一样');
  console.log('跳字专项通过：术士两系 '+Object.keys(seen).length+' 种伤害和别的职业同字号、同合并，咒紫、兽红橙、亲手打的白，绿只给毒伤。');
}
vm.runInNewContext(require('./field-fixture.cjs')(raw).replace('/* party05-end */',()=>';('+run.toString()+')();'),{
  assert,console,document:{head:{insertAdjacentHTML(){}},querySelectorAll(){return []},querySelector(){return null}},
  window:{addEventListener(){}},setInterval(){}
},{filename:file,timeout:120000});
