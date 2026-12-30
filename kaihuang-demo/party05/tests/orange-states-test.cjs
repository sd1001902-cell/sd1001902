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
    khLeaveAtlas();G.tw=G.tk=null;Object.assign(SCENE,{kind:'five',key:'',g:{},props:[],lim:{x0:-2000,x1:2000,y0:-2000,y1:2000}});      // 只看特效，不要地形
    const p=G.player;G.bar=CH.bar;G.units=[p];G.party=[p];G.led=ledNew();
    const b=G.boss=mkMob(G,'jiuying',LV_CAP,145,18);b.combat=true;b.hp=b.hpMax=1e8;p.target=b.id;
    p.x=p.px=-148;p.y=p.py=40;p.face=0;G.byId={[p.id]:p,[b.id]:b};
    G.ev.length=0;G.t=15;G.state='play';G.pull=true;NOW=1.32;FDT=0;HUD.stTip=null;HUD.stF=-1;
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
  /* ---------- 冰法只留寒髓，瞬步不占格，时空生效时可点图标看说明 ---------- */
  const bars=()=>HUD.stHit.filter(h=>h.half),find=k=>HUD.stHit.find(h=>h.e.k===k);
  const positions=p=>{
    NOW+=.05;const v=HUD.vitals;stRowMe(ctx,G,p,v.x,v.y-2,v.w);
    return bars().map(h=>[h.e.k,h.x,h.y,h.half])
  };
  const centered=(hits,v)=>{
    assert.ok(hits.length);
    const left=Math.min(...hits.map(h=>h.x-(h.half||h.r))),right=Math.max(...hits.map(h=>h.x+(h.half||h.r)));
    assert.ok(Math.abs((left+right)/2-(v.x+v.w/2))<=1,'状态行与自己的血条共用中线');
  };
  const {p,b}=stage('mage',1);
  size(844,390,47);CV=canvas(LW*PXS,LH*PXS);CX=CV.getContext('2d');bakeVignette();afterStage();hudMeta();VIEW.z=.96;CAM.x=-27;CAM.y=-40;
  G.zones=[{s:b.id,kind:'circle',x:-30,y:89,dur:2,t:.73,r:86}];
  khOrState(p).n=7;
  render(G,.5);CX.setTransform(PXS,0,0,PXS,0,0);drawHud(CX,G);
  assert.deepEqual(bars().map(h=>h.e.k),['khOr:mage1']);assert.ok(!find('khOr:mageC'));
  const out=CV,start=positions(p);centered(bars(),HUD.vitals);
  p.cds.m_blink=5;
  assert.deepEqual(positions(p),start);assert.ok(!find('khOr:mageC'));
  KH_ORX.mageC.after(G,p,khOrCState(p),'m_blink');assert.deepEqual(positions(p),start);
  for(const common of [false,true]){
    const row=khOrStatus(G,p,common),hit=find(row.k);
    assert.ok(hit&&!!hit.half===!common);assert.equal(hit.e.value,row.value);
    assert.ok(statusTap({x:hit.x-(hit.half?32:0),y:hit.y}));
    assert.equal(HUD.stTip.k,hit.e.k);drawStatusTip(CX,G);assert.ok(HUD.stTipBox);HUD.stTip=null
  }
  assert.equal(find('khOr:mageC').e.label,'时空');
  G.t=p.khOrC.until+.01;
  assert.deepEqual(positions(p),start);assert.ok(!find('khOr:mageC'));
  for(const kind of ['arena','bg'])for(const common of [false,true])assert.equal(khOrStatus({...G,kind},p,common),undefined);
  delete p.flags.khOrange;assert.equal(khOrStatus(G,p),undefined);assert.deepEqual(positions(p),[]);
  /* ---------- 雷法的充能和雷球同一行。窄屏仍能查看雷球，增减益和点名不丢 ---------- */
  const {p:storm}=stage('mage',2);
  storm.stun=2;storm.stk={id:'charge',n:2,t:3};khOrState(storm).n=1;
  for(const [w,h,safe,two] of [[844,390,47,true],[667,375,0,true],[600,340,34,true],[600,340,38,false],[1180,820,0,true]]){
    size(w,h,safe);const v=HUD.vitals;positions(storm);
    const row=bars(),core=find('khMain');
    assert.deepEqual(row.map(a=>a.e.label),two?['充能','雷球']:['充能'],w+' 宽的屏幕');
    assert.equal(row[0],core,'主修排在最左');assert.equal(core.e.value,'2/'+t2charge(storm));
    assert.ok(core.x-core.half>HUD.joy.x+HUD.joy.r);
    for(const a of row)assert.ok(a.x+a.half<HUD.pot.x-HUD.pot.r);
    if(two){
      assert.equal(row[1].y,core.y,'充能不另占一排');assert.ok(row[1].x-row[1].half>=core.x+core.half)
    }else assert.ok(HUD.stHit.some(h=>h.e.k==='khOr:mage2'||h.list?.some(e=>e.k==='khOr:mage2')),'放不下的雷球缩成图标，还点得到');
    assert.ok(find('stun'),'减益不丢');
    const icons=HUD.stHit.filter(h=>!h.half);
    centered(row,v);centered(icons,v);
    for(const hit of icons)for(const a of row)assert.ok(a.y-hit.y>=22,'图标应在核心格上方独立一行');
    for(const hit of HUD.stHit){
      assert.ok(hit.y-hit.r>HUD.ctx.y+HUD.ctx.h+6,'状态点击区侵入开怪键');
      assert.ok(statusTap(hit));assert.equal(HUD.stTip.k,hit.e.k,'点到相邻状态');HUD.stTip=null;
    }
  }
  /* ---------- 一阶贯日和折返冷却不占格，补箭窗口仍可点开 ---------- */
  const {p:hunter,b:target}=stage('hunter',0);
  size(870,400,54);
  const ready=positions(hunter);
  assert.deepEqual(ready,[]);assert.ok(!find('khOr:hunter0')&&!find('khOr:hunterC'));
  assert.ok(!khOrStatus(G,hunter,true).swap,'就绪时还不能补箭');
  hunter.shield=100;hunter.shieldT=2;hunter.cds.h_focus=5;
  hunter.khOrC={...khOrFresh('hunterC',1),at:G.t-.5,until:G.t+1.3,tid:target.id};
  assert.deepEqual(positions(hunter),ready);assert.ok(!find('khOr:hunter0'));
  const back=find('khOr:hunterC');assert.ok(back&&!back.half&&back.e.swap,'补箭窗口亮起');
  assert.equal(back.e.value,'1.3秒');assert.ok(statusTap(back));assert.equal(HUD.stTip.k,back.e.k);HUD.stTip=null;
  hunter.khOrC.rest=G.t+8;hunter.stun=2;
  assert.deepEqual(positions(hunter),ready);assert.ok(!find('khOr:hunterC'),'冷却时不提示补箭');
  const rest=khOrStatus(G,hunter,true);assert.equal(rest.value,'8秒');assert.ok(!rest.swap);
  // 单侧状态超过一行，折叠剩余项后整行仍应居中。
  size(600,340,34);hunter.shield=0;
  G.marks=Array.from({length:7},()=>({id:hunter.id,n:'点名',t:3,dur:5}));
  positions(hunter);const crowded=HUD.stHit.filter(h=>!h.half);
  assert.ok(crowded.some(h=>h.list?.some(e=>e.mark)),'放不下的点名折叠保留');
  centered(crowded,HUD.vitals);
  const {p:archer}=stage('hunter',0,2);
  size(870,400,54);khOrState(archer).n=2;positions(archer);
  assert.deepEqual(bars().map(h=>h.e.label),['连羽']);centered(bars(),HUD.vitals);
  console.log('通过 · 橙装状态栏：'+seen+'/24 件逐件读取，充能雷球同排，窄屏点击、时空和折返窗口、点名溢出、连羽');
  return out
}
const src=fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1];
const env={canvas:createCanvas,Path2D,console,assert,window:{addEventListener(){}},setInterval(){},navigator:{connection:{saveData:false}},document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}},createElement(){return createCanvas(1,1)}}};
new Script(src.replace('/* party05-end */',()=> 'globalThis.preview=('+checkOrangeStates.toString()+')();'),{filename:'orange-test'}).runInNewContext(env,{timeout:60000});
if(process.argv[3])fs.writeFileSync(process.argv[3],env.preview.toBuffer('image/png'));
