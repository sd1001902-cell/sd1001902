'use strict';
// 仅临时角色。覆盖两套技能方案、加点顺序、主修切换、存档迁移与技能页补位。
const {readFileSync}=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
function exercise(){
  const {ok,equal:eq,deepEqual:same}=assert, copy=o=>JSON.parse(JSON.stringify(o));
  const fresh=cls=>Object.assign(newChar('seal','human',cls,'技能栏试炼'),{lv:40});
  function invest(ch,ti){
    for(const t of TREE[ch.cls][ti].t)while(talCan(ch,t.id))ok(talAdd(ch,t.id));
  }
  function inspect(ch){
    const main=khSpec(ch), known=knownSkills(ch), bar=ch.bar.filter(Boolean);
    eq(ch.bar.length,7);eq(new Set(bar).size,bar.length);ok(bar.every(id=>known.includes(id)));
    if(!main)return;
    for(const id of khMainSkills(ch,main)){
      if(known.includes(id)&&SK[id].lv<=ch.lv)ok(bar.includes(id),ch.cls+' '+main.ti+' 漏装 '+id+' '+bar.join('/'));
    }
    const st=charStats(ch);
    eq(st.sk.length,8);eq(st.sk[7],khBurstId(ch));ok(!bar.includes(st.sk[7]));
    ok(!barSwap(ch,7,bar[0])&&!barSwap(ch,0,st.sk[7]));
    const intr=INTR_SK[ch.cls];
    if(intr)ok(ch.bar.includes(intr),'打断丢失 '+intr);
    if(roleOfChar(ch)==='tank')ok(ch.bar.includes(TANK_TAUNT[ch.cls]));
    if(ch.cls==='priest'&&roleOfChar(ch)==='heal')ok(ch.bar.includes('p_purify'), ch.bar.join(',')+' ti '+main.ti);
  }
  let count=0;
  for(const cls of CLS_LIST)for(let i=0;i<3;i++)for(let j=0;j<3;j++)if(i!==j){
    const ch=fresh(cls);invest(ch,i);invest(ch,j);
    eq(talSpent(ch),31);invest(ch,3-i-j);
    same([i,j,3-i-j].map(n=>talSpent(ch,n)),[22,9,8]);inspect(ch);
    const legacy=copy(ch);
    for(const id in legacy.tal)if(TAL[id].tree!==i)delete legacy.tal[id];
    for(const t of TREE[cls][j].t){
      if(talSpent(legacy)>=39)break;
      legacy.tal[t.id]=Math.min(t.max,39-talSpent(legacy));
    }
    eq(talSpent(legacy,j),17);
    const extra=TREE[cls][j].t.find(t=>t.learn && legacy.tal[t.id]);
    if(extra)legacy.bar[1]=extra.learn;
    legacy.otherBar=skillBarCopy(legacy);
    const fixed=roundTrip(legacy);
    eq(fixed.talBack,8);eq(talLeft(fixed),8);eq(khSpec(fixed).ti,i);
    eq(roundTrip(fixed).talBack,8);
    for(const kit of [fixed,fixed.otherBar]){
      ok(kit.bar.every(id=>id && knownSkills(fixed).includes(id)),[cls,i,j,kit.bar]);
      eq(new Set(kit.bar).size,7);
    }
    legacy.khMain=j;const pinned=roundTrip(legacy);
    eq(khSpec(pinned).ti,j);eq(talLeft(pinned),13);
    eq(talSpent(pinned,j),17);eq(talSpent(pinned,i),9);
    for(const ti of [i,j,-1]){
      eq(khMainSet(ch,ti),ti!==j);eq(khSpec(ch).ti,i);inspect(ch);
      const bar=ch.bar.slice();
      talFix(ch);same(ch.bar,bar);
      eq(khMainSet({cls,tal:ch.tal},ti),ti!==j); // 无技能栏的职责预判
    }
    count++;
  }
  function ice(sub=2){
    const ch=fresh('mage');invest(ch,1);invest(ch,sub);ok(khMainSet(ch,1));
    ok(ch.bar.includes('m_ice'));ok(ch.bar.includes('m_abyss'));return ch;
  }
  function roundTrip(ch){
    const save=copy({v:1,cur:0,chars:[ch]});
    khCheckImport(save);
    const c=talFix(save.chars[0]);tkFix(c);
    khCheckImport(save);return c;
  }
  for(const sub of [2,0]){
    const incoming='m_meteor';
    const c=ice(sub), original=c.bar.slice();
    ok(original.includes('m_ring')); // 霜纹保留在栏
    same(roundTrip(c).bar,original);
    const custom=copy(c);
    [custom.bar[2],custom.bar[3]]=[custom.bar[3],custom.bar[2]];
    same(roundTrip(custom).bar,custom.bar);
    const manual=ice(sub);
    ok(barSwap(manual,1,incoming));
    const x=roundTrip(manual);
    c.bar[1]=incoming;same(x.bar,c.bar);same(x.otherBar.bar,original);
    ok(!khMainSet(x,sub));ok(khMainSet(x,1));same(x.bar,c.bar);
    ok(selectSkillBar(x,1));same(x.bar,original);
    ok(selectSkillBar(x,0));same(x.bar,c.bar);
  }
  // 两套栏在不同的等级和天赋下都以指定主系为准。挑衅/裂锋手动换下后继续尊重。
  {
    const ch=fresh('warrior');invest(ch,0);invest(ch,1);ok(khMainSet(ch,0));inspect(ch);
    ok(barSwap(ch,ch.bar.indexOf('w_taunt'),'w_charge'));
    ok(ch.tkOff);const x=roundTrip(ch);
    ok(!x.bar.includes('w_taunt'));ok(x.otherBar.bar.includes('w_taunt'));
    const war=fresh('warrior');invest(war,1);ok(barSwap(war,war.bar.indexOf('w_rend'),'w_taunt'));
    ok(!roundTrip(war).bar.includes('w_rend'));
  }
  {
    const ch=fresh('mage');ch.lv=24;invest(ch,1);ok(selectSkillBar(ch,1));
    while(ch.lv<40){gainXp(ch,xpNeed(ch.lv));invest(ch,2)}
    ok(ch.bar.includes('m_ice')&&ch.otherBar.bar.includes('m_ice'));
    ch.gold=9999;ok(talReset(ch));eq(khSpec(ch),null);
    for(const c of [ch,ch.otherBar])ok(c.bar.every(id=>!id||knownSkills(ch).includes(id)));
    roundTrip(ch);
  }
  // 验证技能页按钮绑定。战斗和拖动中不允许补位，只保存当前栏一次。
  {
    CH=ice();ok(barSwap(CH,1,'m_meteor'));const backup=copy(CH.otherBar);
    MENU_TAB='skill';G=null;
    const html=()=>skPageHtml(charStats(CH));
    for(const [w,h] of [[568,320],[844,390],[390,844]]){
      ROT=w<h;LW=Math.max(w,h);LH=Math.min(w,h);
      const page=html();
      ok(page.includes('补主修 · 冰刺')&&page.includes('data-fillmain'));
      eq((page.match(/data-slot=/g)||[]).length,7);
    }
    const button={};skPageBind({querySelectorAll:s=>s==='[data-fillmain]'?[button]:[]});
    let saved=0;saveGame=()=>saved++;sfx=buildMenu=()=>{};
    G={kind:'arena'};button.onclick();ok(!html().includes('data-fillmain'));eq(saved,0);
    G={kind:'field',state:'play',player:{alive:true},calm:0};button.onclick();eq(saved,0);
    G=null;SKD={};button.onclick();eq(saved,0);SKD=null;
    button.onclick();eq(saved,1);ok(!html().includes('data-fillmain'));
    inspect(CH);same(CH.otherBar,backup);ok(CH.bar.includes('m_ice'));ok(!CH.bar.includes('m_meteor'));
    button.onclick();eq(saved,1);same(roundTrip(CH).bar,CH.bar);
  }
  // 按常用排：不丢招、主键不动、近手三格是最常按的三招，只动当前这套栏。撤回一字不差，存档不自动挪
  {
    saveGame=()=>{};sfx=buildMenu=()=>{};G=null;SKD=null;khPathOwner=()=>{};
    const html=()=>skPageHtml(charStats(CH));
    for(const cls of CLS_LIST)for(let ti=0;ti<3;ti++){
      CH=fresh(cls);CH.id=cls+ti;invest(CH,ti);invest(CH,(ti+1)%3);invest(CH,(ti+2)%3);
      const use=KH_SKILL_USE[cls][ti].split(' '),known=knownSkills(CH);
      ok(new Set(use).size===use.length&&use.slice(0,3).every(id=>SK[id]&&known.includes(id)),cls+ti);
      ok(html().includes('data-sortbar'));
      const swaps=[[3,CH.bar[5]],[1,CH.bar[6]]];for(const [i,id] of swaps)ok(barSwap(CH,i,id));
      const old=copy(CH),bar=CH.bar.slice(),other=copy(CH.otherBar);
      same(talFix(copy(CH)).bar,bar,'读档不挪');
      ok(skpSortBar());
      eq(CH.bar[0],CLS[cls].sk[0]);same(CH.bar.slice().sort(),bar.slice().sort());same(CH.otherBar,other);
      same(CH.bar.slice(1,4),use.filter(id=>bar.includes(id)).slice(0,3));inspect(CH);
      ok(!skpSortBar()&&html().includes('data-unsort')&&!html().includes('data-sortbar'));
      same(talFix(copy(CH)).bar,CH.bar);
      ok(skpUndoBar());same(copy(CH),old,cls+ti+' 撤回');ok(!html().includes('data-unsort'));
      ok(skpSortBar());ok(barSwap(CH,2,CH.bar[5]));skpCommit();ok(!skpUndoBar(),'排好以后自己又动过，就不再撤回');
    }
    G={kind:'field',state:'play',player:{alive:true},calm:0};ok(!skpSortBar()&&!html().includes('data-sortbar'));G=null;
  }
  console.log('主修技能栏通过',count,'组主副修、旧栏迁移、手动双栏、升级重置及脱战补位');
}
const raw=readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1];
vm.runInNewContext(raw.replace('/* party05-end */',()=>';('+exercise.toString()+')();'),{
  window:{addEventListener(){}},document:{head:{insertAdjacentHTML(){}}},setInterval(){},assert,console
},{timeout:15000});
