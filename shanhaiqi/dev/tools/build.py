# 把 src 拼成一个 index.html；字体单独一个文件
# 用法：python3 tools/build.py 输出路径/index.html   （先跑 tools/font.py fonts/mashan.woff2 把用到的字取下来）
import sys, os, shutil, base64
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, '..', 'src')
FONT = os.path.join(HERE, '..', 'fonts', 'mashan.woff2')
order = ['core.js', 'data.js', 'battle.js', 'stages.js', 'state.js', 'brush.js', 'art.js', 'art2.js', 'art3.js', 'art_aw.js', 'paint.js', 'audio.js', 'ui.js', 'story.js', 'fight.js', 'gacha.js', 'main.js']
out = sys.argv[1]; inline = len(sys.argv) > 2 and sys.argv[2] == 'inline'
head = open(os.path.join(SRC, 'head.html'), encoding='utf8').read()
if inline:
    b = base64.b64encode(open(FONT, 'rb').read()).decode()
    head = head.replace('__FONT__', 'data:font/woff2;base64,' + b)
else:
    head = head.replace('__FONT__', 'mashan.woff2')
    shutil.copy(FONT, os.path.join(os.path.dirname(out), 'mashan.woff2'))
js = '\n'.join(f'/* ===== {f} ===== */\n' + open(os.path.join(SRC, f), encoding='utf8').read() for f in order)
html = head + "'use strict';\n" + js + '\n</script>\n</body>\n</html>\n'
open(out, 'w', encoding='utf8').write(html)
print(out, len(html.encode()), 'bytes')
