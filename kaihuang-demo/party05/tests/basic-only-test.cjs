'use strict';
// node tests/basic-only-test.cjs [index.html]。用实际场景和输入判定，隔离队友行动及首领机制。
const {readFileSync}=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const file=process.argv[2]||'index.html';
const raw=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(raw,'找不到 05 版程序');
function run(){
  const first={warrior:'w_slash',paladin:'pl_strike',hunter:'h_aim',rogue:'r_cut',priest:'p_smite',mage:'m_bolt'};
  const {ok,equal:eq}=assert;
  const enemy=()=>botSheet('mage',40,'star','对手');
  const modes={
    field:s=>newField(s,'seal',37,{zone:'wastes'}),
    five:s=>newDungeon(s,'ruins',37,{}),
    raid:s=>newDungeon(s,'youdu',37,{from:0,done:[]}),
    key:s=>newDungeon(s,'ruins',37,{ks:{lv:2,aff:['taotie']}}),
    arena:s=>newArena(s,enemy(),37,{}),
    bg:s=>newBg([s],[enemy()],37,{})
  };
  function character(cls,ti){
    CH=newChar('seal','human',cls,'试炼');CH.lv=LV_CAP;
    for(const branch of botTrees(cls,ti))for(const t of TREE[cls][branch].t)while(talAdd(CH,t.id)){}
    ok(khMainSet(CH,ti));
    // 将基础技能移动到栏末，防止把轮盘第一格误当作职业基础技。
    const i=CH.bar.indexOf(first[cls]),last=SK_SLOTS-1;
    ok(i>=0,cls+' '+ti+' 应有基础技');
    [CH.bar[i],CH.bar[last]]=[CH.bar[last],CH.bar[i]];
    return charStats(CH);
  }
  function scene(s,mode){
    const g=G=modes[mode](s),p=g.player,e=g.units.find(u=>u.team===1&&u.alive);
    g.ev.length=0;g.khBasic=true;g.auto=false;g.calm=0;
    e.hp=e.hpMax=1e7;e.combat=true;
    p.x=e.x-45;p.y=e.y;p.target=e.id;p.res=p.resMax;
    if(p.cls==='rogue')p.cp=5;
    if(p.cls==='paladin')addBuff(e,'seal',15,{n:3});
    return {g,p,e};
  }
  let cases=0;
  for(const cls of CLS_LIST)for(let ti=0;ti<3;ti++){
    const s=character(cls,ti),id=first[cls];
    eq(CLS[cls].sk[0],id);
    for(const mode of Object.keys(modes)){
      const {g,p,e}=scene(s,mode),label=[mode,cls,ti].join(' ');
      const input=()=>applyInput(g,p,g.input);
      eq(p.sk[SK_SLOTS-1],id,label);
      for(const key of p.sk)if(key&&key!==id)ok(!khBasicReady(g,p,key,e.id),label+' 不自动使用 '+key);
      g.khBasic=false;input();ok(!p.actId,label);
      g.khBasic=true;e.combat=false;input();ok(!p.actId,label);
      e.combat=true;g.input.mx=1;input();ok(!p.actId,label);
      g.input.mx=0;p.sk[SK_SLOTS-1]='';input();ok(!p.actId,label);
      p.sk[SK_SLOTS-1]=id;p.cds[id]=3;input();ok(!p.actId,label);
      p.cds[id]=0;input();eq(p.actId,id,label);
      ok(p.cast?.khBasic||p.khBasicGcd,label);
      if(cls==='rogue'){eq(p.cp,5,label);ok(!hasBuff(e,'poison',p.id),label)}
      if(cls==='paladin')eq(hasBuff(e,'seal')?.n,3,label);
      if(cls==='priest')ok(!hasBuff(e,'drain',p.id),label);
      cases++;
    }
    const hint=khBasicHint();
    ok(hint.includes(khBarName(id,SK[id],s.flags)),hint);
    ok(!/处决|淬毒|审判|灼魂/.test(hint),hint);
  }
  // 两印自动裁决触发强化，空档时不自动消费或另打一发普通审判。
  {
    const {g,p,e}=scene(character('paladin',2),'raid');
    hasBuff(e,'seal').n=2;p.cds.pl_judge=4;
    const step=()=>{g.t+=TICK;g.tick++;applyInput(g,p,g.input);unitUpdate(g,p,TICK)};
    step();eq(hasBuff(e,'seal').n,3);ok(khReady(g,'pl_judge'));
    for(let n=0;n<3/TICK;n++)step();
    eq(p.cds.pl_judge,0);eq(hasBuff(e,'seal').n,3);ok(khReady(g,'pl_judge'));
    ok(!g.ev.some(x=>x.id==='pl_judge'&&x.k==='sk'));
    g.input.press.push(p.sk.indexOf('pl_judge'));step();
    for(let n=0;n<2/TICK&&p.queue;n++)step();
    eq(g.ev.filter(x=>x.k==='khProcUse'&&x.id==='pl_judge').length,1);
    eq(hasBuff(e,'seal').n,1);ok(p.cds.pl_judge>0);
  }
  // 影遁的基础技能风刃仍可命中交战目标，不会扫到同一区域的旁观怪。
  {
    const {g,p,e}=scene(character('rogue',2),'field');
    const close=mkMob(g,'t_fei',40,e.x,e.y+5),idle=mkMob(g,'t_fei',40,e.x,e.y-5);
    close.combat=true;
    applyInput(g,p,g.input);
    ok(e.hp<e.hpMax&&close.hp<close.hpMax);eq(idle.hp,idle.hpMax);ok(!idle.combat);
  }
  console.log('基础自动仅使用职业基础技通过，共 '+cases+' 组，含换槽、移动、脱战、满印预按和风刃保护。');
}
vm.runInNewContext(raw.replace('/* party05-end */',()=>';('+run.toString()+')();'),{
  assert,console,document:{head:{insertAdjacentHTML(){}},querySelectorAll(){return []}},
  window:{addEventListener(){}},setInterval(){}
},{filename:file,timeout:30000});
