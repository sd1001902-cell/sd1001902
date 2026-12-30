'use strict';
module.exports=({once,after,before})=>{
  // 星陨遗迹返回时先执行原有战利品、跨日、换天赋等回城流程，再回到南境原位置。
  before('sndInit(); resetPlay(); G = newDungeon(charStats(CH), id,', 'const southReturn=South.fromStone(id);');
  after('G.khPartyAt=socNow();','if(southReturn)G.southRuins=true;');
  after('function enterCity(after) {', "if(!after&&G?.southRuins&&G.dgId==='ruins'&&!G.ks)after=South.returnFromRuins;");
  after('function popup(title, html, btns, cls) {', "if(G?.southRuins&&G.dgId==='ruins'&&!G.ks&&Array.isArray(btns))btns=btns.map(b=>b.t==='回主城'?{...b,t:'回南境'}:b);");
  once('const z=g.zone?.id;', "const z=g.pine?.zone==='waste'?'wastes':g.zone?.id;");
  after('mkHero(G, ps, at[0], at[1], true);',"if(opts?.pine)return PineField.setup(G,opts.pine);");
  after('function clampB(G, u) {',"if(G.pine)return PineField.clip(G,u);");
  // 村内外共享 unitUpdate。只对导航的最后不足一帧距离做截断，避免反复越过节点。
  once('u.x += u.mx * s2 * dt; u.y += u.my * s2 * dt',
       'if(G.pine&&u===G.player&&G.pine.roadLimit!=null){const stride=Math.min(G.pine.roadLimit,s2*dt);u.x+=u.mx*stride;u.y+=u.my*stride}else{u.x += u.mx * s2 * dt; u.y += u.my * s2 * dt}');
  after('function tickG(G) {','if(G.pine?.voyage)return Hollow.sailTick(G.pine,TICK);if(G.pine)PineField.beforeTick(G)');
  once('I = G.input, manual = !G.auto || I.mx > .05','I = G.input, manual = !!G.pine?.trip || !G.auto || I.mx > .05');
  after('else if (manual) { applyInput(G, P, I);','if(G.pine)PineField.navigate(G);');
  once('if (u.team === 1) { if (u.combat) G.calm = 0; mobAI(G, u, dt) } else if (u !== P) botAI(G, u, dt); else if (!manual) { if (G.kind === \'field\') soloAI(G, u, dt); else botAI(G, u, dt) }',
    `if(G.pine){
       const f=G.pine.fight;
       if(u.team===1&&u.kind!=='bot')f.enemy(u,dt);else if(u!==P)f.bot(u,dt);else if(!manual)f.solo(u,dt);
     }else if (u.team === 1) { if (u.combat) G.calm = 0; mobAI(G, u, dt) } else if (u !== P) botAI(G, u, dt); else if (!manual) { if (G.kind === 'field') soloAI(G, u, dt); else botAI(G, u, dt) }`);
  once('rqMotion(G,u);\nunitUpdate(G, u, dt)\n} }',"rqMotion(G,u);\nif(G.pine&&u.kind==='bot')G.pine.fight.unit(u,dt);else unitUpdate(G,u,dt)\n} }");
  once('if (tg.team === 0) G.calm = 0;','if(tg.team===0&&(!G.pine||G.party.includes(tg)))G.calm=0;');
  once("if (G.kind === 'field') fieldTick(G, dt); else dungeonTick(G, dt);","if(G.pine)PineField.field(G,dt);else if (G.kind === 'field') fieldTick(G, dt); else dungeonTick(G, dt);");
  once('!e.reset && (!eng || e.combat)) { const d = dist(u, e) - e.r;', '!e.reset && (!eng || e.combat&&(!G.pine||u!==G.player||G.pine.fight.involved(e)))) { const d = dist(u, e) - e.r;');
  after('function dealDmg(G, src, tg, amt, o) {','if(G.pine&&src&&!G.pine.fight.canHit(src,tg))return 0;');
  after("if (!u.sk.includes(execute?'w_rend':id)) return 'unknown';","if(G.pine&&sk.tg==='enemy'&&G.byId[u.target]&&!G.pine.fight.canHit(u,G.byId[u.target]))return fail('range');");
  // 原 metaEvents 不再重复结算村内首杀和补给。特效仍由 drainEvents 统一播放。
  after('function metaEvents() {',`if(G.pine){
      khMountEvents(G,CH);
      for(const e of G.ev){
        if(e.k==='khLegend')khLegendFX(G,e);
        if(e.k==='khOr')khOrFX(G,e);
        if(e.k==='khSu')khSuFX(G,e)
      }
      return
    }`);
  after('function khFrame(now) {',`if(G?.pine?.pendingExit&&live()&&PineField.finishRoute(G.pine)){LAST=now;return}`);
  after('function startJoy(id, p) {','if(G?.pine)G.pine.stop();');
  // 左下角浮动摇杆原样保留，松手时只有没有产生位移的点击才可与居民交互。框外和右半边一样，按下就去。
  after("best=khSmallPick(G,touchX,touchY)||best;",`
    if(G.pine){
      if(best)G.pine.stop();
      else if(!left)return MateCard.tap(()=>PineField.tap(G,p,true));
    }`);
  after('else startJoy(e.pointerId, p) }',`if(G.pine&&!best&&JOY.on&&JOY.id===e.pointerId){const r=PT.get(e.pointerId);if(r)r.pineAt=p}`);
  after('function joyMove(p) {',`if(G?.pine){const r=PT.get(JOY.id);if(r?.pineAt&&Math.hypot(p.x-r.pineAt.x,p.y-r.pineAt.y)>JDEAD)r.pineAt=null}`);
  after("if (JOY.on && e.pointerId === JOY.id) { JOY.on = false; if (G) { G.input.mx = G.input.my = 0 } }",
   "if(r?.pineAt&&e.type==='pointerup'&&G?.pine&&live()){G.pine.handPressed=false;PineField.tap(G,r.pineAt,false)}");
  // 荒原敌对冒险者在选择目标时标为敌方，职业模型、复活和属性仍来自 mkHero。
  once("if (u.team === 1) {\nconst art = u.def.art, k = art[0], bodyZ = Z*khBossSize(u);",
       "if (u.team === 1&&!u.pineActor?.rival) {\nconst art = u.def.art, k = art[0], bodyZ = Z*khBossSize(u);");
  after("function tryIntr(G, u, tg) {","if(G.pine&&tg?.pineActor&&!tg.mob)return arenaIntr(G,u,tg);");
  once("case 'w_taunt': case 'pl_taunt': { addBuff(tg, 'taunt', 5,", "case 'w_taunt': case 'pl_taunt': { if(G.pine&&!tg.mob)break;addBuff(tg, 'taunt', 5,");
  after('function engage(G, e, p, landCall, directSkill=false) {',
        'if(G.pine&&e.pineActor&&!e.mob)return G.pine.fight.duelStart(e.pineActor,p?.pineActor);');
  after('if(G.pine&&src&&!G.pine.fight.canHit(src,tg))return 0;',`
    if(G.pine&&src?.pineActor&&tg.pineActor){
      if(!src.mob&&!tg.mob&&src!==tg)return G.pine.fight.duelHit(src,tg,amt,o);
      // 远程箭矢和持续伤害落地时切回猎物视角，使双方享受同一套减伤、暴击和仇恨。
      const rival=src.pineActor.rival?src:tg.pineActor.rival?tg:null;
      if(rival&&rival.team===1){
         rival.team=0;
         try{return dealDmg(G,src,tg,amt,o)}finally{rival.team=1}
      }
    }`);
  once("if (G.kind === 'field' && roleOf(src) !== 'dps') k *= 1.8;",
       "if (G.kind === 'field' && roleOf(src) !== 'dps'&&(!G.pine||tg?.mob)) k *= 1.8;");
  once("if (tg.hp <= 0) arenaKill(G, tg);","if (tg.hp <= 0) {if(G.pine){tg.team=0;kill(G,tg,src)}else arenaKill(G,tg)}");
  once("if (e.team === 1 && e.alive && e.combat) addThreat(e, src, v * .25)",
       "if (e.team === 1 && e.alive && e.combat&&(!G.pine||e.mob&&e.threat&&G.pine.fight.canHit(src,e))) addThreat(e, src, v * .25)");
  once('if (e.team === 1 && e.alive && e.combat) mobReset(G, e); G.zones.length = 0;',
       'if (e.team === 1 && e.alive && e.combat&&!e.pineActor?.rival) mobReset(G, e); G.zones.length = 0;');
  after('function spawnAdds(G, e, a) {','if(G.pine&&G.pine.fight.adds(e,a))return;');
  after('function mobCastDone(G, e, c) {',"if(G.pine&&c.ab?.anchor)return;");
  after('z.dur = z.t; G.zones.push(z);','if(G.pine)G.pine.fight.aim(z);');
  once('if (u.team === z.team && u.alive && inZone(z, u.x, u.y, 0)) {',
       'if ((u.team===z.team||u.pineActor?.rival&&z.team===0) && u.alive && inZone(z, u.x, u.y, 0)) {');
  before("if (G.state !== 'play') break;\n}\nfor (let i = G.fz.length - 1;", "if(G.pine)G.pine.fight.resolve(z);");
};
