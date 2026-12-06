# 把游戏里用到的字从马善政毛笔字里抽出来，做成一个小的 woff2
# 完整字体（OFL 授权）：https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/mashanzheng/MaShanZheng-Regular.ttf ，放到 fonts/ 下
import re, sys, os, glob, subprocess
HERE = os.path.dirname(os.path.abspath(__file__))
chars = set()
for f in glob.glob(os.path.join(HERE, '..', 'src', '*')):
    chars |= set(re.findall(r'[　-鿿＀-￯]', open(f, encoding='utf8').read()))
chars |= set('0123456789一二三四五六七八九十百千万亿·：，。！？、（）《》「」+-×%')
text = ''.join(sorted(chars))
src = os.path.join(HERE, '..', 'fonts', 'MaShanZheng-Regular.ttf')
subprocess.run(['pyftsubset', src, '--text=' + text, '--flavor=woff2', '--output-file=' + sys.argv[1], '--layout-features=*'], check=True)
print(len(text), 'chars ->', os.path.getsize(sys.argv[1]), 'bytes')
