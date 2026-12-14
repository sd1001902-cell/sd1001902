# 把 test/anim.py 出的十二张样板（out/anim_<怪>.png）按地方拼成四张总图，缩到宽 3000 以内，给玩家看：
#   out/动作样板_1_星陨遗迹.png、_2_陨星荒原精英.png、_3_凶水泽.png、_4_青岚泽精英.png
# 用法：python3 test/animsheet.py
import os
from PIL import Image, ImageDraw, ImageFont
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'out')
GROUPS = [('1_星陨遗迹', ['badger', 'tusk']), ('2_陨星荒原精英', ['greymane', 'hook', 'shardmom']), ('3_凶水泽', ['bifang', 'qinpi', 'gu', 'jiuying']), ('4_青岚泽精英', ['panmu', 'baisuo', 'zhenyuan']), ('5_兜底_没配动作的新首领', ['demo_snake'])]
MAXW = 3000
for name, mobs in GROUPS:
    ims = [Image.open(os.path.join(OUT, f'anim_{m}.png')).convert('RGB') for m in mobs if os.path.exists(os.path.join(OUT, f'anim_{m}.png'))]
    if not ims: continue
    ims = [im.resize((int(im.width * min(1, MAXW / im.width)), int(im.height * min(1, MAXW / im.width))), Image.LANCZOS) for im in ims]
    W = max(im.width for im in ims); H = sum(im.height for im in ims) + 16 * (len(ims) - 1)
    out = Image.new('RGB', (W, H), (22, 19, 15)); y = 0
    for im in ims: out.paste(im, (0, y)); y += im.height + 16
    fn = os.path.join(OUT, f'动作样板_{name}.png'); out.save(fn, optimize=True); print(fn, out.size)
