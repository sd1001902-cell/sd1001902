'use strict';
// node tests/orange2-paladin-test.cjs [index.html]
// 圣骑士的圣誓护腕、金乌之卵、金甲神将令和通用的曙光行者：文字里的数字、一二三阶、一次出手只算一次、清进度、队友、竞技场、自动出招、免死冷却。只用临时角色。
const {readFileSync}=require('node:fs'),{Script}=require('node:vm');
const assert=require('node:assert/strict');
function exercise(){
  SND_ON=false;loadGame();
  const near=(a,b,why,e=1e-6)=>assert.ok(Math.abs(a-b)<=e,why+'：'+a+' 应为 '+b);
  const words=(key,tier)=>KH_ORANGE_UP[khOrKeyId(key)][tier-1].d;
  // 期望的数都从物品文字里取，文字和代码对不上就会失败
  const num=(key,tier,re)=>{const m=words(key,tier).match(re);assert.ok(m,key+' '+tier+' 阶的文字里没有 '+re);return +m[1]};
  const pulses=(g,kind)=>g.ev.filter(e=>e.k==='khOr'&&e.kind===kind);
  mobAI=()=>{};      // 木桩不动、不还手

  function paladin(ti,name='骑士'){
    const ch=newChar('seal','human','paladin',name+ti);ch.lv=40;lvLearn(ch);
    for(const tree of botTrees('paladin',ti))for(const t of TREE.paladin[tree].t)for(let i=0;i<t.max;i++)if(!talAdd(ch,t.id))break;
    assert.ok(khMainSet(ch,ti));
    return ch
  }
  const sheets=[0,1,2].map(ti=>charStats(paladin(ti)));
  const sheet=(ti,core=0,com=0)=>{
    const flags={...sheets[ti].flags};
    if(core){flags.khOrange='paladin'+ti;flags.khOrT=core}
    if(com){flags.khOrCom='paladin';flags.khOrComT=com}
    return {...sheets[ti],flags}
  };
  // 不暴击、不普攻、不回蓝，只看要量的那一下。at 是每只敌人的坐标
  function scene(ti,core=0,com=0,{at=[[60,0]],kind='field',auto=false}={}){
    const g=baseG(kind,45119,{auto});g.khBasic=false;g.calm=0;g.pull=true;g.rnd=()=>.999;g.led=ledNew();
    const u=mkHero(g,sheet(ti,core,com),0,0,true);u.resRegen=0;
    const es=at.map(([x,y],i)=>{const e=mkMob(g,'t_fei',40,x,y,{face:0});e.combat=true;e.hp=e.hpMax=1e8;e.kind=i?'mob':'boss';e.abil=[];return e});
    g.boss=es[0];u.target=es[0]?.id||0;
    const S={g,u,es,b:es[0],
      go(sec){for(let i=Math.round(sec/TICK);i-->0;){for(const p of g.party)p.autoT=99;g.calm=0;tickG(g)}},
      free(){u.gcd=0;u.cast=null;u.queue=null;u.res=u.resMax;for(const id of u.sk)if(id&&!SK[id].burst)u.cds[id]=0},
      fire(id,t=es[0],who=u){releaseSkill(g,who,id,t,false)},
      // 场上再来一个电脑队友
      join(ti,core,x=0,y=0){const v=mkHero(g,{...sheet(ti,core),sk:sheets[ti].sk.slice()},x,y,false);v.resRegen=0;return v},
      booked:(who,k,h)=>g.led.m[who.id]?.[h?'h':'d'][k]||0};
    G=g;u.autoT=99;khOrTick(g);
    return S
  }
  const loss=(e,fn)=>{const was=e.hp;fn();return was-e.hp};

  /* ---------- 穿在身上就有标记 ---------- */
  {
    const ch=paladin(2),core=ITEM[khOrangeId('paladin',2)],com=ITEM[khOrangeComId('paladin')];
    assert.notEqual(core.slot,com.slot);
    ch.eq[core.slot]=core.id;ch.eq[com.slot]=com.id;
    const f=charStats(ch).flags;
    assert.deepEqual([f.khOrange,f.khOrT,f.khOrCom,f.khOrComT],['paladin2',1,'paladin',1]);
    for(const key of ['paladin0','paladin1','paladin2','paladinC'])assert.equal(typeof KH_ORX[key].hud,'function',key+' 没有状态条');
  }

  /* ---------- 守誓 · 圣誓护腕 ---------- */
  const cut=num('paladin0',1,/缩短 ([\d.]+) 秒/),hops=[num('paladin0',1,/在 (\d+) 个敌人/)];
  hops[2]=hops[1]=hops[0]+num('paladin0',2,/多弹 (\d+) 个/);
  const heavy=1+num('paladin0',2,/提高 ([\d.]+)%/)/100;
  {
    // 几次裁决让制裁就绪。本来就好着时先记着，放掉以后下一次裁决补上
    const need=num('paladin0',1,/每打出 (\d+) 次裁决/),S=scene(0,1),{u}=S;
    u.cds.pl_hammer=9;for(let i=1;i<need;i++)S.fire('pl_strike');
    assert.equal(u.cds.pl_hammer,9,'差一次不给');S.fire('pl_strike');assert.equal(u.cds.pl_hammer,0,'攒够就绪');
    for(let i=0;i<need+3;i++)S.fire('pl_strike');
    S.fire('pl_hammer');u.cds.pl_hammer=9;S.fire('pl_strike');assert.equal(u.cds.pl_hammer,0,'多攒的不白攒');
    u.cds.pl_hammer=9;S.fire('pl_strike');assert.equal(u.cds.pl_hammer,9,'用掉以后重新数');
    const N=scene(0,0);N.u.cds.pl_hammer=9;for(let i=0;i<need*2;i++)N.fire('pl_strike');assert.equal(N.u.cds.pl_hammer,9,'不穿没有');
  }
  // 一条线排七只，相隔 100 码：主目标先挨，再一只一只往外弹
  const row=[[60,0],[160,0],[260,0],[360,0],[460,0],[560,0],[660,0]];
  const plain=(()=>{const S=scene(0,0,0,{at:row});return loss(S.b,()=>S.fire('pl_hammer'))})();
  for(const tier of [0,1,2,3]){
    const S=scene(0,tier,0,{at:row}),{g,u,es}=S,want=tier?hops[tier-1]:1,k=tier>1?heavy:1;
    for(const e of es)e.bc={id:'cast',n:'念咒',t:1,dur:3,intr:1};
    u.cds.pl_shield=36;S.fire('pl_hammer');
    const hit=es.map(e=>1e8-e.hp);
    assert.equal(hit.filter(v=>v>0).length,want,tier+' 阶打中几个');
    for(let i=0;i<want;i++)near(hit[i],plain*k,tier+' 阶第 '+(i+1)+' 个挨的伤害',2);
    assert.ok(!es[0].bc,'主目标应被打断');assert.ok(es.slice(1).every(e=>e.bc&&!(e.stun>0)),'弹跳不该打断或晕住');
    near(u.cds.pl_shield,36-(tier?cut*want:0),tier+' 阶圣盾冷却');
    assert.equal(S.booked(u,'pl_hammer'),hit[0]);assert.equal(S.booked(u,'khor_paladin_0'),hit.slice(1).reduce((a,b)=>a+b,0));
    const jump=pulses(g,'bounce');
    assert.equal(jump.length,tier?want-1:0);
    jump.forEach((e,i)=>assert.deepEqual([e.t,e.fx,e.x],[es[i+1].id,es[i].x,es[i+1].x],'光从上一个弹到下一个'));
    // 冷却不会扣成负数
    u.cds.pl_shield=1;S.fire('pl_hammer');assert.equal(u.cds.pl_shield,tier?0:1);
  }
  {
    // 弹不到：没交战的、太远的、飞着的。主目标当场倒下照样弹。没打中就不弹、不缩短
    const S=scene(0,1,0,{at:[[60,0],[90,0],[120,0],[60,320],[100,30]]}),{u,es}=S;
    es[1].combat=false;es[2].fly={};
    u.cds.pl_shield=36;S.fire('pl_hammer');
    assert.deepEqual(es.map(e=>e.hp<1e8),[true,false,false,false,true]);
    near(u.cds.pl_shield,36-2*cut,'只打中两个');
    // 弹跳按两只之间量到身边，220 码整能弹到，多一点就断
    const F=scene(0,1,0,{at:[[0,0],[0,500]]});F.es[1].y=220+F.es[1].r;F.fire('pl_hammer');assert.ok(F.es[1].hp<1e8);
    F.es[1].hp=1e8;F.es[1].y+=1;F.fire('pl_hammer');assert.equal(F.es[1].hp,1e8,'超过 220 码弹不到');
    es[0].hp=1;S.fire('pl_hammer');assert.ok(!es[0].alive);near(u.cds.pl_shield,36-4*cut,'主目标倒下照样弹');
    es[4].down=5;const was=es[4].hp;S.fire('pl_hammer',es[4]);
    assert.equal(es[4].hp,was);near(u.cds.pl_shield,36-4*cut,'没打中不该缩短');
  }
  {
    // 弹跳不带动套装，也不再触发橙装自己
    const S=scene(0,2,0,{at:row}),{u}=S;let direct=0,suit=0;
    const hit=KH_ORX.paladin0.hit,old=khSuHit;
    KH_ORX.paladin0.hit=function(){direct++;return hit.apply(this,arguments)};
    khSuHit=function(G,a,b,d,c,o){if(khV2Direct(o))suit++;return old.apply(this,arguments)};
    u.flags.khSu2=1;S.fire('pl_hammer');
    KH_ORX.paladin0.hit=hit;khSuHit=old;
    assert.deepEqual([direct,suit],[1,1]);
  }
  {
    // 三阶站在自己的灼地里再减伤。别人的灼地、圈外都不算
    const less=1-num('paladin0',3,/再降低 ([\d.]+)%/)/100;
    const taken=(tier,place)=>{
      const S=scene(0,tier),{g,u,b}=S;
      if(place)g.fz.push({id:g.nid++,k:'holy',x:place==='远处'?300:0,y:0,r:105,t:8,acc:0,dmg:0,thr:1,by:place==='别人'?b.id:u.id});
      return loss(u,()=>dealDmg(g,b,u,4000,{raw:1,nocrit:1}))};
    near(taken(3,'脚下')/taken(2,'脚下'),less,'灼地里的减伤',2e-3);
    for(const place of ['','远处','别人'])assert.equal(taken(3,place),taken(1,place),place+' 不该减伤');
  }
  // 自动出招：没有打断的活就拿制裁打伤害，要断的时候留着
  {
    const threw=(g,u)=>g.ev.some(e=>e.k==='sk'&&e.u===u.id&&e.id==='pl_hammer');
    const cast=(set,tier=1)=>{const S=scene(0,tier,0,{at:row});set?.(S);S.g.ev.length=0;botAct(S.g,S.u,S.b,S.es,true);return threw(S.g,S.u)};
    const spell={a:{k:'cast',intr:1,cd:9},t:6};
    assert.ok(cast());assert.ok(!cast(null,0),'不穿这件不该改打法');
    assert.ok(!cast(S=>S.es[1].bc={id:'cast',t:.1,dur:3,intr:1}),'有能断的读条就留着');
    assert.ok(!cast(S=>S.es[1].abil=[spell]),'一个人时下一次读条归自己');
    assert.ok(cast(S=>S.es[1].abil=[{...spell,t:20}]),'冷却转好以后才读的不用留');
    assert.ok(cast(S=>{S.es[1].abil=[spell];for(let i=0;i<4;i++)S.fire('pl_strike')}),'裁决攒亮的那一发不用留，很快又有');
    const team=n=>S=>{S.join(2,0,0,60);S.g.castN=n;S.es[1].abil=[spell]};
    assert.ok(!cast(team(0)),'组队时单数次归玩家');assert.ok(cast(team(1)),'双数次归队友，不用留');
    assert.ok(!cast(S=>{S.join(2,0,0,60);S.g.castN=1;S.es[1].abil=[{a:{k:'chain',cd:30},t:5}]}),'连着读几声的头一声归玩家');
    // 挨着打血掉到六成就开圣盾
    const S=scene(0,1,0,{at:row});S.b.target=S.u.id;S.u.hp=S.u.hpMax*.5;botAct(S.g,S.u,S.b,S.es,true);assert.ok(hasBuff(S.u,'immune'));
    // 电脑坦克看别人手里还有没有好着的打断
    const mate=ready=>{const S=scene(2,0,0,{at:row}),t=S.join(0,1),other=S.join(2,0,0,60);t.target=S.b.id;S.es[1].abil=[spell];
      other.cds.pl_hammer=ready?0:9;S.g.ev.length=0;botAct(S.g,t,S.b,S.es,true);return {S,t,ok:threw(S.g,t)}};
    assert.ok(!mate(false).ok,'只剩自己能断就留着');
    const {S:M,t,ok}=mate(true);assert.ok(ok);assert.equal(t.kind,'bot');assert.ok(M.booked(t,'khor_paladin_0')>0);assert.equal(M.booked(M.u,'khor_paladin_0'),0);
  }

  /* ---------- 圣疗 · 金乌之卵 ---------- */
  const keep=[num('paladin1',1,/命中后 ([\d.]+) 秒/),0,num('paladin1',3,/持续 ([\d.]+) 秒/)];keep[1]=keep[0];
  const more=[1+num('paladin1',1,/提高 ([\d.]+)%/)/100,0,1+num('paladin1',3,/提高 ([\d.]+)%/)/100];more[1]=more[0];
  const reach=num('paladin1',1,/打到 (\d+) 码/),sip=num('paladin1',2,/圣疗的 (\d+)%/)/100;
  {
    // 射程：主修圣疗并穿着才有，差一点都不行
    const S=scene(1,1),{g,u,b}=S,cast=()=>{S.free();return castSk(g,u,'pl_strike',true)};
    b.x=reach+b.r;assert.equal(cast(),'ok');assert.ok(b.hp<1e8);
    b.x+=.5;assert.equal(cast(),'range');
    const N=scene(1,0);N.b.x=150;assert.equal(castSk(N.g,N.u,'pl_strike',true),'range');
    const R=scene(2,1);R.b.x=150;assert.equal(castSk(R.g,R.u,'pl_strike',true),'range');
    // 基础自动：近处照旧，远处只管续窗口
    const basic=(q,left,x)=>{q.g.khBasic=true;q.free();q.b.x=x;if(q.u.khOr)q.u.khOr.until=q.g.t+left;return khBasicReady(q.g,q.u,'pl_strike',q.b.id)};
    assert.deepEqual([basic(S,3,200),basic(S,.5,200),basic(S,3,60),basic(N,0,200)],[false,true,true,false]);
  }
  for(const tier of [1,2,3]){
    const S=scene(1,tier),{g,u}=S,v=S.join(2,0,40,60);
    const mend=(raw,periodic)=>{v.hpMax=1e6;v.hp=5e5;return ledRun(g,u,'pl_light',healU,null,[g,u,v,300,raw,periodic],0)};
    const base=mend(0),flat=mend(1),hot=mend(1,true);
    v.hp=v.hpMax;S.fire('pl_strike');
    near(u.khOr.until,g.t+keep[tier-1],tier+' 阶窗口几秒');
    assert.equal(pulses(g,'grace').length,1);
    near(mend(0)/base,more[tier-1],tier+' 阶直接治疗',5e-3);near(mend(1,true)/hot,more[tier-1],tier+' 阶持续治疗',5e-3);
    assert.equal(mend(1),flat,'照抄的治疗、药水不加');
    // 窗口里再打一次只续时间，不叠加，也不再报画面
    S.go(2);S.fire('pl_strike');near(u.khOr.until,g.t+keep[tier-1],'续窗口');near(mend(0)/base,more[tier-1],'不叠加',5e-3);assert.equal(pulses(g,'grace').length,1);
    S.go(keep[tier-1]-.1);assert.ok(mend(0)>base*1.2);S.go(.2);near(mend(0),base,'窗口关了',1);
  }
  // 二阶：裁决打中，给血线最低的人回一口。满血不回，治疗记在橙装名下，不吃窗口
  for(const tier of [1,2,3]){
    const S=scene(1,tier),{g,u}=S,a=S.join(2,0,40,60),c=S.join(0,0,60,60);
    for(const p of g.party){p.hpMax=1e6;p.hp=p.hpMax}
    S.fire('pl_strike');assert.equal(S.booked(u,'khor_paladin_1',1),0,'都满血不该回');
    a.hp=6e5;c.hp=4e5;const light=520*(1+skb(u,'pl_light','dmg'))*u.pow*u.healP*khSpecScale(g,u,'heal');
    S.fire('pl_strike');const got=c.hp-4e5;
    assert.equal(a.hp,6e5);near(got,tier>1?sip*light:0,tier+' 阶回一口',1);assert.equal(S.booked(u,'khor_paladin_1',1),got);
    // 和真放一次圣疗比，正好是文字写的几成
    if(tier>1){u.khOr.until=0;c.hp=4e5;khResetPaths(g);S.fire('pl_light',c);near(got/(c.hp-4e5),sip,'回一口和圣疗的比例',2e-3)}
    a.hp=a.hpMax;c.x=9999;c.hp=1e5;S.fire('pl_strike');assert.equal(c.hp,1e5,'太远的够不着')
  }
  {
    // 双生圣光照实际加上的量再给一份，窗口只乘一遍
    const S=scene(1,1),{g,u}=S,a=S.join(2,0,40,60),c=S.join(0,0,60,60);
    for(const p of [a,c]){p.hpMax=1e7;p.hp=5e6}a.hp=6e6;
    S.fire('pl_strike');khResetPaths(g);g.khBurst={id:'pl_beacon',owner:u.id,until:g.t+9,next:0,hits:0,sum:0};
    ledRun(g,u,'pl_light',healU,null,[g,u,a,520],0);
    near((c.hp-5e6)/(a.hp-6e6),.45,'双生圣光的比例',2e-3);
  }
  {
    // 自动出招：窗口断了先补裁决，隔着老远也补。有人不到四成血就先救人
    const cast=(set,tier=1)=>{const S=scene(1,tier),v=S.join(0,0,30,40);S.b.x=300;v.hp=v.hpMax*.7;set?.(S,v);S.g.ev.length=0;botAct(S.g,S.u,S.b,S.es,true);return [S.g.ev.filter(e=>e.k==='sk'||e.k==='cast').map(e=>e.id)[0],S]};
    assert.equal(cast()[0],'pl_strike');assert.notEqual(cast(null,0)[0],'pl_strike');
    assert.notEqual(cast(S=>{khOrState(S.u).until=S.g.t+4})[0],'pl_strike','窗口还长就先加血');
    assert.notEqual(cast((S,v)=>{v.hp=v.hpMax*.39})[0],'pl_strike','有人快不行了先救人');
    // 当前目标够不着就挑够得着的，目标不换
    const [id,S]=cast(S=>{const e=mkMob(S.g,'t_fei',40,-200,0);e.combat=true;S.es.push(e);S.b.x=900});
    assert.equal(id,'pl_strike');assert.equal(S.u.target,S.b.id);assert.ok(S.es[1].hp<S.es[1].hpMax);
    // 电脑治疗也一样，进度记在自己身上
    const T=scene(2,0),h=T.join(1,1,0,30);h.target=T.b.id;T.b.x=300;T.u.hp=T.u.hpMax*.7;
    T.g.ev.length=0;botAct(T.g,h,T.b,T.es,true);
    assert.ok(T.g.ev.some(e=>e.k==='sk'&&e.u===h.id&&e.id==='pl_strike'));assert.ok(h.khOr.until>T.g.t);assert.ok(!T.u.khOr);
  }

  /* ---------- 惩戒 · 金甲神将令 ---------- */
  const span=num('paladin2',1,/后 ([\d.]+) 秒/),pair=[1+num('paladin2',1,/提高 ([\d.]+)%/)/100,0,1+num('paladin2',3,/提高 ([\d.]+)%/)/100];pair[1]=pair[0];
  const gap=num('paladin2',2,/每 ([\d.]+) 秒/);
  // 三只都回满血、清印，审判前给主目标挂三印。圣印按人分开，要写清是谁叠的
  const reset=(S,id)=>{S.free();khResetPaths(S.g);for(const e of S.es){e.buffs.length=0;e.hp=1e8}if(id==='pl_judge')addBuff(S.b,'seal',15,{by:S.u.id,n:3})};
  // 量一招打在每只身上多少。隔 wait 秒先放 first
  const blow=(tier,id,first,wait=1)=>{
    const S=scene(2,tier,0,{at:[[60,0],[70,40],[70,-40]]});
    if(first){S.fire(first);S.go(wait)}
    reset(S,id);S.g.ev.length=0;S.fire(id);
    return {hit:S.es.map(e=>1e8-e.hp),n:pulses(S.g,'duet').length,S}
  };
  for(const [id,other] of [['pl_judge','pl_storm'],['pl_storm','pl_judge']]){
    const base=blow(0,id).hit;assert.ok(base.every(v=>v>0),'印爆和风暴都该打中三只');
    for(const tier of [1,2,3]){
      const k=pair[tier-1],same=(r,m,why)=>r.hit.forEach((v,i)=>near(v,base[i]*m,tier+' 阶 '+SK[id].n+' '+why+' 第 '+(i+1)+' 只',2));
      same(blow(tier,id),1,'单放');
      const on=blow(tier,id,other);same(on,k,'接上');assert.equal(on.n,1);
      same(blow(tier,id,other,span-.05),k,'窗口快关');
      const off=blow(tier,id,other,span+.1);same(off,1,'窗口关了');assert.equal(off.n,0);
      same(blow(tier,id,id),1,'同一招连放');same(blow(tier,id,'pl_strike'),1,'别的招');
      // 一次窗口只给一次：接上以后再放同一招就不加了
      const S=on.S;S.go(1);reset(S,id);S.fire(id);near(1e8-S.b.hp,base[0],'一次窗口只给一次',2);
    }
  }
  {
    // 残血终审追加的圣光照这一下的伤害算，不重复乘
    const go=first=>{const S=scene(2,1),{g,u,b}=S;if(first)S.fire(first);S.free();khResetPaths(g);b.buffs.length=0;b.hp=2e7;addBuff(b,'seal',15,{by:u.id,n:3});khOffer(g,u,{id:'pl_judge'});
      return loss(b,()=>assert.equal(castSk(g,u,'pl_judge',true),'ok'))};
    near(go('pl_storm')/go(''),pair[0],'追加的圣光只乘一遍',3e-3)
  }
  for(const tier of [1,2,3]){
    // 终末宣判里每几秒补一层圣印，补满时审判照常刷新
    const S=scene(2,tier),{g,u,b}=S,seals=()=>hasBuff(b,'seal',u.id)?.n||0;
    const open=()=>{g.khBurst={id:'pl_verdict',owner:u.id,until:g.t+99,next:g.t+2,hits:0,sum:0}};
    S.go(gap+1);assert.equal(seals(),0,'没开爆发不补');
    open();S.go(gap-.1);assert.equal(seals(),0);S.go(.2);assert.equal(seals(),tier>1?1:0,tier+' 阶补印');
    if(tier<2)continue;
    S.go(gap);assert.equal(seals(),2);khResetPaths(g);u.cds.pl_judge=9;assert.ok(!khReady(g,'pl_judge'));
    S.go(gap);assert.equal(seals(),3);assert.ok(khReady(g,'pl_judge'));assert.ok(!(u.cds.pl_judge>0),'补满时刷新审判');
    khResetPaths(g);S.go(gap);assert.equal(seals(),3);assert.ok(!khReady(g,'pl_judge'),'本来就满不再刷新');
    b.buffs.length=0;g.khBurst=null;S.go(gap+.2);assert.equal(seals(),0,'爆发结束就停');
    // 没有能打的目标时先等着，换到新目标马上补
    open();S.go(.1);b.fly={};S.go(gap+1);assert.equal(seals(),0);b.fly=null;S.go(.1);assert.equal(seals(),1);
  }
  {
    // 自动出招：审判放完接风暴，窗口快关时三印先审判。审判能放时不拿风暴顶它
    const S=scene(2,1),{g,u,b,es}=S,act=n=>{S.free();khResetPaths(g);b.buffs.length=0;addBuff(b,'seal',15,{by:u.id,n});if(n===3)khHolyJudge(g,u);g.ev.length=0;botAct(g,u,b,es,true);return g.ev.filter(e=>e.k==='sk').map(e=>e.id)[0]};
    S.fire('pl_judge');assert.equal(act(1),'pl_storm');
    S.go(span-1);assert.equal(act(3),'pl_judge');assert.notEqual(act(3),'pl_storm','审判好了就不拿风暴顶');
  }
  {
    // 队友：把神圣风暴带上，占圣疗那格，别的都还在。两名惩戒各记各的窗口，也不动玩家的
    const S=scene(2,1,0,{at:[[60,0],[70,40]]}),{g,u,b}=S,bare=['pl_strike','pl_light','pl_hammer','pl_ground','pl_judge','pl_ward','pl_ray','pl_verdict'];
    const mk=(core,y)=>{const v=S.join(2,core,0,y);v.sk=bare.slice();return v},a=mk(1,20),c=mk(1,-20),d=mk(0,40);
    khOrTick(g);
    for(const v of [a,c])assert.deepEqual(v.sk,bare.map(id=>id==='pl_light'?'pl_storm':id));
    assert.deepEqual(d.sk,bare,'没穿的不改技能栏');
    const hit=(who,id)=>{b.buffs.length=0;addBuff(b,'seal',15,{by:who.id,n:3});return loss(b,()=>S.fire(id,b,who))};
    const base=hit(c,'pl_storm');S.go(span+.2);
    hit(a,'pl_judge');near(hit(c,'pl_storm'),base,'别人的审判不给我加',1);near(hit(a,'pl_storm')/base,pair[0],'自己的接上了',2e-3);
    assert.ok(!u.khOr?.last,'玩家的进度不受队友影响');assert.equal(a.khOr.last,'pl_storm');
    // 队友自己会接：审判之后马上风暴
    S.go(span+.2);hit(a,'pl_judge');a.gcd=0;for(const id of a.sk)a.cds[id]=0;a.target=b.id;b.buffs.length=0;addBuff(b,'seal',15,{by:a.id,n:1});
    g.ev.length=0;botAct(g,a,b,S.es,true);assert.ok(g.ev.some(e=>e.k==='sk'&&e.u===a.id&&e.id==='pl_storm'));
  }

  /* ---------- 通用 · 曙光行者 ---------- */
  const rest=[num('paladinC',1,/每 (\d+) 秒/),0,num('paladinC',3,/缩短到 (\d+) 秒/)];rest[1]=rest[0];
  const veil=[num('paladinC',1,/套上 (\d+)%/)/100,0,num('paladinC',3,/提高到 (\d+)%/)/100];veil[1]=veil[0];
  const last=num('paladinC',1,/持续 (\d+) 秒/),band=num('paladinC',2,/(\d+)% 生命/)/100,cdId=khOrangeComId('paladin');
  // 平常的一击，大到必死。mech 是按满血比例算的机制伤害
  const strike=(S,who=S.u)=>dealDmg(S.g,S.b,who,1e7,{phys:1,melee:1,nocrit:1});
  const mech=(S,k,o)=>dealDmg(S.g,S.b,S.u,S.u.hpMax*k,{raw:1,nocrit:1,...o});
  for(const tier of [0,1,2,3]){
    const S=scene(2,1,tier),{g,u}=S,by=S.join(0,0,200,0),far=S.join(1,0,900,0);
    strike(S);
    if(!tier){assert.ok(!u.alive);continue}
    assert.ok(u.alive);assert.equal(u.hp,num('paladinC',1,/留下 (\d+) 点/));near(u.khOrSh,Math.round(u.hpMax*veil[tier-1]),tier+' 阶自己的护盾');
    near(u.khOrShT-g.t,last,'护盾几秒');near(u.cds[cdId],rest[tier-1],tier+' 阶冷却');
    near(by.khOrSh||0,tier>1?Math.round(by.hpMax*band):0,tier+' 阶队友的护盾');assert.ok(!far.khOrSh,'太远的没有');
    assert.equal(pulses(g,'dawn').length,1);
    // 盾先挡，挡下的记在橙装名下
    mech(S,.02);assert.equal(u.hp,1);assert.ok(S.booked(u,cdId,1)>0);
    S.go(last+.1);assert.ok(!u.khOrSh);
    u.cds[cdId]=.5;u.hp=u.hpMax;
    if(tier===1){strike(S);assert.ok(!u.alive,'冷却里不再救');continue}
    S.go(.6);strike(S);assert.ok(u.alive,'冷却好了再救一次');assert.equal(u.hp,1);
  }
  {
    // 冷却跨倒下、换装、清进度保留。换场景是新的人，从头算
    const S=scene(2,1,1),{g,u}=S;strike(S);u.khOrSh=0;
    khOrReset(g);near(u.cds[cdId],rest[0],'清进度不清冷却');
    refreshHero(g,sheet(2,1,0));refreshHero(g,sheet(2,1,1));near(u.cds[cdId],rest[0],'换装不清冷却');
    strike(S);assert.ok(!u.alive);
    u.alive=true;u.hp=u.hpMax;strike(S);assert.ok(!u.alive,'倒下再站起来，冷却还在');
    assert.ok(!(scene(2,1,1).u.cds[cdId]>0));
  }
  {
    // 机制一下超过满血的本来就活不成，不救。没超过的照救
    const die=(k,o)=>{const S=scene(2,1,1);S.u.hp=S.u.hpMax*.3;mech(S,k,o);return !S.u.alive};
    assert.deepEqual([die(5),die(5,{av:1}),die(.7),die(.7,{av:1})],[true,true,false,false]);
    // 带着永夜烙印踩中该躲的也不救。烙印只有永夜王庭有，这里直接问判断本身
    const {g,u,b}=scene(2,1,1),doom=(k,o,brand)=>khPalDoom({night:brand?{brand}:null},u,u.hpMax*k,o);
    assert.deepEqual([doom(.5,{raw:1,av:1},1),doom(.5,{raw:1,av:1},0),doom(.5,{raw:1,khTerror:true},2),doom(.5,{raw:1},2),doom(9,{melee:1},2)],[true,false,true,false,false]);
    kill(g,u,b);assert.ok(!u.alive,'直接判倒的团灭不经过这里');
  }
  {
    // 套装缓着没扣的伤：扣到会死的那一下也救，剩下的一起免掉
    const S=scene(0,1,1),{g,u,b}=S,debt=()=>({left:900,n:3,next:g.t+.1,src:b.id});
    u.flags.khSu2=u.flags.khSu4=2;khOrTick(g);khSuState(u).debts=[debt(),debt()];
    u.hp=100;S.go(.3);assert.ok(u.alive);assert.equal(u.hp,1);assert.ok(u.cds[cdId]>0);S.go(3);assert.ok(u.alive);
    u.khSu.debts=[debt()];u.hp=100;S.go(.3);assert.ok(!u.alive,'冷却里照样会倒');
  }

  /* ---------- 清进度、竞技场、状态条 ---------- */
  for(const [ti,id] of [[1,'pl_strike'],[2,'pl_judge']]){
    const S=scene(ti,2),{g,u}=S;
    S.fire(id);assert.ok(u.khOr.until>g.t);
    refreshHero(g,sheet((ti+1)%3,1));assert.ok(!u.khOr,'换主修清进度');refreshHero(g,sheet(ti,2));khOrTick(g);assert.ok(!u.khOr?.until);
    S.fire(id);u.flags.khOrT=3;assert.ok(!khOrState(u).until,'升阶后重新算');u.flags.khOrT=2;
    S.fire(id);kill(g,u,S.b);khOrTick(g);assert.ok(!u.khOr,'倒下清进度');u.alive=true;u.hp=u.hpMax;
    S.fire(id);assert.ok(u.khOr.until>g.t);ev(g,{k:'wipe'});assert.ok(!u.khOr,'团灭清进度');
  }
  // 竞技场、战场不生效
  for(const kind of ['arena','bg']){
    const S=scene(0,3,3,{at:row}),{g,u}=S;g.kind=kind;
    assert.equal(khOrBefore(g,u,'pl_hammer',S.b),1);assert.equal(khOrFold(g,u,'taken',100,S.b,{}),100);assert.ok(khOrCall(g,u,'lethal',S.b,1e9,{})!==true);
    const R=scene(2,3);R.fire('pl_judge');R.g.kind=kind;assert.equal(khOrBefore(R.g,R.u,'pl_storm'),1);
    const H=scene(1,3);H.fire('pl_strike');H.g.kind=kind;assert.equal(khOrFold(H.g,H.u,'healMul',100,H.u,0),100);assert.equal(khOrFold(H.g,H.u,'range',65,'pl_strike'),65)
  }
  {
    // 状态条只读，亮的键都在技能栏上，空进度也能画
    const look=(S,common)=>{
      const u=S.u,key=common?'paladinC':u.flags.khOrange,s=common?khOrCState(u):khOrState(u),frozen=JSON.stringify([s,u.cds,u.res]);
      for(const state of [khOrFresh(key,s.tier),s]){
        const h=KH_ORX[key].hud(S.g,u,state);
        assert.ok(h.label&&h.value&&h.hue&&h.tip&&!(h.label+h.value+h.tip).includes('NaN'),key+' 状态条缺字');
        assert.ok(h.fraction===undefined||h.fraction>=0&&h.fraction<=1,key+' '+h.fraction);
        assert.ok((h.hot||[]).every(id=>u.sk.includes(id)),key+' 亮了没带的技能');
      }
      assert.equal(JSON.stringify([s,u.cds,u.res]),frozen,key+' 画状态条改了战斗状态');
      return KH_ORX[key].hud(S.g,u,s)};
    let S=scene(0,2,2,{at:row});
    assert.equal(look(S).value,'就绪');assert.deepEqual(look(S).hot,[]);
    S.u.cds.pl_shield=20;assert.equal(look(S).value,'20秒');assert.deepEqual(look(S).hot,[],'没攒够裁决不亮');
    for(let i=0;i<4;i++)S.fire('pl_strike');assert.deepEqual(look(S).hot,['pl_hammer'],'四次裁决以后亮');
    S.u.cds.pl_hammer=3;assert.deepEqual(look(S).hot,[]);S.u.sk[S.u.sk.indexOf('pl_shield')]='';assert.equal(look(S).value,'没带');
    S=scene(1,3,1);assert.equal(look(S).value,'补裁决');assert.deepEqual(look(S).hot,['pl_strike']);S.fire('pl_strike');assert.equal(look(S).value,keep[2].toFixed(1)+'秒');assert.deepEqual(look(S).hot,[]);
    S=scene(2,1);S.u.sk[S.u.sk.indexOf('pl_storm')]='';assert.equal(look(S).value,'没带');
    S=scene(2,1,3);assert.equal(look(S).value,'待发');S.fire('pl_judge');assert.deepEqual([look(S).label,look(S).value,look(S).hot],['风暴',span.toFixed(1)+'秒',['pl_storm']]);
    S.fire('pl_storm');S.u.cds.pl_judge=0;assert.deepEqual([look(S).label,look(S).hot],['审判',['pl_judge']]);
    assert.equal(look(S,1).value,'就绪');strike(S);assert.equal(look(S,1).value,last.toFixed(1)+'秒');S.go(last+.1);assert.ok(/^\d+秒$/.test(look(S,1).value));
  }
  console.log('通过 · 圣誓护腕弹跳与圣盾冷却、金乌之卵窗口和远处裁决、金甲神将令互加与补印、曙光行者免死与冷却，含三阶、文字数字、清进度、队友、自动出招、竞技场和状态条')
}
const file=process.argv[2]||'index.html';
const js=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert.ok(js,'未找到游戏入口');
const disk=new Map(),env={assert,console,window:{addEventListener(){}},document:{head:{insertAdjacentHTML(){}},querySelectorAll:()=>[]},setInterval(){},
  localStorage:{getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)}};
new Script(js.replace('/* party05-end */',()=>'('+exercise.toString()+')();'),{filename:file}).runInNewContext(env,{timeout:30000});
