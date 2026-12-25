'use strict';
// node tests/rotation-melee-test.cjs [index.html]。只用隔离角色，经 botAct 和原战斗技能判定。
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const file=process.argv[2]||'index.html';
const raw=fs.readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(raw);
function check(){
  function scene(cls,i,auto=false){
    const ch=newChar('seal','human',cls,'验证');ch.lv=40;
    for(const branch of botTrees(cls,i))for(const t of TREE[cls][branch].t)
      for(let n=0;n<t.max;n++)if(!talAdd(ch,t.id))break;
    assert(khMainSet(ch,i));
    const g=baseG('field',45119,{auto}),p=mkHero(g,charStats(ch),-60,0,true);
    const b=mkMob(g,'t_fei',40,0,0,{face:0});b.hp=b.hpMax=1e8;b.combat=true;p.target=b.id;
    p.x=-(p.r+b.r+6);g.boss=b;g.pull=true;g.calm=0;
    const act=(hold=false)=>botAct(g,p,b,[b],true,hold);
    const spent=id=>g.ev.filter(e=>e.k==='khProcUse'&&e.u===p.id&&e.id===id).length;
    const cast=id=>g.ev.some(e=>e.k==='sk'&&e.u===p.id&&e.id===id);
    return {g,p,b,act,spent,cast};
  }
  for(const [i,id] of ['w_quake','w_cleave','w_bloodblade'].entries()){
    const {g,p,b,act,spent}=scene('warrior',i);
    if(i===0)khFrontBlock(g,p,b);
    if(i===1)khFrontSunder(g,p,b,0,t2cap(p));
    if(i===2){
      for(let n=0;n<t2fury(p);n++)khFrontFury(g,p,t2fury(p));
      p.res=khSkillCost(g,p,id);
    }
    assert(khReady(g,id));act();act();assert.equal(spent(id),1,id);
  }
  {
    const {g,p,b,act,spent,cast}=scene('rogue',1);
    t2poison(g,p,b,t2pcap(p));
    for(let i=0;i<6;i++)khHitPath(g,p,b,100,false,{khPoison:1});
    assert(khReady(g,'r_poison'));act();
    assert.equal(spent('r_poison'),1);assert(!cast('r_cloud'));
    assert.equal(hasBuff(b,'poison',p.id).n,t2pcap(p));
  }
  {
    const {g,p,b,act,spent,cast}=scene('rogue',0);
    p.cp=5;p.res=29;khAmbush(g,p,khPath(g,p));act(true);
    assert(!cast('r_step')&&!cast('r_phantom')&&!cast('r_cut'));assert(khReady(g,'r_exec'));
    p.res=30;act(true);assert.equal(spent('r_exec'),1);
    assert(g.ev.some(e=>e.k==='finish'&&e.n===5));
  }
  {
    const {g,p,b,act,spent}=scene('rogue',2);
    assert.equal(castSk(g,p,'r_step'),'ok');
    const chance=critChance(g,p,b,{});
    assert(Math.abs(chance-p.crit-.6-.05*(p.flags.t_shadowcrit||0))<1e-8);
    const z=khShade(g);z.ready=true;
    khOffer(g,p,{self:true,bypass:true,free:true});p.res=40;
    act(true);assert.equal(spent('r_step'),0);
    addZone(g,{kind:'circle',x:z.x,y:z.y,r:35});act();
    assert.equal(spent('r_step'),0);g.zones.length=0;act();
    assert.equal(spent('r_step'),1);
  }
  {
    const {g,p,b,act,cast}=scene('rogue',1,true);
    assert.equal(khPath(g,p).d.id,'r_poison');
    t2poison(g,p,b,t2pcap(p));p.cp=1;p.cds.r_cloud=2;act();
    assert(cast('r_exec'));assert(!g.khProc);
    // 全自动也会亮，也会自己用掉
    p.gcd=0;p.res=p.resMax;for(let i=0;i<6;i++)khHitPath(g,p,b,100,false,{khPoison:1});
    assert(khReady(g,'r_poison'));act();assert(!khReady(g,'r_poison'));
    g.mode='pvp';assert.equal(khMeleeAI(g,p,b,[b],true),false);
    g.mode='';assert.equal(khMeleeAI(g,{...p},b,[b],true),false);
  }
  {
    const {g,p,b,act,cast}=scene('rogue',0,true);
    g.autoOpt={ax:0,ay:0,r:20};act();
    assert(!cast('r_step')&&!cast('r_phantom'));
    p.gcd=0;p.sk=p.sk.filter(k=>k!=='r_step'&&k!=='r_phantom');g.autoOpt=null;
    act();assert(!cast('r_step')&&!cast('r_phantom'));
  }
}
vm.runInNewContext(raw.replace('/* party05-end */',()=>';('+check.toString()+')();'),{
  assert,window:{addEventListener(){}},document:{head:{insertAdjacentHTML(){}},querySelectorAll(){return []}},setInterval(){}
},{filename:file,timeout:30000});
console.log('近战循环通过，覆盖六系强化、资源预留、禁移与红圈、自动范围、自选技能栏和对战隔离。');
