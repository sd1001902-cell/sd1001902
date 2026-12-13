#!/usr/bin/env python3
"""拼成一个 index.html：python3 build.py  → out/index.html（+ out/mashan.woff2 毛笔字子集、out/music/*.mp3）"""
import re, os, subprocess, sys, glob
ROOT = os.path.dirname(os.path.abspath(__file__)); SRC = os.path.join(ROOT, 'src'); OUT = os.path.join(ROOT, 'out')
order = ['00_util', '10_data', '20_art_base', '21_art_old', '22_art_new', '23_art_v2', '24_art_v3', '30_sprites', '35_audio', '36_music', '40_game', '41_weapons', '42_enemies', '50_render', '60_ui', '70_main']
js = '\n'.join(open(os.path.join(SRC, f + '.js'), encoding='utf8').read() for f in order)
tpl = open(os.path.join(SRC, 'index.tpl.html'), encoding='utf8').read()
html = tpl.replace('/*__SCRIPT__*/', js)
os.makedirs(OUT, exist_ok=True)
open(os.path.join(OUT, 'index.html'), 'w', encoding='utf8').write(html)
# 毛笔字只留用到的字
chars = sorted(set(ch for ch in html if '⺀' <= ch <= '鿿' or ch in '·！？，。：；（）「」〈〉、—…'))
chars += list('0123456789:')
ttf = os.path.join(ROOT, 'ext', 'MaShanZheng-Regular.ttf')
if os.path.exists(ttf) and '--nofont' not in sys.argv:
    open(os.path.join(OUT, 'chars.txt'), 'w', encoding='utf8').write(''.join(chars))
    subprocess.run(['pyftsubset', ttf, '--text-file=' + os.path.join(OUT, 'chars.txt'), '--flavor=woff2', '--output-file=' + os.path.join(OUT, 'mashan.woff2'), '--no-hinting', '--desubroutinize'], check=True)
    from fontTools.ttLib import TTFont
    cm = TTFont(ttf).getBestCmap(); miss = [c for c in chars if ord(c) not in cm]
    print('字体子集', len(chars), '字，字库里没有的：', ''.join(miss))
print('index.html', len(html.encode('utf8')) // 1024, 'KB')
