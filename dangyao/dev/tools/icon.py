"""桌面图标：用游戏自己的画法画一张（宣纸底、红日、远山、后羿张弓），出各种尺寸。
先在 out/ 下起本地服务（python3 -m http.server 8765），再 python3 tools/icon.py [preview]
出：out/icon-512.png、icon-192.png、apple-touch-icon.png（180）、icon-32.png、maskable-512.png（四周留白，给安卓裁圆角用）"""
import asyncio, base64, sys, os, subprocess
from playwright.async_api import async_playwright
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'out')
JS = """(() => {
  const mk = (S, pad, hero, k, hx, hy) => { const cv = document.createElement('canvas'); cv.width = cv.height = S; const g = cv.getContext('2d'), u = S / 512;
    const bg = g.createLinearGradient(0, 0, 0, S); bg.addColorStop(0, '#f7efdc'); bg.addColorStop(1, '#e0d2b0'); g.fillStyle = bg; g.fillRect(0, 0, S, S);
    const Q = v => S * (.5 + (v - .5) * pad);      // pad<1：主体往中间收，山还是铺满，裁成圆也不露边
    const sx = Q(322 / 512), sy = Q(190 / 512), sr = 152 * u * pad, rg = g.createRadialGradient(sx - sr * .35, sy - sr * .35, sr * .1, sx, sy, sr); rg.addColorStop(0, '#dc5a40'); rg.addColorStop(1, '#a62a1e'); g.fillStyle = rg; g.beginPath(); g.arc(sx, sy, sr, 0, 7); g.fill();
    ridge(g, S, Q(.70), 52 * u * pad, 11, 'rgba(70,64,58,.42)', 'rgba(70,64,58,0)', S); ridge(g, S, Q(.86), 40 * u * pad, 5, 'rgba(28,25,21,.82)', 'rgba(28,25,21,.95)', S);
    g.save(); g.translate(Q(hx), Q(hy)); g.scale(k * u * pad, k * u * pad); withCtx(g, () => HART[hero](.3, false, HST)); g.restore();
    return cv.toDataURL('image/png') };
  return ARGS.map(a => mk(...a));
})()"""
async def main():
    prev = len(sys.argv) > 1
    args = [[512, 1, 'houyi', 11, .40, .56], [512, 1, 'houyi', 17, .44, .74], [512, 1, 'xingtian', 11, .42, .56]] if prev else [[512, 1, 'houyi', 14, .41, .66], [512, .74, 'houyi', 14, .41, .66]]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': 400, 'height': 400}); await pg.goto('http://localhost:8765/index.html'); await pg.wait_for_timeout(900)
        urls = await pg.evaluate(JS.replace('ARGS', str(args).replace("'", '"')))
        await b.close()
    names = ['shots/icon_a.png', 'shots/icon_b.png', 'shots/icon_c.png'] if prev else ['icon-512.png', 'maskable-512.png']
    for n, u in zip(names, urls): open(os.path.join(OUT, n), 'wb').write(base64.b64decode(u.split(',')[1]))
    if not prev:
        for size, n in ((192, 'icon-192.png'), (180, 'apple-touch-icon.png'), (32, 'icon-32.png')): subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-i', os.path.join(OUT, 'icon-512.png'), '-vf', f'scale={size}:{size}:flags=lanczos', os.path.join(OUT, n)], check=True)
    print('写好：', ', '.join(names))
asyncio.run(main())
