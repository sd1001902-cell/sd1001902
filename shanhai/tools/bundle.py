# 打成一个单文件 html（发给用户直接点开玩）：python3 shanhai/tools/bundle.py <输出路径>
import re, sys, os
d = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
h = open(os.path.join(d, 'index.html'), encoding='utf-8').read()
def inline(m):
    src = m.group(1); p = os.path.normpath(os.path.join(d, src))
    return '<script>\n' + open(p, encoding='utf-8').read().replace('</script>', '<\\/script>') + '\n</script>'
h = re.sub(r'<script src="([^"]+)"></script>', inline, h)
h = re.sub(r'<link rel="manifest"[^>]*>\n?', '', h)
h = re.sub(r'<link rel="apple-touch-icon"[^>]*>\n?', '', h)
open(sys.argv[1], 'w', encoding='utf-8').write(h)
print(len(h))
