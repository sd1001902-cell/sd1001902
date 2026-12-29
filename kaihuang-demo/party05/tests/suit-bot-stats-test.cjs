'use strict';
// node tests/suit-bot-stats-test.cjs [index.html]。只读本地入口，在内存里测试临时玩家和队友。
const {readFileSync}=require('node:fs');
const {Script}=require('node:vm');
const check=require('node:assert/strict');

function run(){
  loadGame();SND_ON=false;
  const ch=newChar('seal','human','mage','测试队长');ch.lv=40;addChar(ch);
  const parts=KH_WEAVE_PARTS.filter(Boolean);
  const near=(a,b)=>check.ok(Math.abs(a-b)<1e-9,a+' ≠ '+b);
  // 独立从同等级绿装计算伙伴的强度、生命与暴击，不调用伙伴评分或重复套用两件加成。
  function sum(eq,ti,heal){
    const t={pow:0,hp:0,crit:0};
    for(const slot of SLOTS){
      const it=ITEM[eq[slot]];if(!it)continue;
      const x=khSuitFormView(it,ti).green;
      t.pow+=it.pow;t.hp+=it.sta;
      for(const [k,v] of Object.entries(x)){
        if(k==='crit')t.crit+=v;
        else if(['block','dodge','parry','leech'].includes(k))t.hp+=.32*v;
        else if(['haste','vers','mastery',heal?'mana':'pen'].includes(k))t.pow+=.32*v;
      }
    }
    return t;
  }
  let sets=0;
  for(const c of CLS_LIST)for(let ti=0;ti<3;ti++){
    const p={c,n:'队友'+c,r:'human',f:'seal',skill:.8,i:1},role=TREE[c][ti].role||'dps';
    const start=khGuildStarter(p,40),g=sum(start,ti,role==='heal');
    check.equal(khGuildSpecIndex(p,role,{flags:{khBranch:ti+1},tree:(ti+1)%3}),ti);
    check.equal(khGuildSpecIndex(p,role,{tree:ti}),ti);
    check.equal(khGuildSpecIndex(p,role,{tree:5}),khChatSpec(p,role));
    for(const tier of KH_TIERS)for(const heroic of [false,true]){
      const eq={...start};
      for(const s of parts)eq[s]='set'+tier+'_'+c+'_'+s+(heroic?'_hero':'');
      const before=JSON.stringify(eq),t=sum(eq,ti,role==='heal'),e=khGuildEffect(p,40,eq,role,ti);
      const two=1; // 套装只在战斗中触发，无额外面板百分比。
      near(e.pow+1,(216+t.pow)/(216+g.pow)*two);
      near(e.hp+1,(230+t.hp)/(230+g.hp)*two);
      near(e.crit,.022*Math.tanh(.00033*(t.crit-g.crit)/.022));
      check.deepEqual([e.two,e.four,e.six],[tier,tier,tier]);
      const battle=kit=>khAutoUnit({seed:12},{p,lv:40,role,tree:ti,eq:kit},{});
      const a=battle(start),b=battle(eq),crit=.15+botTalOf(c,40,ti,p.f,p.r).crit;
      // 自主出团直接用正式队友面板，装备评分不作为额外属性。
      const actual=eq=>charStats(khPartyChar({cls:c,lv:40,name:p.n,race:p.r,fac:p.f},ti,khFitKit(p,40,{eq}),40));
      const A=actual(start),B=actual(eq);
      const force=t=>t.pow*t.dmgP*(1+.6*t.crit)*(1+t.sec.haste);
      near(a.max,A.hpMax);near(b.max,B.hpMax);
      near(b.dps/a.dps,force(B)/force(A));
      check.equal(JSON.stringify(eq),before);
      sets++;
    }
    // 同一件衣服的需求、离线分配与实际穿戴须按同一个分支评估。
    p.kit={eq:start,log:[],seen:[]};
    const it=ITEM['set3_'+c+'_head_hero'],profile={p,lv:40,kit:p.kit};
    const v=khBotImprovement(profile,it,role,ti),who={cls:c,lv:40,eq:start,role,tree:ti};
    check.ok(v,c+ti);
    near(v.value,itemScore(it,who)-itemScore(ITEM[start.head],who));
    near(v.gain,khGuildEffect(p,40,v.eq,role,ti).score);
    near(khAutoNeed({p,role,tree:ti,lv:40},it).gain,v.value);
    check.equal(khBotIntent({guildRole:role,khTi:ti},profile,it),'need');
    check.equal(khBotImprovement({...profile,lv:39},it,role,ti),null);
    check.deepEqual(khGuildEffect(p,39,{head:it.id},role,ti),khGuildEffect(p,39,{},role,ti));
    check.deepEqual(khGuildEffect(p,40,{feet:it.id},role,ti),khGuildEffect(p,40,{},role,ti));
  }
  // 同职责不同主修时，开箱保存当时分支，重新查看不借用其他人的装备和天赋。
  const p={c:'warrior',n:'先锋',r:'human',f:'seal'},eq=khGuildStarter(p,40);
  for(const s of parts)eq[s]='set2_warrior_'+s;
  const key=khCrewKey(p.n,p.c,p.r),kit={lv:40,eq,log:[],seen:[]};
  (CH.khCrewGear||={})[key]=kit;
  const u={kind:'bot',name:p.n,cls:p.c,race:p.r,fac:p.f,lv:40,tree:2,flags:{khBranch:3},
    role:'dps',alive:true,hp:400,hpMax:800,crit:.1,armor:.2,gear:{eq}};
  const saved=JSON.stringify(kit),state=()=>[u.pow,u.hpMax,u.crit,u.armor];
  khGuildBind(u);const first=state();
  khGuildBind(u,true);check.deepEqual(state(),first);
  check.ok(Math.abs(u.hp/u.hpMax-.5)<.001);
  check.deepEqual(u.sec,charStats(khPartyChar(u,2,kit)).sec);
  const it=ITEM.set3_warrior_head_hero,draw=khDrawLoot;
  khDrawLoot=()=>({picks:[it]});
  const [r]=rollLoot(CH,it.from,[{kind:'pc',name:CH.name,cls:CH.cls,race:CH.race,fac:CH.fac},u],()=>.99,true);
  khDrawLoot=draw;
  const x=JSON.parse(JSON.stringify(r.rolls[1]));
  check.equal(x.khTi,2);check.equal(x.choice,'greed','不拆 T2 六件，优先让给当场需要的队员');
  u.tree=1;u.flags.khBranch=2;khGuildBind(u,true);
  check.notDeepEqual(state(),first);
  const v=khRollUpgrade(CH,{looks:[]},r,x);
  check.deepEqual(v.a,khGuildEffect(p,40,eq,'dps',2));
  delete x.khTi;
  check.deepEqual(khRollUpgrade(CH,{looks:[]},r,x).a,khGuildEffect(p,40,eq,'dps',khChatSpec(p,'dps')));
  u.tree=2;u.flags.khBranch=3;khGuildBind(u,true);
  check.deepEqual(state(),first);check.equal(JSON.stringify(kit),saved);
  console.log('通过 ·',sets,'套伙伴装备，18 主修入场与自主出团折算、掷点主修快照、旧档兜底、换系重绑与等级限制');
}
const file=process.argv[2]||'index.html';
const js=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
check.ok(js,'未找到游戏入口');
const disk=new Map(),context={
  check,console,window:{addEventListener(){}},document:{head:{insertAdjacentHTML(){}},querySelectorAll:()=>[]},setInterval(){},
  localStorage:{getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)}
};
new Script(js.replace('/* party05-end */',()=>'('+run.toString()+')();'),{filename:file}).runInNewContext(context,{timeout:15000});
