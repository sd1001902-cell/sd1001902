'use strict';
// node tests/warlock-save-test.cjs [index.html] [旧版/index.html]
// 术士角色的存、读、导出导入、换机，坏点数的处理，带术士队友的名册。给了旧版时再核对六职业旧档读进来一字不变。
// 全在内存里，不读玩家存档，不连网。
const {readFileSync}=require('node:fs'),{Script}=require('node:vm'),assert=require('node:assert/strict');
const [current='index.html',previous='']=process.argv.slice(2),key='kh_party05_save_v2';
const {ok,equal:eq,deepEqual:de,throws}=assert;
function compile(file){
  const js=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];ok(js);
  return new Script(js.replace('/* party05-end */',()=>`;globalThis.T=code=>eval(code);`),{filename:file});
}
function disk(){const data=new Map();return {data,getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)}}
function page(script,localStorage,still){
  const env={localStorage,crypto,TextEncoder,TextDecoder,atob,btoa,Blob,CompressionStream,DecompressionStream,console,assert,
    window:{addEventListener(){}},document:{head:{insertAdjacentHTML(){}},querySelector(){return null},querySelectorAll(){return []}},setInterval(){},performance:{now:()=>0}};
  // 比对旧档时钉住时间和随机数，补发物品的编号、时刻才会一致
  if(still){let n=0;env.Date=class extends Date{constructor(...a){super(...(a.length?a:[1798600000000]))}static now(){return 1798600000000}};
    env.crypto={randomUUID:()=>'00000000-0000-4000-8000-'+String(++n).padStart(12,'0'),getRandomValues:v=>v.fill(7)}}
  script.runInNewContext(env,{timeout:20000});env.T('loadGame()');return env.T;
}
const plain=x=>JSON.parse(JSON.stringify(x));
const core=s=>plain(s).chars.map(({id,name,cls,race,fac,lv,xp,gold,eq,bag,tal,khMain,bar,otherBar,barSet,khEssence,khShards,khGear})=>({id,name,cls,race,fac,lv,xp,gold,eq,bag,tal,khMain,bar,otherBar,barSet,khEssence,khShards,khGear}));

async function main(){
  const now=compile(current),a=disk(),T=page(now,a);
  // —— 一、两系各一名，存、读、导出、换机 ——
  T(`(()=>{
    for(const ti of [0,1]){
      const c=newChar(ti?'star':'seal',ti?'zhong':'human','warlock','存魂'+ti);c.lv=40;c.gold=12345+ti;c.khEssence=77;c.khShards=9;
      ok(addChar(c));
    }
    function ok(v){if(!v)throw Error('未通过')}
    SAVE.chars.forEach((c,ti)=>{
      for(const j of botTrees('warlock',ti))for(const t of TREE.warlock[j].t)while(talAdd(c,t.id)){}
      ok(khMainSet(c,ti));
      for(const s of KH_WEAVE_PARTS.filter(Boolean)){ok(addItem2(c,'set'+(ti+2)+'_warlock_'+s,{source:'测试'})==='bag')}
      ok(addItem2(c,'set3_warlock_weapon_hero',{source:'测试'})==='bag');
      ok(equipBest(c)>=7);
      ok(barSwap(c,0,khWlKnown(c)[4]));ok(selectSkillBar(c,1));ok(barSwap(c,2,'wl_shell'));
    });
    ok(saveGame())
  })()`);
  const raw=JSON.parse(a.getItem(key));
  de(raw.chars.map(c=>c.cls),['warlock','warlock']);
  const T2=page(now,a);de(core(T2('SAVE')),core(raw),'重新进来一字不差');
  ok(T2(`SAVE.chars.every(c=>c.bar.length===SK_SLOTS&&c.otherBar&&c.eq.weapon==='set3_warlock_weapon_hero')`));
  const packed=await T('khPackSave(SAVE)'),b=disk(),U=page(now,b);
  const got=await U('khUnpackSave')(packed);de(core(got),core(raw));
  ok(U('khInstallSave')(got));de(core(U('SAVE')),core(raw));
  const V=page(now,b);de(core(V('SAVE')),core(raw),'换设备以后重进');
  const code=T('khNewCode()'),box=await T('khSealSave')(packed,await T('khKeys')(code));
  eq(await U('khOpenBox')(box,await U('khKeys')(code)),packed);
  console.log('通过 · 两系角色存读、两套技能栏、散件、导出导入和换机');

  // —— 二、随便点、随便洗、随便换栏，每一步都是合法存档 ——
  eq(T(`(()=>{
    const R=mkRng(20261230),ids=TREE.warlock.flatMap(t=>t.t.map(x=>x.id));let n=0;
    for(let run=0;run<12;run++){
      const c=newChar('seal','human','warlock','乱点'+run);c.lv=1;c.gold=1e6;SAVE.chars=[c];SAVE.cur=0;CH=c;
      for(let k=0;k<160;k++){
        const r=R(),id=ids[Math.floor(R()*ids.length)];
        if(r<.55)talAdd(c,id);else if(r<.63)talDrop(c,id);else if(r<.70)khMainSet(c,Math.floor(R()*2));else if(r<.72)talReset(c);
        else if(r<.80){const known=khWlKnown(c);barSwap(c,Math.floor(R()*SK_SLOTS),known[Math.floor(R()*known.length)])}
        else if(r<.85)selectSkillBar(c,Math.floor(R()*2));else if(c.lv<40)c.lv++;
        khCheckImport(JSON.parse(khSerialize(SAVE)));n++;
        if(khEnhSpent(c,0)>8||khEnhSpent(c,1)>8||talLeft(c)<0)throw Error('点数越界');
        const s=charStats(c);if(new Set(s.sk.filter(Boolean)).size!==s.sk.filter(Boolean).length)throw Error('技能重复');
      }
    }
    return n
  })()`),1920);
  console.log('通过 · 1920 步随机加点、洗点、换主修、换栏，每一步都能存能导入');

  // —— 三、坏点数 ——
  const good=raw.chars[0],damage=[
    ['强化点了 12',c=>{c.tal.k1c=4;c.tal.k1e=4;c.tal.k1d=4}],
    ['单项超上限',c=>{c.tal.k1c=99}],
    ['两系都点了深层',c=>{c.tal.k25=1;c.tal.k26=3}],
    ['负数、小数和文字',c=>{c.tal.k11=-3;c.tal.k14=1.5;c.tal.k13='2'}],
    ['别的职业的天赋',c=>{c.tal.m11=3}],
    ['没有的编号',c=>{c.tal.k3z=2}],
    ['第三系主修',c=>{c.khMain=2}],
    ['跳过前置只剩招牌',c=>{c.tal={k1b:1}}],
    ['技能栏混进异系和别家的招',c=>{c.bar=['wl_bolt','m_bolt','wl_rot','wl_rot','','wl_order','w_slash']}],
    ['技能栏坏了',c=>{c.bar='x';c.otherBar={bar:null}}],
    ['点数超过等级',c=>{c.lv=12;c.eq={};c.khGear=undefined;c.bag=[]}]
  ];
  const names=T('TAL');
  for(const [why,hurt] of damage){
    const s=plain(raw);s.chars=[s.chars[0]];s.cur=0;hurt(s.chars[0]);const src=plain(s.chars[0]);
    const d=disk();d.setItem(key,JSON.stringify(s));const W=page(now,d),c=W('CH');
    ok(c&&c.cls==='warlock'&&c.id===src.id&&c.lv===src.lv&&c.gold===src.gold,why+'：角色还在');
    if(why!=='点数超过等级'){de(plain(c.eq),src.eq);de(plain(c.bag),src.bag)}
    ok(W(`khEnhSpent(CH,0)<=8&&khEnhSpent(CH,1)<=8&&talLeft(CH)>=0&&Object.entries(CH.tal).every(([id,n])=>TAL[id]?.cls==='warlock'&&Number.isInteger(n)&&n>0&&n<=TAL[id].max)`),why+'：点数合法');
    ok(W(`CH.bar.length===SK_SLOTS&&CH.bar.every(id=>!id||khWlKnown(CH).includes(id))&&charStats(CH).pow>0`),why+'：技能栏合法');
    ok(W(`(()=>{khCheckImport(JSON.parse(khSerialize(SAVE)));return saveGame()})()`),why+'：能存回去');
    // 导入那条路也要能修
    if(!/文字/.test(why))ok(W('khCheckImport')(plain(s),true).chars[0].cls==='warlock',why);
  }
  {const s=plain(raw);s.chars[0].tal.k1d=4;throws(()=>T('khCheckImport')(s),/术士强化|超出角色等级/,'不修就不收')}
  {const s=plain(raw);s.chars=[s.chars[0]];s.cur=0;s.chars[0].tal.k1d=4;const d=disk();d.setItem(key,JSON.stringify(s));const W=page(now,d);
    eq(W('CH.talBack'),4,'退回的点数有提示');eq(W('CH.tal.k1b'),1,'招牌留着')}
  console.log('通过 ·',damage.length,'种坏点数都退成合法加点，角色、装备、金币不动');
  void good;void names;

  // —— 四、名册、固定队、掷点里有术士 ——
  {
    const s=plain(raw),c=s.chars[0];
    const m=(sp,n='幽烛',cls='warlock')=>({n,c:cls,r:'human',sp,x:.6,o:0,src:'gen'});
    c.crew=[m(0)];c.meetStone={'5_0':[null,m(0),m(1,'晚灯')],ks_0:[null,m(1),null,null,null]};
    c.khCrewGear={'warlock|human|幽烛':{lv:40,eq:{head:'set3_warlock_head',weapon:'set3_warlock_weapon'},log:[],seen:[]}};
    T('khCheckImport')(plain(s));
    const bad=plain(s);bad.chars[0].meetStone['5_0'][1].sp=2;throws(()=>T('khCheckImport')(bad),/集合石/,'术士没有第三系');
    const swap=plain(s);swap.chars[0].khCrewGear={'mage|human|幽烛':s.chars[0].khCrewGear['warlock|human|幽烛']};throws(()=>T('khCheckImport')(swap),/装备/,'散件只有术士能穿');
  }
  console.log('通过 · 固定队、集合石和秘境队里的术士队友');

  // —— 五、六职业旧档 ——
  const old=previous?compile(previous):now;
  for(const cls of ['warrior','paladin','hunter','rogue','priest','mage'])for(const ti of [0,1,2]){
    const d=disk(),O=page(old,d,1);
    O(`(()=>{const c=newChar('seal','human','${cls}','旧人');c.lv=${[17,31,40][ti]};c.gold=777;addChar(c);
      for(const j of botTrees('${cls}',${ti}))for(const t of TREE['${cls}'][j].t)while(talAdd(c,t.id)){}
      khMainSet(c,${ti});for(const s of SLOTS){const id=greenFor('${cls}',s,tierOf(c.lv));if(ITEM[id]&&khCanSlot(c,ITEM[id],s))c.eq[s]=id}
      if(c.lv===40){for(const s of KH_WEAVE_PARTS.filter(Boolean))addItem2(c,'set2_${cls}_'+s,{});addItem2(c,khOrangeId('${cls}',${ti}),{});equipBest(c)}
      barSwap(c,1,c.bar[3]);saveGame()})()`);
    const text=d.getItem(key),d1=disk(),d2=disk();d1.setItem(key,text);d2.setItem(key,text);
    const read=(P)=>{const s=plain(P('SAVE'));return JSON.stringify(s)};
    eq(read(page(now,d1,1)),read(page(old,d2,1)),cls+ti+' 旧档读入不同');
    const s1=page(now,d1,1)('charStats(CH)'),s2=page(old,d2,1)('charStats(CH)');eq(JSON.stringify(s1),JSON.stringify(s2),cls+ti+' 面板不同');
  }
  console.log('通过 · 六职业十八份旧档读入与'+(previous?'旧版':'本版')+'一字不差');
}
main().catch(e=>{console.error(e);process.exit(1)});
