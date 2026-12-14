# 把人物、怪、首领按各个朝向和动作排成一张图，检查画像：python3 test/sheet.py → out/sheet.png
import os, subprocess, sys
R = os.path.dirname(os.path.abspath(__file__)); S = os.path.join(R, '..', 'src'); O = os.path.join(R, '..', 'out'); os.makedirs(O, exist_ok=True)
js = '\n'.join(open(os.path.join(S, f + '.js'), encoding='utf8').read() for f in ['00_util', '10_data', '30_art'])
page = '''<!DOCTYPE html><meta charset=utf8><body style="margin:0;background:#1b1a18"><canvas id=c width=2600 height=1800 style="width:1300px;height:900px"></canvas><script>''' + js + '''
const c = document.getElementById('c').getContext('2d'); c.scale(2, 2); c.fillStyle = '#23211e'; c.fillRect(0, 0, 1300, 900);
const sh = (x, y, r) => { c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(x, y, r || 13, (r || 13) * .6, 0, 0, 7); c.fill() };
const races = ['human', 'dwarf', 'undead', 'orc', 'elf', 'giant'], cl = ['warrior', 'paladin', 'hunter', 'rogue', 'priest', 'mage']; let y = 100;
for (let j = 0; j < 6; j++) { for (let i = 0; i < 6; i++) { const x = 50 + i * 70, a = Math.PI / 2 + (i - 2.5) * .5; sh(x, y); drawHuman(c, x, y, mkLook(cl[j], races[i], i < 3 ? 'seal' : 'star'), { a, walk: i, mv: 0, t: i, s: 1.15 }) } y += 98 }
y = 100; const en = ['robber', 'xbow', 'zealot', 'acolyte', 'hpriest', 'hook', 'badger'];
for (let j = 0; j < en.length; j++) { const sc = j === 6 ? 1.55 : j === 5 ? 1.3 : 1; for (let i = 0; i < 4; i++) { const x = 500 + i * 80 + (j % 2) * 20, a = Math.PI / 2 + [0, -1.1, 1.3, 3.1][i]; sh(x, y, 13 * sc); drawHuman(c, x, y, LOOK[en[j]], { a, walk: i * 1.3, mv: i % 2, t: i, s: 1.1 * sc, act: i === 2 ? 'atk' : i === 3 ? 'cleave' : '', at: i === 2 ? .3 : 1.1, wind: 1.3 }) } y += j >= 4 ? 126 : 92 }
const bk = [['wolf', 1], ['wolf', 1.55], ['boar', 1], ['cboar', 1], ['bigboar', 2.5]]; y = 90;
for (let j = 0; j < bk.length; j++) { const sc = bk[j][1]; for (let i = 0; i < 5; i++) { const x = 860 + i * (j === 4 ? 92 : 84), a = [0, Math.PI / 2, Math.PI, -Math.PI / 2, .7][i]; sh(x, y, 15 * sc); drawBeast(c, x, y, bk[j][0], { a, walk: i * 1.1, mv: i % 2, t: i, s: 1.1 * sc, act: i === 4 ? 'atk' : i === 2 && j > 1 ? 'charge' : '', at: i === 4 ? .18 : .5, wind: 1.2 }) } y += j === 3 ? 170 : j === 0 ? 90 : 80 }
y = 870; for (let i = 0; i < 3; i++) drawGolem(c, 880 + i * 150, y, { a: i * Math.PI / 2 + Math.PI / 2, t: 1 + i, act: i === 2 ? 'cleave' : '', at: 1, wind: 1.4, mv: i % 2, walk: i, s: .8 });
drawShard(c, 540, 860, { t: 1, idx: 1, s: 1.1 }); drawShard(c, 640, 860, { t: 1, idx: 1, s: 2.3 });
for (const L of LIGHTS) { const g = c.createRadialGradient(L.x, L.y, 0, L.x, L.y, L.r); const col = { cyan: '120,210,255', gold: '255,220,140', white: '255,255,255', fire: '255,150,70' }[L.c]; g.addColorStop(0, 'rgba(' + col + ',' + L.a * .6 + ')'); g.addColorStop(1, 'rgba(' + col + ',0)'); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(L.x - L.r, L.y - L.r, L.r * 2, L.r * 2); c.globalCompositeOperation = 'source-over' }
</script>'''
open(os.path.join(O, 'sheet.html'), 'w', encoding='utf8').write(page)
subprocess.run([sys.executable, os.path.join(R, 'shot.py'), os.path.join(O, 'sheet.html'), os.path.join(O, 'sheet.png'), '1300', '900', '400', '', '2'])
