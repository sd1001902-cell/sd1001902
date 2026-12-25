'use strict';
// node tests/orange2-rogue-test.cjs [index.html]
// 刺客三件核心橙装和通用橙装的战斗效果。固定随机数、零暴击、强度 1，全部走真正的放技能和伤害入口。只用临时角色。
const {readFileSync}=require('node:fs'),{Script}=require('node:vm'),check=require('node:assert/strict');
function run(){
  loadGame();SND_ON=false;
  const eq=check.equal,ok=check.ok,near=(a,b,m)=>ok(Math.abs(a-b)<1e-6,(m||'')+' '+a+' ≠ '+b);
  const SKILLS=['r_cut','r_stab','r_poison','r_exec','r_step','r_kick','r_cloud','r_venom'];
  /* 一间小屋：u 是要测的刺客，t 是主目标，v、w 是旁边的两只。f 是额外的天赋标记。 */
  function room(ti,{core=0,com=0,bot=false,kind='dungeon',f={}}={}){
    const g=baseG(kind,123,{});g.pull=true;g.calm=0;g.rnd=()=>.99;
    const flags={khBranch:ti+1,...f};
    if(core){flags.khOrange='rogue'+ti;flags.khOrT=core}
    if(com){flags.khOrCom='rogue';flags.khOrComT=com}
    const mate=(cls,o)=>{const p=mkUnit(g,{cls,role:'dps',lv:40,hp:1e4,hpMax:1e4,res:100,resMax:100,face:0,...o});g.party.push(p);return p};
    const ally=mate('priest',{kind:bot?'pc':'bot',sk:[],x:-55});
    const u=mate('rogue',{kind:bot?'bot':'pc',sk:SKILLS.slice(),flags,x:-40});
    g.player=bot?ally:u;
    const foe=(x,y=0)=>mkUnit(g,{kind:'mob',team:1,hp:1e8,hpMax:1e8,combat:true,face:0,x,y,r:12,threat:{}});
    const t=foe(0),v=foe(20,30),w=foe(20,-30);
    u.target=t.id;tal2Init(g,u,{});if(!g.led)g.led=ledNew();
    const fill=()=>{u.gcd=0;u.res=u.resMax};
    // 真正按一次键。返回这一下打在各目标身上的伤害（按目标编号加总）
    const cast=(id,keep)=>{
      if(!keep)fill();u.gcd=0;u.cds[id]=0;const from=g.ev.length,r=castSk(g,u,id,true);
      const out={r};for(const e of g.ev.slice(from))if(e.k==='dmg'&&e.s===u.id)out[e.t]=(out[e.t]||0)+e.v;
      return out
    };
    const hit=(target,amt,o)=>{const from=target.dmg0||0,h=target.hp;dealDmg(g,u,target,amt,o);return h-target.hp};
    const exec=n=>{u.cp=n;return cast('r_exec')};
    const time=(dt,step=.1)=>{for(let k=Math.round(dt/step);k>0;k--){g.t+=step;for(const b of u.buffs)b.t-=step;u.buffs=u.buffs.filter(b=>b.t>1e-9);
      for(const id in u.cds)u.cds[id]=Math.max(0,u.cds[id]-step);khOrTick(g)}};
    const pulses=kind=>g.ev.filter(e=>e.k==='khOr'&&(!kind||e.kind===kind));
    return {g,u,ally,t,v,w,cast,hit,exec,time,pulses,fill}
  }
  const base=n=>50+72*n;      // 处决的底子：n 个连击点

  // 一、文字里的数字和代码里的数字一一对得上
  {
    const text=(id,tier)=>KH_ORANGE_UP[id][tier-1].d,num=s=>(s.match(/\d+(?:\.\d+)?/g)||[]).map(Number);
    const pc=x=>Math.round(x*100),A=KH_ROG.shade,V=KH_ROG.venom,N=KH_ROG.night,K=KH_ROG.knife;
    const same=(a,b,m)=>eq(JSON.stringify(a),JSON.stringify(b),m);
    same(num(text('khor_rogue_0',1)),[A.fill,A.wait,pc(A.exec[0])],'三影无踪一阶');
    same(num(text('khor_rogue_0',2)),[A.res,pc(A.exec[1])]);same(num(text('khor_rogue_0',3)),[pc(A.exec[2])]);
    same(num(text('khor_rogue_1',1)),[pc(V.low),pc(V.add[0])],'金蚕蛊一阶');
    same(num(text('khor_rogue_1',2)),[V.per,V.cut]);same(num(text('khor_rogue_1',3)),[pc(V.add[2])]);
    same(num(text('khor_rogue_2',1)),[pc(N.exec[0]),1,N.sec],'夜行影衣一阶');
    same(num(text('khor_rogue_2',2)),[pc(N.exec[1])]);same(num(text('khor_rogue_2',3)),[pc(N.exec[2])]);
    same(num(text('khor_common_rogue',1)),[K.room[0],5,K.dur[0],K.range[0],pc(K.exec[0])],'青丘藏锋一阶');
    same(num(text('khor_common_rogue',2)),[K.room[1],K.dur[1]]);same(num(text('khor_common_rogue',3)),[pc(K.exec[2]),K.range[2]]);
    // 奇袭、影遁的处决加成一阶比一阶高，升二阶立刻看得见；另外两件二阶只多一条，不改一阶的数。三阶样样不比一阶差
    same(A.exec,[.5,.6,.7]);same(N.exec,[.35,.42,.5]);
    for(const a of [V.add,K.exec]){eq(a[0],a[1]);ok(a[2]>a[1])}
    for(const a of [K.room,K.dur,K.range])ok(a[1]>=a[0]&&a[2]>=a[1]);
    for(const key of ['rogue0','rogue1','rogue2','rogueC'])ok(KH_ORX[key]?.hud,key+' 没有登记');
  }

  // 二、奇袭·三影无踪
  for(const tier of [1,2,3]){
    const k=1+KH_ROG.shade.exec[tier-1],add=tier>=2?10:0;
    const {g,u,t,v,w,cast,exec,time,pulses}=room(0,{core:tier,f:{t_backcut:1}});
    u.face=0;t.face=PI;      // 站在正面，背割不多给点
    eq(cast('r_cut')[t.id],98);eq(u.cp,1,'没影步不攒满');
    eq(exec(5)[t.id],base(5),'没影步不加伤害');
    eq(cast('r_step').r,'ok');u.cp=0;
    cast('r_poison');eq(u.cp,1,'淬毒不算，也不用掉机会');
    cast('r_cut');eq(u.cp,5,'第一下撕裂攒满');eq(u.res,100-28+add,'二阶起回 10 能量');
    u.cp=0;cast('r_cut');ok(u.cp<=2,'只有第一下');eq(u.res,100-28);
    // 溅射三个目标也只算一次出手，主目标和溅射都吃加成
    const a=exec(5);eq(a[t.id],Math.round(base(5)*k));eq(a[v.id],Math.round(base(5)*.5*k));eq(a[w.id],a[v.id]);
    eq(pulses('shadow').length,1);
    eq(exec(5)[t.id],base(5),'用掉就没');
    // 背刺也算；3 秒后不再攒满，6 秒后不再加伤害
    cast('r_step');u.cp=0;time(2.8);cast('r_stab');eq(u.cp,5);
    cast('r_step');u.cp=0;time(3.2);cast('r_stab');eq(u.cp,2);
    time(2.5);eq(exec(5)[t.id],Math.round(base(5)*k),'5.7 秒还在');
    cast('r_step');time(6.2);eq(exec(5)[t.id],base(5));
    // 没放出去不算用掉
    cast('r_step');u.res=0;u.gcd=0;u.cp=5;eq(castSk(g,u,'r_exec',true),'res');eq(u.cp,5);
    u.x=-400;u.px=-400;eq(cast('r_exec').r,'range');u.x=-40;
    eq(exec(5)[t.id],Math.round(base(5)*k));
    // 影返再用一次影步，照样算
    time(8);u.cp=0;releaseSkill(g,u,'r_step',u,false,{self:true});u.x=-40;u.y=0;cast('r_cut');eq(u.cp,5);
    eq(exec(5)[t.id],Math.round(base(5)*k))
  }
  // 残影按本次实际伤害的三成算，出手倍数不再乘第二遍
  {
    const {g,u,t}=room(0,{core:1,f:{khInvest:20}});
    t.hp=t.hpMax*.2;u.cp=5;u.khOr=null;
    khOrState(u).wait=g.t+6;const from=g.ev.length;
    releaseSkill(g,u,'r_exec',t,false,{mult:1.5,data:{echo:true}});
    const [a,b]=g.ev.slice(from).filter(e=>e.k==='dmg').map(e=>e.v);
    ok(a>base(5)*2);eq(b,Math.round(a*.3))
  }

  // 三、淬毒·金蚕蛊
  for(const tier of [1,2,3]){
    const k=1+KH_ROG.venom.add[tier-1],{g,u,t,v,cast,hit,time,pulses}=room(1,{core:tier,f:{venom:1,t_envenom:1}});
    const tick={raw:1,khPoison:1,khPeriodic:'poison'},other=mkUnit(g,{cls:'rogue',kind:'bot',flags:{},lv:40,hp:1,hpMax:1});g.party.push(other);
    eq(hit(t,100,tick),100,'血多时不加');
    t.hp=t.hpMax*.35;eq(hit(t,100,tick),100,'正好三成半不算');
    eq(hit(t,100,tick),Math.round(100*k),'淬毒每跳');
    eq(hit(t,100,{raw:1,khPoison:1}),Math.round(100*k),'毒发、处决结算');
    eq(hit(t,100,{nocrit:1,khPeriodic:'cloud'}),Math.round(100*k),'毒雾');
    eq(hit(t,100,{raw:1,khPeriodic:'bleed'}),100,'别的持续伤害不加');
    eq(hit(t,100,{phys:1,melee:1}),100,'直接伤害不加');
    eq(hit(t,100,{...tick,khOr:1}),100,'橙装、套装另打的不加');
    eq(hit(v,100,tick),100,'只看挨打的那一只');
    {const h=t.hp;dealDmg(g,other,t,100,tick);eq(h-t.hp,100,'别人的毒不加')}
    // 真的下毒，真的跳：毒发照撕裂触发，处决引出 1.9 秒的毒
    cast('r_poison');const dps=hasBuff(t,'poison',u.id).dps;
    g.rnd=()=>.2;eq(cast('r_cut')[t.id],98+Math.round(dps*k));g.rnd=()=>.99;
    u.cp=1;eq(cast('r_exec')[t.id],Math.round(base(1)*1.6)+Math.round(dps*1.9*k));
    const h=t.hp;for(let i=0;i<32;i++)unitUpdate(g,t,TICK);eq(h-t.hp,Math.round(dps*k),'一秒一跳');
    // 画面三秒最多一次
    const n=pulses('venom').length;ok(n>=1);hit(t,100,tick);eq(pulses('venom').length,n);time(3.1);hit(t,100,tick);eq(pulses('venom').length,n+1);
    // 能量换冷却：只算真付的，留余数，不会减成负数
    u.khOr=null;const per=KH_ROG.venom.per;u.cds.r_venom=40;
    for(let i=0;i<3;i++)cast('r_cut');       // 84
    near(u.cds.r_venom,40);cast('r_cut');near(u.cds.r_venom,tier>=2?39:40);      // 112
    if(tier>=2)eq(u.khOr.sum,112-per);
    u.res=100;addBuff(u,'flurry',5);for(let i=0;i<9;i++)cast('r_cut',true);near(u.cds.r_venom,tier>=2?39:40,'疾风里不花能量');rmBuff(u,'flurry');
    for(let i=0;i<4;i++)cast('r_cut');near(u.cds.r_venom,tier>=2?38:40);
    if(tier>=2){u.cds.r_venom=.4;for(let i=0;i<4;i++)cast('r_cut');eq(u.cds.r_venom,0)}
  }

  // 四、影遁·夜行影衣
  for(const tier of [1,2,3]){
    const k=1+KH_ROG.night.exec[tier-1],{g,u,t,v,cast,exec,time,pulses}=room(2,{core:tier,f:{t_windblade:1}});
    u.sk.push('r_flurry');
    eq(exec(5)[t.id],base(5));eq(pulses('night').length,0);
    cast('r_flurry');const b=hasBuff(u,'flurry');near(b.t,8);
    const a=exec(5);eq(a[t.id],Math.round(base(5)*k));eq(a[v.id],Math.round(base(5)*.5*k),'溅射一起加');
    near(b.t,9,'五点续一秒');exec(3);near(b.t,9.6);exec(0);near(b.t,9.6,'没花点不续');
    cast('r_cut');near(b.t,9.6);eq(pulses('night').length,2);
    khOrTick(g);u.cds.r_step=99;time(9.4);ok(hasBuff(u,'flurry'));near(u.cds.r_step,99-9.4,'疾风还在，影步照常冷却');
    u.cds.r_step=7;time(.4);ok(!hasBuff(u,'flurry'));
    if(tier>=2)eq(u.cds.r_step,0,'疾风结束影步就绪');else ok(u.cds.r_step>6);
    u.cds.r_step=7;time(.3);ok(u.cds.r_step>6,'只在结束那一下')
  }

  // 五、通用·青丘藏锋：多存的点
  for(const tier of [1,2,3]){
    const cap=[1,2,2][tier-1],{g,u,t,v,cast,exec}=room(0,{com:tier,f:{t_chainkill:1,t_ruthless:3}});
    eq(khComboRoom(g,u),cap);eq(khComboSpare(g,u),0);
    u.cp=4;cast('r_stab');eq(u.cp,5);eq(khComboSpare(g,u),1);
    cast('r_cut');eq(u.cp,5);eq(khComboSpare(g,u),cap);cast('r_poison');eq(khComboSpare(g,u),cap,'存满为止');
    // 换目标不丢，处决花掉以后补回来
    u.target=v.id;eq(khComboSpare(g,u),cap);
    t.face=v.face=PI;eq(cast('r_exec')[v.id],base(5),'多存的不算进这一下');eq(u.cp,cap);eq(khComboSpare(g,u),0);
    // 背后连杀返 3 点，再加上存的
    u.target=t.id;t.face=0;u.cp=5;u.khOrC.extra=cap;cast('r_exec');eq(u.cp,3+cap);eq(khComboSpare(g,u),0);
    // 夺命：近身暴击多给的点也能存
    u.cp=5;u.crit=1;g.rnd=()=>.5;cast('r_cut');u.crit=0;g.rnd=()=>.99;eq(khComboSpare(g,u),cap);
    u.cp=2;eq(khComboSpare(g,u),cap)
  }
  {      // 没带这件、带在电脑身上，都还是 5 点封顶
    const a=room(0,{core:1});a.u.cp=4;a.cast('r_stab');eq(a.u.cp,5);eq(khComboSpare(a.g,a.u),0);ok(!a.u.khOrC);
    // 无影、三影无踪「攒满」连多存的一起满
    const b=room(0,{core:1,com:3,f:{t_cap:1}});b.u.sk.push('r_phantom');b.u.cp=0;b.cast('r_phantom');eq(b.u.cp,5);eq(khComboSpare(b.g,b.u),2);
    b.exec(5);b.cast('r_step');b.u.cp=0;b.cast('r_cut');eq(b.u.cp,5);eq(khComboSpare(b.g,b.u),2);
    // 千影连斩：处决后至少留 2 点，再补存的
    const c=room(2,{com:2});c.u.sk[SK_SLOTS]='r_phases';c.cast('r_phases');eq(khBurstKey(c.g,c.u),'r_phases');
    c.u.cp=4;c.cast('r_cut');eq(c.u.cp,5);eq(khComboSpare(c.g,c.u),1);c.cast('r_exec');eq(c.u.cp,3)
  }

  // 六、飞刃：得、用、过期、射程、远处不算近战和背击
  for(const tier of [1,2,3]){
    const k=1+KH_ROG.knife.exec[tier-1],dur=KH_ROG.knife.dur[tier-1],far=KH_ROG.knife.range[tier-1];
    const {g,u,t,v,cast,exec,time,pulses}=room(0,{com:tier,f:{t_backcut:1,backstab:1,t_chainkill:1,t_windshadow:1}});
    const place=(d,back=false)=>{t.face=v.face=back?0:PI;u.x=u.px=-(d+t.r);u.y=u.py=0};      // d：离目标边缘多远
    place(20);
    eq(exec(4)[t.id],base(4));ok(!(u.khOrC.until>g.t),'四点不给飞刃');
    eq(exec(5)[t.id],base(5));near(u.khOrC.until,g.t+dur);
    // 先用旧的，花满 5 点再得新的；加成只给主目标
    const a=exec(5);eq(a[t.id],Math.round(base(5)*k));eq(a[v.id],Math.round(base(5)*.5));near(u.khOrC.until,g.t+dur);
    eq(exec(2)[t.id],Math.round(base(2)*k));ok(!(u.khOrC.until>g.t),'同一时间最多一枚');
    eq(exec(2)[t.id],base(2));eq(pulses('knife').length,0,'近处不报远程事件');
    // 过期
    exec(5);time(dur-.3);ok(u.khOrC.until>g.t);time(.6);eq(exec(2)[t.id],base(2));
    // 射程只放宽处决
    place(100);eq(exec(3).r,'range');place(20);exec(5);place(far-2);eq(cast('r_cut').r,'range');eq(cast('r_exec').r,'ok');
    place(20);exec(5);place(far+3);eq(cast('r_exec').r,'range');ok(u.khOrC.until>g.t,'没放出去还在');
    // 远处放出：不算背后（背袭、连杀都没有）、不算近战，疾风里也不把人带过去
    place(150,true);addBuff(u,'flurry',5);u.khOrC.extra=0;u.cp=5;const at=u.x,n=pulses('knife').length,b=cast('r_exec');
    eq(b[t.id],Math.round(Math.round(base(5)*k*1e6)/1e6*1.12),'只有风影的一成二，没有背袭');eq(u.x,at);eq(u.cp,0,'连杀不返点');
    const e=pulses('knife');eq(e.length,n+1);eq(e.at(-1).fx,at);eq(e.at(-1).t,t.id);ok(!khKnifeFar(u),'放完就清掉');
    near(u.khOrC.until,g.t+dur,'远处花满五点也得新的');
    // 贴身就照旧算近战和背击
    place(20,true);u.cp=5;g.rnd=()=>.5;const c=cast('r_exec');g.rnd=()=>.99;
    ok(c[t.id]>base(5)*k*1.12*1.15*1.5,'贴身背后有背袭，疾风里必定暴击');eq(u.cp,3)
  }
  // 套装「命中」那几条按近战算，远处放出不触发
  {
    const {g,u,t,exec}=room(0,{com:1});khApplySets(u,{},[0,0,6,0]);khSuTick(g,u);u.khSu.cross=true;
    exec(5);const s=g.led.m[u.id].d.khsu4||0;ok(s>0);u.khSu.cross=true;u.x=u.px=-150;exec(5);eq(g.led.m[u.id].d.khsu4,s);ok(u.khSu.cross)
  }
  // 自动出招：够不着近战时会把飞刃掷出去；站得住、影步也好了就留给影步
  {
    const {g,u,t,exec,fill}=room(0,{com:1}),foes=[t];
    exec(5);u.x=u.px=-180;u.cp=5;fill();u.cds.r_step=5;
    ok(khOrWant(g,u,t,foes,true));u.cp=5;fill();ok(khOrWant(g,u,t,foes,false));
    u.cp=5;fill();u.cds.r_step=0;ok(!khOrWant(g,u,t,foes,true));u.cp=2;ok(!khOrWant(g,u,t,foes,false));
    u.cp=5;u.x=u.px=-40;ok(!khOrWant(g,u,t,foes,false))
  }

  // 七、清进度：换主修、换阶、倒下、团灭、换关
  {
    const mk=()=>{const r=room(0,{core:2,com:2});r.exec(5);r.cast('r_step');r.u.cp=5;r.cast('r_stab');ok(r.u.khOr.wait>r.g.t&&r.u.khOrC.extra===2&&r.u.khOrC.until>r.g.t);return r};
    let r=mk();r.u.flags.khOrange='rogue2';r.u.flags.khBranch=3;khOrTick(r.g);ok(!r.u.khOr?.wait);eq(khOrState(r.u).key,'rogue2');eq(r.exec(5)[r.t.id],Math.round(base(5)*(1+KH_ROG.knife.exec[1])),'只剩通用那一枚飞刃');
    r=mk();r.u.flags.khOrT=3;ok(!khOrState(r.u).wait);
    r=mk();r.u.alive=false;khOrTick(r.g);eq(r.u.khOr,null);eq(r.u.khOrC,null);r.u.alive=true;eq(khComboSpare(r.g,r.u),0);eq(r.exec(5)[r.t.id],base(5));
    r=mk();ev(r.g,{k:'wipe'});eq(r.u.khOr,null);eq(r.u.khOrC,null);
    r=mk();khOrReset(r.g);eq(r.exec(5)[r.t.id],base(5));
    r=mk();delete r.u.flags.khOrCom;delete r.u.flags.khOrComT;khOrTick(r.g);eq(r.u.khOrC,null);eq(khComboSpare(r.g,r.u),0);
    // 疾风里倒下，起来以后不会凭空把影步变好
    r=room(2,{core:2});addBuff(r.u,'flurry',9);khOrTick(r.g);ok(r.u.khOr.on);
    r.u.alive=false;r.u.buffs.length=0;khOrTick(r.g);r.u.alive=true;r.u.cds.r_step=7;khOrTick(r.g);eq(r.u.cds.r_step,7)
  }

  // 八、两个同主修互不影响
  {
    const {g,u,t,cast,exec}=room(0,{core:1,com:1});
    const o=mkUnit(g,{cls:'rogue',kind:'bot',role:'dps',lv:40,hp:1e4,hpMax:1e4,res:100,resMax:100,sk:SKILLS.slice(),x:-40,face:0,flags:{khBranch:1,khOrange:'rogue0',khOrT:1}});
    g.party.push(o);o.target=t.id;const by=(id,n)=>{o.gcd=0;o.res=100;if(n!==undefined)o.cp=n;const h=t.hp;eq(castSk(g,o,id),'ok');return h-t.hp};
    t.face=PI;cast('r_step');u.x=-40;by('r_cut',0);eq(o.cp,1);eq(by('r_exec',5),base(5));
    ok(u.khOr.wait>g.t);cast('r_cut');eq(u.cp,5);eq(o.cp,0);
    by('r_step');o.x=-40;eq(by('r_exec',5),Math.round(base(5)*1.5));eq(cast('r_exec')[t.id],Math.round(base(5)*1.5));
    eq(khComboRoom(g,o),0,'通用橙只算自己身上带的')
  }

  // 九、竞技场、战场不生效
  for(const kind of ['arena','bg']){
    const r=room(0,{core:3,com:3}),{g,u,t}=r;g.kind=kind;
    eq(khComboRoom(g,u),0);u.cp=4;khComboAdd(g,u,2);eq(u.cp,5);eq(khComboSpare(g,u),0);
    eq(khOrFold(g,u,'range',64,'r_exec'),64);eq(khOrBefore(g,u,'r_exec',t),1);eq(khOrHot(g,u).size,0);eq(khOrStatus(g,u),undefined);eq(khOrStatus(g,u,true),undefined);
    ok(!u.khOr&&!u.khOrC)
  }

  // 十、电脑队友：三件核心都能自己打出来，通用不归他们
  {
    const need={0:'shadow',1:'venom',2:'night'};
    for(const ti of [0,1,2]){
      const lead=newChar('seal','human','priest','测试队长');lead.lv=40;lvLearn(lead);
      const g=baseG('field',77,{});g.calm=0;g.pull=true;const me=mkHero(g,charStats(lead),-200,0,true);
      const flat=botTalOf('rogue',40,ti,'seal','human'),s=botSheet('rogue',40,'seal','夜枭');
      const u=mkHero(g,{...s,...JSON.parse(JSON.stringify(flat)),crit:.2,flags:{...flat.flags,khBranch:ti+1,khOrange:'rogue'+ti,khOrT:1}},-60,0,false);
      const b=mkMob(g,'t_fei',40,0,0,{face:0});b.kind='boss';b.combat=true;b.hpMax=1e10;b.hp=b.hpMax*.34;g.boss=b;me.target=0;me.sk=[];u.target=b.id;
      const ai=mobAI;mobAI=()=>{};
      try{for(let i=0;i<30*45;i++)tickG(g)}finally{mobAI=ai}
      const seen=new Set(g.ev.filter(e=>e.k==='khOr').map(e=>e.kind+':'+e.u));
      ok(seen.has(need[ti]+':'+u.id),TREE.rogue[ti].n+' 的电脑队友没有打出 '+need[ti]);
      for(const e of g.ev)if(e.k==='khOr')ok(['shadow','venom','night','knife'].includes(e.kind),e.kind);
      ok(!u.khOrC)
    }
  }

  // 十一、四件都不另打伤害；状态条有字、不改进度、发亮的都是真技能
  {
    const seen={};
    for(const ti of [0,1,2])for(const tier of [1,2,3]){
      const ch=newChar('seal','human','rogue','样板'+ti+tier);ch.lv=40;lvLearn(ch);
      for(const j of botTrees('rogue',ti))for(const x of TREE.rogue[j].t)for(let i=0;i<x.max;i++)talAdd(ch,x.id);khMainSet(ch,ti);
      const st=charStats(ch);st.flags={...st.flags,khOrange:'rogue'+ti,khOrT:tier,khOrCom:'rogue',khOrComT:tier};
      const g=baseG('field',5+ti,{});g.calm=0;g.pull=true;g.led=ledNew();const p=mkHero(g,st,-60,0,true),b=mkMob(g,'t_fei',40,0,0,{face:0});
      b.kind='boss';b.combat=true;b.hpMax=1e10;g.boss=b;p.target=b.id;const ai=mobAI;mobAI=()=>{};
      try{for(let i=0;i<30*40;i++){
        b.hp=b.hpMax*(1-i/1200);soloAI(g,p,TICK);g.input.mx=p.mx;g.input.my=p.my;if(i%40===9)g.input.press.push(SK_SLOTS);tickG(g);
        for(const common of [false,true]){
          const key=common?'rogueC':'rogue'+ti,s=common?khOrCState(p):khOrState(p),was=JSON.stringify(s),row=khOrStatus(g,p,common);
          eq(JSON.stringify(s),was,'状态条改了进度');if(!row)continue;
          seen[key]=(seen[key]||0)+1;ok(row.label&&row.value&&!/undefined|NaN|-/.test(row.label+row.value+row.tip),row.label+row.value+row.tip);
          ok(row.fraction>=0&&row.fraction<=1+1e-9&&row.steps>=1);for(const id of row.hot||[])ok(SK[id]&&p.sk.includes(id),id);
          for(const id in row.swap||{})ok(SK[id]&&row.swap[id].n)
        }
        khOrHot(g,p)
      }}finally{mobAI=ai}
      const d=g.led.m[p.id].d;ok(d.r_exec>0);for(const k in d)ok(!k.startsWith('khor_'),'橙装不该另记伤害 '+k);
      ok(p.cp>=0&&p.cp<=5&&khComboSpare(g,p)<=2)
    }
    for(const key of ['rogue0','rogue1','rogue2','rogueC'])ok(seen[key]>0,key+' 的状态条一直没显示')
  }
  console.log('通过 · 刺客三件核心橙装与青丘藏锋：三阶数值与文字、一次出手一次、过期与射程、多存连击点、远处不算近战背击、换主修与倒下清进度、同主修互不影响、竞技场战场不生效、电脑队友触发、状态条')
}
const file=process.argv[2]||'index.html';
const js=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
check.ok(js,'未找到游戏入口');
const disk=new Map(),context={
  check,console,window:{addEventListener(){}},document:{head:{insertAdjacentHTML(){}},querySelectorAll:()=>[]},setInterval(){},
  localStorage:{getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)}
};
new Script(js.replace('/* party05-end */',()=>'('+run.toString()+')();'),{filename:file}).runInNewContext(context,{timeout:60000});
