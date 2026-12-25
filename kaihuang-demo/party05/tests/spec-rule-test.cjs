'use strict';
// node tests/spec-rule-test.cjs index.html。使用内存人物和游戏本身的按钮、施法及承伤判定。
const {readFileSync}=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
function specCheck(){
  const {ok,equal:eq}=assert;
  const hero=(cls,ti)=>{
    CH=Object.assign(newChar('seal','human',cls,'天赋检验'),{lv:40});
    for(const j of botTrees(cls,ti))for(const t of TREE[cls][j].t)while(talCan(CH,t.id))ok(talAdd(CH,t.id));
    eq(talSpent(CH),39);eq(talDeepTree(CH),ti);return charStats(CH);
  };
  const scene=(cls,ti)=>{
    const s=hero(cls,ti),g=baseG('field',3311),p=mkHero(g,s,-45,0,true),e=mkMob(g,'t_fei',40,0,0);
    g.khBasic=true;g.calm=0;g.boss=e;e.hp=e.hpMax=1e7;e.combat=true;p.target=e.id;p.res=p.resMax;
    return {s,g,p,e};
  };
  for(const cls of CLS_LIST)for(let ti=0;ti<3;ti++){
    const s=hero(cls,ti);
    for(const id of knownSkills(CH)){
      const desc=skpDesc(id,s,'','');
      ok(!/undefined|NaN/.test(desc),id+' '+desc);
      ok(desc.includes('<h4>'+khBarName(id,SK[id],s.flags)),id);
    }
    khPathOwner();TAL_TREE=(ti+1)%3;G=null;
    const h=talPageHtml();
    eq((h.match(/只有主修能点/g)||[]).length,4);ok(!/主系|副系|流派|招牌|专精/.test(h+khPathSheet(TAL_TREE,khSpec(CH),true)+khPathStrip(khPathNeed(khSpec(CH)))),cls+ti+' 还有旧叫法');
    ok(khPathSheet(TAL_TREE,khSpec(CH),true).includes('洗点后可换'));
  }
  for(const [cls,ti,id,word,reject] of [
    ['mage',0,'m_ring','460 码','定身 3 秒'],['mage',1,'m_bolt','寒弹','读条 1.7 秒'],
    ['priest',0,'p_ward','春芽','挡 700'],['priest',1,'p_prayer','众护','读条 2 秒'],
    ['priest',2,'p_prayer','咒焰','治疗附近'],['paladin',1,'pl_ground','圣泉','敌人持续受伤']]){
    const s=hero(cls,ti),d=skpDesc(id,s,'','');
    ok(d.includes(word)&&!d.includes(reject),d);
  }
  for(const [cls,ti,id] of [['priest',1,'p_ward'],['priest',1,'p_prayer'],['paladin',0,'pl_ward']]){
    const {s,g,p}=scene(cls,ti);
    eq(castSk(g,p,id),'ok');
    ok(p.shield>0 && skpDesc(id,s,'','').includes('吸收 '+Math.round(p.shield)+' 伤害'));
  }
  // 穿上各档装备再比：装等加成、套装加成都算进说明，写多少就挡多少。护印写每点的实数，属性页写出装等自带的加成
  const suit=(tier,il)=>{
    for(const s of SLOTS){
      const set='set'+tier+'_'+CH.cls+'_'+s;
      const it=ITEM[set]||Object.values(ITEM).find(i=>i.il>=il&&i.q===3&&!i.setTier&&!i.legend&&!i.heroic&&khCanSlot(CH,i,s));
      if(it)CH.eq[s]=it.id;
    }
    return charStats(CH);
  };
  for(const [tier,il] of [[1,46],[2,50],[3,56]])for(const [cls,ti,id] of
    [['priest',1,'p_ward'],['priest',1,'p_prayer'],['priest',2,'p_ward'],['paladin',0,'pl_ward'],['paladin',2,'pl_judge']]){
    hero(cls,ti);const s=suit(tier,il),k=khGearK(s.il),g=baseG('field',3311),p=mkHero(g,s,-45,0,true),e=mkMob(g,'t_fei',40,0,0);
    ok(k>1.03,cls+' '+s.il);g.boss=e;e.hp=e.hpMax=1e7;e.combat=true;p.target=e.id;p.res=p.resMax;if(!p.sk.includes(id))p.sk[1]=id;
    eq(castSk(g,p,id,true),'ok');
    const said=id==='pl_judge'?+talText(TAL.l38).match(/能挡 (\d+) 伤害/)[1]*s.flags.t_sealward:+skpSkillText(id,s).match(/吸收 (\d+) 伤害/)[1];
    ok(p.shield>0&&Math.abs(p.shield-said)<=2,cls+ti+' '+id+' T'+tier+' 写 '+said+'，实得 '+p.shield);
    ok(khStatSheet(CH).includes('装等 '+s.il+'：伤害、治疗、护盾再 +'+Math.round((k-1)*100)+'%'));
  }
  {hero('mage',1);ok(khGearK(charStats(CH).il)===1&&!khStatSheet(CH).includes('护盾再 +'),'装等不到 43 不写这一行')}
  for(const [cls,ti,id] of [['priest',2,'p_drain'],['paladin',2,'pl_judge'],['rogue',1,'r_poison'],['rogue',2,'r_exec']]){
    const {g,p,e}=scene(cls,ti);
    ok(p.sk.includes(id),id);
    if(id==='pl_judge')addBuff(e,'seal',8,{n:3});
    if(id==='r_exec')p.cp=5;
    g.input.mx=1;applyInput(g,p,g.input);ok(!p.actId);
    g.input.mx=0;applyInput(g,p,g.input);eq(p.actId,CLS[cls].sk[0]);
    ok(!p.cds[id]&&!g.ev.some(x=>x.id===id&&x.k==='sk'));
    if(id==='pl_judge')eq(hasBuff(e,'seal')?.n,3);
    if(id==='r_exec')eq(p.cp,5);
    if(id==='r_poison')ok(!hasBuff(e,'poison',p.id));
    if(id==='p_drain')ok(!hasBuff(e,'drain',p.id));
  }
  {
    const {g,p,e}=scene('rogue',0);p.cp=5;khAmbush(g,p,khPath(g,p));
    const more=Array.from({length:5},(_,i)=>mkMob(g,'tq_panzu',40,40,i));
    for(let i=1;i<5;i++)more[i].combat=true;
    const before=more.map(u=>u.hp);
    applyInput(g,p,g.input);ok(khReady(g,'r_exec'));eq(p.cp,5);
    ok(!g.ev.some(x=>x.k==='finish'));ok(more.every((u,i)=>u.hp===before[i]));
    // 自动撕裂后手动预按强化处决，仍须只溅射三个已交战目标。
    g.input.press.push(p.sk.indexOf('r_exec'));applyInput(g,p,g.input);
    ok(p.queue?.khPre);eq(p.queue.id,'r_exec');
    for(let n=0;n<3/TICK&&p.queue;n++){g.t+=TICK;g.tick++;unitUpdate(g,p,TICK)}
    ok(!p.queue&&!khReady(g,'r_exec'));ok(p.cp<5 && g.ev.some(x=>x.k==='finish' && x.n===5));
    eq(g.ev.filter(x=>x.k==='khProcUse'&&x.id==='r_exec').length,1);
    eq(more[0].hp,before[0]);eq(more.filter((u,i)=>u.hp<before[i]).length,3);
    ok(e.hp<e.hpMax);
  }
  {
    const {g,p,e}=scene('warrior',0);
    p.sec=null;p.armor=.2;p.res=0;e.pow=4;e.dmgK=2;
    addBuff(p,'reflect',4);const hp=p.hp,other=e.hp;
    dealDmg(g,e,p,100,{melee:1,phys:1});
    eq(other-e.hp,320);eq(hp-p.hp,320);
    const field=heroMul(g,p,e,{});g.kind='dungeon';ok(Math.abs(field/heroMul(g,p,e,{})-1.8)<1e-8);
    g.auto=true;g.tank=p;e.abil=[{a:{intr:1},t:1}];
    botAct(g,p,e,[e],true);ok(!hasBuff(p,'t_bastion'));e.abil[0].t=3;
    botAct(g,p,e,[e],true);ok(hasBuff(p,'t_bastion'));
  }
  {
    const {g,p,e}=scene('warrior',1);
    ok(p.sk.includes('w_charge'));p.res=0;p.rageK=1.1;
    eq(castSk(g,p,'w_slash'),'ok');eq(p.res,11);
    eq(castSk(g,p,'w_charge'),'ok');eq(p.res,33);
    eq(heroMul(g,p,e,{}),heroMul({...g,kind:'dungeon'},p,e,{}));
  }
  console.log('主副系、技能预览、护盾实值、基础自动与手动强化、受控溅射、野外加成、怒气、砺盾和盾反通过');
}
const raw=readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1];
vm.runInNewContext(raw.replace('/* party05-end */',()=>';('+specCheck.toString()+')();'),{
  window:{addEventListener(){}},document:{head:{insertAdjacentHTML(){}}},setInterval(){},assert,console
},{timeout:15000});
