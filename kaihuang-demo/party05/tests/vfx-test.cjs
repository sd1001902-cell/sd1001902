'use strict';
// Node.js 22+，与 battle-test.cjs --art 共用 @napi-rs/canvas。
// 仅加载可信的本地构建。用法  node tests/vfx-test.cjs [index.html]
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {Script}=require('node:vm');
const {createCanvas,Path2D}=require('@napi-rs/canvas');

function exercise(){
  let checks=0;
  function check(ok,tag){checks++;if(!ok)throw Error(tag)}
  function near(v,w,tag,eps=1e-4){check(Math.abs(v-w)<eps,tag+' '+v+' ≠ '+w)}
  function match(pt,want,tag,eps){want.forEach((v,i)=>near(pt[i],v,tag+'['+i+']',eps))}
  // 独立算屏幕坐标，验证镜头位移、纵深、震屏与缩放都只加一次。
  const screen=([x,y,z])=>[LW/2+CAM.sx+(x-CAM.x)*VIEW.z,LH/2+CAM.sy+((y-CAM.y)*KY-z)*VIEW.z];
  const al=.375;
  CH=newChar('seal','human','mage','试演');CH.lv=LV_CAP;lvLearn(CH);
  SAVE.chars=[CH];SAVE.cur=0;SAVE.set.impact=1;
  G=newDungeon(charStats(CH),'ruins',991,{});
    khLeaveAtlas();G.tw=G.tk=null;Object.assign(SCENE,{kind:'five',key:'',g:{},props:[],lim:{x0:-2000,x1:2000,y0:-2000,y1:2000}});      // 只看特效，不要地形
  const u=G.player;
  G.bar=CH.bar;G.units=[u];
  const b=G.boss=mkMob(G,'jiuying',LV_CAP,86,-48);
  b.combat=true;u.target=b.id;
  u.x=u.px=-123;u.y=u.py=65;u.face=0;
  G.ev.length=0;SCREEN='play';PXS=2;CSSW=LW;CSSH=LH;
  CV=canvas(LW*PXS,LH*PXS);CX=CV.getContext('2d');
  initGlow();bakeVignette();hudLayout();afterStage();hudMeta();
  NOW=1.32;FDT=0;render(G,1);VIEW.z=.64;FX.shake=4;FX.wave=.3;CAM.x=-43;CAM.y=-55;
  const sounds=[];sfx=name=>sounds.push(name);

  // 记录真实绘制坐标，冻结帧时间以免粒子在发射帧已经飘走。
  const arcs=[],arc=CX.arc.bind(CX);
  CX.arc=(x,y,r,...args)=>{arcs.push([x,y,r]);return arc(x,y,r,...args)};
  function frame(progress=al){arcs.length=FX.parts.length=0;render(G,progress)}
  function trail(c,r,radius){
    const p=FX.parts.find(f=>f.c===c&&f.r===r);
    check(p,c+' 缺少尾迹');
    const pos=screen([p.x,p.y,p.z]);
    check(arcs.some(([x,y,k])=>Math.abs(k-radius*VIEW.z)<.001&&Math.hypot(x-pos[0],y-pos[1])<.01),c+' 尾迹与弹体脱节');
    return pos;
  }
  frame();
  check(Math.abs(CAM.sx)>.1&&Math.abs(CAM.sy)>.1&&VIEW.z<.75,'未进入缩放震屏场景');
  const foot=khFxAnchor(u,al,36,true);
  near(foot[2],36,'步行施法高度');
  check(foot[0]<u.x,'法师左手发射点');
  // 打怪时人已经下马。骑姿的出手点只在纵马追无头骑士时用得上，这里借脱战状态量一次
  const war=[G.calm,G.seal,G.boss?.combat,u.combat];G.calm=9;G.seal=0;if(G.boss)G.boss.combat=false;u.combat=false;
  G.khRide='horse';frame();
  const r=rs(u),launch=khFxAnchor(u,1,36,true);
  check(r.rise>0&&r.seatScale>0&&Number.isFinite(r.seatX),'骑姿挂点缺失');
  near(launch[2],36*r.seatScale+r.rise/VIEW.z,'骑姿施法高度');
  near(launch[0]-u.x,r.seatX/VIEW.z+(foot[0]-u.x)*r.seatScale,'鞍座横移');
  khBodySkill(G,u,'m_bolt',b);drainEvents(G);
  const p=G.proj.find(v=>v.k==='fire');
  check(p,'炎弹未发射');match(khFxShot(G,p,0),launch,'炎弹出手');
  const pin=khFxLink(b),floor=Object.freeze([b.x-65,b.y,0]),original=floor.slice();
  const meteor={k:'meteor',x:floor[0],y:floor[1],t:.2,s:u.id,tid:b.id};
  G.proj.push(meteor);addProj(G,b,u,'vbolt',640,{});
  u.x+=35;u.y-=16;b.x+=25;b.y-=35;u.target=0;
  p.x=b.x;p.y=b.y;
  const before=JSON.stringify(G.proj);
  match(khFxShot(G,p,0),launch,'移动后发射点固定');
  match(khFxShot(G,p,1),[b.x,b.y,uz(b)],'切换目标后仍命中原目标');
  const hit=[b.px+25*al,b.py-35*al,uz(b)];
  match(khFxEndpoint(G,pin,al),hit,'移动目标插值');
  match(khFxEndpoint(G,floor,al),original,'地面端点必须固定');
  match(khFxEndpoint({byId:{}},pin,1),hit,'离场保留末帧');
  const shot=khFxShot(G,p,al),v=screen(shot),w=screen(hit);
  near(shot[3],Math.atan2(w[1]-v[1],w[0]-v[0]),'投射方向');
  frame();
  match(trail('fire',6.5,4.2),v,'炎弹飞行位置');
  trail('violet',5,3.6);
  match(trail('fire',10,9),screen([floor[0]+24,floor[1],120]),'陨石落点不能跟着怪物移动');
  check(before===JSON.stringify(G.proj),'绘制改写弹道');

  G.proj.length=0;u.target=b.id;u.t2=1;u.px=u.x;u.py=u.y;
  tal2Do(G,u,'m_phoenix',b,1);u.t2s.phx.acc=.001;tal2Tick(G,u,TICK);
  check(G.proj.some(a=>a.t2bird),'朱雀未发射');
  let bird;
  const phoenix=drawPhoenix;
  drawPhoenix=(c,x,y,...args)=>{bird=[x,y];return phoenix(c,x,y,...args)};
  frame(0);check(bird,'朱雀未绘制');match(trail('fire',6.5,4.2),bird,'朱雀吐火',.1);
  drawPhoenix=phoenix;u.t2s.phx=null;G.proj.length=0;

  // 单位数组顺序故意与命中顺序不同。事件消费前改选，随后让中间目标移动。
  const mobs=[160,38,101,2].map(x=>mkMob(G,'bibi',LV_CAP,x,110));
  const order=[mobs[3],mobs[1],mobs[2],mobs[0]];
  for(const e of mobs){e.combat=true;e.hp=e.hpMax=1e6}
  G.ev.length=FX.beams.length=0;
  khBodySkill(G,u,'m_chain',order[0]);
  const damage=G.ev.filter(e=>e.k==='dmg'&&e.s===u.id).map(e=>e.t);
  check(damage.join()===order.map(e=>e.id).join(),'连环电实际命中顺序异常');
  u.target=b.id;drainEvents(G);
  check(FX.beams.length===order.length,'连环电缺少跳跃或产生重复连线');
  order[1].x+=32;order[1].y+=17;frame();
  for(const [i,line] of FX.beams.entries()){
    const prev=i?order[i-1]:u;
    match(line.a,khFxAnchor(prev,al,36,!i),'连环电起点 '+i);
    match(line.b,khFxAnchor(order[i],al),'连环电终点 '+i);
  }
  FX.beams.length=G.ev.length=sounds.length=0;
  mech2Abil(G,b,{a:b.def.abil.find(a=>a.k==='chain')},u);drainEvents(G);
  check(sounds.includes('alarm')&&FX.banner?.s.includes('九首连啼'),'九首连啼预警丢失');
  check(!FX.beams.length,'首领预警错画成连环电');

  // 用实际画布矩阵检查强化与脉冲的中心，不能重复叠加 DPR 或镜头。
  const flare=khHeroFlare,pulse=khProcPulse,fill=CX.fill.bind(CX);
  let active=false,filled=0,centers=[],pulses=[],inside=false;
  const center=()=>{const m=CX.getTransform();return [m.e/PXS,m.f/PXS]};
  khHeroFlare=(...args)=>{active=true;try{return flare(...args)}finally{active=false}};
  khProcPulse=(...args)=>{centers.push(center());inside=true;try{return pulse(...args)}finally{inside=false}};
  CX.fill=(...args)=>{if(active)filled++;return fill(...args)};
  CX.arc=(...args)=>{if(inside)pulses.push(center());return arc(...args)};
  function glow(enabled,flash){
    filled=centers.length=pulses.length=0;frame();
    check(!!filled===enabled&&centers.length===+enabled,'强化光环显示状态异常');
    check(!!pulses.length===flash,'强化脉冲状态异常');
    const at=screen([lerp(u.px,u.x,al),lerp(u.py,u.y,al),0]);
    at[0]+=r.rise?r.seatX:0;at[1]-=(r.rise||0)+34*VIEW.z*(r.rise?r.seatScale:1);
    for(const pt of [...centers,...pulses])match(pt,at,'强化偏离角色',.005);
  }
  u.flags.khBranch=1;u.flags.khInvest=10;u.sk=['m_pyro','m_bolt'];
  const first=khOffer(G,u,{id:'m_pyro'}),second=khOffer(G,u,{id:'m_bolt'});
  check(first&&second&&khProcCurrent(G)===second,'未同时保留两个强化');
  u.x-=41;u.y+=17;glow(true,true);
  CAM.x+=66;CAM.y-=23;VIEW.z=.81;G.khRide='';[G.calm,G.seal]=war;if(G.boss)G.boss.combat=war[2];u.combat=war[3];glow(true,true);
  SAVE.set.impact=0;glow(false,false);
  SAVE.set.impact=1;FX.low=true;glow(true,false);FX.low=false;
  khProcTake(G,u,second);check(khProcCurrent(G)===first,'消耗后应恢复另一项强化');
  glow(true,false); // 不能将第二个强化的脉冲挪给第一个
  khProcTake(G,u,first);glow(false,false);
  for(const [id,flag,e] of [['m_ring','t_firering','firering'],['p_prayer','t_hexflame','hexflame'],['pl_ground','t_holyspring','spring']]){
    G.ev.length=0; FX.rings.length=0; u.flags[flag]=1;
    G.ev.push({k:'t2',e,u:u.id,x:u.x+128,y:u.y+15},{k:'sk',id,u:u.id,t:0});
    drainEvents(G);
    check(FX.rings.length===1 && FX.rings[0].x===u.x+128 && FX.rings[0].y===u.y+15,e+' 应只画实际落点');
    delete u.flags[flag];
  }
  FX.rings.length=0;G.ev.push({k:'sk',id:'m_ring',u:u.id,t:0});drainEvents(G);
  check(FX.rings.length===1&&FX.rings[0].x===u.x,'原版霜环仍在脚下');
  // 每个流派用实际角色装上第八键，核对实绘、激活挂点、天赋预览与冷却。
  const plates=new Set();
  for(const cls of CLS_LIST)for(let ti=0;ti<3;ti++){
    CH=newChar('seal','human',cls,'试演');CH.lv=LV_CAP;lvLearn(CH);
    for(const talent of TREE[cls][ti].t)while(talCan(CH,talent.id))talAdd(CH,talent.id);
    G=newDungeon(charStats(CH),'ruins',991,{});
    khLeaveAtlas();G.tw=G.tk=null;Object.assign(SCENE,{kind:'five',key:'',g:{},props:[],lim:{x0:-2000,x1:2000,y0:-2000,y1:2000}});      // 只看特效，不要地形
    const p=G.player,id=p.sk[SK_SLOTS],sk=SK[id];
    check(sk?.burst && sk.ti===ti && id===khBurstId(CH,ti),cls+' 主修爆发不对应');
    check(ICO.has(sk.ic) && !plates.has(sk.ic),id+' 图标缺失或重复');plates.add(sk.ic);
    check(khBurstPreview(ti).includes(sk.d),id+' 天赋预览不符');
    const paint=()=>{
      const cv=canvas(144,144),c=cv.getContext('2d');
      c.scale(2,2);c.translate(36-HUD.buff.x,36-HUD.buff.y);khBurstDial(c,G,NOW);
      return cv.toBuffer('image/png');
    };
    const ready=paint(),at=khFxAnchor(p,1,66);
    G.ev.length=FX.rings.length=FX.texts.length=0;
    check(castSk(G,p,id,true)==='ok',id+' 未开启');
    drainEvents(G);
    const title=FX.texts.find(q=>q.s===sk.n);
    check(!!title,id+' 激活提示缺失');
    match([title.x,title.y,title.z],at,id+' 激活提示偏移');
    G.t=4.5;p.cds[id]=sk.cd-G.t;const running=paint();
    G.t=sk.dur+1;p.cds[id]=sk.cd-G.t;const cooling=paint();
    check(!ready.equals(running)&&!ready.equals(cooling)&&!running.equals(cooling),id+' 三种按钮状态相同');
    if(id==='m_ignite'){
      const target=G.units.find(q=>q.team===1);
      khIgniteAdd(target,p,250);
      check(stCollect(G,target,'tg').some(e=>e.ic===sk.ic&&e.d.includes('100')),'点燃余量未显示');
    }
  }
  check(plates.size===18,'未覆盖全部爆发图标');
  return checks;
}

function main(file){
  const raw=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
  assert(raw,'找不到 05 版程序');
  let seed=151;
  const math=Object.create(Math);
  math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const env={
    Math:math,Date:class extends Date{static now(){return 1788015100000}},
    canvas:createCanvas,Path2D,window:{addEventListener(){}},setInterval(){},
    document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}},createElement(tag){assert.equal(tag,'canvas');return createCanvas(1,1)}}
  };
  const js=raw.replace('/* party05-end */',()=> 'globalThis.test='+exercise.toString()+';');
  new Script(js+'\nglobalThis.checks=test();',{filename:file}).runInNewContext(env,{timeout:30000});
  console.log('PASS 战斗特效 · 炎弹、紫弹、陨石、朱雀、连环电、首领预警、骑乘、多重强化和 18 流派爆发，共 '+env.checks+' 项断言');
}
try{main(process.argv[2]||'index.html')}catch(error){console.error(error.stack);process.exitCode=1}
