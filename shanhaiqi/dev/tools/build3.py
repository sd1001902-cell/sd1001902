# 样板：把 src 拼成一个 index.html，字体单独一个文件
# 用法：python3 tools/font.py fonts/mashan.woff2 && python3 tools/build3.py dist/index.html
import sys, os, shutil
HERE = os.path.dirname(os.path.abspath(__file__)); SRC = os.path.join(HERE, '..', 'src'); FONT = os.path.join(HERE, '..', 'fonts', 'mashan.woff2')
order = ['core.js', 'data.js', 'brush.js', 'art0.js', 'art3.js', 'art_aw.js', 'han.js', 'art_hi.js', 'art_hi2.js', 'art_hi3.js', 'art_hi4.js', 'art_hi5.js', 'art_hi6.js', 'art_hi7.js', 'art_jw.js', 'art_ls.js', 'art_zhen.js', 'art_qd.js', 'art_hero.js', 'art_sp.js', 'art_bo.js', 'grid.js', 'kits.js', 'foes.js', 'art_boss.js', 'more.js', 'card.js', 'game.js', 'audio.js', 'home.js', 'fight3.js', 'scene3.js', 'bg3.js', 'qd.js', 'qd_cards.js', 'qdnet.js', 'soului.js', 'modes.js', 'qdui.js', 'app.js']
out = sys.argv[1]
head = open(os.path.join(SRC, 'head3.html'), encoding='utf8').read().replace('__FONT__', 'mashan.woff2')
shutil.copy(FONT, os.path.join(os.path.dirname(out), 'mashan.woff2'))
js = '\n'.join(f'/* ===== {f} ===== */\n' + open(os.path.join(SRC, f), encoding='utf8').read() for f in order)
html = head + "'use strict';\n" + js + '\n</script>\n</body>\n</html>\n'
open(out, 'w', encoding='utf8').write(html); print(out, len(html.encode()), 'bytes')
