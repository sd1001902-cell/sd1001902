# 把游戏里用到的字从 Google Fonts 取一个只含这些字的马善政毛笔字（woff2），放到本地
import re, sys, os, glob, urllib.request, urllib.parse
chars = set()
for f in glob.glob(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', '*')):
    chars |= set(re.findall(r'[　-鿿＀-￯]', open(f, encoding='utf8').read()))
chars |= set('0123456789一二三四五六七八九十百千万亿★☆·：，。！？、（）《》「」+-×%')
text = ''.join(sorted(chars))
url = 'https://fonts.googleapis.com/css2?family=Ma+Shan+Zheng&text=' + urllib.parse.quote(text)
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36'})
css = urllib.request.urlopen(req).read().decode()
src = re.search(r'url\((https://[^)]+)\)', css).group(1)
data = urllib.request.urlopen(src).read()
open(sys.argv[1], 'wb').write(data)
print(len(text), 'chars ->', len(data), 'bytes')
