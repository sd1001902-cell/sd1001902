'use strict';
// Applied to the original Qinglan bundle in memory. The builder includes
// src/beast.js once in the same scope as QL and Journey.
module.exports = function beastHook(raw) {
  function once(needle, replacement) {
    const pos=raw.indexOf(needle);
    if(pos<0 || pos!==raw.lastIndexOf(needle))throw Error('Beast hook anchor changed: '+needle);
    raw=raw.slice(0,pos)+replacement+raw.slice(pos+needle.length);
  }
  function after(needle, addition){once(needle,needle+'\n'+addition)}
  // Reuse the hero mask (including boss occlusion), while keeping the
  // ground beacon at the true foot position throughout a leap.
  after('function khSampleHero(c,tag,X,Y,L,o){',
    'const beast=Ridge.Beast.form; if(beast)Y-=Ridge.Beast.lift();');
  after('tag.top=Y-(FIG.height(L.B)+FIG.top(L)*.34+5)*s*FIG_K;',
    'if(beast)tag.top=Y-Ridge.Beast.height();');
  // Leave enough room for a fully extended paw during a pounce. Hero mask
  // canvases are cached by DPR, so invalidate the pair on entering/leaving.
  once('w=184,h=148,ox=w/2,oy=119;','w=beast?220:184,h=148,ox=w/2,oy=119;');
  once('if(!khSampleTile||khSampleTile.d!==d){',
       'if(!khSampleTile||khSampleTile.d!==d||khSampleTile.maskWidth!==w){');
  once("khSampleTile={im,mask,g:im.getContext('2d'),m:mask.getContext('2d'),d};",
       "khSampleTile={im,mask,g:im.getContext('2d'),m:mask.getContext('2d'),d,maskWidth:w};");
  const preview='try{drawHuman(g,ox*d,oy*d,L,{...o,s:s*d})}finally{g.restore()}';
  once(preview,'try{if(beast)Ridge.Beast.body(g,ox*d,oy*d,o,d);else drawHuman(g,ox*d,oy*d,L,{...o,s:s*d})}finally{g.restore()}');
  const begin=raw.indexOf('function khSampleHero(c,tag,X,Y,L,o){'), end=raw.indexOf('function khSampleLift(',begin);
  if(begin<0||end<0)throw Error('Missing hero renderer');
  raw=raw.slice(0,begin)+raw.slice(begin,end).replaceAll(
    'drawHuman(c,X,Y,L,{...o,s});return',
    'if(beast)Ridge.Beast.body(c,X,Y,o,1);else drawHuman(c,X,Y,L,{...o,s});return'
  )+raw.slice(end);
  const draw='if(selfMark&&!r.qsw?.surface)khSampleHero(c,selfMark,X,Y,L,o);else if(selfMark)drawHuman(c,X,Y,L,{...o,s:o.s*selfMark.scale});else drawHuman(c,X,Y,L,o)';
  once(draw,'if(u===G.player&&G.ridge&&Ridge.Beast.form){if(selfMark)khSampleHero(c,selfMark,X,Y,L,o);else Ridge.Beast.body(c,X,Y-Ridge.Beast.lift(),o,1)}else '+draw);
  once("key=hot?'#ff7050':'#77ffe5',radius=17.5;", "key=hot?'#ff7050':'#77ffe5',radius=Ridge.Beast.form?Ridge.Beast.radius():17.5;");
  // Human abilities, weapon auto-attacks and mount movement stay dormant
  // while transformed. Do not touch input, party members or hero stats.
  after('function castSk(G, u, id, loud, basic = false) {',"if(G.ridge&&u===G.player&&Ridge.Beast.form)return 'unknown';");
  after('function khRider(g,u){',"if(g?.ridge&&u===g.player&&Ridge.Beast.form)return '';");
  after('function khRideSpeed(g,u){','if(g.ridge&&u===g.player&&Ridge.Beast.form)return 1;');
  after('function unitUpdate(G, u, dt) {','if(G.ridge&&u===G.player&&Ridge.Beast.busy())u.mx=u.my=0;');
  const auto='const A = CLS[u.cls].auto; if (!A) return;';
  once(auto,'if(G.ridge&&u===G.player&&Ridge.Beast.form)return;\n'+auto);
  const manual='const P = G.player, I = G.input, manual = !!G.pine?.trip || !G.auto || I.mx > .05';
  // 仅把寻路方向交给地图。战斗暂停寻路，手动切换的模式始终优先。
  once(manual,`const P = G.player, I = G.input,
    walking = (G.ridge?.road||G.ql?.road)&&!G.units.some(e=>e.team===1&&e.alive&&e.combat&&!e.reset),
    manual = !!(G.ridge&&Ridge.Beast.form) || !!walking || !!(G.pine?.trip&&(!G.auto||!G.pine.fight.battle())) || !G.auto || I.mx > .05`);
  const slot='const id = G.bar[i], sk = SK[id], b = HUD.btn[i], swap = orKeys.swap[id];';
  once(slot,'if(G.ridge&&Ridge.Beast.form){Ridge.Beast.button(c,G,i);continue}\n'+slot);
  once('if(!inTown)khBurstDial(c,G,t);\nif(!inTown&&P.alive&&orKeys.hot.has(P.sk[SK_SLOTS]))','if(!inTown&&!Ridge.Beast.form)khBurstDial(c,G,t);\nif(!inTown&&!Ridge.Beast.form&&P.alive&&orKeys.hot.has(P.sk[SK_SLOTS]))');
  once("u.lv + ' 级 ' + u.name : u.name + ' · ' + clsN(u.cls, u.fac)", "u.lv + ' 级 ' + u.name + (Ridge.Beast.form?' · '+Ridge.Beast.label():'') : u.name + ' · ' + clsN(u.cls, u.fac)");
  return raw;
};
