'use strict';
// node tests/warlock-ring-test.cjs [index.html]。折磨三咒成环：夜哭、吞魂、痛极、三魂俱裂、移咒、吃魂保命、熄灭和不成环的场合，咒吃急速，自动打法。
const {readFileSync}=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const file=process.argv[2]||'index.html';
const raw=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(raw,'找不到 05 版程序');
function run(){
  const {ok,equal:eq}=assert,near=(a,b,e,w)=>ok(Math.abs(a-b)<=e,(w||'')+' '+a+' ≠ '+b),R=KH_WL.ring,cap=KH_WL.pain.cap;
  const hero=(lv=40,skip='')=>{const c=newChar('seal','human','warlock','试魂');c.lv=lv;
    for(const j of [0,1])for(const t of TREE.warlock[j].t)if(!skip.includes(t.id))while(talAdd(c,t.id));if(talSpent(c,0)>=5)khMainSet(c,0);return c};
  const scene=(c=hero(),n=1,bar)=>{
    CH=c;const s=charStats(c);if(bar)s.sk=s.sk.map(id=>bar(id)?id:'');
    const g=G=newDungeon(s,'ruins',37,{}),p=g.player;g.auto=false;g.khBasic=false;g.zones.length=0;g.rnd=()=>.99;
    for(const b of g.party)if(b!==p){b.alive=false;b.hp=0}
    for(const e of g.units)if(e.team===1)e.alive=false;
    const es=[];for(let i=0;i<n;i++){const e=mkMob(g,'wolf',40,p.x+i*40,p.y-150,{});e.hp=e.hpMax=1e9;e.pow=0;e.spd=0;e.combat=true;e.abil=[];es.push(e)}
    p.target=es[0].id;p.crit=0;p.res=0;return {g,p,e:es[0],es};
  };
  const step=(o,sec,each)=>{for(let i=0;i<Math.round(sec*30);i++){for(const e of o.es)if(e.alive){e.combat=true;e.stun=9}
    unitUpdate(o.g,o.p,TICK);for(const e of o.es)if(e.alive)unitUpdate(o.g,e,TICK);o.g.t+=TICK;o.g.tick++;each?.()}};
  const cast=(o,id)=>{o.p.gcd=0;eq(castSk(o.g,o.p,id,true),'ok',id)};
  const lit=(o,id)=>khReady(o.g,id,o.p),T=(e,id,o)=>hasBuff(e,id,o.p.id);
  const smite=(o,fn)=>{const old=dealDmg,L=[];dealDmg=function(g,s,t,a,q){const w=s.dmg,r=old.apply(this,arguments);if(q?.khWlLit)L.push([q.khWlLit,s.dmg-w]);return r};try{fn()}finally{dealDmg=old}return L};
  const souls=(o,e=o.e)=>{for(let i=0;i<3;i++)khWlPeel(o.g,o.p,e);step(o,1/30)};

  { // 夜哭：抽魂勾出来，最多存两次，运气再差也有底。抽魂自己永远不亮
    const o=scene();for(const id of WL_IDS)cast(o,id);cast(o,'wl_drain');let first=0;
    step(o,R.sure+1.5,()=>{ok(!lit(o,'wl_drain'));if(!first&&lit(o,'wl_rot'))first=o.g.t});ok(first>0,'保底没出');
    o.g.rnd=()=>0;step(o,3);eq(lit(o,'wl_rot').stacks,R.store);eq(lit(o,'wl_rot').info.name,'夜哭');
    // 按一次用掉一层：重击、多得魄、续满蚀骨
    o.g.rnd=()=>.99;const rot=T(o.e,'wl_rot',o);rot.t=4;o.p.mx=1;step(o,.1);o.p.res=0;
    const L=smite(o,()=>cast(o,'wl_rot'));eq(L.length,1);eq(L[0][0],'wl_rot');ok(L[0][1]>rot.last*3,'重击不够重');near(rot.t,18,1e-6);
    ok(o.p.res>=R.cryQi&&o.p.res<R.cryQi+1);eq(lit(o,'wl_rot').stacks,1);cast(o,'wl_rot');ok(!lit(o,'wl_rot'));
    eq(smite(o,()=>cast(o,'wl_rot')).length,0,'没亮就是普通的咒');
    // 站着没人碰，过期就没
    khWlCry(o.g,o.p);ok(lit(o,'wl_rot'));o.p.mx=0;o.p.cast=null;o.p.wl.again=null;step(o,R.keep+.1);ok(!lit(o,'wl_rot'));
  }
  { // 基础自动正在抽魂时按亮起来的键：要放得出来，抽魂随后自己接回去（2027-01-01 修，原来这一下报错，技能丢了）
    for(const id of ['wl_rot','wl_soul','wl_pain']){
      const o=scene();o.g.khBasic=true;for(const x of WL_IDS)cast(o,x);o.p.res=0;
      if(id==='wl_rot')khWlCry(o.g,o.p);else if(id==='wl_soul')souls(o);else{T(o.e,'wl_pain',o).g=KH_WL.pain.cap;step(o,1/30)}
      ok(lit(o,id),id+' 没亮');o.p.gcd=0;eq(castSk(o.g,o.p,'wl_drain',false,true),'ok');ok(o.p.cast?.chan&&o.p.cast.khBasic,'抽魂没在自动引导');o.p.gcd=0;
      const L=smite(o,()=>eq(castSk(o.g,o.p,id,true),'ok',id));eq(L[0]?.[0],id);ok(!lit(o,id));
      eq(o.p.wl.again?.basic,true,'抽魂没记着接回去');
    }
  }
  { // 吞魂：当前目标满三道才亮，换目标就灭，换回来又亮。吃掉三道，苦痛加层，三咒各连跳三次
    const o=scene(hero(),2);for(const id of WL_IDS)cast(o,id);khWlPeel(o.g,o.p,o.e);khWlPeel(o.g,o.p,o.e);step(o,1/30);ok(!lit(o,'wl_soul'));
    khWlPeel(o.g,o.p,o.e);step(o,1/30);ok(lit(o,'wl_soul'));eq(lit(o,'wl_soul').info.name,'吞魂');
    o.p.target=o.es[1].id;step(o,1/30);ok(!lit(o,'wl_soul'),'换了目标还亮着');o.p.target=o.e.id;step(o,1/30);ok(lit(o,'wl_soul'));
    near(lit(o,'wl_soul').until-o.g.t,Math.min(...T(o.e,'wl_husk',o).ends)-o.g.t,1e-6);
    const pain=T(o.e,'wl_pain',o);pain.g=3;o.p.res=0;let bites=0;const old=khWlBite;khWlBite=function(g,u,t,b,x){if(x===2)bites++;return old.apply(this,arguments)};
    const L=smite(o,()=>cast(o,'wl_soul'));eq(L[0][0],'wl_soul');eq(khWlHusks(o.g,o.e,o.p.id),0);eq(pain.g,3+R.push);ok(!lit(o,'wl_soul'));
    step(o,.8);khWlBite=old;eq(bites,3*R.rip,'三魂俱裂');for(const id of WL_IDS)ok(T(o.e,id,o),'咒都留着');ok(pain.g<=3+R.push+1,'连跳不涨苦痛');ok(o.p.res<1.6,'连跳不回魄 '+o.p.res);
    // 没点三魂俱裂就不连跳
    const q=scene(hero(40,'k1b'));for(const id of WL_IDS)cast(q,id);souls(q);cast(q,'wl_soul');ok(!q.p.wl.rip);
    // 生魂自己散了就灭
    souls(q);ok(lit(q,'wl_soul'));step(q,KH_WL.husk.dur+.1);ok(!lit(q,'wl_soul'));
  }
  { // 痛极：涨满才亮，结清归零，送一次夜哭。苦痛断了就灭
    const o=scene();cast(o,'wl_pain');const b=T(o.e,'wl_pain',o);b.g=cap-1;step(o,1/30);ok(!lit(o,'wl_pain'));b.g=cap;step(o,1/30);ok(lit(o,'wl_pain'));
    const L=smite(o,()=>cast(o,'wl_pain'));eq(L[0][0],'wl_pain');eq(b.g,0);near(b.t,15,1e-6);eq(lit(o,'wl_rot').stacks,1);step(o,1/30);ok(!lit(o,'wl_pain'));
    b.g=cap;step(o,1/30);ok(lit(o,'wl_pain'));b.t=.01;step(o,.1);ok(!lit(o,'wl_pain'));
  }
  { // 引导中按亮键，抽魂放完自己接回；公共冷却里也能预按
    const o=scene();for(const id of WL_IDS)cast(o,id);o.p.gcd=0;cast(o,'wl_drain');step(o,1.2);souls(o);cast(o,'wl_soul');ok(!o.p.cast);step(o,1.3);ok(o.p.cast?.chan,'没接回抽魂');
  }
  { // 护体：三道齐了一起喂进去挡 45%，不够三道不动
    const o=scene(hero(40,'k12'));khWlPeel(o.g,o.p,o.e);khWlPeel(o.g,o.p,o.e);cast(o,'wl_shell');near(o.p.shield,o.p.hpMax*.25,1);eq(khWlHusks(o.g,o.e,o.p.id),2);
    o.p.shield=0;o.p.cds.wl_shell=0;khWlPeel(o.g,o.p,o.e);step(o,1/30);ok(khWlFed(o.g,o.p));cast(o,'wl_shell');near(o.p.shield,o.p.hpMax*(.25+R.eat),1);eq(khWlHusks(o.g,o.e,o.p.id),0);
    step(o,1/30);ok(!lit(o,'wl_soul'),'魂喂了盾就没得吞');
  }
  { // 移咒：缺哪道搬哪道，时间从头算，原目标不少。倒下 10 秒内也行，再久不行
    const o=scene(hero(),3);o.es[2].x=o.p.x-300;for(const id of WL_IDS)cast(o,id);step(o,6);T(o.e,'wl_pain',o).g=9;step(o,1/30);
    const was=WL_IDS.map(id=>T(o.e,id,o).t);o.p.target=o.es[2].id;step(o,1/30);eq(khWlCarry(o.g,o.p,o.es[2]).length,3);cast(o,'wl_plague');
    for(const id of WL_IDS)near(T(o.es[2],id,o).t,WL_CURSE[id].dur,1e-6);eq(T(o.es[2],'wl_pain',o).g,9,'恶咒传承带着层数');WL_IDS.forEach((id,i)=>near(T(o.e,id,o).t,was[i],.1));
    ok(!khWlCarry(o.g,o.p,o.es[2]),'已经齐了');
    for(const [wait,want] of [[R.recall-.5,true],[R.recall+.5,false]]){
      const q=scene(hero(40,'k19'),2);q.es[1].x=q.p.x-300;for(const id of WL_IDS)cast(q,id);step(q,3);kill(q.g,q.e,q.p);q.p.target=q.es[1].id;step(q,wait);
      q.p.gcd=0;eq(castSk(q.g,q.p,'wl_plague',true),want?'ok':'nocurse');if(want){eq(khWlSpreadOf(q.p,q.es[1]).length,3);eq(T(q.es[1],'wl_pain',q).g,0,'没点传承从头涨')}
    }
  }
  { // 不成环的场合：竞技场、战场、没主修、咒没装齐。抽魂照老数，不亮键
    const base=o=>khWlDrainDmg(o.g,o.p)/(1+skb(o.p,'wl_drain','dmg'));
    let o=scene();ok(khWlLoop(o.g,o.p));eq(base(o),R.drain);near(khWlBack(o.g,o.p),R.back+.05,1e-9);
    o=scene(hero(40),1,id=>id!=='wl_pain');ok(!khWlLoop(o.g,o.p));eq(base(o),KH_WL.drain.dmg);
    o=scene(hero(5));ok(!khWlLoop(o.g,o.p));eq(base(o),KH_WL.drain.dmg);
    o=scene();const kind=o.g.kind;o.g.kind='arena';ok(!khWlLoop(o.g,o.p));near(khWlBack(o.g,o.p),KH_WL.husk.back+.05,1e-9);o.g.kind=kind;
    ok(!khWlLoop(scene((()=>{const c=newChar('seal','human','warlock','兽');c.lv=40;khTalTop(c,1);return c})()).g,G.player));
  }
  { // 三格核心状态和战报名字
    const o=scene();for(const id of WL_IDS)cast(o,id);T(o.e,'wl_pain',o).g=cap;khWlCry(o.g,o.p);souls(o);
    const L=[];khCollectCore(o.g,o.p,e=>L.push(e));eq(L.filter(khCoreCell).map(e=>e.label+e.value).join(),'生魂3/3,苦痛'+cap+'/'+cap+',夜哭1/'+R.store);ok(L[1].hot);
    o.g.led={m:{},at(u,k){this.k=k}};const seen=[];for(const id of ['wl_pain','wl_soul','wl_rot']){cast(o,id);seen.push(o.g.led.k)}
    for(const id of ['wl_cry','wl_devour','wl_agony'])ok(SK[id].hidden&&SK[id].n);
  }
  { // 急速让三种咒都跳得更快，持续时间不变。召唤和没有急速的一秒一跳
    const bites=(speed,id)=>{const o=scene();o.p.sec.speed=speed;let n=0;const old=khWlBite;khWlBite=function(g,u,t,b,x){if(!x&&b.id===id)n++;return old.apply(this,arguments)};
      try{cast(o,id);step(o,WL_CURSE[id].dur-.05);ok(T(o.e,id,o),'没被提前跳完');step(o,.2);ok(!T(o.e,id,o),'没有变长')}finally{khWlBite=old}return n};
    for(const id of WL_IDS){const d=WL_CURSE[id].dur,a=bites(1,id),b=bites(1/1.25,id);near(a,d+(id==='wl_rot'),0);near(b-a,d*.25,1,id+' 急速两成五')}
  }
  { // 换上更好的：同装等同主属性的项链，折磨挑急速那件，召唤挑精通那件。套装和骨笛的绿字也是急速、精通打头
    const base=Object.values(ITEM).find(i=>i.slot==='neck'&&i.q===3&&!i.effect&&!i.setTier&&!i.khRare&&!i.cls&&!i.setCls&&(i.minLv||i.lv||1)<=40);ok(base,'没有普通项链');
    const kinds={haste:{haste:20,mastery:10},mastery:{mastery:20,haste:10},vers:{vers:20,crit:10},crit:{crit:20,vers:10}};
    for(const k in kinds)ITEM['zz_'+k]={...base,id:'zz_'+k,n:'试件'+k,affix:Object.keys(kinds[k]),green:kinds[k],crit:(kinds[k].crit||0)/10};
    for(const [ti,want,order] of [[0,'haste','crit vers mastery haste'],[1,'mastery','haste mastery vers crit']])for(const list of [order.split(' '),order.split(' ').reverse()]){
      const c=newChar('seal','human','warlock','换装');c.lv=40;khTalTop(c,ti);delete c.eq.neck;c.khGear=null;delete c.khGear;c.bag=list.map(k=>'zz_'+k);CH=c;SAVE.chars=[c];G=null;
      ok(equipBest(c)>0);eq(c.eq.neck,'zz_'+want,TREE.warlock[ti].n+' '+list);eq(equipBest(c),0,'再点一次不来回换');
    }
    for(const k in kinds)delete ITEM['zz_'+k];
    const pref=KH_SUIT_PREF.warlock[0].split(' '),W=KH_STAT_W.warlock0,at={crit:0,haste:1,mastery:2,vers:3};
    eq(pref.join(),Object.keys(at).sort((a,b)=>W[at[b]]-W[at[a]]).join(),'套装绿字的先后和换装权重一致');
    eq(ITEM[khOrangeId('warlock',0)].affix.join(),'haste,mastery');
  }
  { // 传染先于亮键：旁边的怪没咒，三咒还长、痛极也亮着，自动先传再结清，涨满的层数跟着过去
    const o=scene(hero(),3);o.g.auto=true;for(const id of WL_IDS)cast(o,id);T(o.e,'wl_pain',o).g=cap;step(o,1/30);ok(lit(o,'wl_pain'));o.p.gcd=0;
    khWlAI(o.g,o.p,o.e,o.es,true);eq(T(o.es[1],'wl_pain',o)?.g,cap);o.p.gcd=0;khWlAI(o.g,o.p,o.e,o.es,true);eq(T(o.e,'wl_pain',o).g,0);
  }
  { // 自动打法会用三种亮键，不会把抽魂当亮键等
    const o=scene();o.g.auto=true;let s=11;o.g.rnd=()=>((s=(s*48271)%2147483647)/2147483647);const n={},e0=ev;
    ev=function(g,x){if(x.k==='wlReap')n[x.id]=(n[x.id]||0)+1;return e0.apply(this,arguments)};
    step(o,60,()=>{o.p.mx=o.p.my=0;khWlAI(o.g,o.p,o.e,[o.e],true)});ev=e0;
    ok(n.wl_rot>=5&&n.wl_soul>=3&&n.wl_pain>=3,'自动没用亮键 '+JSON.stringify(n));for(const id of WL_IDS)ok(T(o.e,id,o));
  }
  console.log('折磨三咒成环专项通过：夜哭、吞魂、痛极、三魂俱裂、移咒、吃魂保命、熄灭、不成环的场合、急速、换装和自动打法。');
}
vm.runInNewContext(require('./field-fixture.cjs')(raw).replace('/* party05-end */',()=>';('+run.toString()+')();'),{
  assert,console,document:{head:{insertAdjacentHTML(){}},querySelectorAll(){return []},querySelector(){return null}},window:{addEventListener(){}},setInterval(){}
},{filename:file,timeout:60000});
