'use strict';
// 只在试玩构建和同一份内存测试引擎安装。每个锚点必须且只能命中一次。
module.exports=swap=>{
  const after=(s,v)=>swap(s,s+'\n'+v);
  const before=(s,v)=>swap(s,v+'\n'+s);

  // 玩家、队友：起手和读完各验一次。预按仍由原来的目标锁定逻辑处理。
  after("if (!u.sk.includes(execute?'w_rend':id)) return 'unknown';",
    "if(jadeCovering(G)&&!loud&&(id==='w_charge'||id==='r_step'))return 'moving';");
  after('function t2behind(G, u, tg) {',
    'if(!jadeAllowed(G,u,tg)||jadeCovering(G)&&u!==G.player)return;');
  before('const d = dist(u, tg) - tg.r, rg = khOrFold(',
    "if(!jadeAllowed(G,u,tg))return fail('notarget');");
  swap('const inR = p => p.alive && dist(u, p) <= HEAL_RANGE',
    'const inR = p => p.alive && jadeAllowed(G,u,p) && dist(u, p) <= HEAL_RANGE');
  before('if (c.tid && (!tg?.alive || (c.sk.tg',
    'if(c.tid&&!jadeAllowed(G,u,tg))return cancelCast(G,u);');
  after('function t2taunt(G, u, e, t) {','if(!jadeAllowed(G,u,e))return;');
  after('function tryIntr(G, u, tg) {','if(!jadeAllowed(G,u,tg))return false;');
  after('function ksReadyKick(u,e){','if(!jadeAllowed(G,u,e))return false;');
  after('function botAI(G, u, dt) {',
    'if(jadeHolding(G,u)){u.mx=u.my=u.togo=0;return}');
  before('u.target = tg.id; const tk = G.tank, tt =',
    'if(jadeCovering(G)&&!jadeGuardable(G,u,tg))tg=foes.find(e=>jadeGuardable(G,u,e))||tg;');
  before('if (!A.melee && u.moving) return;',
    'if(!jadeAllowed(G,u,tg))return;');
  swap('const tg = G.byId[u.target], on = tg && tg.alive && tg.team === 1 && !tg.reset &&',
    'const tg = G.byId[u.target], on = tg && tg.alive && tg.team === 1 && !tg.reset && !jadeHolding(G,u) &&');
  after('function healU(G, src, tg, amt, raw, periodic, legend, effect) {',
    'if(src&&!periodic&&!jadeSight(G,src,tg))return 0;');

  // 失视后改走位，不重新执行 pickTarget，也不清空已有仇恨。
  before("if (G.kind === 'field' && len2(e.x - e.hx, e.y - e.hy) > 620)",
    'if(jadeSightOn(G)){e.jadeTarget=tg.id;if(e.bc&&!jadeRead(G,e,e.bc))return}');
  swap('const rg = D.ranged || 0, reach = rg ? d - tg.r <= rg : d - tg.r <= e.r + (D.boss ? 38 : 22);',
    'const rg = D.ranged || 0, reach = jadeSight(G,e,tg)&&(rg ? d - tg.r <= rg : d - tg.r <= e.r + (D.boss ? 38 : 22));');
  swap('if (t && t.alive && dist(e, t) - t.r <= e.r + 60)',
    'if (t && t.alive && jadeSight(G,e,t) && dist(e, t) - t.r <= e.r + 60)');
  swap('const a = ab.a, K = e.pow * e.dmgK, P = G.player; e.wind =',
    `let a=ab.a; const K=e.pow*e.dmgK,P=G.player;
     let patient;
     if(jadeSightOn(G)){
       if(a.eff==='heal'){
         patient=jadePatient(G,e);
         if(!patient){ab.t=.5;return false}
       }else if(!jadeSight(G,e,tg)||a.k==='cast'&&!reach)return false;
       if(a.k==='line'){
         const angle=datan2(tg.y-e.y,tg.x-e.x);
         const len=jadeLine(G,e,angle,a.len);
         if(len<=e.r)return false;
         a={...a,len};
       }
     }
     e.wind =`);
  swap("if (a.eff === 'heal') { let need = false;", "if (a.eff === 'heal'&&!patient) { let need = false;");
  before('if (e.bc.intr) setIntrDuty(G, e); e.act =',
    'if(patient)e.bc.tid=patient.id;');
  after('function mobCastDone(G, e, c) {','if(!jadeRead(G,e,c))return;');
  swap('let low = null, lv = 1; for (const m of (e.landKey?e.pk.team:G.units))',
    'let low = null, lv = 1; for (const m of (jadeSightOn(G)?[G.byId[c.tid]]:e.landKey?e.pk.team:G.units))');
  swap("const pool = G.party.filter(p => p.alive && p.id !== e.target && !hasBuff(p, 'dot'))",
    "const pool = G.party.filter(p => p.alive && p.id !== e.target && jadeSight(G,e,p) && !hasBuff(p, 'dot'))");
  // 碰墙的飞弹在造成伤害、施加减速、触发天赋之前消失。
  after('function addProj(G, src, tg, kind, spd, o) {','if(!jadeSight(G,src,tg))return;');
  before('if (d <= st + tg.r * .6) {\nif (p.khBasic) src.khBasicAct = true;',
    'if(!jadeFlight(G,p,tg,d,st)){G.proj.splice(i,1);continue}');
  before('if (src.khOrK && p.dmg) p.dmg *= src.khOrK;',
    'if(jadeSightOn(G)&&src===G.player&&!tg.combat&&tg.team===1&&src.target===tg.id&&!src.khBasicAct&&xiongCanPull(G,tg))p.jadePull=tg.id;');
  swap('const r=dealDmg(G,src,tg,p.dmg,o);',
    `let r;
     if(jadeSightOn(G))o.jadeImpact=1;
     if(p.jadePull===tg.id&&!tg.combat&&jadeSightOn(G)){
       if(!xiongCanPull(G,tg))return 0;
       G.jadeOpening=tg.id;
       try{r=dealDmg(G,src,tg,p.dmg,o)}finally{G.jadeOpening=0}
     }else r=dealDmg(G,src,tg,p.dmg,o);`);
  swap('if(G.tw&&tg.team===1&&!tg.combat&&src?.team===0&&',
    'if(G.tw&&tg.team===1&&!tg.combat&&src?.team===0&&!(o.jadeImpact&&G.jadeOpening===tg.id)&&');
  after('function dealDmg(G, src, tg, amt, o) {','if(!jadeDamage(G,src,tg,o))return 0;');
  after('function addZone(G, o) {',
    "if(jadeSightOn(G)&&o.s&&G.byId[o.s]?.team===1)o.jadeMask=true;");
  after('function inZone(z, x, y, m) {',
    'if(z.jadeMask&&!twFree(G,...plane(z),x+SX,y*KY+SY))return false;');
};
