#!/usr/bin/env python3
"""把《山海荡妖录》（dangyao/dev/src）的妖物、凶兽画法整个搬进开荒：python3 tools/port_dy.py → src/28_dy.js
画法全包在 DY 里（名字不外泄，不跟开荒自己的函数撞）。那边的画改了，重跑一遍这个脚本就行；别手改 28_dy.js。"""
import os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); DYS = os.path.normpath(os.path.join(ROOT, '..', '..', 'dangyao', 'dev', 'src'))
rd = lambda f: open(os.path.join(DYS, f), encoding='utf8').read()
parts = [rd(f + '.js') for f in ['00_util', '20_art_base', '21_art_old', '22_art_new', '23_art_v2', '24_art_v3']]
r50 = rd('50_render.js'); i = r50.index('const BART = {'); j = r50.index('function resizeCanvas()'); bart = r50[i:j]
# 那边烤小图用的两个小工具（24_art_v3 的炼狱染色会提到，开荒用不上，给个空壳免得找不到名字）
shim = "function mkCv(w, h) { const cv = document.createElement('canvas'); cv.width = Math.max(1, Math.ceil(w)); cv.height = Math.max(1, Math.ceil(h)); return cv }\n"
api = r'''
  const FAKE = { face: 1, st: 'idle', flinch: 0, b: { mouth: .4, armor: 4, heads: [] }, tails: 9 };
  return {
    /* 妖物：往 g 上画，原点在身子正中，朝右；t 是走路的相位 */
    mon(g, id, t) { const a = MART[id]; withCtx(g, () => { g.save(); const s = a[2] || 1; g.scale(s, s); a[0](a[1], t); g.restore() }) },
    /* 凶兽：st 可以带 { flinch, st } */
    boss(g, id, t, st) { withCtx(g, () => drawBossArt(id, st ? Object.assign({}, FAKE, st) : FAKE, t)) },
    has: id => !!MART[id], hasBoss: id => !!BART[id], ids: () => Object.keys(MART), bossIds: () => Object.keys(BART),
  };
'''
out = "/* 由 tools/port_dy.py 从 dangyao/dev/src 生成（山海荡妖录的妖物、凶兽画法）。别手改，改那边的源码再重新生成。 */\nconst DY = (() => {\n" + '\n'.join(parts) + '\n' + shim + bart + api + "})();\n"
open(os.path.join(ROOT, 'src', '28_dy.js'), 'w', encoding='utf8').write(out)
print('28_dy.js', len(out) // 1024, 'KB')
