// ============ 吞山海 · 新画的像素图 + 染色 ============
// 新图直接塞进九幽回廊的 SPR.T 里，用法和原来的一样（SPR.cv / SPR.url）。
// 所有妖物图默认脸朝左；朝右的记在 FACE_R 里。
'use strict';
(function () {
  const K = '#140d0b', T = SPR.T;
  // 小虫：一条胖乎乎的幼虫，头在左边
  T.sh_chong = { w: 16, pal: { K, H: '#d9a066', E: '#1a1010', M: '#8a3a2a', B: '#d8e6a0', D: '#9fb85e', L: '#5a4a30', W: '#f4f8d8' }, rows: [
    '................', '................', '................', '................', '................', '................',
    '......KKKKK.....', '....KKBWBBBKK...', '..KKHKBDBBDBBK..', '.KHHHKBDBBDBBBK.', '.KHEHKBDBBDBBBBK', '.KHHHKBDBBDBBBBK',
    '.KMHHKBDBBDBBBK.', '..KKKKBDBBDBBK..', '....KLKKLKKLK...', '................'] };
  // 蚁：头、胸、肚子三节，六条腿
  T.sh_ant = { w: 16, pal: { K, A: '#b8643c', L: '#e0965e', E: '#f4e0a0', G: '#5a2a18' }, rows: [
    '................', '................', '................', '................', '................',
    '.K..K...........', '..K.K...........', '..KKKK.....KKK..', '.KAAAAK..KKAAAK.', '.KALAAKKKALAAAAK', '.KEAAAKAKAAAAAAK',
    '.KAAAKKKKKAAAAGK', '..KKK.K.K.KKKKK.', '..K.K.K..K.K.K..', '.K..K..K..K...K.', '................'] };
  // 甲虫：圆鼓鼓的壳
  T.sh_jiachong = { w: 16, pal: { K, S: '#6a8a9a', L: '#b0d0de', D: '#3e5662', H: '#2e3440', E: '#e8e0a0', U: '#22262e' }, rows: [
    '................', '................', '................', '................', '................',
    '.......KKKKK....', '.....KKSSSSSKK..', '....KSLLSSSSSSK.', '...KSLSSSSSSSDSK', '..KKSSSSSSSSDSSK', '.KHHKSSSSSSDSSSK',
    'KHEHKDSSSSDSSSDK', 'KHHHKKKKKKKKKKKK', '.KKKUUUUUUUUUUK.', '..K.K.K..K.K.K..', '.K..K..K.K..K...'] };
  // 肥遗：六足四翼的赤蛇
  T.sh_feiyi = { w: 16, pal: { K, R: '#d8462a', O: '#f08a3a', Y: '#ffd070', W: '#f4c890', V: '#b86a3a', E: '#fff2b0' }, rows: [
    '..KK.......KK...', '.KWWK.....KWWK..', '.KWVWK...KWVWK..', '..KWVWK.KWVWK...', '...KWWWKWWWK....', '..KKKKRRRKKK....',
    '.KRRRRRORRRK....', 'KRERRKKRORRK....', 'KRRRK.KROOK.KK..', '.KKK.K.KRRK.KRRK', '..K.K.KRRRK.KROK',
    '....KRRORKKKRRK.', '...KROOOOORRRK..', '..K.KKKKKKKKK.K.', '...K.K.K.K.K.K..', '................'] };
  // 灵果
  T.sh_guo = { w: 16, pal: { K, P: '#f0906a', L: '#ffd8b8', D: '#c0584a', G: '#62b04e', N: '#3a7a2e' }, rows: [
    '................', '................', '................', '.......KK.......', '......KGNK......', '.....KGGK.......',
    '....KKKKKKK.....', '...KPPPPPPPK....', '..KPLLPPPPPPK...', '..KPLPPPPPPPK...', '..KPPPPPPPPDK...',
    '..KPPPPPPPDDK...', '...KPPPPPDDK....', '....KKKKKKK.....', '................', '................'] };
  // 灵泉上冒的一点光
  T.sh_spark = { w: 8, pal: { W: '#ffffff', C: '#9ff0ff' }, rows: ['...W....', '...C....', '.WCWCW..', '...C....', '...W....', '........', '........', '........'] };
  // ---------- 山海经异兽（第三版）：成群的小东西 + 地图上的异兽 ----------
  T.sh_wenyao = { w: 16, pal: { K, W: '#eeeae0', R: '#d8402a', B: '#5d86a0', D: '#34506a', L: '#a8c8d2', F: '#e2ecf0', G: '#92aab8', E: '#140d0b' }, rows: [
    '................', '................', '................', '.........KKK....', '........KFFFK...', '.......KFFGFK...', '......KFFGGK....', '....KKKFGGKKK.KK', '..KKWWKKKBBBBKBK', '.KRWWEWBDBBDBBBK', 'KRRWWWWBDBBDBBKK', '.KKWWLLBDBBDBKBK', '...KKLLLLLLKK.KK', '.....KKKKKK.....', '................', '................'] };
  T.sh_guanguan = { w: 16, pal: { K, H: '#a3abb6', E: '#140d0b', B: '#e0a050', N: '#5aa08c', W: '#d4d6dc', D: '#7c8494', F: '#d07060' }, rows: [
    '................', '................', '................', '................', '......KKK.......', '.....KHHHK......', '....KHEHHHK.....', '..KKBHHHHNK.....', '.KBBKKHHNNKKKK..', '..KK.KHWWWDDDDK.', '.....KWWWDDDDDDK', '.....KWWWWDDDDDK', '......KKWWWKKKKK', '........KKKK....', '.........F..F...', '........FF.FF...'] };
  T.sh_jingwei = { w: 16, pal: { K, H: '#c08a4a', E: '#140d0b', B: '#f4f0e4', N: '#e8c070', W: '#4a4450', D: '#2c2834', F: '#e0402a' }, rows: [
    '................', '................', '................', '................', '......KKK.......', '.....KHHHK......', '....KHEHHHK.....', '..KKBHHHHNK.....', '.KBBKKHHNNKKKK..', '..KK.KHWWWDDDDK.', '.....KWWWDDDDDDK', '.....KWWWWDDDDDK', '......KKWWWKKKKK', '........KKKK....', '.........F..F...', '........FF.FF...'] };
  T.sh_manman = { w: 16, pal: { K, H: '#3e8a6a', E: '#f4e4a0', B: '#e8a03a', W: '#e8dcc4', D: '#a88a5a', S: '#6a5434', F: '#e8a03a' }, rows: [
    '................', '................', '................', '.....KKK........', '....KHHHK.......', '...KHHEHK.......', '.KKKHHHHK.......', 'KBBBKHHHK..KKK..', '.KKKKHHKKKKSSSK.', '.....KWWWWWDSSSK', '....KWWWWWWDDSSK', '....KWWWWWWWDDKK', '.....KWWWWWWWDK.', '......KKKKKKKK..', '........K..K....', '.......FF.FF....'] };
  T.sh_qiyu = { w: 16, pal: { K, H: '#3a3448', E: '#ffd040', B: '#e8e0c8', W: '#4a4458', D: '#2a2636', T: '#7a5a9a', F: '#c87050' }, rows: [
    '................', '...KKK..........', '..KHEHK.........', 'KKBHHHK.........', '..KKHHKKK.......', '...KHEHHK...K.K.', '.KKBHHHHK..KTKTK', '...KKHHKKKKTTKTK', '..KHEHHKWWWWKTTK', 'KKBHHHHKWWDDDTTK', '..KKHHKWWDDDDDKK', '....KKWWWDDDDDTK', '.....KKWWWWKKKTK', '.......KKKK..KK.', '........F..F....', '.......FF.FF....'] };
  T.sh_chiru = { w: 16, pal: { K, F: '#f2d2b8', S: '#c89878', E: '#140d0b', M: '#a03a2a', R: '#d84a32', D: '#9a2a22', L: '#f4906a', N: '#ffb08a' }, rows: [
    '................', '................', '................', '................', '.......KKK......', '....KKKRRRKK..KK', '..KKFFKRDRRRKKRK', '.KFFEFFKRDRRRRDK', '.KFFFFSKRRDRRRRK', '.KFMMFSKRRDRRRDK', '.KFFFFKLLLLLLKRK', '..KKSSKLLLLLKKKK', '....KKKKKKKK....', '................', '................', '................'] };
  T.sh_heluo = { w: 16, pal: { K, H: '#7aa0b0', E: '#f4f0d0', M: '#2a3a44', B: '#5a8494', D: '#38606e', L: '#b0d0d8' }, rows: [
    '................', '................', '..........KK.KK.', '........KKBBKBBK', '.......KBBKKBBK.', '...KKKKBBKBBKKKK', '..KHHHKBKBBKBBBK', '.KHHEHHKBBKBBKK.', 'KMHHHHHKKKKKKBBK', '.KHHLLHKBBKBBKKK', '..KHHHKBKBBKBBBK', '...KKKKBBKBBKKK.', '.......KBBKKBBK.', '........KKBBKBBK', '..........KK.KK.', '................'] };
  T.sh_ershu = { w: 16, pal: { K, H: '#c8a07a', I: '#f0c0b0', E: '#140d0b', B: '#a07a54', D: '#6e5236', L: '#e0c8a8', T: '#d8b890' }, rows: [
    '................', '..KK............', '.KIHK...........', '.KIHK...........', '..KIHK..........', '..KHHHK.........', '.KHEHHK......KKK', 'KHHHHHKKKK..KTTK', '.KKHHKBBBBKKTTK.', '...KHBBBBBDBKTK.', '...KLBBBBBDDBTK.', '...KLLLBBDDDKK..', '....KKKKKKKKK...', '....K.K..K.K....', '...KK.K.KK.K....', '................'] };
  T.sh_lushu = { w: 16, pal: { K, H: '#f2eee4', E: '#140d0b', M: '#7a6a5a', B: '#e8a040', D: '#3a2a1a', T: '#d8402a' }, rows: [
    '................', '................', '...KK...........', '..KHHK..........', '.KHHEHK.........', 'KHHHHHK.........', 'KMHHKHHKKKKKKK..', '.KKK.KHBBBBBBBK.', '.....KBDBBDBBDKK', '.....KBDBBDBBDKT', '.....KBBBBBBBBKT', '......KKKKKKKK.T', '......KBKB..KBKB', '......KBKB..KBKB', '......KKKK..KKKK', '................'] };
  T.sh_bo = { w: 16, pal: { K, H: '#f4f4f0', E: '#d8302a', M: '#f8f8f0', B: '#e8e8e2', D: '#c8c8c0', T: '#1e1e24', N: '#f4e070' }, rows: [
    '................', '.N..............', '..NKK...........', '..KHHK..........', '.KHHEHK.........', 'KHHHHHK.........', 'KMHHKHHKKKKKKK..', '.KKK.KHBBBBBBBK.', '.....KBDBBDBBDKK', '.....KBDBBDBBDKT', '.....KBBBBBBBBKT', '......KKKKKKKK.T', '......KBKB..KBKB', '......KBKB..KBKB', '......KKKK..KKKK', '................'] };
  T.sh_fuzhu = { w: 16, pal: { K, H: '#f4f2ec', E: '#140d0b', M: '#c8c0b0', B: '#eeeae0', D: '#c8bea8', T: '#f4f2ec', A: '#c8a070' }, rows: [
    'A.A..A.A........', '.AA.A.AA........', '..AAKKA.........', '..KHHK..........', '.KHHEHK.........', 'KHHHHHK.........', 'KMHHKHHKKKKKKK..', '.KKK.KHBBBBBBBK.', '.....KBDBBDBBDKK', '.....KBDBBDBBDKT', '.....KBBBBBBBBKT', '......KKKKKKKK.T', '......KBKB..KBKB', '......KBKB..KBKB', '......KKKK..KKKK', '................'] };
  T.sh_xuangui = { w: 16, pal: { K, H: '#c8402a', E: '#ffe080', B: '#e8b040', S: '#4e6a2a', D: '#2a3a16', L: '#8aa040', G: '#6a8a5a', V: '#4a6a3a' }, rows: [
    '................', '................', '................', '................', '................', '.......KKKKKK...', '.KKK..KSLLSLSK..', 'KBHHK.KSLDSLLSK.', '.KHEHKSLLSLLDSK.', '..KHHKSDSLLSLSK.', '...KKKKKKKKKKKKK', '....KGGKGGKKVVVK', '....KVVKVVK..KVK', '.....KK.KK....K.', '................', '................'] };
  T.sh_huan = { w: 16, pal: { K, H: '#b88a52', E: '#ffe040', B: '#a07440', D: '#5a3e22', L: '#e0c49a', T: '#c89a60' }, rows: [
    '................', '................', '................', '..K..K..........', '..KHKHK.....K.K.', '.KHHHHHK...KTKTK', '.KHHEHHK..KTKTKK', '.KLHHHHK..KTTKTK', '..KLLHHKKKKTTTK.', '...KKHBBBBBBTK..', '....KBDBBDBBDK..', '....KBBBBBBBBK..', '....KLLLLLLLLK..', '....KK.KK.KK.K..', '....K..K..K..K..', '................'] };
})();

// ---------- 染色 + 缓存 ----------
var ART = (function () {
  const FACE_R = { leopard: 1, croc: 1 };
  const cache = {};
  function rgb2hsl(r, g, b) { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b); let h = 0, s = 0; const l = (mx + mn) / 2; if (mx !== mn) { const d = mx - mn; s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h /= 6; } return [h, s, l]; }
  function hsl2rgb(h, s, l) { if (s === 0) return [l * 255, l * 255, l * 255]; const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q; const f = t => { if (t < 0) t += 1; if (t > 1) t -= 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; }; return [f(h + 1 / 3) * 255, f(h) * 255, f(h - 1 / 3) * 255]; }
  // tint: {h: 色相度数, s: 饱和度倍数, l: 亮度偏移}；dark: 整体压暗（剪影、远处）
  function get(name, tint, opt) {
    opt = opt || {};
    const key = name + '|' + (tint ? tint.h + ',' + tint.s + ',' + tint.l : '') + '|' + (opt.dark || '') + '|' + (opt.flip ? 1 : 0) + '|' + (opt.sil || '');
    if (cache[key]) return cache[key];
    const src = SPR.cv(name); if (!src) return null;
    const c = document.createElement('canvas'); c.width = src.width; c.height = src.height;
    const x = c.getContext('2d');
    if (opt.flip) { x.translate(c.width, 0); x.scale(-1, 1); }
    x.drawImage(src, 0, 0);
    if (opt.flip) x.setTransform(1, 0, 0, 1, 0, 0);
    if (tint || opt.dark || opt.sil) {
      const d = x.getImageData(0, 0, c.width, c.height), p = d.data;
      for (let i = 0; i < p.length; i += 4) {
        if (!p[i + 3]) continue;
        if (opt.sil) { p[i] = opt.sil[0]; p[i + 1] = opt.sil[1]; p[i + 2] = opt.sil[2]; continue; }
        let [h, s, l] = rgb2hsl(p[i], p[i + 1], p[i + 2]);
        if (tint && l > 0.13) { h = (tint.h / 360) % 1; s = Math.min(1, s * tint.s + 0.12); l = Math.max(0, Math.min(1, l + tint.l)); }
        if (opt.dark) l *= opt.dark;
        const [r, g, b] = hsl2rgb(h, s, l); p[i] = r; p[i + 1] = g; p[i + 2] = b;
      }
      x.putImageData(d, 0, 0);
    }
    return (cache[key] = c);
  }
  function url(name, tint, opt) { const c = get(name, tint, opt); return c ? c.toDataURL() : ''; }
  // 一只妖物 / 一个形态 用哪张图、怎么染
  function monArt(m) {
    if (m.boss === 2) { const f = FORMS[m.sp]; return { spr: f.spr, tint: f.tint || null }; }
    if (m.boss === 1) { const b = BOSSES[m.bst]; return { spr: b.spr, tint: b.tint || null }; }
    const sp = SPECIES[m.sp];
    return { spr: sp.spr, tint: sp.tint ? EL_TINT[m.el] : (sp.ti || null) };
  }
  function formArt(fid) { const f = FORMS[fid]; return { spr: f.spr, tint: f.tint || null }; }
  const faceR = spr => !!FACE_R[spr];
  return { get, url, monArt, formArt, faceR };
})();
