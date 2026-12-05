// 单挑：某个形态、某个体型，对四方凶兽（站着互咬，不放本事以外的花样）
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const dir = path.join(__dirname, '..'); const ctx = { console, Math, JSON }; vm.createContext(ctx);
for (const f of ['sh-data.js', 'sh-game.js']) vm.runInContext(fs.readFileSync(path.join(dir, f), 'utf8').replace(/^'use strict';/m, ''), ctx);
const G = vm.runInContext('GAME', ctx), D = vm.runInContext('({FORMS,SKILLS,GREAT,BOSSES})', ctx);
function duel(form, lv, foe, size, useSkill, seed, boss1) {
  G.newRun(seed); const S = G.S; const P = S.P;
  P.form = form; P.lv = lv; S.stage = boss1 ? boss1 : 5; P.sk = D.FORMS[form].skill ? [{ id: D.FORMS[form].skill, lv: 1, cd: 0 }] : []; P.inn = D.FORMS[form].skill;
  S.mons = []; S.greatLeft = ['a', 'b']; P.hp = G.pstat().hp;
  for (let y = P.y - 2; y <= P.y + 2; y++) for (let x = P.x - 2; x <= P.x + 2; x++) S.tiles[G.idx(x, y)] = 0;
  const m = { id: 999, sp: foe, el: 'x', s: size, x: P.x + 1, y: P.y, hp: 1, beh: 'guard', spd: 1, st: {}, ang: 9, home: { x: P.x + 1, y: P.y }, boss: boss1 ? 1 : 2, bst: boss1, face: -1, revived: 0, tick: 0 };
  m.el = boss1 ? '土' : Object.keys(D.GREAT).find(k => D.GREAT[k] === foe);
  m.hp = G.mstat(m).hp; S.mons.push(m);
  let lo = 1;
  for (let t = 0; t < 80; t++) {
    if (S.dead) return { win: 0, hp: 0, t };
    if (!S.mons.includes(m) || m.hp <= 0) return { win: 1, hp: lo, t };
    lo = Math.min(lo, P.hp / G.pstat().hp);
    const k = useSkill && P.sk.find(q => D.SKILLS[q.id].t === 'act' && q.cd === 0);
    if (k && (D.SKILLS[k.id].r === 0 || G.skillTargets(k.id).includes(m))) G.step({ t: 'skill', id: k.id, target: m.id });
    else G.step({ t: 'move', dx: m.x - P.x, dy: m.y - P.y });
  }
  return { win: 0, hp: P.hp / G.pstat().hp, t: 80 };
}
const forms = ['xingtian', 'kui', 'xiangliu', 'dijiang', 'taotie'];
for (const lv of [50, 55]) {
  console.log(`\n体型 ${lv}（胜率% / 赢的那几场里最低剩几成血），对：`);
  for (const sz of [44, 47, 50, 53]) {
    const row = [];
    for (const f of forms) {
      let w = 0, h = 0; const foes = forms.filter(x => x !== f);
      for (let i = 0; i < 40; i++) { const r = duel(f, lv, foes[i % 4], sz, true, 1000 + i); w += r.win; h += r.hp * r.win; }
      row.push(`${D.FORMS[f].n} ${Math.round(w / 40 * 100)}/${w ? Math.round(h / w * 100) : 0}`);
    }
    console.log(`凶兽${sz}: ` + row.join('  '));
  }
}
// 霸主：刚好到顶的体型去打
const forms4 = { 1: ['chong'], 2: ['jinjia', 'qinghui', 'xuanchan', 'chiyi', 'fenshu'], 3: ['zheng', 'jiuwei', 'hujiao', 'bifang', 'dangkang'], 4: ['qiongqi', 'longzhi', 'huashe', 'feiyi', 'xiqu'] };
console.log('\n霸主（到顶的体型去打，胜率%/剩血）');
for (const st of [1, 2, 3, 4]) {
  const lv = [10, 20, 30, 40][st - 1], B = D.BOSSES[st];
  const row = forms4[st].map(f => { let w = 0, h = 0; for (let i = 0; i < 40; i++) { const r = duel(f, lv, B.id, B.s, true, 2000 + i, st); w += r.win; h += r.hp * r.win; } return `${D.FORMS[f].n} ${Math.round(w / 40 * 100)}/${w ? Math.round(h / w * 100) : 0}`; });
  console.log(`${B.n}${B.s} 对体型${lv}: ` + row.join('  '));
}
