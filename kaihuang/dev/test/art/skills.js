const W = 1180, H = 560, c = ART_CV(W, H, '#1d1a17'); const ids = Object.keys(SK); let i = 0;
c.textAlign = 'center';
for (const id of ids) { const x = 44 + (i % 16) * 72, y = 44 + Math.floor(i / 16) * 92; drawIcon(c, SK[id].ic, x, y, 2.3, SK[id].col); c.font = '11px sans-serif'; c.fillStyle = '#d8cfbd'; c.fillText(SK[id].n, x, y + 44); i++ }
i = Math.ceil(i / 16) * 16; for (const ic of ['st_arm', 'st_crit', 'st_thr', 'st_spd', 'st_regen', 'st_rage', 'paw', 'potion', 'gem']) { const x = 44 + (i % 16) * 72, y = 44 + Math.floor(i / 16) * 92; drawIcon(c, ic, x, y, 2.3, '#e8d8ac'); c.fillStyle = '#d8cfbd'; c.fillText(ic, x, y + 44); i++ }
// 小尺寸、灰着的
let x = 30; for (const id of ids.slice(0, 30)) { drawIcon(c, SK[id].ic, x, 520, 1, SK[id].col); x += 30 } x += 20; for (const id of ids.slice(0, 6)) { drawIcon(c, SK[id].ic, x, 520, 1.3, '#6a645a'); x += 38 }
return ICO.list().filter(k => !ids.some(id => SK[id].ic === k)).join(',');
