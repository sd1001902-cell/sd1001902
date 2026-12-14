#!/usr/bin/env python3
"""拼成一个 index.html：python3 build.py → out/index.html（发布时把它放到 kaihuang/index.html）"""
import os
ROOT = os.path.dirname(os.path.abspath(__file__)); SRC = os.path.join(ROOT, 'src'); OUT = os.path.join(ROOT, 'out')
order = ['00_util', '10_data', '20_sim', '30_art', '31_scene', '35_audio', '40_render', '50_hud', '60_ui', '70_main']
js = '\n'.join(open(os.path.join(SRC, f + '.js'), encoding='utf8').read() for f in order)
js = js.replace("if (typeof module !== 'undefined') module.exports", "if (typeof module !== 'undefined' && module.exports) module.exports")
html = open(os.path.join(SRC, 'index.tpl.html'), encoding='utf8').read().replace('/*__SCRIPT__*/', js)
os.makedirs(OUT, exist_ok=True)
open(os.path.join(OUT, 'index.html'), 'w', encoding='utf8').write(html)
print('index.html', len(html.encode('utf8')) // 1024, 'KB')
