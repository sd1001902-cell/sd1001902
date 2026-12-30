'use strict';
// node tests/legend-seal-test.cjs [index.html]。橙色武器封存：同一份页面按封存、打开各载入一次，存档文本在两边来回传。
// 只用进程内的临时角色、存档和随机礼码。打开后的特效细节见 legend-forms-test.cjs、legend-ui-test.cjs。
const {readFileSync}=require('node:fs');
const {Script}=require('node:vm');
const {webcrypto,randomBytes}=require('node:crypto');
const check=require('node:assert/strict');
const legend=require('./legend-switch.cjs');

const NOTE='橙色武器本赛季封存，效果暂停，物品为你留着。';

function fixtures(){
  SND_ON=false;
  const marks=['khLegend','khForm','khWeapon'];
  const versions=cls=>['','_55','_57'].flatMap(s=>[KH_LEGEND[cls]+s,KH_LEGEND[cls]+s+'_hero']);
  let seq=0;
  function make(cls,ti,weapon=KH_LEGEND[cls]+'_57_hero'){
    const c=newChar('seal','human',cls,'封存'+(++seq));
    c.lv=40;lvLearn(c);
    for(const branch of botTrees(cls,ti))for(const t of TREE[cls][branch].t)while(talAdd(c,t.id)){}
    check.ok(khMainSet(c,ti));
    c.eq={weapon};
    return c;
  }
  // gear.wq 是武器品质，随展示一起变
  const strip=st=>{const flags={...st.flags};for(const k of marks)delete flags[k];return {...st,flags,gear:{...st.gear,wq:0}}};
  // 面板：18 个主修 × 6 个版本。去掉三个标记后，数值、形态、外观和说明里的白字绿字都拿出来比。
  function panels(){
    const out=[];
    for(const cls of CLS_LIST)for(const ti of [0,1,2])for(const id of versions(cls)){
      const c=CH=make(cls,ti,id),st=charStats(c),it=ITEM[id],v=khLegendView(it,c),look=heroLook({...st,cls,race:c.race,fac:c.fac});
      out.push({key:cls+ti,id,marks:marks.map(k=>st.flags[k]??null),worn:khLegendWorn(c),
        same:JSON.stringify([{...strip(st),name:''},v.n,v.shape,v.green,v.affix,v.look,v.lore,v.khForm,v.il,v.wspd,v.wmin,v.wmax,v.price,
          khItemLines(it,c),khStatSheet(c),look.G.wp.khForm,look.G.wp.off||'']),
        q:[it.q,v.q],text:[it.effect,it.legendText,it.source,v.effect,v.legendText,v.source],
        name:itName(id),card:khGearInfo(c,it,{allSet:true})});
    }
    CH=null;return out;
  }
  // mode 为 plain 时拿掉标记，force 时强行补上
  function sheet(c,cls,ti,mode){
    const st=charStats(c);
    if(mode==='plain')for(const k of marks)delete st.flags[k];
    if(mode==='force')Object.assign(st.flags,{khLegend:cls,khForm:cls+ti,khWeapon:c.eq.weapon});
    return st;
  }
  // 五人本：全自动打北极天柜 40 秒，四名电脑队友同场
  function dive(cls,ti,mode=''){
    const c=make(cls,ti),g=G=newDungeon(sheet(c,cls,ti,mode),'tiangui',991,{auto:true}),p=g.player;
    let pulses=0,shells=0;
    for(let n=0;n<Math.round(40/TICK)&&g.state!=='done'&&g.state!=='wipe';n++){
      tickG(g);pulses+=g.ev.filter(e=>e.k==='khLegend').length;shells+=g.party.some(u=>u.khShell>0||u.khSoul);g.ev.length=0;
    }
    G=null;
    const extra=Object.values(g.led?.m||{}).reduce((n,L)=>n+(L.d[c.eq.weapon]||0)+(L.h[c.eq.weapon]||0),0);
    return {pulses,shells,extra,total:JSON.stringify([g.t,g.state,...g.party.map(u=>[u.dmg,u.heal,u.taken])])};
  }
  // 野外：木桩会还手，旁边有一名常年残血的队友，治疗技能每秒各放一次
  function fight(cls,ti,mode=''){
    const c=make(cls,ti),st=sheet(c,cls,ti,mode),id=c.eq.weapon;
    const g=baseG('field',45119,{auto:false}),p=mkHero(g,st,0,0,true),b=mkMob(g,'t_fei',40,0,0,{face:0});
    const a=mkHero(g,charStats(make('warrior',0,'')),20,20,false);
    g.led=ledNew();g.khBasic=false;g.calm=0;g.pull=true;g.manual=true;
    g.boss=b;b.combat=true;b.hp=b.hpMax=1e10;p.target=b.id;b.threat[p.id]=1;
    p.x=p.px=CLS[cls].auto?.melee?-45:cls==='hunter'?-280:-140;if(p.pet)p.pet.x=p.pet.px=p.x-30;
    const heals=['pl_light','p_prayer','p_ward'].filter(k=>SK[k]&&CLS[cls].sk.concat(knownSkills(c)).includes(k)&&TREE[cls][ti].role==='heal');
    let pulses=0,shells=0;
    const brain=mobAI,ally=botAI;mobAI=botAI=()=>{};
    try{
      for(let n=0;n<Math.round(20/TICK);n++){
        soloAI(g,p,TICK);if(!(p.cds[p.sk[SK_SLOTS]]>0))g.input.press.push(SK_SLOTS);
        g.input.mx=p.mx;g.input.my=p.my;
        if(n%30===0){
          a.hp=Math.round(a.hpMax*.2);p.hp=p.hpMax;
          dealDmg(g,b,p,p.hpMax*.06,{raw:1,melee:1,phys:1});
          for(const k of heals)doSkill(g,p,k,a);
          dealDmg(g,b,a,a.hpMax*.1,{raw:1});
          if(cls==='warrior'&&!ti&&n%300===0){doSkill(g,p,'w_bash',b);doSkill(g,p,'w_wall',p)}
        }
        tickG(g);
        pulses+=g.ev.filter(e=>e.k==='khLegend').length;shells+=g.party.some(u=>u.khShell>0||u.khSoul);
        g.ev.length=0;
      }
    }finally{mobAI=brain;botAI=ally}
    const L=g.led.m[p.id];
    return {pulses,shells,extra:(L.d[id]||0)+(L.h[id]||0),total:JSON.stringify([p.dmg,p.heal,p.taken,b.taken])};
  }
  // 掉落：全部首领、两种难度、三种固定点数、三档保底次数
  function drops(){
    const out=[],count={};
    for(const boss of Object.keys(KH_LOOT_RULE))for(const hero of [false,true])for(const n of [0,17,40]){
      const c={cls:'mage',khFinds:{},bag:[],eq:{}};
      for(const roll of [0,.5,.9999]){
        if(n)c.khLegPity=n;else delete c.khLegPity;
        const info=khLootInfo(boss,null,c.cls,hero,c),{picks,ride}=khDrawLoot(boss,[{cls:'mage'},{cls:'rogue'}],c.cls,()=>roll,hero,c);
        const arms=picks.filter(it=>it.legend).length;
        count.arms=(count.arms||0)+arms;count.pool=(count.pool||0)+info.legends.length;count.rate=(count.rate||0)+info.legend;
        count.pity=(count.pity||0)+(c.khLegPity!==(n||undefined));
        out.push([boss,hero,n,roll,picks.filter(it=>!it.legend).map(it=>it.id).join(),ride,JSON.stringify([info.base,info.sets,info.rares,info.mounts])].join('|'));
      }
    }
    return {out,count};
  }
  const doc=document.querySelector;
  let html='',buttons=[];
  const page=fn=>{
    const list={querySelector:()=>null},root={isConnected:true,querySelectorAll:()=>[],querySelector:s=>s==='.jList'?list:null};
    document.querySelector=s=>s==='#pbody .khJ'?root:doc(s);
    const real=popup;popup=(title,body,b)=>{html=title+body;buttons=b||[]};
    try{fn();return html}finally{popup=real;document.querySelector=doc}
  };
  return {
    items:()=>JSON.stringify(ITEM),panels,fight,dive,drops,page,
    hit(name){buttons.find(b=>b.t===name).fn();return html},
    get buttons(){return buttons.map(b=>b.t)},
    run:fn=>eval('('+fn+')')(),
    load(){loadGame();return SAVE},save(){check.ok(saveGame());khCheckImport(JSON.parse(khReadDisk()))},
    get data(){return SAVE}
  };
}

const file=process.argv[2]||'index.html';
const js=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
check.ok(js,'未找到游戏入口');
const scripts=[false,true].map(on=>new Script(legend(js,on).replace('/* party05-end */',()=>'globalThis.api=('+fixtures.toString()+')();'),{filename:file}));
function open(on,disk=new Map()){
  const nodes=new Map(),node=s=>{
    if(!nodes.has(s))nodes.set(s,{textContent:'',value:'',hidden:false,dataset:{},style:{},isConnected:true,innerHTML:'',classList:{toggle(){},add(){},remove(){},contains(){return false}},
      querySelector:()=>null,querySelectorAll:()=>[],setAttribute(){},blur(){}});
    return nodes.get(s);
  };
  const math=Object.create(Math);let seed=151;math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const env={check,Math:math,crypto:webcrypto,TextEncoder,TextDecoder,btoa,atob,Date:class extends Date{static now(){return 1797408000000}},
    window:{addEventListener(){}},performance:{now:()=>0},setInterval(){},requestAnimationFrame(){},
    document:{head:{insertAdjacentHTML(){}},querySelector:node,querySelectorAll:()=>[],getElementById:id=>node('#'+id)},
    localStorage:{getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)}};
  scripts[+on].runInNewContext(env,{timeout:60000});
  return env.api;
}

// —— 物品表：封存只换品质、说明和来源，其余一字不差 ——
const sealed=open(false),opened=open(true);
{
  const a=JSON.parse(sealed.items()),b=JSON.parse(opened.items());
  check.deepEqual(Object.keys(a),Object.keys(b));
  let arms=0;
  for(const id in b){
    if(!b[id].legend){check.deepEqual(a[id],b[id],id);continue}
    arms++;
    const {q,effect,legendText,source,...rest}=b[id],{q:q2,effect:e2,legendText:l2,source:s2,...keep}=a[id];
    check.deepEqual(keep,rest,id);
    check.deepEqual([q2,e2,l2,s2],[3,NOTE,NOTE,''],id);
    check.equal(q,4);check.equal(effect,legendText);check.match(effect,/（仅野外及副本）$/);check.ok(source);
  }
  check.equal(arms,36);
}
// —— 面板：没有标记，白字、绿字、攻速、形态和外观不变 ——
{
  const a=sealed.panels(),b=opened.panels();
  check.equal(a.length,108);
  a.forEach((x,i)=>{
    const y=b[i],at=x.key+' '+x.id;
    check.deepEqual([...x.marks],[null,null,null],at);check.deepEqual([...y.marks],[x.key.slice(0,-1),x.key,x.id],at);
    check.equal(x.worn,x.key,at);check.equal(y.worn,x.key,at);
    check.equal(x.same,y.same,at+' 数值或外观变了');
    check.deepEqual([...x.q,...y.q],[3,3,4,4]);
    check.deepEqual([...x.text],[NOTE,NOTE,'',NOTE,NOTE,''],at);
    check.match(x.name,/class="q3"/);check.match(y.name,/class="q4"/);
    // 说明里只剩一行封存提示，品质写史诗，不提升阶和来源
    check.equal(x.card.split(NOTE).length,2,at);
    check.ok(x.card.includes('史诗 · 武器')&&!/传说|升阶|掉落|仅野外及副本/.test(x.card),at);
    check.ok(y.card.includes('传说 · 武器')&&y.card.includes(y.text[3])&&!y.card.includes('封存'),at);
  });
}
// —— 实战：18 个主修都不触发，强行补上标记也没有。除去特效，两边打出来的数一样 ——
for(const [i,cls] of ['warrior','paladin','hunter','rogue','priest','mage'].entries())for(const ti of [0,1,2]){
  // 五人本每个职业抽一个主修
  for(const scene of ti===i%3?['fight','dive']:['fight']){
    const a=sealed[scene](cls,ti),at=cls+ti+' '+scene;
    check.deepEqual([a.pulses,a.shells,a.extra],[0,0,0],at);
    check.equal(a.total,opened[scene](cls,ti,'plain').total,at+' 去掉特效后应完全一致');
  }
  const f=sealed.fight(cls,ti,'force');
  check.deepEqual([f.pulses,f.shells,f.extra],[0,0,0],cls+ti+' 带着标记也不触发');
  check.ok(opened.fight(cls,ti).pulses>0,cls+ti+' 打开后应触发');
}
// —— 掉落：一件不出，保底次数不动，其他掉落照旧 ——
{
  const a=sealed.drops(),b=opened.drops();
  check.deepEqual({...a.count},{arms:0,pool:0,rate:0,pity:0});
  check.ok(b.count.arms>0&&b.count.pool>0&&b.count.pity>0);
  check.deepEqual([...a.out],[...b.out]);
}
// —— 界面、出售、升阶、兑换和存档来回 ——
const disk=new Map();
const text=h=>h.replace(/<[^>]+>/g,' ');
async function main(){
  const seed=open(true,disk);
  seed.run(()=>{
    loadGame();
    const mage=newChar('seal','human','mage','收藏甲'),war=newChar('seal','human','warrior','收藏乙');
    for(const c of [mage,war]){c.lv=40;c.gold=500;lvLearn(c);check.ok(addChar(c));}
    pickChar(1);
    const base=KH_LEGEND.warrior;
    for(const t of TREE.warrior[1].t)while(talAdd(CH,t.id)){}
    CH.eq={...CH.eq,weapon:base+'_hero'};
    CH.bag=[base,base,base+'_55','khlegend_mage','tg3_sword'];
    for(const id of CH.bag)khRemember(CH,id,{source:'测试'});
    check.ok(khFitSave(CH,0,'出战'));CH.khFits[1]={name:'旧刃',eq:{...CH.eq,weapon:base+'_55'}};CH.khFits[2]=null;
    CH.khStash=[{id:base+'_57',boss:'nt_dragon',kills:2}];
    CH.khWish=[base+'_57_hero'];CH.khShards=12;CH.khLegPity=39;
    CH.vanity={weapon:{id:base}};CH.khEpic='rare6_nt_king';
    const me={n:CH.name,cls:CH.cls,race:CH.race,fac:CH.fac,me:1,choice:'',v:0,dice:[]};
    CH.khLoot=[{boss:'nt_dragon',title:'永夜黑龙',first:false,last:true,index:0,rolls:[{id:base+'_57',boss:'nt_dragon',kills:2,rolls:[me],win:-1,won:false}]}];
  });
  seed.save();seed.load();seed.save();
  const pack=s=>JSON.stringify(s.chars.map(({last,...c})=>c));
  const first=pack(seed.data);
  // 封存、打开交替读写四轮，物品、方案、碎片、保底、心愿、幻化、待领取和未分完的箱子都在
  for(const on of [false,true,false,true]){
    const p=open(on,disk);
    check.equal(pack(p.load()),first,'读档变了 '+on);p.save();check.equal(pack(p.data),first,'存档变了 '+on);
  }

  // 已经付费的实物允许跨封存再次选择，费用不改，其他品质、锁行和绑定仍严格校验。
  for(const wasOpen of [true,false])for(const lock of [-1,0]){
    const copy=new Map(disk),old=open(wasOpen,copy);old.load();
    const fee=old.run('()=>{pickChar(1);CH.gold=8000;const p=khGearEnsure(CH).eq.weapon;'+
      'check.ok(khReforgeStart(CH,p.uid,'+lock+'));return p.pending.cost}');
    old.save();
    const next=open(!wasOpen,copy);next.load();next.save();
    check.equal(next.run(()=>{
      pickChar(1);
      const p=khGearEnsure(CH).eq.weapon;
      check.ok(khGearTrade.validChar(CH));
      for(const change of [x=>x.q=2,x=>x.bound=false,x=>x.pending.cost--]){
        const bad=JSON.parse(JSON.stringify(CH));change(bad.khGear.eq.weapon);
        check.ok(!khGearTrade.validChar(bad))
      }
      if(p.pending.lock===0){
        const bad=JSON.parse(JSON.stringify(CH));bad.khGear.eq.weapon.pending.next[0]=p.roll[0]===60?61:60;
        check.ok(!khGearTrade.validChar(bad))
      }
      const cost=p.pending.cost,gold=CH.gold;check.ok(khReforgeFinish(CH,p.uid,false));
      check.equal(CH.gold,gold);return cost
    }),fee);
    next.save()
  }
  const p=open(false,disk);p.load();
  p.run(()=>{
    const base=KH_LEGEND.warrior,before=JSON.stringify(CH),same=why=>check.equal(JSON.stringify(CH),before,why);
    // 出售、分解、升阶、赠予都不行，确认过也不行
    CH.bag.forEach((id,i)=>{if(ITEM[id].legend){check.ok(khSealed(id));check.equal(sellAt(CH,i,true),0);check.equal(khSafeSpare(CH,id),false);
      check.equal(khSalvage(CH,[{i,id,value:1}],false),false);check.equal(khSalvage(CH,[{i,id,value:1}],true),false)}});
    check.ok(khSpareRows(CH).every(r=>!ITEM[r.id].legend));
    const junk=JSON.parse(before),arms=c=>c.bag.filter(id=>ITEM[id].legend).length;
    sellJunk(junk);check.equal(arms(junk),arms(CH),'卖杂物不带走橙武');
    check.equal(khAscend(CH,CH.eq.weapon,()=>true),false);same('武器、金币和碎片都不动');
    // 照样能装备、换方案、幻化、领取
    check.ok(khFitApply(CH,1).ok);check.equal(CH.eq.weapon,base+'_55');check.ok(khFitApply(CH,0).ok);check.equal(CH.eq.weapon,base+'_hero');
    check.equal(khVanityClean(CH).weapon.id,base);
    check.ok(khStashTake(CH,CH.khStash[0]));check.ok(CH.bag.includes(base+'_57')&&!CH.khStash);
    // 只比实际属性，更好的普通武器可以一键换上，换下的橙武留在背包
    const sample=JSON.parse(JSON.stringify(CH));delete sample.khFits;sample.eq.weapon=base;sample.bag=['tg3_sword_ks59'];
    check.ok(isUp(sample,'tg3_sword_ks59'));check.equal(equipBest(sample),1);check.deepEqual(sample.bag,[base]);
  });
  // 衣橱、背包
  const pages=p.run(()=>{
    MENU_TAB='char';ITEM_SEL='e:weapon';const out=[khFitCharPage(charStats(CH))];
    ITEM_SEL='b:0';out.push(khFitBagPage(charStats(CH),false));ITEM_SEL=null;return out;
  });
  check.match(pages[0],/data-khf="legend">封存中</);check.ok(pages[0].includes(NOTE));
  check.match(pages[1],/data-khf="sell" disabled>封存中</);check.ok(pages[1].includes(NOTE)&&!pages[1].includes('能卖出这一件'));
  // 山海志：首领页不列传说，传说页先列天赋橙装，武器标封存中，不出现升阶和获得途径
  const guide=/若掉传说|必掉。掉落仍需|晨星升阶|装等 \d+ → \d+ → \d+|传说按首获|传说和套装/;
  const boss=p.page(()=>p.run(()=>khCollectionPage(()=>{},'boss','nt_dragon',true)));
  check.ok(boss.includes('永夜黑龙')&&!/传说 <b|data-jdrop="khlegend/.test(boss)&&!guide.test(boss));
  const book=p.page(()=>p.run(()=>khCollectionPage(()=>{},'legend','khlegend_warrior_hero')));
  check.ok(book.includes(NOTE)&&book.includes('封存期间不掉落、不升阶。团本尾王计数 39/40 原样保留')&&!guide.test(book));
  check.ok(!/获得途径|data-jgo="ascend"/.test(book)&&/data-jitem="khlegend_warrior_hero"[^>]*>.*?封存中/.test(book));
  check.ok(book.indexOf('data-jitem="khor_warrior_0"')<book.indexOf('data-jitem="khlegend_warrior_hero"'));
  const front=p.page(()=>p.run(()=>khCollectionPage(()=>{},'legend')));
  check.match(front,/data-jitem="khor_warrior_1" aria-pressed="true"/);
  // 封存前留下的战利品箱：能掷、能收、能存，没有出售
  const loot=p.page(()=>{p.run(()=>khRunLoot(()=>{}));p.hit('需求')});
  check.ok(loot.includes(NOTE)&&!loot.includes('khl-itemhead khl-gold')&&p.buttons.includes('收下'));
  const full=p.page(()=>{p.run(()=>{while(CH.bag.length<khBagCap(CH))CH.bag.push('khlegend_mage');khRunLoot(()=>{})})});
  check.ok(full&&p.buttons.includes('稍后领取')&&!p.buttons.includes('出售掉落'));
  p.run(()=>{const r=CH.khLoot[0].rolls[0];check.equal(khClaimRoll(CH,r,'sell',true),false);check.ok(!r.claim);
    check.ok(khClaimRoll(CH,r,'hold'));check.equal(CH.khStash.at(-1).id,'khlegend_warrior_57');check.equal(CH.khEpic,'rare6_nt_king')});
  // 首件史诗只记普通史诗，收下、穿上或领取封存的橙武都不占
  p.run(()=>{for(const how of ['bag','wear','stash'])for(const id of [KH_LEGEND.warrior+'_57','tg3_sword_ks59']){
    const c=JSON.parse(JSON.stringify(CH)),row={id,boss:'nt_dragon',kills:1};
    delete c.khEpic;c.bag=[];c.eq.weapon='tg3_sword';c.khStash=[row];
    check.ok(how==='stash'?khStashTake(c,row):khClaimRoll(c,{...row,decided:true,won:true},how));
    check.equal(c.khEpic,ITEM[id].legend?undefined:id,how+' '+id);
  }});
  const tidy=p.page(()=>p.run(()=>khWorkshop('tidy')));
  check.ok(!text(tidy).includes('不周山')&&!text(tidy).includes('盘古'));

  // 单独发橙武的礼码：封存时只提示，同一份存档打开后还能领
  const code='LM'+Array.from(randomBytes(16),x=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[x&31]).join('');
  async function claim(on){
    const q=open(on,disk);q.load();
    return q.run('async()=>{pickChar(0);SCREEN="pop";const code='+JSON.stringify(code)+';'+
      'KH_LEGEND_GIFT.digest=kh64(new Uint8Array(await crypto.subtle.digest("SHA-256",khBytes(code))));'+
      'const before=JSON.stringify(SAVE),disk=khReadDisk(),r=await khRedeemGift(code,()=>true);'+
      'return {text:r.error||r.message,ok:!r.error,used:SAVE.khLegendMageGift||0,has:CH.bag.includes("khlegend_mage_hero"),kept:JSON.stringify(SAVE)===before&&khReadDisk()===disk}}');
  }
  const wait=await claim(false);
  check.match(wait.text,/^橙色武器本赛季封存，兑换机会给你留着/);check.deepEqual([wait.ok,wait.used,wait.has,wait.kept],[false,0,false,true]);
  const got=await claim(true);
  check.deepEqual([got.ok,got.used,got.has],[true,1,true],got.text);
  check.match((await claim(false)).text,/已领取/);

  // 整号礼包照常发，武器照旧在身上和三套方案里
  for(const on of [false,true]){
    const q=open(on);
    q.run(()=>{
      loadGame();const c=newChar('seal','human','mage','主角');c.lv=40;lvLearn(c);check.ok(addChar(c));
      const packs=[khWarriorFromFits(khWarriorPreset(),CH).hero,khMidWarriorPreset('seal'),khHunterPreset('seal'),khLowHunterPreset('seal'),khPaladinPreset('seal'),khLowPaladinPreset('seal'),khRoguePreset('seal')];
      for(const [i,h] of packs.entries()){
        const it=ITEM[h.eq.weapon];
        check.ok(it.legend&&it.il===(i?53:61)&&h.khFits.every(f=>f.eq.weapon===it.id));
        check.equal(charStats(h).flags.khLegend,KH_LEGEND_ON?h.cls:undefined);
      }
    });
  }
  // 电脑队友：带着橙武只算白字绿字，两边折算相同，也不会被别的武器顶掉
  const crew=[sealed,opened].map(q=>q.run(()=>{
    loadGame();if(!CH){const c=newChar('seal','human','mage','队长');c.lv=40;check.ok(addChar(c))}
    const p={n:'队友甲',c:'warrior',r:'human',f:CH.fac},eq={...khGuildStarter(p,40),weapon:KH_LEGEND.warrior};
    check.equal(khBotImprovement({p,lv:40,kit:{eq,log:[]}},ITEM.tg3_sword_ks59,'tank',0),null);
    return JSON.stringify(khGuildEffect(p,40,eq,'tank',0));
  }));
  check.equal(crew[0],crew[1]);
}
main().then(()=>console.log('通过 · 橙武封存：36 件只换展示，108 组面板不变，18 主修两种场景无特效，全部首领不掉、保底冻结，不能分解出售升阶，兑换不消耗，存档来回四轮不丢，打开后照旧'))
  .catch(e=>{console.error(e);process.exitCode=1});
