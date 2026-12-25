'use strict';
// node tests/orange-states-test.cjs index.html [状态栏.png]。只使用内存中的临时角色。
// 两件橙装的状态条：24 件逐件读 hud（还没登记的跳过），多种横屏的排布，点开看说明，减益和首领点名不丢。
const {createCanvas,Path2D}=require('@napi-rs/canvas'),fs=require('node:fs'),{Script}=require('node:vm'),assert=require('node:assert/strict');
function checkOrangeStates(){
  initGlow();SAVE.set.impact=1;SCREEN='play';SND_ON=false;
  const temp=canvas(1200,400),ctx=temp.getContext('2d');
  function stage(cls,ti,tier=1){
    CH=newChar('seal','human',cls,'望舒');CH.lv=40;lvLearn(CH);
    for(const branch of [ti,(ti+1)%3])for(const talent of TREE[cls][branch].t)while(talCan(CH,talent.id))talAdd(CH,talent.id);
    assert.ok(khMainSet(CH,ti));
    CH.khOrT={};
    for(const id of [khOrangeId(cls,ti),khOrangeComId(cls)]){CH.eq[ITEM[id].slot]=id;CH.khOrT[id]=tier}
    SAVE.chars=[CH];SAVE.cur=0;
    G=newDungeon(charStats(CH),'ruins',991,{});
    const p=G.player;G.bar=CH.bar;G.units=[p];G.party=[p];G.led=ledNew();
    const b=G.boss=mkMob(G,'jiuying',LV_CAP,145,18);b.combat=true;b.hp=b.hpMax=1e8;p.target=b.id;
    p.x=p.px=-148;p.y=p.py=40;p.face=0;G.byId={[p.id]:p,[b.id]:b};
    G.ev.length=0;G.t=15;G.state='play';G.pull=true;NOW=1.32;FDT=0;HUD.stTip=null;
    assert.equal(p.flags.khOrange,cls+ti);assert.equal(p.flags.khOrT,tier);assert.equal(p.flags.khOrCom,cls);assert.equal(p.flags.khOrComT,tier);
    return {p,b}
  }
  const size=(w,h,l=0,r=l)=>{LW=w;LH=h;SAFE.l=l;SAFE.r=r;SAFE.b=0;PXS=2;CSSW=w;CSSH=h;NOW++;hudLayout()};
  /* ---------- 24 件逐件读一遍。还没攒过的人也能读，读完不留下进度 ---------- */
  size(844,390,47);HUD.stHit=[];
  let seen=0;
  for(const cls of CLS_LIST)for(let ti=0;ti<3;ti++)for(const tier of [1,3]){
    const {p}=stage(cls,ti,tier);
    for(const common of [false,true]){
      const key=common?cls+'C':cls+ti,at=common?'khOrC':'khOr';
      if(!KH_ORX[key]?.hud)continue;
      if(!common||!ti)seen+=tier===1;
      for(const old of [null,khOrFresh(key,tier)]){
        p.khOr=p.khOrC=null;p[at]=old;
        const before=JSON.stringify(p[at]),row=khOrStatus(G,p,common);
        assert.equal(JSON.stringify(p[at]),before,key+' 状态条不能改战斗进度');
        if(!old)assert.equal(p[at],null,key+' 读一次就建了进度');
        if(!row)continue;
        assert.ok(row.label&&row.label.length<=5,key+' 名字 '+row.label);assert.ok(row.value.length<=6,key+' 数字 '+row.value);
        assert.doesNotMatch(row.label+row.value+row.d,/undefined|NaN|null|Infinity/,key);
        assert.ok(KH_ORANGE_UP[khOrKeyId(key)].every((r,i)=>row.d.includes(r.d)===(i<tier)),key+' 说明里要有到 '+tier+' 阶为止的效果');
        khOrGauge(ctx,p,row,10,16,80);
      }
      const keys=khOrKeys(G,p);
      for(const id of keys.hot)assert.ok(SK[id],key+' 发亮的技能 '+id);
      for(const id in keys.swap)assert.ok(SK[id]&&keys.swap[id].n.length<=5,key+' 变招 '+id)
    }
  }
  /* ---------- 排布和点击 ---------- */
  const real=Object.assign(Object.create(null),KH_ORX),{p,b}=stage('mage',1);
  const own={mage1:{label:'寒髓',value:'7/10',fraction:.7,steps:10,hue:'#8fd8ff',tip:'再放 3 发冰刺，寒弹变成巨型冰刺。'},mageC:{label:'错时',value:'3秒',fraction:.6,hue:'#8aa8ff',t:3}};
  for(const key in own)khOrDefine(key,{hud:()=>own[key]});
  size(844,390,47);CV=canvas(LW*PXS,LH*PXS);CX=CV.getContext('2d');bakeVignette();afterStage();hudMeta();VIEW.z=.96;CAM.x=-27;CAM.y=-40;
  G.zones=[{s:b.id,kind:'circle',x:-30,y:89,dur:2,t:.73,r:86}];
  render(G,.5);CX.setTransform(PXS,0,0,PXS,0,0);drawHud(CX,G);
  // 同一条里还有套装，下面还有主修那一排，另见 core-states-test
  const bars=()=>HUD.stHit.filter(h=>String(h.e.k).startsWith('khOr:')&&h.half),find=key=>HUD.stHit.find(h=>h.e.k==='khOr:'+key);
  assert.deepEqual(bars().map(h=>h.e.k),['khOr:mage1','khOr:mageC']);
  for(const key of ['mage1','mageC']){
    const hit=find(key);assert.equal(hit.e.value,own[key].value);assert.ok(statusTap({x:hit.x-32,y:hit.y}));
    assert.equal(HUD.stTip.k,hit.e.k);drawStatusTip(CX,G);assert.ok(HUD.stTipBox);HUD.stTip=null
  }
  const out=CV;
  const centered=(hits,v)=>{
    const left=Math.min(...hits.map(h=>h.x-(h.half||h.r))),right=Math.max(...hits.map(h=>h.x+(h.half||h.r)));
    assert.ok(Math.abs((left+right)/2-(v.x+v.w/2))<=1,'状态行与自己的血条共用中线');
  };
  p.stun=2;p.khSu={key:'mage1',n:7,chain:3,last:G.t};
  for(const [w,h,safe,two] of [[844,390,47,true],[667,375,0,true],[600,340,34,true],[600,340,38,false],[1180,820,0,true]]){
    size(w,h,safe);const v=HUD.vitals;stRowMe(ctx,G,p,v.x,v.y-2,v.w);
    const row=bars(),core=find('mage1');
    assert.equal(row[0],core,'核心排在最左');assert.equal(row.length,two?2:1,w+' 宽的屏幕');
    assert.ok(core.x-core.half>HUD.joy.x+HUD.joy.r);
    for(const a of row)assert.ok(a.x+a.half<HUD.pot.x-HUD.pot.r);
    if(two)assert.ok(row[1].x-row[1].half>=core.x+core.half);
    else assert.ok(HUD.stHit.some(h=>h.e.k==='khOr:mageC'||h.list?.some(e=>e.k==='khOr:mageC')),'放不下的通用橙缩成图标，还点得到');
    assert.ok(HUD.stHit.some(h=>h.e.k==='stun'),'减益不丢');
    const icons=HUD.stHit.filter(h=>!h.half);
    centered(row,v);centered(icons,v);
    for(const hit of icons)for(const a of row)assert.ok(a.y-hit.y>=22,'图标应在双橙上方独立一行');
    for(const hit of HUD.stHit){
      assert.ok(hit.y-hit.r>HUD.ctx.y+HUD.ctx.h+6,'状态点击区侵入开怪键');
      assert.ok(statusTap(hit));assert.equal(HUD.stTip.k,hit.e.k,'点到相邻状态');HUD.stTip=null;
    }
  }
  // 只有一件时照旧一条，hud 没话说就一条都不画
  size(600,340,34);own.mage1=undefined;let v=HUD.vitals;stRowMe(ctx,G,p,v.x,v.y-2,v.w);assert.deepEqual(bars().map(h=>h.e.k),['khOr:mageC']);
  centered(bars(),v);
  own.mageC=undefined;NOW++;stRowMe(ctx,G,p,v.x,v.y-2,v.w);assert.equal(bars().length,0);
  for(const kind of ['arena','bg'])for(const common of [false,true])assert.equal(khOrStatus({...G,kind},p,common),undefined);
  own.mage1={label:'寒髓',value:'1/10'};delete p.flags.khOrange;assert.equal(khOrStatus(G,p),undefined);
  for(const k in KH_ORX)delete KH_ORX[k];Object.assign(KH_ORX,real);
  // 贯日和折返的触点不随增减益数量、冷却和折返箭窗口变化。
  const {p:hunter,b:target}=stage('hunter',0);
  size(870,400,54);v=HUD.vitals;
  const positions=()=>{NOW++;stRowMe(ctx,G,hunter,v.x,v.y-2,v.w);return bars().map(h=>[h.x,h.y,h.half])};
  const ready=positions();
  assert.deepEqual(bars().map(h=>h.e.label),['贯日','折返']);centered(bars(),v);
  assert.ok(!find('hunterC').e.swap,'就绪时还不能补箭');
  hunter.shield=100;hunter.shieldT=2;hunter.cds.h_focus=5;
  hunter.khOrC={...khOrFresh('hunterC',1),at:G.t-.5,until:G.t+1.3,tid:target.id};
  assert.deepEqual(positions(),ready);assert.equal(find('hunterC').e.value,'1.3秒');
  assert.ok(find('hunterC').e.swap,'补箭窗口亮起');
  hunter.khOrC.rest=G.t+8;hunter.stun=2;
  assert.deepEqual(positions(),ready);assert.equal(find('hunterC').e.value,'8秒');
  assert.ok(!find('hunterC').e.swap,'冷却时不提示补箭');
  // 单侧状态超过一行，折叠剩余项后整行仍应居中。
  size(600,340,34);v=HUD.vitals;hunter.shield=0;
  G.marks=Array.from({length:7},()=>({id:hunter.id,n:'点名',t:3,dur:5}));
  positions();const crowded=HUD.stHit.filter(h=>!h.half);
  assert.ok(crowded.some(h=>h.list?.some(e=>e.mark)),'放不下的点名折叠保留');
  centered(crowded,v);
  console.log('通过 · 橙装状态条：'+seen+'/24 件已登记 hud 并逐件读过，双橙居中，窄屏点击，减益不丢，贯日和折返位置稳定');
  return out
}
const src=fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1];
const env={canvas:createCanvas,Path2D,console,assert,window:{addEventListener(){}},setInterval(){},navigator:{connection:{saveData:false}},document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}},createElement(){return createCanvas(1,1)}}};
new Script(src.replace('/* party05-end */',()=> 'globalThis.preview=('+checkOrangeStates.toString()+')();'),{filename:'orange-test'}).runInNewContext(env,{timeout:60000});
if(process.argv[3])fs.writeFileSync(process.argv[3],env.preview.toBuffer('image/png'));
