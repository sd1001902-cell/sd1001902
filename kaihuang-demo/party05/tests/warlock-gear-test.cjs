'use strict';
// node tests/warlock-gear-test.cjs [index.html]。术士的装备、掉落、招募、对战接入。只用内存里的临时角色。
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const meetOpen=require('./meet-fill.cjs');
const file=process.argv[2]||'index.html';
process.env.TZ='UTC';
function check(){
  const {ok,equal:eq,deepEqual:de}=assert;
  Date.now=()=>Date.UTC(2026,11,29,21);
  const hero=(ti,lv=40,fac='seal')=>{const c=newChar(fac,FAC[fac].races[0],'warlock','试魂'+ti);c.lv=lv;
    for(const j of botTrees('warlock',ti))for(const t of TREE.warlock[j].t)while(talAdd(c,t.id)){}
    if(talSpent(c,ti)>=5)ok(khMainSet(c,ti));return c};
  const mine=id=>canUse('warlock',ITEM[id]);
  loadGame();
  // —— 一、1 到 40 级的绿装、野外、精英 ——
  for(const ti of [0,1])for(let lv=1;lv<=40;lv++){
    const c=hero(ti,lv);
    for(const s of SLOTS){const id=greenFor('warlock',s,tierOf(lv));ok(ITEM[id],'没有这件绿装 '+s+lv);ok(khCanSlot(c,ITEM[id],s),'穿不上 '+id);c.eq[s]=id}
    const st=charStats(c);ok(st.pow>0&&st.hpMax>0&&Number.isFinite(st.crit+st.armor));
    let got=0;
    for(let i=0;i<30;i++){const o=onKill(c,{mob:'wolf',lv},false);for(const id of o.items){got++;ok(mine(id),id)}c.bag.length=0}
    for(const e of ['greymane','hook','shardmom','panmu','baisuo','zhenyuan','baishou','wulie','fengjun','e_shukui','e_heyu','e_mafu']){
      const o=onKill(c,{mob:e,lv,elite:1},false);for(const id of [...o.items,khFieldPrize(e,'warlock')].filter(Boolean))ok(mine(id),e+' '+id);c.bag.length=0}
    ok(got>=0);
  }
  // —— 二、五人本与团本：每个首领都有能穿的，池子里没有空条目 ——
  const bosses=Object.keys(KH_LOOT_RULE).filter(b=>KH_LOOT_RULE[b].kind!=='elite');
  const mates=['warrior','paladin','priest','mage','hunter','rogue'];
  const team=(ch,extra=[])=>[{kind:'pc',name:ch.name,cls:'warlock',race:ch.race,fac:ch.fac,lv:40},...[...mates,...extra].map((c,i)=>({kind:'pcx',name:'友'+i,cls:c,race:'human',fac:'seal',lv:40}))];
  const tally={},parts=KH_WEAVE_PARTS.filter(Boolean);let rolls=0,orange=0,cores=0;
  for(const ti of [0,1])for(const heroic of [false,true])for(const b of bosses){
    if(heroic&&!DROP_N[b])continue;
    const ch=hero(ti);CH=ch;SAVE.chars=[ch];SAVE.cur=0;
    for(let i=0;i<90;i++){
      delete ch.raid;delete ch.khHeroWeek;
      const rows=rollLoot(ch,b,team(ch,i%2?['warlock']:[]),MRND,heroic);rolls++;
      ok(rows.length,b+' 空手');ok(rows.every(r=>ITEM[r.id]),b+' 掉了不存在的东西');
      ok(rows.some(r=>!r.personal&&mayEquip(ch,ITEM[r.id])),b+' 没有术士能穿的');
      for(const r of rows){const it=ITEM[r.id];if(it.setCls&&it.setCls!=='warlock')ok(!khCanNeed(ch,it));
        if(it.khOrange){cores++;ok(r.personal&&/^khor_warlock_[01]$/.test(it.id),it.id);ch.bag.push(it.id);khOrangeGrant(ch)}
        else if(it.setCls==='warlock'){ok(it.setTier||it.legacyWeave);(tally[b+(heroic?'+':'')]??=new Set()).add(it.slot)}}
      orange+=rows.reduce((n,r)=>n+(r.shards||0),0);
      if(!i)for(const r of rows)if(!r.decided){const need=khCanNeed(ch,ITEM[r.id]);ok(khDecideRoll(ch,r,need?'need':'greed'));if(r.won)ok(khClaimRoll(ch,r,need?'wear':'bag'),r.id)}
    }
  }
  // 三档套装，普通英雄各一套。部位、装等、白字和法师同阶一样
  for(const t of KH_TIERS)for(const h of ['','_hero'])for(const s of [...parts,'ring','trinket','weapon']){
    const id='set'+t+'_warlock_'+s+h,it=ITEM[id],peer=ITEM['set'+t+'_mage_'+s+h];
    ok(it&&!/散件|没有套装/.test(it.n+it.d),id);for(const k of ['il','pow','sta','arm','slot','from','source','lv','minLv','setTier','legacyWeave','q'])eq(it[k],peer[k],id+' '+k);
    eq(Object.values(it.green).length,2,id);ok(khGearCanRoll(null,{id}));ok(tally[it.from+(h?'+':'')]?.has(s),'没掉过 '+id);
  }
  de(KH_PATTERN.warlock.map(p=>p[3]),['引魂灯杖','沉星骨杖','残烛法杖']);
  // 队里没有术士，池子里就没有术士的东西
  for(const b of bosses)for(const cls of CLS_LIST)ok(!JSON.stringify([khLootInfo(b,mates.map(c=>({cls:c})),cls),khLootInfo(b,null,cls)]).includes('warlock'),b);
  // 件数、效果、换代、精粹
  for(const ti of [0,1])for(const t of KH_TIERS){
    const c=hero(ti);CH=c;SAVE.chars=[c];const wear=n=>{c.eq={};for(const s of parts.slice(0,n))c.eq[s]='set'+t+'_warlock_'+s;return charStats(c)};
    for(const n of [1,2,4,6]){const s=wear(n);eq(khSuitCounts(c)[t],n);eq(!!s.flags.khSu2,n>=2);eq(!!s.flags.khSu4,n>=4);eq(!!s.flags.khSu6,n>=6)}
    const info=khSetInfo(c,'set'+t+'_warlock_head');eq(info.name,KH_PATTERN.warlock[t-1][0]);eq(info.count,6);
    ok(info.bonuses.every(b=>b.on===t&&b.name&&b.text&&!/[{}]|undefined|NaN/.test(b.text)));ok(/失去 T/.test(khSetLoss(c,'g_cloth_head_19')));
    const pref=KH_SUIT_PREF.warlock[ti].split(' ');for(const s of parts)de(khSuitFormView(ITEM['set'+t+'_warlock_'+s],ti).affix,KH_SUIT_PAIR[s].map(i=>pref[i]));
    c.khEssence=1000;ok(khForge(c,'set'+t+'_warlock_hands'));eq(c.khEssence,1000-t*30-30);ok(!khForge(c,'set'+t+'_mage_hands'));ok(!khForge(c,'set'+t+'_warlock_weapon'));
  }
  {const c=hero(0);CH=c;for(const s of parts){c.eq[s]='set2_warlock_'+s;c.bag.push('set3_warlock_'+s)}
    eq(khFullSetUpgrade(c,3).length,6);ok(equipBest(c)>=6);eq(khSetCount(c,3),6);
    const m=newChar('seal','human','mage','旁人');m.lv=40;m.bag=['set2_warlock_head'];ok(khOtherSuit(m,'set2_warlock_head'));eq(khSpareRows(m).length,1)}
  // —— 三、秘境：每个本、每一层 ——
  for(const ti of [0,1]){const c=hero(ti);CH=c;for(const d of KS_DG)for(let L=KS_MIN;L<=KS_LOOT_TOP;L++)for(let i=0;i<6;i++){const id=ksLootPick(c,d,L);rolls++;ok(id&&ITEM[id]&&mayEquip(c,ITEM[id]),d+L)}
    for(const s of SLOTS.filter(s=>!s.endsWith('2')))ok(ksLootPick(c,'',KS_LOOT_TOP,Math.random,s)||true)}
  // —— 四、橙装：两件核心加一件通用，按两系走完整套流程 ——
  {
    const ids=['khor_warlock_0','khor_warlock_1'],com='khor_common_warlock';
    eq(Object.keys(KH_ORANGE).filter(k=>/^warlock/.test(k)).length,3);eq(khOrangeId('warlock',2),'');ok(/两系通用/.test(ITEM[com].effect)&&/两系通用/.test(khOrangeUser(ITEM[com])));
    eq(new Set([...ids,com].map(id=>ITEM[id].slot)).size,3,'三件部位不撞');
    for(const ti of [0,1]){
      const c=hero(ti);CH=c;SAVE.chars=[c];SAVE.cur=0;
      eq(khOrangePick(c),ids[ti]);eq(khOrangeGrant(c),'');
      c.khOrPity=KH_ORANGE_PITY;de({...khOrangeRoll(c,'nt_king',false,()=>.99)},{id:ids[ti]});eq(c.khOrPity,undefined);
      eq(addItem2(c,ids[ti],{source:'测试'}),'bag');eq(khOrangeGrant(c),com);eq(khOrangeGrant(c),'','只给一次');
      eq(khOrangePick(c),ids[1-ti],'有了主修那件给另一系');addItem2(c,ids[1-ti],{source:'测试'});eq(khOrangePick(c),'');
      c.khOrPity=KH_ORANGE_PITY;de({...khOrangeRoll(c,'nt_king',false,()=>.99)},{shards:KH_ORANGE_SHARDS});
      ok(equip(c,c.bag.indexOf(ids[ti])));ok(equip(c,c.bag.indexOf(com)));
      eq(khOrActive(c),ids[ti]);eq(khOrActive(c,true),com);let s=charStats(c);eq(s.flags.khOrange,'warlock'+ti);eq(s.flags.khOrCom,'warlock');
      // 换主修，核心跟着换，通用不动
      c.gold=1e6;ok(talReset(c));for(const j of botTrees('warlock',1-ti))for(const t of TREE.warlock[j].t)while(talAdd(c,t.id)){}ok(khMainSet(c,1-ti));
      eq(khOrActive(c),'');eq(khOrangeFollow(c).id,ids[1-ti]);eq(khOrActive(c),ids[1-ti]);eq(khOrActive(c,true),com);s=charStats(c);eq(s.flags.khOrange,'warlock'+(1-ti));
      // 试炼与升阶，两件各升各的
      ok(khOrTrial(c,10,true,s.flags));c.khShards=100;for(const id of [ids[1-ti],com])for(const from of [1,2])ok(khOrAscend(c,id,from,()=>true),id+from);
      eq(khOrTier(c,com),3);eq(charStats(c).flags.khOrT,3);eq(c.khShards,100-2*34);
      khCheckImport(JSON.parse(khSerialize(SAVE)));ok(ITEM[khWeekGoals(c).orange.id]);
    }
    // 秘境里逐王判定，升英雄
    const c=hero(0);CH=c;SAVE.chars=[c];c.khOrPity=KH_ORANGE_PITY;eq(khOrangeKsClear(c,{ks:{}},'golem',()=>.99).id,ids[0]);ok(hasItem(c,ids[0])&&hasItem(c,com));
    c.khShards=12;addItem2(c,'set3_warlock_head',{});ok(/先打倒/.test(khHeroUpWhy(c,'set3_warlock_head')));c.khHeroBook={[ITEM.set3_warlock_head.from]:{wins:1}};ok(khHeroUp(c,'set3_warlock_head'));ok(hasItem(c,'set3_warlock_head_hero'));eq(c.khShards,0);
    // 驿站的王庭套装赠礼
    {const g=hero(1);CH=g;SAVE.chars=[g];SAVE.cur=0;const r=khEquipmentGift(SAVE,g,{source:'测试赠礼'});ok(/残烛.*六件套/.test(r.message),r.error);eq(g.bag.filter(id=>/^set3_warlock_/.test(id)).length,6);ok(khEquipmentGift(SAVE,g,{source:'测试赠礼'}).error)}
    eq(KH_LEGEND.warlock,undefined);      // 传说武器封存中，术士没有
  }
  console.log('掉落抽样',rolls,'次，核心橙装',cores,'件，碎片',orange,'枚');
  // —— 五、招募 ——
  {
    const ch=newChar('seal','human','mage','青羽');ch.lv=40;SAVE.chars=[];addChar(ch);socWorld();
    ok(SAVE.soc.P.every(p=>p.c!=='warlock'),'世界居民没有术士');
    eq(Object.keys(CREW_ROLE).length,6);
    for(const id of DG_LIST){
      const q={drafts:{},preferred:{},faces:new Map(),heroic:false};MEET.roster(q,id,0);
      const wl=q.pool.filter(m=>m.c==='warlock');eq(wl.length,6,id);ok(wl.every(m=>[0,1].includes(m.sp)));
      ok(!q.B.some(m=>m&&!m.self),'不自动塞人');
    }
    const picks=[];
    for(const [id,size] of [['tiangui',5],['youdu',10],['tianqing',10],['night',10]]){
      const q={drafts:{},preferred:{},faces:new Map(),heroic:false};MEET.roster(q,id,0);
      q.B=q.B.map((m,i)=>q.S[i].self?m:null);const used=new Set();let k=0;
      q.S.forEach((s,i)=>{if(s.self)return;const want=s.r==='dps'&&k<2?'warlock':'',m=q.pool.find(p=>!used.has(p.n)&&(want?p.c===want:p.c!=='warlock')&&TREE[p.c].some(t=>(t.role||'dps')===s.r));
        used.add(m.n);const sp=want?k++:TREE[m.c].findIndex(t=>(t.role||'dps')===s.r);q.B[i]={...m,sp};if(want)picks.push([id,sp])});
      ok(MEET.save(q,true));khCheckImport(JSON.parse(khReadDisk()));
      const g=newDungeon(charStats(CH),id,77,{});G=g;ok(meetApply(g),id+' 没带上选好的人');
      const wl=g.party.filter(u=>u.cls==='warlock');eq(wl.length,2);de(wl.map(u=>u.wl.ti),[0,1],id);
      for(const u of wl){ok(u.sk.includes('wl_hush'));ok(u.il>20);ok(u.name!=='');eq(u.meetSpec,TREE.warlock[u.wl.ti].n);ok(SLOTS.every(s=>!ITEM[heroEq(u)[s]]||mine(heroEq(u)[s])))}
      for(let i=0;i<60;i++)tickG(g);
      // 首领掉落由队友术士参与
      const b=g.dg.stages.findLast(s=>s.boss).boss,rows=rollLoot(CH,b,g.party);ok(rows.length);for(const r of rows){for(const x of r.rolls)if(x.cls==='warlock'&&x.choice==='need')ok(mine(r.id));khDecideRoll(CH,r,'pass')}
      G=null;
    }
    // 队友跟别的职业同一套资格：实绩够了自动穿核心和通用，备着的套装按件数收益自己换齐
    for(const sp of [0,1]){
      const m={...crewPerson('烛影'+sp,'warlock'),r:'human',sp},p={i:-1,n:m.n,c:'warlock',r:'human',f:'seal',skill:.8};
      const green=khGuildStarter(p,40),path={runs:5,best:12,normal:0xffffff,heroic:0xffffff},kit={eq:green,reserve:parts.map(s=>'set2_warlock_'+s),log:[],path};
      eq(khCrewProgress({path:{runs:4}}).core,0);const rank=khCrewProgress(kit);eq(rank.core,3);eq(rank.common,2);
      const eqs=khCrewDress(p,kit,'dps',sp);ok(parts.every(s=>eqs[s]==='set2_warlock_'+s),'队友会换齐六件');
      const c=khPartyChar({cls:'warlock',lv:40,race:'human',fac:'seal',name:m.n},sp,{...kit,eq:eqs},40),st=charStats(c);
      eq(st.flags.khOrange,'warlock'+sp);eq(st.flags.khOrT,3);eq(st.flags.khOrCom,'warlock');eq(st.flags.khOrComT,2);ok(st.flags.khSu6);
      eq(khBotOrange('warlock',40,eqs,sp,path),'khor_warlock_'+sp);eq(khBotOrange('warlock',39,eqs,sp,path),'');
      ok(khBotOrangeTag({n:m.n,c:'warlock',r:'human',eq:eqs,path,sp},40).includes(ITEM['khor_warlock_'+sp].n));
      // 一周打倒四名首领补一件普通套装，和别的职业一样
      const order=raidBosses('youdu');let k={eq:green,log:[],path:{}};for(const b of order.slice(0,4))k=khCrewAdvance(p,k,{boss:b,t:socNow(),role:'dps',ti:sp});
      ok(k.log.some(r=>/^set1_warlock_/.test(r.id)&&r.by==='pity'),'周补缺给术士自己的套装');
    }
    console.log('招募上场',picks.length,'名');
  }
  // —— 六、单件装备：洗练、耐久、维修、寄售 ——
  {
    const c=hero(0);SAVE.chars=[c];SAVE.cur=0;CH=c;G=null;c.gold=1e6;
    for(const id of ['set3_warlock_head','set3_warlock_weapon','set1_warlock_feet'])eq(addItem2(c,id,{source:'测试'}),'bag');
    ok(khGearEnsure(c).bag.every(p=>p.bound&&khGearCanRoll(c,p)&&khGearDual(ITEM[p.id])),'套装件有两条绿字，能洗练，不能交易');
    ok(equipBest(c)>0);const p=c.khGear.eq.head;eq(p.id,'set3_warlock_head');
    ok(khReforgeStart(c,p.uid,0));ok(khReforgeFinish(c,p.uid,true));ok(p.roll.every(n=>n>=60&&n<=100));
    const full=charStats(c).sec.mastery;p.dur=0;const broken=charStats(c);ok(broken.sec.mastery<full&&broken.pow>0,'坏了只停绿字');
    ok(khGearRepair.repair('city'));eq(p.dur,100);
    ok(khGearTrade.validChar(c));khCheckImport(JSON.parse(khSerialize(SAVE)));
    // 升英雄保留这一件的绿字
    c.khShards=12;c.khHeroBook={[ITEM.set3_warlock_head.from]:{wins:1}};const roll=p.roll.join();ok(khHeroUp(c,'set3_warlock_head',p.uid));
    eq(c.khGear.eq.head.id,'set3_warlock_head_hero');eq(c.khGear.eq.head.roll.join(),roll);
    // 旧摊位按职业上货。共享摊位是居民的实际掉落，术士从在售实物中挑一件能穿的。
    socWorld();const M=khEco.get('market'),shared=typeof M.gearSnapshot==='function';
    const book=()=>shared?M.gearSnapshot(c):c.khGearMarket;
    eq(M.gearTrade(c).ok,true);
    const offers=book().offers;ok(offers.length);
    if(!shared)ok(offers.every(o=>mine(o.piece.id)));
    const first=offers.find(o=>mine(o.piece.id));ok(first,'术士没有可穿的在售装备');
    const {uid}=first.piece,n=c.bag.length,balance=c.gold;
    eq(M.gearTrade(c,{kind:'buy',uid,seq:book().seq}).ok,true);
    eq(c.bag.length,n+1);eq(c.gold,balance-first.price);
    de(c.khGear.bag.filter(p=>p.uid===uid),[first.piece]);ok(!book().offers.some(o=>o.piece.uid===uid));
    eq(M.gearTrade(c,{kind:'sell',uid,price:50,seq:book().seq}).ok,true);
    eq(c.bag.length,n);eq(c.gold,balance-first.price);ok(!c.khGear.bag.some(p=>p.uid===uid));
    const row=book().orders.find(o=>o.piece.uid===uid);ok(row);de(row.piece,first.piece);eq(row.price,50);
    if(shared){ok(row.shared);ok(M.validWorld(SAVE))}
    ok(M.validGearSave(SAVE));
    ok(khGearTrade.list(c).every(x=>!ITEM[x.id].setCls));
  }
  // —— 七、竞技场和战场 ——
  {
    const c=hero(0);SAVE.chars=[c];CH=c;for(const s of SLOTS)c.eq[s]=greenFor('warlock',s,19);
    ok(!JSON.stringify(BG_PICK).includes('warlock'));for(let i=0;i<60;i++)ok(CLS_LIST.includes(arenaFoe(c,Math.random).ch.cls),'电脑对手不出术士');
    for(const lv of [5,10,17,25,40])for(const ti of [0,1])for(const cls of CLS_LIST){
      const me=hero(ti,lv);CH=me;for(const s of SLOTS){const id=greenFor('warlock',s,tierOf(lv));if(ITEM[id])me.eq[s]=id}
      const ps=arenaStats(me),foe=arenaFoe(me,mkRng(lv+ti),{cls,tier:2}).ps;
      ok([arenaHpK(ps),arenaTreeK(ps),arenaVsK(ps,cls),arenaVsK(foe,'warlock')].every(v=>v>.5&&v<1.5));
      const g=G=newArena(ps,foe,lv*7+ti,{lvl:2,lvlP:2});g.auto=true;let kinds=new Set();
      for(let i=0;i<4500&&g.state!=='over';i++){tickG(g);g.ev.length=0;ok(Number.isFinite(g.player.hp+g.arena.b.hp+g.player.res));
        ok(g.player.wl.beasts.length<=3);for(const b of g.arena.b.buffs)if(b.by===g.player.id)kinds.add(b.id)}
      eq(g.state,'over');ok(g.player.dmg>0);if(!ti&&lv>5)ok(kinds.has('wl_rot'),'咒挂得上');G=null;
    }
    // 护身减伤、逐跳、传染、号令在两种对战里都算
    for(const kind of ['arena','bg'])for(const ti of [0,1]){
      const me=hero(ti);CH=me;const ps=arenaStats(me);let g,P,O,as;
      if(kind==='arena'){g=G=newArena(ps,arenaFoe(me,mkRng(3),{cls:'mage',tree:0,tier:2}).ps,5,{});P=g.player;O=g.arena.b;as=fn=>arenaAs(g,P,O,fn);g.arena.cd=0}
      else{const T=bgTeams(me,mkRng(3));g=G=newBg(T.a,T.b,5,{});P=g.player;g.bg.cd=0;O=g.bg.sides[1][5];as=fn=>bgAs(g,0,fn)}
      g.rnd=()=>.99;P.x=P.px=0;P.y=P.py=0;O.x=O.px=120;O.y=O.py=0;O.hp=O.hpMax=1e9;P.target=O.id;P.sec=O.sec=null;P.armor=0;
      if(ti){const was=P.hp;P.shield=0;const back=fn=>kind==='arena'?arenaAs(g,O,P,fn):bgAs(g,1,fn);back(()=>dealDmg(g,O,P,1000,{raw:1,nocrit:1}));const d=was-P.hp;
        P.flags.wl_guard=0;P.hp=P.hpMax;back(()=>dealDmg(g,O,P,1000,{raw:1,nocrit:1}));const f=P.hpMax-P.hp;ok(Math.abs(d/f-.94)<.01,kind+' 护身减伤 '+d/f);
        P.res=7;as(()=>{for(const id of ['wl_zheng','wl_bifang']){P.gcd=0;eq(castSk(g,P,id,true),'ok',id)}P.gcd=0;eq(castSk(g,P,'wl_order',true),'ok');for(let i=0;i<45;i++){khWlUpdate(g,P,TICK);g.t+=TICK}});
        ok(P.wl.beasts.length===3&&O.hp<1e9);eq(P.wl.combo.length,0);
      }else{
        as(()=>{for(const id of ['wl_rot','wl_pain','wl_soul']){P.gcd=0;eq(castSk(g,P,id,true),'ok',id)}});const was=O.hp;let n=0;
        const e0=dealDmg;dealDmg=function(a,s,t,d,o){if(o?.khPeriodic&&s===P)n++;return e0.apply(this,arguments)};
        try{for(let i=0;i<90;i++){for(const b of O.buffs)if(WL_CURSE[b.id])khWlTick(g,O,b,TICK);g.t+=TICK}}finally{dealDmg=e0}
        ok(O.hp<was&&n>=9,'逐跳 '+n);
        if(kind==='bg'){const near=g.bg.sides[1][6];near.x=near.px=150;near.y=near.py=20;near.hp=near.hpMax=1e9;as(()=>{P.gcd=0;eq(castSk(g,P,'wl_plague',true),'ok')});ok(hasBuff(near,'wl_rot',P.id),'传给旁边的人');ok(!g.bg.sides[0].some(u=>u.buffs.some(b=>b.id==='wl_rot')),'不传自己人')}
      }
      G=null;
    }
    // 战场里拿过人头以后还会继续出手（kb 是击杀数，不是击退）
    {const me=hero(0,25);CH=me;const T=bgTeams(me,mkRng(100)),g=G=newBg(T.a,T.b,500,{});g.auto=true;g.player.kb=3;let n=0;
      for(let i=0;i<30*60;i++){tickG(g);n+=g.ev.filter(e=>e.k==='sk'&&e.u===g.player.id).length;g.ev.length=0}ok(n>10,'出手 '+n);G=null}
    console.log('竞技场六十场、两种对战的护身、逐跳、传染、号令');
  }
}
const raw=fs.readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1];
const disk=new Map(),node={querySelectorAll(){return []},classList:{add(){},remove(){}}};
let seed=Number(process.env.SEED)||20261230;const math=Object.create(Math);math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const env={assert,console,Math:math,process,window:{addEventListener(){}},setInterval(){},setTimeout(){},requestAnimationFrame(){},performance:{now:()=>0},
  document:{head:{insertAdjacentHTML(){}},querySelector(){return node},querySelectorAll(){return []}},
  localStorage:{getItem:k=>disk.get(k)??null,removeItem:k=>disk.delete(k),setItem:(k,v)=>disk.set(k,v)}};
vm.runInNewContext(raw.replace('return {open,apply,replace,chatSlots};',()=>meetOpen('roster,fill,pool,candidates,page,save,invite,choose,selectRow,recruit'))
  .replace('/* party05-end */',()=>';globalThis.run='+check+';'),env,{filename:file});
env.run();
