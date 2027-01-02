'use strict';
// node tests/dot-keys-test.cjs [index.html]。各职业持续伤害技能键上的剩余时间（用户 2027-01-02 定）。
// 真的放出技能，再看键上该显示几秒、断了会不会提示补。存档只在内存里。
const sandbox=require('./world-sandbox.cjs');
async function run(){
  Math.random=MRND=mkRng(77);boot();SND_ON=false;
  const seen=[],hero=(cls,ti)=>{
    const c=newChar('seal','human',cls,'试伤');c.lv=40;khTalTop(c,ti);c.eq=khGuildStarter({c:cls},40);SAVE.chars=[];assert(addChar(c));
    G=null;PEND=null;enterDungeon('liubo');const g=G,P=g.player,b=g.units.find(u=>u.team===1&&u.alive&&!u.boss);
    b.hp=b.hpMax=1e9;b.x=P.x+40;b.y=P.y;b.combat=true;b.elite=1;b.stun=99;P.target=b.id;P.res=P.resMax;P.face=0;
    for(const u of g.units)if(u!==P&&u!==b)u.stun=99;
    return {g,P,b}
  };
  const go=(g,P,id)=>{P.res=P.resMax;P.combo=5;P.cds={};P.gcd=0;const r=castSk(g,P,id);for(let i=0;i<120&&(P.cast||i<12);i++)tickG(g);return r};
  // 一直该挂着的：没挂时提示补，挂上后有秒数，越走越少，别人挂的不算
  for(const [cls,ti,id] of [['warrior',1,'w_tear'],['rogue',0,'r_poison'],['priest',2,'p_smite'],['hunter',0,'h_quick']]){
    const {g,P,b}=hero(cls,ti);assert(khDotState(g,P,id)?.due,id+' 没挂时该提示补');
    const d=KH_DOT_KEY[id];addBuff(b,d.mark,9,{by:-77,dps:1,acc:0});assert(khDotState(g,P,id)?.due,id+' 别人挂的不算');
    go(g,P,id);for(let i=0;i<90&&khDotState(g,P,id)?.due;i++)tickG(g);
    const a=khDotState(g,P,id);assert(a?.left>0&&a.left<=a.T,id+' 挂上后要有秒数 '+JSON.stringify(a)+P.sk);
    for(let i=0;i<30;i++)tickG(g);
    const z=khDotState(g,P,id);assert(z.left<a.left&&z.left>a.left-1.2,id+' 秒数要往下走');
    b.combat=false;b.buffs.length=0;assert.equal(khDotState(g,P,id),null,'没开打不催');
    P.target=0;assert.equal(khDotState(g,P,id),null);
    seen.push(id)
  }
  // 有冷却的：只倒数，不催
  for(const [cls,ti,id] of [['priest',2,'p_drain'],['hunter',0,'h_bite'],['mage',0,'m_pyro'],['paladin',2,'pl_ground'],['hunter',1,'h_rain'],['rogue',0,'r_cloud'],['priest',0,'p_hot']]){
    const {g,P,b}=hero(cls,ti);assert.equal(khDotState(g,P,id),null,id+' 没放不显示');
    const d=KH_DOT_KEY[id];
    if(d.fz)g.fz.push({id:g.nid++,k:d.fz,x:b.x,y:b.y,r:100,t:3.5,acc:0,dmg:1,by:P.id,thr:1});
    else addBuff(d.ally?P:b,d.mark,3.5,{by:P.id,dps:1,acc:0});
    assert.equal(khDotState(g,P,id).left,3.5);seen.push(id)
  }
  // 表里每个键都真有这个技能
  for(const id in KH_DOT_KEY)assert(SK[id]&&seen.includes(id),id);
  console.log('通过 · '+seen.length+' 个持续伤害键：断了提示补，挂上倒数，别人挂的不算，没开打不催');
}
sandbox(run).catch(e=>{console.error(e);process.exitCode=1});
