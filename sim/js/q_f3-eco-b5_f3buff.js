// 放在 raid.js 和 rv.js 之间。eco:{nopot:1 队友不喝红药, drum:'hp'|'start' 谁来敲鼓, eat:1 全队吃齐}
let ECO=null;
function PRE3(A){
  const f=one3;one3=function(o){ECO=o.eco||{};const r=f(o);r.eco=o.etag||'none';r.pots=G.party.reduce((s,u)=>s+(u.khPots?u.khPots-u.pot:0),0);return r};
  const C=khEco.get('craft'),R=C.recipes,diet=u=>{const role=roleOf(u),near=!!CLS[u.cls].auto?.melee;
    return [role==='heal'?'steam3':role==='tank'?'sashimi2':near?'roast3':'cold4',...(role==='heal'?[]:['sun4']),...(role==='tank'?['guard4']:[]),'aid4']};
  const book=u=>{const b={};for(const id of diet(u))b[R[id].slot]={id,start:clock.now-1000};return b};
  const p0=pull;pull=function(g,b){
    ECO.did=0;
    if(ECO.eat){const w={xp:{},stock:{},buffs:{...book(g.player),宴席:{id:'banquet4',start:clock.now-1000}},orders:{},bag:0,seq:0,at:clock.now-1000};CH.khEco={v:1,mats:{},market:{},gather:{work:w}};for(const u of g.party)if(u!==g.player)u.f3book=book(u)}
    return p0(g,b)};
  if(typeof khCrewCare==='function'){const c0=khCrewCare;khCrewCare=function(g,dt){
    if(ECO?.nopot)for(const u of g.party)if(u.kind==='bot'){u.khPots=u.pot=0}
    c0(g,dt);
    if(ECO?.eat)for(const u of g.party)if(u.f3book){u.khMeal=u.f3book;u.khCraftStill=u.moving?0:Math.min(3,(u.khCraftStill||0)+dt)}
    if(ECO?.drum&&!ECO.did){const b=g.units.find(e=>e.kind==='boss'&&e.team===1&&e.alive&&e.combat);
      if(b&&(ECO.drum==='start'?g.t-b.combatT>2:b.hp<b.hpMax*.3)){ECO.did=1;for(const u of g.party)if(u.alive)addBuff(u,'khDrum',KH_DRUM.sec,{})}}
  }}
}
