'use strict';
// node tests/mate-card-test.cjs index.html。野外 AI 的头像框：点人、邀请、不能邀请、离队、查看、搭话、切图清理，全程不暂停、不动存档结构。
const sandbox=require('./world-sandbox.cjs');
async function suite({fac}){
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;localStorage.setItem('kh_party05_tut_field','1');
  const ch=newChar(fac,FAC[fac].races[0],'warrior','点人测试');assert(addChar(ch));ch.lv=12;
  eachSkillBar(ch,lvLearn);
  const step=(n=1)=>{for(let i=0;i<n;i++){NOW+=TICK;tickG(G);metaEvents();if(G)G.ev.length=0}MateCard.frame(NOW*1000)};
  const notes=[],say=toast;toast=(s,k)=>{notes.push(String(s));say(s,k)};
  const last=()=>notes.at(-1)||'',popups=[];popup=(title,body,buttons)=>{popups.push({title,buttons});uiShow('pop')};
  const people=()=>G.units.map(u=>u.pineActor).filter(h=>h?.villager);
  const beside=h=>{const d=G.pine,q=DT.snap(d.zone,h.x+30,h.y+8);G.player.x=G.player.px=q.x*d.K;G.player.y=G.player.py=q.y*d.KY;d.p.x=q.x;d.p.y=q.y;CAM.x=G.player.x;CAM.y=G.player.y;h.travel.hush=d.t+30};
  // 走真正的点地入口，坐标从画面换算
  const touch=(x,y)=>MateCard.tap(()=>PineField.tap(G,{x,y},true));
  const onto=h=>{const [x,y]=W2S(h.u.x,h.u.y);return touch(x,y-26*VIEW.z)};
  const fresh=()=>{assert.equal(PAUSED,false,'不能暂停');assert.equal(SCREEN,'play')};

  for(const zone of ['waste',fac==='seal'?'bell':'sun']){
    South.enter(zone);step(3);
    const d=G.pine,crew=people();assert.equal(crew.length,4,zone);
    let h=crew.find(h=>h.cls==='priest')||crew[0],other=crew.find(a=>a!==h);
    beside(h);step();onto(h);
    assert.equal(MateCard.who?.id,h,zone+' 点人没有出头像框');assert.equal(MateCard.info,false);assert.equal(popups.length,0,'不该弹大窗');fresh();
    // 时间照走
    const t=G.t;step(6);assert(G.t>t);assert(MateCard.who);
    // 查看、收起
    MateCard.act('see');assert(MateCard.info);fresh();
    const rows=Object.fromEntries(MateCard.who.rows());
    assert.equal(rows['击败敌人'],h.ch.kills);assert(rows['正在']&&rows['经验'].includes('/'));assert(MateCard.who.gear().every(id=>ITEM[id]));
    // 搭话：换着说，停在原地
    const lines=new Set(),x=h.x,y=h.y;
    for(let i=0;i<8;i++){MateCard.act('talk');assert(MateCard.said&&!/undefined|NaN/.test(MateCard.said),MateCard.said);lines.add(MateCard.said);step(3)}
    assert(lines.size>=3&&lines.has(h.travel.def.line),[...lines].join('/'));assert(Math.hypot(h.x-x,h.y-y)<1,'说话时要停住');
    // 战斗中不能邀请：按钮灰着，点了说原因
    G.player.pineActor.until=d.t+3;assert(MateCard.who.why());MateCard.act('join');
    assert(!h.ally&&G.party.length===1);assert.equal(last(),'等待双方脱战再邀请');
    G.player.pineActor.until=0;assert.equal(MateCard.who.why(),'');
    // 不同阵营
    const real=h.fac;h.fac=real==='seal'?'star':'seal';assert(MateCard.who.why());MateCard.act('join');
    assert(!h.ally);assert.equal(last(),'仅限同阵营同行');h.fac=real;
    // 邀请、改邀、离队
    MateCard.act('join');assert(h.ally&&G.party.includes(h.u)&&MateCard.who.mate());assert(last().includes(h.name));fresh();
    G.pine.friends.menu();assert.equal(popups.length,1);assert(!MateCard.visible(),'开着窗口时先藏起来');
    const at=popups.pop().buttons.find(b=>b.t===other.name);assert(at,'名单里要有名字');at.fn();
    assert.equal(MateCard.who.id,other);assert(MateCard.info);fresh();assert.equal(MateCard.who.label(),'改与'+other.name+'同行');
    if(!MateCard.who.why()){MateCard.act('join');assert(other.ally&&!h.ally&&G.party.length===2);MateCard.act('join');assert(!other.ally&&G.party.length===1);assert(last().includes('已离队'))}
    // 对方阵亡：点不到，已经开着的收起
    beside(h);step();onto(h);assert.equal(MateCard.who.id,h);h.u.hp=0;h.u.alive=false;MateCard.frame(1e9);assert.equal(MateCard.who,null,'阵亡离场要收起');
    h.u.alive=true;h.u.hp=h.u.hpMax;
    // 点空地收起，路照走
    beside(h);step();onto(h);assert(MateCard.who);const [px,py]=W2S(G.player.x,G.player.y);
    for(const [dx,dy] of [[90,50],[-90,60],[120,-20],[0,90],[-140,-10]]){touch(px+dx,py+dy);if(!MateCard.who)break}
    assert.equal(MateCard.who,null,'点空地要收起');assert(G.pine.trip||zone!=='waste');d.stop();
    // 打开全屏界面藏起来，回来还在
    beside(h);step();onto(h);assert(MateCard.visible());uiShow('menu');assert(!MateCard.visible());MateCard.frame(1e9);assert.equal(MateCard.who?.id,h);uiShow('');assert(MateCard.visible());
    // 存档里不多东西
    d.save();const keep=d.state[zone+'Friends'][h.cls];assert(keep&&!('hush' in keep)&&!('said' in keep));
    // 切图清掉节点和引用
    assert(MateCard.node);South.enter(zone==='waste'?'pine':'waste');assert.equal(MateCard.who,null);assert.equal(MateCard.node,null)
  }
  // 青岚泽：人物本身能点，按钮接原来的同伴
  await QL.enter('bridge');assert(G.ql);
  const n=G.npcs.find(a=>a.recruit),name=n.n.split(' · ')[0];
  const go=()=>{const m=G.npcs.find(a=>a.id===n.id),q=QGeo.snap(m.x-50,m.y+30);G.player.x=G.player.px=q.x;G.player.y=G.player.py=q.y;CAM.x=q.x;CAM.y=q.y;return m};
  let m=go(),[x,y]=W2S(m.x,m.y);
  assert(QMates.meet({x,y:y-30}));assert.equal(MateCard.who.name,name);fresh();for(let i=0;i<4;i++){MateCard.act('talk');assert(!/undefined/.test(MateCard.said))}
  MateCard.frame(1e9);assert(MateCard.who,'青岚泽逐帧不能出错');
  assert(!MateCard.who.lv&&!MateCard.who.gear,'没有的数据不写');
  MateCard.act('join');assert(QL.state.mates&&QL.state.mateClass===m.recruit&&G.ql.ally);assert.equal(MateCard.who?.name,name,'换同伴后头像框接着用');assert(MateCard.who.mate());
  MateCard.act('join');assert(!QL.state.mates&&!G.ql.ally);assert(last().includes('已离队'));
  MateCard.close();go();QL.status();const btn=HUD.ctxOn;
  if(btn?.s.startsWith('邀请 · ')){btn.fn();assert(MateCard.info);fresh()}
  assert.equal(popups.length,0);toTitle();MateCard.frame(1e9);assert.equal(MateCard.node,null);
  console.log(FAC[fac].n,'头像框通过')
}
(async()=>{for(const fac of ['seal','star'])await sandbox(suite,{fac})})().catch(e=>{console.error(e.stack);process.exitCode=1});
