# 把人物、首领、小怪按各个朝向和动作排成一张图，检查画像：python3 test/sheet.py → out/sheet.png
import os, subprocess, sys
R = os.path.dirname(os.path.abspath(__file__)); S = os.path.join(R, '..', 'src'); O = os.path.join(R, '..', 'out'); os.makedirs(O, exist_ok=True)
js = '\n'.join(open(os.path.join(S, f + '.js'), encoding='utf8').read() for f in ['00_util', '10_data', '30_art'])
page = '''<!DOCTYPE html><meta charset=utf8><body style="margin:0;background:#1b1a18"><canvas id=c width=2400 height=1500 style="width:1200px;height:750px"></canvas><script>''' + js + '''
const c = document.getElementById('c').getContext('2d'); c.scale(2, 2); c.fillStyle = '#23211e'; c.fillRect(0, 0, 1200, 750);
const cl = ['warrior', 'priest', 'mage', 'hunter', 'rogue']; let y = 92;
for (const k of cl) { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + Math.PI / 2; c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(60 + i * 78, y, 13, 8, 0, 0, 7); c.fill(); drawHuman(c, 60 + i * 78, y, LOOK[k], { a, walk: i * .9, mv: i % 2, t: i, s: 1.1 }) }
  const acts = [['atk', .1], ['atk', .22], ['atk', .34], ['cast', .5], ['shoot', .25], ['skill', .2], ['bash', .17]];
  for (let i = 0; i < acts.length; i++) { c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(700 + i * 70, y, 13, 8, 0, 0, 7); c.fill(); drawHuman(c, 700 + i * 70, y, LOOK[k], { a: i % 2 ? 0 : -Math.PI / 2 + .6, walk: 0, mv: 0, t: 1, act: acts[i][0], at: acts[i][1], s: 1.1 }) }
  y += 96 }
y = 730; for (let i = 0; i < 4; i++) drawGolem(c, 110 + i * 190, y, { a: i * Math.PI / 2 + Math.PI / 2, t: 1 + i, act: '', at: 9, mv: i % 2, walk: i, s: .9 });
drawGolem(c, 880, y, { a: Math.PI / 2 - .5, t: 2, act: 'atk', at: .32, s: .9 }); drawGolem(c, 1080, y, { a: Math.PI / 2 + .4, t: 2, act: 'cast', at: 1, bc: { id: 'shock', t: 2, dur: 3 }, s: .9 });
for (let i = 0; i < 3; i++) drawShard(c, 760 + i * 0, 560, { t: i, idx: i, s: 1 });
drawShard(c, 700, 600, { t: 1, idx: 1, s: 1.6 });
for (const L of LIGHTS) { const g = c.createRadialGradient(L.x, L.y, 0, L.x, L.y, L.r); const col = { cyan: '120,210,255', gold: '255,220,140', white: '255,255,255', fire: '255,150,70' }[L.c]; g.addColorStop(0, 'rgba(' + col + ',' + L.a * .6 + ')'); g.addColorStop(1, 'rgba(' + col + ',0)'); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(L.x - L.r, L.y - L.r, L.r * 2, L.r * 2); c.globalCompositeOperation = 'source-over' }
</script>'''
open(os.path.join(O, 'sheet.html'), 'w', encoding='utf8').write(page)
subprocess.run([sys.executable, os.path.join(R, 'shot.py'), os.path.join(O, 'sheet.html'), os.path.join(O, 'sheet.png'), '1200', '750', '400', '', '2'])
