'use strict';
// node tests/ratings-test.cjs [index.html]。仅在可信本地构建上运行。橙武封存和打开各跑一遍，可得配装按当时的掉落池取样。
const {readFileSync}=require('node:fs');
const {Script}=require('node:vm');
const assert=require('node:assert/strict');
const legend=require('./legend-switch.cjs');

function run(){
  const close=(got,want)=>check.ok(Math.abs(got-want)<1e-9,got+' ≠ '+want);
  const gains={crit:.0015,haste:.0015,mastery:.0016,vers:.0012,dodge:.001,parry:.001,block:.0021,leech:.0007,mana:.0018,pen:.0012};
  const gain=(it,k)=>(it.green[k]||0)*gains[k];
  const guard=it=>gain(it,'dodge')+gain(it,'parry')+gain(it,'block');
  const make=cls=>Object.assign(newChar('seal','human',cls,'配装回归'),{lv:40,eq:{}});
  check.equal(khStatPct(khRatingGain('crit',1)),'0.2%');
  check.equal(khStatPct(-khRatingGain('crit',1)),'-0.2%');
  const boosted=['crit','haste','mastery','vers','mana','pen'];
  // 独立的分段预期。阈值按装备基础换算后判断，不把前一段的增量算进下一段。
  function adjusted(k,x){
    if(!boosted.includes(k))return x;
    if(x<=.1)return x*1.3;
    if(x<=.2)return .13+(x-.1)*1.15;
    return x+.045;
  }
  for(const [k,factor] of Object.entries(gains)){
    close(KH_GAINS[k],factor);
    for(const [x,want] of [[0,0],[.05,.065],[.1,.13],[.15,.1875],[.2,.245],[.27,.315]]){
      close(khRatingGain(k,x/factor),boosted.includes(k)?want:x);
    }
    // 整数装备点跨过两道门槛时仍按实际占用的区间结算。
    for(const edge of [.1,.2]){
      const n=Math.floor(edge/factor);
      for(const p of [n-1,n,n+1])close(khRatingGain(k,p),adjusted(k,p*factor));
    }
  }
  // 从实际掉落与升阶链取样。14 个槽位按单属性分别选装，双戒和双饰品遵循现有穿戴规则。
  for(const cls of CLS_LIST){
    const ch=make(cls),pool=new Set(),beforeNight=new Set();
    for(const boss in KH_LOOT_RULE){
      const {base,sets,rares,legends}=khLootInfo(boss,null,cls);
      for(const {id,p} of [...base,...sets,...rares,...legends])if(p>0){
        pool.add(id);
        if(!boss.startsWith('nt_'))beforeNight.add(id);
      }
    }
    for(const id of pool)if(KH_ASCEND[id])pool.add(KH_ASCEND[id].next);
    for(let t=0;t<=TIER_MAX;t++)for(const slot of SLOTS){
      const id=greenFor(cls,slot,t);
      pool.add(id);beforeNight.add(id);
    }
    const gear=[...pool].map(id=>khGearView(ITEM[id],ch)).filter(it=>mayEquip(ch,it));
    check.equal(gear.some(it=>it.legend),KH_LEGEND_ON,'传说只在打开开关时可得');
    function best(k,tier=0){
      ch.eq={};
      const score=k==='guard'?guard:it=>gain(it,k);
      const sorted=gear.filter(it=>tier!==2||beforeNight.has(it.id)).sort((a,b)=>score(b)-score(a)||b.il-a.il);
      for(const slot of SLOTS){
        const it=sorted.find(it=>(!tier||!KH_WEAVE_PARTS.includes(slot)||it.setTier===tier)&&khCanSlot(ch,it,slot));
        check.ok(it,cls+' 缺少 '+slot);
        ch.eq[slot]=it.id;
      }
      if(tier)check.equal(khSetCount(ch,tier),6);
      check.equal(new Set(Object.values(ch.eq)).size,14);
      const old=JSON.stringify(ch),st=charStats(ch),s=st.sec;
      check.equal(JSON.stringify(ch),old,'只读取旧装备');
      const items=Object.values(ch.eq).map(id=>khGearView(ITEM[id],ch));
      const raw=items.reduce((n,it)=>n+score(it),0),expected=adjusted(k,raw);
      if(k==='guard')close(s.dodge+s.parry+s.block,expected);
      else{
        close((s.rating[k]||0)*gains[k],raw);
        close(khRatingGain(k,s.rating[k]),expected);
        if(k==='crit'){
          const fixed=items.reduce((n,it)=>n+(it.relic==='sky' ? .02 : it.relic==='edge' ? .01 : 0),0);
          close(st.crit,.05+fixed+expected);
        }
        else close(s[k],expected);
      }
      return expected;
    }
    for(const tier of [2,3]){
      const top=['crit','haste','mastery','vers'].map(k=>best(k,tier));
      check.ok(top.slice(0,3).every(v=>v>.20),cls+' T'+tier+' 专堆未超过 20%');
      console.log(cls,'T'+tier+' 六件分别专堆暴击 / 急速 / 精通 / 全能',top.map(khStatPct).join(' '));
    }
    const vers=best('vers'),pen=best('pen'),leech=best('leech'),def=best('guard');
    check.ok(vers>.20,cls+' 全能未超过 20%');
    if(cls==='rogue'||cls==='hunter')check.ok(pen>.20);
    if(cls==='mage'||cls==='priest')check.ok(best('mana')>.20);
    check.ok(leech<.13&&def<.41,cls+' 吸血或防御三项超出预算');
    console.log(cls,'散搭全能 / 破甲 / 吸血 / 防御合计',[vers,pen,leech,def].map(khStatPct).join(' '));
  }
  // 角色页每栏显示实穿物品的装等。双戒和双饰品分别取值，空位不显示。
  {
    const previous=CH;
    CH=make('mage');
    SLOTS.forEach((slot,i)=>{CH.eq[slot]=greenFor(CH.cls,slot,i+4)});
    const page=khFitCharPage(charStats(CH)),level=tile=>tile.match(/class="khFIl"[^>]*>(\d+)</)?.[1];
    check.equal(page.match(/class="khFIl"/g)?.length,14);
    for(const slot of SLOTS){
      const tile=khFitTile(slot),il=ITEM[CH.eq[slot]].il;
      check.ok(page.includes(tile),slot);
      check.equal(level(tile),String(il),slot);
      for(const attr of ['title','aria-label'])check.match(tile,new RegExp(attr+'="[^"]*装等 '+il+'(?![0-9])'),slot);
    }
    CH.eq.head='set2_mage_head';
    const head=ITEM[CH.eq.head];
    check.notEqual(head.il,head.minLv||head.lv);
    check.equal(level(khFitTile('head')),String(head.il));
    delete CH.eq.head;
    check.doesNotMatch(khFitTile('head'),/khFIl|装等/);
    CH=previous;
  }
  // 旧数据里即便重复写入相同戒指或饰品，换算时也只能计入一次。
  {
    const ch=make('hunter');
    ch.eq={ring:'nt_count_ring',trinket:'nt_dragon_trinket'};
    const once=charStats(ch);
    ch.eq.ring2=ch.eq.ring;ch.eq.trinket2=ch.eq.trinket;
    check.deepEqual(charStats(ch).sec,once.sec);
  }
  // 玩家与固定靶走真实的战斗函数，不带天赋、套装奖励、种族暴击或临时增益。
  function trial(cls,eq){
    const ch=make(cls);
    for(const [slot,id] of Object.entries(eq)){
      check.ok(khCanSlot(ch,ITEM[id],slot),id);ch.eq[slot]=id;
    }
    const g=baseG('field',1234,{}),u=mkHero(g,charStats(ch),0,0,true);
    const t=mkUnit(g,{x:30,kind:'mob',team:1,combat:true,threat:{},hp:1e6,hpMax:1e6});
    u.target=t.id;g.calm=0;g.rnd=()=>.99;
    return {ch,g,u,t};
  }
  {
    const {ch,g,u,t}=trial('hunter',{weapon:'q7_bow',legs:'r2_legs2',chest:'r4_chest2',trinket:'nt_dragon_trinket'});
    const s=u.sec;
    check.ok(s.mastery&&s.pen&&s.vers&&s.haste&&s.leech);
    close(u.crit,.05+adjusted('crit',s.rating.crit*gains.crit));
    const sheet=khStatSheet(ch);
    check.ok(sheet.includes('绿字加成')&&sheet.includes('总暴击率 8.51%')&&sheet.includes('>3.51%</b>'));
    check.ok(khItemLines(ITEM.nt_dragon_trinket,ch).includes('暴击 +18（+3.51%）'));
    check.ok(khFitDelta(ch,ITEM.nt_king_trinket,ITEM.nt_dragon_trinket).includes('暴击 -18（-3.51%）'));
    u.hp=100;
    const dmg=Math.round(1000*(1+s.vers)*(1+s.pen)*(1+s.mastery));
    check.equal(dealDmg(g,u,t,1000,{phys:1,raw:1}),dmg);
    check.equal(u.hp,100+Math.round(dmg*s.leech));
    check.equal(dealDmg(g,u,t,1000,{raw:1}),Math.round(1000*(1+s.vers)));
    g.rnd=()=>u.crit-.001;
    check.ok(dealDmg(g,u,t,1000,{raw:1})<0,'装备暴击未触发');
    unitUpdate(g,u,TICK);
    close(u.autoT,s.weapon.iv/(1+s.haste));
    refreshHero(g,charStats(make('hunter')));
    close(u.crit,.05);close(u.sec.speed,1);close(u.dmgP,1);
  }
  {
    // 同一件 +18 暴击，身上已有 66 点时跨段，换上、卸下应各差 3.12 个百分点。
    const {ch}=trial('hunter',{weapon:'khlegend_hunter',head:'set2_hunter_head',ring:'rare6_nt_king',trinket:'nt_king_trinket'});
    const before=charStats(ch);
    check.equal(before.sec.rating.crit,66);
    delete ch.eq.trinket;
    check.ok(khFitDelta(ch,ITEM.nt_dragon_trinket,null).includes('暴击 +18（+3.12%）'));
    ch.eq.trinket='nt_king_trinket';
    const add=khFitDelta(ch,ITEM.nt_dragon_trinket,ITEM.nt_king_trinket);
    check.ok(add.includes('暴击 +18（+3.12%）'),add);
    ch.eq.trinket='nt_dragon_trinket';
    close(charStats(ch).crit-before.crit,.0312);
    const remove=khFitDelta(ch,ITEM.nt_king_trinket,ITEM.nt_dragon_trinket);
    check.ok(remove.includes('暴击 -18（-3.12%）'),remove);
  }
  {
    const {g,u,t}=trial('mage',{weapon:'q3_staff',legs:'r2_legs'});
    check.ok(u.sec.mana&&u.sec.haste&&u.sec.mastery);
    u.res=0;unitUpdate(g,u,TICK);
    close(u.res,CLS.mage.res.regen*(1+u.sec.mana)*TICK);
    u.res=u.resMax;
    check.equal(castSk(g,u,'m_bolt'),'ok');
    close(u.cast.dur,SK.m_bolt.cast/(1+u.sec.haste));
    close(u.gcd,GCD/(1+u.sec.haste));
    check.equal(dealDmg(g,u,t,1000,{raw:1}),Math.round(1000*(1+u.sec.vers)*(1+u.sec.mastery)));
  }
  {
    const {g,u}=trial('priest',{chest:'q8_chest'});
    u.hp=1;
    const bonus=(1+u.sec.vers)*(1+u.sec.mastery);
    check.equal(healU(g,u,u,100),Math.round(100*u.pow*bonus));
    check.equal(healU(g,u,u,100,1,true),Math.round(100*bonus));
  }
  {
    const {g,u,t}=trial('paladin',{weapon:'set3_paladin_weapon',head:'q7_head3',chest:'r4_chest3'});
    const {dodge,parry,block,vers,mastery}=u.sec;
    check.ok(dodge&&parry&&block&&vers&&mastery);
    const hit=(roll,melee=1)=>{g.rnd=()=>roll;return dealDmg(g,t,u,1000,{raw:1,phys:1,melee})};
    const plain=1000*(1-vers/2)*(1-mastery)*(1-u.armor);
    check.equal(hit(dodge/2),0);check.equal(g.ev.at(-1).khGuard,'dodge');
    check.equal(hit(dodge+parry/2),0);check.equal(g.ev.at(-1).khGuard,'parry');
    check.equal(hit(dodge+parry+block/2),Math.round(plain*.65));
    check.equal(hit(.99),Math.round(plain));
    check.equal(hit(0,0),Math.round(plain));
    close(u.thr,CLS.paladin.thr*(1+mastery));
  }
}
const file=process.argv[2]||'index.html';
const js=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert.ok(js,'未找到 05 主程序');
for(const on of [false,true])new Script(legend(js,on).replace('/* party05-end */',()=>'('+run.toString()+')()'),{filename:file}).runInNewContext({
  document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}}},
  window:{addEventListener(){}},setInterval(){},check:assert,console
},{timeout:30000});
console.log('通过 · 六职业 T2 与 T3 可得配装、分段换算与跨档换装、暴击与急速、伤害治疗、回蓝、吸血和近战防御');
