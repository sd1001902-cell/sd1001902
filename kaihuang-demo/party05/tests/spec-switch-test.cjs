'use strict';
// 一键点满、撤回、减点，以及换装方案记住主修和技能栏。只用内存角色。
const {readFileSync}=require('node:fs'),{Script}=require('node:vm'),check=require('node:assert/strict');
function run(){
  buildMenu=()=>{};      // 只看数，不画页面
  const {ok,equal:eq}=check;
  const read=()=>khCheckImport(JSON.parse(JSON.stringify(SAVE)));
  function hero(cls,lv=40,gold=5000){
    const ch=CH=newChar('seal','human',cls,'换修');
    ch.lv=lv;ch.gold=gold;SAVE.chars=[ch];SAVE.cur=0;G=null;KH_TAL_BACK=null;
    return talFix(ch);
  }
  const fill=ti=>{TAL_SEL='';khPathOwner();TAL_TREE=ti;const text=khTalFillButton(khSpec(CH),canSetSkills());khTalFill(ti);return text};
  const bars=ch=>[ch.bar,...(ch.otherBar?[ch.otherBar.bar]:[])];
  let swaps=0;
  // 18 个主修互相换，单栏和分栏都要换得干净。撤回以后和换之前一模一样
  for(const split of [0,1])for(const cls of CLS_LIST)for(let from=0;from<3;from++)for(let to=0;to<3;to++){
    if(from===to)continue;
    const ch=hero(cls),name=cls+from+to+split;
    fill(from);KH_TAL_BACK=null;eq(ch.gold,5000,'从没点过不花钱');
    if(split)ok(barSwap(ch,3,ch.bar[2]));
    const before=JSON.stringify(ch);
    ok(fill(to).includes('一键点满'+TREE[cls][to].n+' · 400 金'),name);
    eq(khSpec(ch).ti,to,name);eq(talLeft(ch),0,name);eq(ch.gold,4600,name);
    for(const bar of bars(ch)){
      ok(khMainSkills({cls,lv:40,tal:ch.tal},khSpec(ch)).every(id=>bar.includes(id)),name+bar);
      ok(!bar.includes('')&&new Set(bar).size===SK_SLOTS,name+bar);
    }
    read();
    let cuts=0;
    for(const id of Object.keys(ch.tal))if(talDrop(ch,id)){cuts++;eq(talLeft(ch),1);read();ok(talAdd(ch,id),name+id)}
    ok(cuts>9,name);eq(khSpec(ch).ti,to);
    ok(khTalFillButton(khSpec(ch),true).includes('撤回'));
    khTalUndo();eq(JSON.stringify(ch),before,name+' 撤回');swaps++;
  }
  // 升级路上点数不够，照样先点主修。已经是这个主修、只差几点没加，接着点不花钱
  for(const cls of CLS_LIST)for(const lv of [5,6,12,22,31])for(let ti=0;ti<3;ti++){
    const ch=hero(cls,lv,0),text=fill(ti);
    if(lv<6){eq(text,'');eq(talSpent(ch),0);continue}
    ok(text&&!text.includes('金'));eq(khSpec(ch).ti,ti);eq(talLeft(ch),0);read();
    KH_TAL_BACK=null;eq(fill(ti),'','点到头了不再出按钮');
    ch.lv++;ok(!fill(ti).includes('金'));eq(talLeft(ch),0);eq(ch.gold,0);
  }
  {
    const ch=hero('paladin',40,0);fill(0);KH_TAL_BACK=null;ch.gold=120;
    ok(/disabled>一键点满惩戒 · 差 280 金/.test(fill(2)));eq(khSpec(ch).ti,0);eq(ch.gold,120);
  }
  // 方案记住主修、自己改过的点和两套技能栏，换主修才花钱
  {
    const ch=hero('mage');
    for(const [s,id] of Object.entries({head:'set3_mage_head',chest:'set3_mage_chest'}))ch.eq[s]=id;
    fill(0);barSwap(ch,5,ch.bar[6]);selectSkillBar(ch,1);ok(khFitSave(ch,0,'火'));
    const fire=JSON.stringify(bars(ch));
    fill(1);ch.eq.head='set2_mage_head';ch.bag.push('set3_mage_head');
    const cut=Object.keys(ch.tal).find(id=>TAL[id].tree===2&&talDrop(ch,id)),more=TREE.mage[0].t.find(t=>talAdd(ch,t.id));
    ok(cut&&more);eq(talLeft(ch),0);
    ok(khFitSave(ch,1,'冰'));const ice=JSON.stringify(bars(ch)),mine={...ch.tal},gold=ch.gold;
    ok(khFitMatch(ch,ch.khFits[1])&&!khFitMatch(ch,ch.khFits[0]));
    ok(khFitApply(ch,0).ok);eq(khSpec(ch).ti,0);eq(ch.eq.head,'set3_mage_head');eq(JSON.stringify(bars(ch)),fire);eq(ch.barSet,1);eq(ch.gold,gold-400);read();
    ok(khFitApply(ch,1).ok);eq(khSpec(ch).ti,1);check.deepEqual({...ch.tal},mine);eq(JSON.stringify(bars(ch)),ice);eq(ch.gold,gold-800);
    ok(barSwap(ch,2,ch.bar[1]));ok(khFitMatch(ch,ch.khFits[1])&&!khFitBars(ch,ch.khFits[1]));
    ok(khFitApply(ch,1).ok);eq(JSON.stringify(bars(ch)),ice);eq(ch.gold,gold-800,'主修一样，只摆技能栏不花钱');
    ch.gold=100;const poor=JSON.stringify(ch);ok(khFitApply(ch,0).reason.includes('还差 300 金'));eq(JSON.stringify(ch),poor);
    // 早先的方案只有装备；记录坏了也只换装备，不影响存档
    ch.gold=9000;
    for(const build of [undefined,null,7,{},{tv:TAL_VER,ti:7,tal:{},bar:[]},{tv:0,ti:0,tal:{},bar:[]}]){
      const old=JSON.parse(JSON.stringify(ch));old.khFits[0].build=build;if(build===undefined)delete old.khFits[0].build;
      ok(khFitApply(old,0).ok);eq(old.eq.head,'set3_mage_head');eq(khSpec(old).ti,1);eq(old.gold,9000);
      SAVE.chars=[old];read();
    }
    const odd=JSON.parse(JSON.stringify(ch));
    Object.assign(odd.khFits[0].build,{tal:{nope:3,m11:99},bar:['x',1,null,'m_bolt','m_bolt'],lvOff:5,tearSlot:99,retSlots:'a',otherBar:7});
    ok(khFitApply(odd,0).ok);eq(khSpec(odd).ti,0);eq(talLeft(odd),0);SAVE.chars=[odd];read();
  }
  // 副本里不能靠方案或一键点满换职责
  {
    const ch=hero('paladin');fill(0);ok(khFitSave(ch,0,'坦'));fill(2);ok(khFitSave(ch,1,'打'));ok(khFitApply(ch,0).ok);KH_TAL_BACK=null;
    G=newDungeon(charStats(ch),'ruins',7);G.calm=9;for(const u of G.units)u.combat=false;
    ok(canSetSkills());eq(khFitApply(ch,1).reason,'换职责请先回城');
    ok(/disabled/.test(fill(2)));eq(khSpec(ch).ti,0);G=null;
  }
  return swaps;
}
const file=process.argv[2]||'index.html';
const js=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
check.ok(js);
const disk=new Map(),ctx={check,Date:class extends Date{static now(){return 1797408000000}},window:{addEventListener(){}},setInterval(){},performance:{now:()=>0},
  localStorage:{getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)},
  document:{head:{insertAdjacentHTML(){}},querySelector:()=>null,querySelectorAll:()=>[]}};
new Script(js.replace('/* party05-end */',()=>'globalThis.swaps=('+run+')()'),{filename:file}).runInNewContext(ctx,{timeout:60000});
console.log('通过 · 一键点满和撤回 '+ctx.swaps+' 次，方案记住主修和技能栏');
