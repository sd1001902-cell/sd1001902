'use strict';
// node tests/projectile-test.cjs [index.html] . 仅在受信任的本地构建上运行，--old 复现旧版。
const {readFileSync}=require('node:fs');
const {Script}=require('node:vm');
const assert=require('node:assert/strict');

function trial(){
  const specs=[
    ['mage','m_pyro',{},'pyro',1300,60,6],
    ['hunter','h_quick',{venomshot:1},'poison',170,80,6],
    ['priest','p_smite',{sear:1},'sear',330,70,8],
    ['hunter','h_quick',{venomshot:1,t_twinshot:1},'poison',204,80,6],
    ['priest','p_smite',{sear:1,t_twinsear:1},'sear',330,70,8],
    ['mage','m_pyro',{t_chase:1},'pyro',2340,60,6,{data:{pyro:1.5}}]
  ];
  const rows=[];
  function build([cls,id,flags,dot,base,dps,secs,boost],mode='dungeon'){
    const ch=newChar('seal','human',cls,'落点测试');
    ch.lv=40;
    const ps=charStats(ch);
    ps.flags={...flags};ps.sec=null;
    const g=mode==='bg'?newBg([ps],[ps],42,{}):mode==='arena'?newArena(ps,ps,42,{}):newDungeon(ps,'ruins',42,{});
    const u=g.player,t=g.units.find(e=>e.team===1);
    Object.assign(g,{units:[u,t],party:[u],rnd:()=>.99,khBasic:false,auto:false});
    Object.assign(u,{target:t.id,x:0,y:0,stun:500,pow:1,dmgK:1,dmgP:1,crit:0,sec:null,pet:null,autoT:500});
    Object.assign(t,{x:350,hx:350,y:0,hy:0,target:u.id,stun:500,r:15,hp:1e6,hpMax:1e6,armor:0,combat:true,sec:null});
    g.bounds={t:'c',r:900};
    khLeaveAtlas();g.tw=g.tk=null;      // 五人本有自己的地形，会把站位拉回路上。这里只要一块空地
    const cast=()=>doSkill(g,u,id,t,boost);
    const frame=()=>mode==='bg'?bgProj(g,TICK):mode==='arena'?arenaProj(g,TICK):tickG(g);
    function land(){
      let n=0;
      while(g.proj.length&&n<60){frame();n++}
      check.ok(n>0&&n<60,id+' 弹道未抵达');
      return n;
    }
    function ticks(n){
      const hit=[];
      for(let i=1;i<=n;i++){const h=t.hp;unitUpdate(g,t,TICK);if(h!==t.hp)hit.push([i,h-t.hp])}
      return hit;
    }
    return {u,t,g,cast,land,frame,ticks,buff:(e=t)=>hasBuff(e,dot,u.id),lost:()=>t.hpMax-t.hp};
  }
  // 固定靶不施放其他技能，飞行与命中仍走游戏战斗循环。
  mobAI=()=>{};
  for(const s of specs){
    const [cls,id,flags,dot,base,dps,secs]=s;
    const x=build(s);
    x.cast();
    const early=!!x.buff(),f=x.land(),direct=x.lost(),left=x.buff()?.t;
    const hits=x.ticks(260);
    const y=build(s);
    y.cast();y.t.fly=true;y.land();y.t.fly=false;y.ticks(260);
    rows.push({id,f,early,direct,left,hits,total:x.lost(),miss:y.lost()});
    if(old){check.ok(early&&y.lost()>0);continue}
    check.equal(early,false,id+' 出手提前上状态');
    check.equal(direct,base,id+' 直伤');
    check.equal(y.lost(),0,id+' 飞天后残伤');
    check.equal(hits.length,secs,id+' 跳数');
    check.ok(hits[0][0]+f>=(flags.t_chase?47:30+f)&&hits.every(([,v])=>v===dps),id+' 首跳或单跳错误');
    check.equal(x.lost(),base+secs*dps,id+' 总伤');
    check.ok(!x.buff());
  }
  if(old)return rows;
  for(const spec of specs){
    const [cls,id,flags,dot,base,dps,secs]=spec;
    const x=build(spec);
    x.cast();
    x.u.pow=4;
    let n=0;
    while(x.lost()===0&&n++<50){
      check.ok(!x.buff(),id+' 飞行途中提前上状态');
      x.frame();
    }
    check.equal(x.lost(),flags.t_chase?1950:base);
    check.equal(x.buff()?.dps,dps);
    check.equal(x.buff()?.t,secs);
    check.equal(x.buff()?.acc,0);
    check.equal(x.buff()?.lsk,id);
    check.equal(x.g.proj.length,flags.t_chase?1:0);
    for(const invalid of ['fly','reset','swal','down','dead','lethal','removed']){
      const v=build(spec);
      v.cast();
      if(invalid==='dead')v.t.alive=false;
      else if(invalid==='lethal')v.t.hp=1;
      else if(invalid==='removed')delete v.g.byId[v.t.id];
      else v.t[invalid]=10;
      v.land();
      check.ok(!v.buff(),id+' 落点无效 '+invalid);
      if(invalid!=='lethal')check.equal(v.lost(),0,id+' 落点无效仍有伤害 '+invalid);
      if(flags.t_chase)check.equal(v.g.ev.filter(e=>e.k==='hit').length<=1,true,'未命中仍追焰');
    }
    for(const mode of ['dungeon','arena','bg']){
      for(const type of ['immune','shield','normal']){
        if(mode==='dungeon'&&type==='immune')continue; // 打怪没有圣盾
        const v=build(spec,mode);
        v.cast();
        if(type==='immune')addBuff(v.t,'immune',10);
        if(type==='shield'){v.t.shield=20000;v.t.shieldT=10}
        check.ok(!v.buff());
        v.land();
        check.equal(!!v.buff(),type!=='immune',mode+' '+type+' '+id);
        if(type==='shield')check.ok(v.t.shield<20000);
        if(type!=='normal')check.equal(v.lost(),0);
      }
    }
  }
  // 双飞各箭判定，第一箭落空不妨碍第二箭上毒。没点毒箭则两箭都不带毒。
  for(const broken of [-1,0,1]){
    const x=build(specs[3]),other=mkMob(x.g,x.t.mob,40,459,0);
    Object.assign(other,{combat:true,hp:1e6,hpMax:1e6,stun:500,armor:0});
    const targets=[x.t,other];
    x.cast();
    check.equal(x.g.proj.length,2);
    if(broken!==-1)targets[broken].fly=1;
    x.land();
    targets.forEach((e,i)=>{
      check.equal(e.hpMax-e.hp,i===broken?0:102);
      check.equal(!!x.buff(e),i!==broken);
    });
  }
  for(const [cls,id,flags,dot,damage] of [
    ['hunter','h_quick',{},'poison',170],
    ['hunter','h_quick',{t_twinshot:1},'poison',204],
    ['priest','p_smite',{},'sear',330]
  ]){
    const x=build([cls,id,flags,dot]);
    x.cast();x.land();
    check.equal(x.lost(),damage);check.ok(!x.buff());
  }
  for(const [cls,id,flags,dot,first,second] of [
    ['hunter','h_quick',{venomshot:1,t_venomdmg:1},'poison',170,177],
    ['priest','p_smite',{sear:1,t_shadowheart:1},'sear',330,340]
  ]){
    const x=build([cls,id,flags,dot]);
    addBuff(x.t,dot,20,{by:999,dps:1,acc:0});
    x.cast();x.land();check.equal(x.lost(),first);
    x.cast();x.land();check.equal(x.lost(),first+second);
    check.equal(x.t.buffs.filter(b=>b.id===dot).length,2);
    check.equal(hasBuff(x.t,dot,999).dps,1);
  }
  {
    const x=build(specs[4]);
    for(const id of ['sear','drain'])addBuff(x.t,id,20,{by:x.u.id,dps:1,acc:0});
    x.cast();x.land();check.equal(x.lost(),413,'双灼圣击提高四分之一');
    check.equal(x.buff()?.dps,70);
  }
  // 同次双飞的第一箭不能自行触发狩猎本能，第二次移动速射才触发。
  for(const twin of [0,1]){
    const x=build(['hunter','h_quick',{venomshot:1,t_twinshot:twin,khBranch:3,khInvest:5},'poison']);
    x.u.sk=[...x.u.sk,'h_bomb'];
    x.u.mx=1;x.cast();x.land();
    check.ok(!khReady(x.g,'h_bomb'));
    x.u.mx=1;x.cast();check.ok(!khReady(x.g,'h_bomb'));x.land();
    check.ok(khReady(x.g,'h_bomb'));
  }
  for(const legacy of [false,true]){
    const a=legacy?{legacy:true}:{data:{arrows:0}};
    const x=build(['hunter','h_quick',{venomshot:1,...(!legacy?{khBranch:1,khInvest:10}:{})},'poison',0,0,0,a]);
    x.u.sk=[...x.u.sk,'h_pierce'];
    x.cast();
    check.equal(x.g.proj.length,2);
    while(x.g.proj.length===2)x.frame();
    check.equal(x.buff()?.t,6);
    check.ok(!khReady(x.g,'h_pierce'));
    x.land();
    check.equal(x.lost(),legacy?340:2*Math.round(170*KH_DAMAGE.hunter[0]));      // 两支箭，各乘精准的输出系数
    check.ok(x.buff().t<6,'连射的追加箭刷新了毒');
    check.equal(!!khReady(x.g,'h_pierce'),!legacy);
  }
  for(const mode of ['dungeon','arena','bg']){
    const x=build(['mage','m_ice',{},'chill'],mode);
    x.cast();
    if(mode==='dungeon')x.t.fly=1;
    else addBuff(x.t,'immune',5);
    x.land();
    check.ok(!hasBuff(x.t,'chill')&&!hasBuff(x.t,'slow'));
  }
  // 同一轮范围伤害命中地面普通怪、护盾和飞天副目标。按各目标实际命中判定。
  for(const [cls,id,flags,status] of [
    ['priest','p_prayer',{t_hexflame:1},'sear'],
    ['mage','m_ring',{t_firering:1},'t_burn'],
    ['hunter','h_locust',{t_cap:1},'poison'],
    ['mage','m_ice',{t_icesplit:1},'chill']
  ]){
    const x=build([cls,id,flags,status]);
    const {g,t,u}=x;
    function target(extra){
      const e=mkMob(g,t.mob,40,t.x+60,0);
      Object.assign(e,{combat:true,stun:500,hp:1e6,hpMax:1e6,armor:0},extra);
      return e;
    }
    const other=target({}),shield=target({shield:9e4,shieldT:10}),flying=target({fly:1}),down=target({down:2});
    if(id==='m_ice'){u.crit=1;g.rnd=()=>0;addBuff(t,'chill',5)}
    x.cast();
    if(id==='m_ice')x.land();
    if(id==='h_locust')for(let i=0;i<16;i++)x.frame();
    for(const e of [other,shield]){
      check.ok(hasBuff(e,status),id+' 地面目标未挂 '+status);
      check.ok(e.hp<1e6||e.shield<9e4,id+' 地面副目标未命中');
    }
    for(const e of [flying,down]){
      check.equal(e.hp,1e6);
      check.equal(!!hasBuff(e,status),false,id+' 未命中仍挂 '+status);
    }
  }
  return rows;
}
const file=process.argv[2]||'index.html';
const js=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
const env={check:assert,old:process.argv.includes('--old'),window:{addEventListener(){}},setInterval(){},document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}}}};
new Script(js.replace('/* party05-end */',()=>'globalThis.result=('+trial.toString()+')();'),{filename:file}).runInNewContext(env,{timeout:30000});
console.log(JSON.stringify(env.result));
