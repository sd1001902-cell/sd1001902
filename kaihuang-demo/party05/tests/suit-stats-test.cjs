'use strict';
// node tests/suit-stats-test.cjs [index.html]。临时角色、掉落和存档保存在内存里。
const {Script}=require('node:vm'),{readFileSync}=require('node:fs'),check=require('node:assert/strict');
function trial(){
  loadGame();SND_ON=false;
  const parts=KH_WEAVE_PARTS.filter(Boolean);
  const sum=r=>Object.values(r).reduce((a,b)=>a+b,0);
  let cases=0,html='';
  popup=(title,body)=>{html=body};
  const noGuard=o=>check.ok(!o.block&&!o.parry&&!o.dodge);
  function hero(cls){
    const ch=Object.assign(newChar('seal','human',cls,'套装试穿'),{lv:40,eq:{}});
    lvLearn(ch);
    for(const tree of TREE[cls])for(const t of tree.t.slice(0,2))while(talAdd(ch,t.id)){}
    return ch
  }
  for(const cls of CLS_LIST){
    const ch=CH=hero(cls),other=hero(cls);
    const main=ti=>{check.ok(khMainSet(ch,ti));check.equal(khSpec(ch).ti,ti)};
    main(0);check.ok(khMainSet(other,2));
    const world=baseG('field',14,{}),unit=mkHero(world,charStats(ch),0,0,true);
    for(const tier of KH_TIERS)for(const heroMode of [0,1]){
      const id=slot=>'set'+tier+'_'+cls+'_'+slot+(heroMode?'_hero':'');
      ch.eq=Object.fromEntries(parts.map(s=>[s,id(s)]));
      const old=JSON.stringify(ch.eq),defs=parts.map(s=>JSON.stringify(ITEM[id(s)]));
      const stats=[];
      for(const ti of [0,1,2]){
        main(ti);
        const st=charStats(ch),role=st.role,ratings={};
        for(const s of parts){
          const it=ITEM[id(s)],v=khGearView(it,ch),v2=khSuitFormView(it,ti);
          check.equal(v,v2);
          check.equal(v.khSuitTi,ti);check.equal(v.khForm,undefined);
          check.equal(khGearView(it,other).khSuitTi,2);
          check.equal(khGearView(v,{cls,tree:1}).khSuitTi,1);
          check.equal(khGearView(v,{cls,tree:1,flags:{khBranch:3}}).khSuitTi,2);
          check.equal(JSON.stringify(it),defs[parts.indexOf(s)]);
          check.deepEqual(Object.values(v.green),Object.values(it.green));
          check.deepEqual(v.affix,Object.keys(v.green));check.equal(v.affix.length,2);
          check.equal(v.crit,(v.green.crit||0)/10);
          for(const k of ['id','il','pow','sta','arm','q','slot','setCls','setTier','heroic'])check.equal(it[k],v[k]);
          const card=khGearInfo(ch,it,{allSet:true}),compare=khLootCompare(it,null);
          for(const [k,n] of Object.entries(v.green)){
            check.ok(n>0&&KH_GREEN_N[k]);ratings[k]=(ratings[k]||0)+n;
            check.ok(card.includes(khRatingLabel(k,n))&&compare.includes(KH_GREEN_N[k]+' '+n));
          }
          check.ok(card.includes(TREE[cls][ti].n+' · 绿字和套装效果随主修切换'));
          check.ok(card.includes(khMainName(cls,role)+' +'+v.pow));
          // 角色页和背包：六个部位一排图，已生效的只打勾，缺两件时只写下一档
          const strip=()=>khGearInfo(ch,it,{short:true}),lit=h=>h.split('<i class="on').length-1,said=h=>khSuitLines(cls,ti,tier).filter(x=>h.includes(x.text)).length;
          let h=strip();check.deepEqual([lit(h),h.split('✓').length-1,said(h)],[6,3,0]);
          check.ok(h.includes('data-goset="'+tier+'"')&&h.includes('6/6'));
          const off=parts.filter(p=>p!==s).slice(0,2),kept=off.map(p=>ch.eq[p]);
          off.forEach(p=>{ch.eq[p]=null});h=strip();check.deepEqual([lit(h),h.split('✓').length-1,said(h)],[4,2,1]);check.ok(h.includes('4/6'));
          off.forEach((p,i)=>{ch.eq[p]=kept[i]});
          cases++
        }
        stats.push(st.sec.rating);
        check.deepEqual(st.sec.rating,ratings);check.equal(sum(ratings),parts.reduce((s,p)=>s+sum(ITEM[id(p)].green),0));
        check.deepEqual([st.flags.khSu4,st.flags.khSu6],[tier,tier]);
        if(role==='tank')check.ok(ratings.block&&ratings.parry&&ratings.vers&&ratings.mastery);
        else noGuard(ratings);
        if(role==='heal')check.ok(ratings.mana&&ratings.mastery&&!ratings.pen);
        if(role==='dps')check.ok(!ratings.mana&&ratings.crit&&ratings.haste);
        if(role==='dps'&&['mage','priest','paladin'].includes(cls))check.ok(!ratings.pen);
        refreshHero(world,st);
        check.deepEqual(unit.sec.rating,ratings);
        check.equal(unit.role,role);
        check.equal(JSON.stringify(ch.eq),old);
        const next=(ti+1)%3,prior=JSON.stringify(ch);
        khSetsPage(()=>{},tier,cls,'head',!!heroMode,next);
        check.ok(html.includes(TREE[cls][next].n+' · 同阶普英通算，跨阶独立 · 六件绿字'));
        const sample=khSuitFormView(ITEM[id('head')],next);
        check.ok(html.includes(khItemLines(sample,ch))&&html.includes(khSuitLines(cls,next,tier)[1].name));
        check.equal(JSON.stringify(ch),prior,'图鉴试穿不得改主修和装备');
      }
      const key=o=>JSON.stringify(Object.entries(o).sort());
      check.equal(new Set(stats.map(key)).size,3);
      main(0);check.deepEqual(charStats(ch).sec.rating,stats[0]);
      for(const s of ['ring','weapon','trinket']){
        const it=ITEM[id(s)];check.ok(it.legacyWeave);check.equal(khGearView(it,ch),it)
      }
    }
    ch.eq={head:'set3_'+cls+'_head',hands:'set2_'+cls+'_hands_hero',feet:'set1_'+cls+'_feet'};
    main(1);check.equal(khSuitRank(khSuitCounts(ch),2),0);
    const diff=khFitDelta(ch,ITEM['set3_'+cls+'_hands_hero'],ITEM[ch.eq.hands]);
    check.ok(!/NaN|undefined/.test(diff));
    const prev=ch.eq.head;ch.eq={head:prev};
    check.deepEqual(charStats(ch).sec.rating,khSuitFormView(ITEM[prev],1).green);
    ch.lv=39;check.deepEqual(charStats(ch).sec.rating,{});
    ch.lv=40;ch.eq.head='set3_'+(cls==='mage'?'hunter':'mage')+'_head';
    check.deepEqual(charStats(ch).sec.rating,{});
  }
  check.equal(cases,648);
  const w=CH=hero('warrior');w.eq=Object.fromEntries(parts.map(s=>[s,'set3_warrior_'+s]));
  check.ok(khMainSet(w,1));check.deepEqual(charStats(w).sec.rating,{pen:63,crit:47,mastery:37,haste:24});
  check.ok(addChar(w)&&saveGame());loadGame();
  const c=SAVE.chars[0];check.deepEqual(c.eq,w.eq);
  check.deepEqual(charStats(c).sec.rating,{pen:63,crit:47,mastery:37,haste:24});
  check.ok(khMainSet(c,0));check.deepEqual(charStats(c).sec.rating,{block:63,mastery:47,vers:37,parry:24});
}
const file=process.argv[2]||'index.html',data=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1];
const mem=new Map();
new Script(data.replace('/* party05-end */',()=>'('+trial.toString()+')();'),{filename:file}).runInNewContext({
  check,window:{addEventListener(){}},setInterval(){},document:{querySelector(){return null},querySelectorAll(){return []},head:{insertAdjacentHTML(){}}},
  localStorage:{getItem:k=>mem.get(k)||null,setItem:(k,v)=>mem.set(k,v),removeItem:k=>mem.delete(k)}
},{timeout:30000});
console.log('通过 · 648 组套装部位、主修、阶位和难度，角色面板、图鉴、掉落对比、实战同步与重载');
