# 查 src 里有哪些汉字毛笔字库里没有（会掉回系统字体）：python3 tools/fontcheck.py
import glob, os, re
from fontTools.ttLib import TTFont
HERE = os.path.dirname(os.path.abspath(__file__)); cm = TTFont(os.path.join(HERE, '..', 'fonts', 'MaShanZheng-Regular.ttf')).getBestCmap(); miss = {}
for f in glob.glob(os.path.join(HERE, '..', 'src', '*.js')) + [os.path.join(HERE, '..', 'src', 'head3.html')]:
    if os.path.basename(f) in ('fight.js', 'ui.js', 'main.js', 'state.js', 'battle.js', 'paint.js', 'gacha.js', 'story.js', 'art.js', 'art2.js'): continue
    for ch in set(re.findall(r'[㐀-鿿\U00020000-\U0002ffff]', open(f, encoding='utf8').read())):
        if ord(ch) not in cm: miss.setdefault(ch, set()).add(os.path.basename(f))
print(len(miss), '个字库里没有的字：', ' '.join(f'{k}({",".join(sorted(v))})' for k, v in sorted(miss.items())))
