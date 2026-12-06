// 列出全部异兽和妖物：数数、看天赋
const fs = require('fs'), src = ['core', 'data', 'grid', 'kits', 'foes', 'more'].map(f => fs.readFileSync(__dirname + '/../src/' + f + '.js', 'utf8')).join('\n');
const out = new Function(src + '\nreturn { BEASTS, KITS, MONS, ELITES, FOE_META, BK };')();
const { BEASTS, KITS, MONS, ELITES, FOE_META } = out, mine = BEASTS.filter(b => !b.foe), R = ['凡', '灵', '仙', '神'];
const cnt = [0, 1, 2].map(r => mine.filter(b => b.r === r).length), bossN = Object.keys(ELITES).filter(k => ELITES[k][11]).length;
console.log(`式神 ${mine.length}（凡 ${cnt[0]}、灵 ${cnt[1]}、仙 ${cnt[2]}、神 ${mine.filter(b => b.r === 3).length}） 杂兵 ${Object.keys(MONS).length} 精英 ${Object.keys(ELITES).length - bossN} 新首领 ${bossN} 老首领 ${Object.keys(FOE_META).length} 合计 ${mine.length + Object.keys(MONS).length + Object.keys(ELITES).length + Object.keys(FOE_META).length}`);
if (process.argv[2]) for (const b of mine) { const K = KITS[b.k]; console.log(`${b.n} ${R[b.r]}·${K.ty} ${K.spd}｜${K.tal.n}：${K.tal.d}｜${K.mv.map(m => m.n + '(' + m.sh + ')').join(' ')}`); }
