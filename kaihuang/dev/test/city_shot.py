# 主城排版截图：手机 844×390、667×375，iPad 横屏 1180×820、1366×1024；两个阵营；可指定排法（A / B）
# 用法：python3 test/city_shot.py [网址] [排法，逗号隔开，如 a,b] [文件名前缀]
#   截图在 out/<前缀>_<排法>_<阵营>_<宽>x<高>.png；顺带查：热点牌互相压没压、压没压底下那排键、页面有没有报错
import asyncio, json, sys
from playwright.async_api import async_playwright
URL = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8784/index.html'
LAYS = (sys.argv[2] if len(sys.argv) > 2 else 'a,b').split(',')
PRE = sys.argv[3] if len(sys.argv) > 3 else 'city'
SIZES = [(844, 390), (667, 375), (1180, 820), (1366, 1024)]
CHECK = '''(()=>{const R=e=>{const b=e.getBoundingClientRect();return [b.left,b.top,b.right,b.bottom]},hit=(a,b)=>a[0]<b[2]-1&&b[0]<a[2]-1&&a[1]<b[3]-1&&b[1]<a[3]-1;
const sp=[...document.querySelectorAll('#s-city .spot')].filter(e=>e.offsetParent).map(e=>[e.id,R(e)]),bar=[...document.querySelectorAll('#cbar .btn')].map(e=>R(e)),top=document.querySelector('#ctop'),st=document.querySelector('#soc-strip');
const out=[];for(let i=0;i<sp.length;i++){for(let j=i+1;j<sp.length;j++)if(hit(sp[i][1],sp[j][1]))out.push(sp[i][0]+'×'+sp[j][0]);for(const b of bar)if(hit(sp[i][1],b))out.push(sp[i][0]+'×底栏');if(hit(sp[i][1],R(top)))out.push(sp[i][0]+'×顶栏');if(st&&hit(sp[i][1],R(st)))out.push(sp[i][0]+'×消息条')}
const kids=[...top.children].map(R),f=kids[0],rows=1+(kids.some(r=>r[1]>=f[3]-1||r[3]<=f[1]+1)?1:0),nm=top.querySelector('b'),nh=nm?nm.getBoundingClientRect().height:0,k=innerHeight/LH;
if(nh>34*k)out.push('名字竖着');if(kids.some(r=>r[2]>innerWidth+1))out.push('顶栏出界');
return {over:out,topRows:rows}})()'''
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        bad = []
        for (w, h) in SIZES:
            ctx = await b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2 if w < 1000 else 1, has_touch=True)
            pg = await ctx.new_page(); errs = []
            pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'Failed to load' not in m.text else None); pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)))
            await pg.goto(URL); await pg.wait_for_timeout(400); await pg.evaluate('localStorage.clear()'); await pg.reload(); await pg.wait_for_timeout(400)
            for fac in ['star', 'seal']:
                race = 'zhong' if fac == 'star' else 'human'
                await pg.evaluate('__dbg.mkLv("rogue","%s","%s",20); CH.name="青禾"; CH.gold=1026; __soc.at(21.1); buildCity()' % (race, fac))
                for lay in LAYS:
                    await pg.evaluate('__dbg.lay && __dbg.lay("%s")' % lay); await pg.wait_for_timeout(2600)
                    f = 'out/%s_%s_%s_%dx%d.png' % (PRE, lay, fac, w, h); await pg.screenshot(path=f)
                    r = await pg.evaluate(CHECK); print(f, '压在一起：', r['over'] or '没有', '｜顶栏', r['topRows'], '行')
                    if r['over'] or r['topRows'] > 1: bad.append(f)
            if w >= 1180:      # iPad：主城这页另有缩放，真点一下热点牌、走动的人
                for lay in LAYS:
                    await pg.evaluate('__dbg.mkLv("rogue","zhong","star",20); __soc.at(21.1); __dbg.lay("%s")' % lay); await pg.wait_for_timeout(1500); got = []
                    for sp, want in [('#sp-bg', 'bg'), ('#sp-arena', 'arena'), ('#sp-shop', 'npc')]:
                        await pg.tap(sp); await pg.wait_for_timeout(400); got.append(await pg.evaluate('__dbg.S.SCREEN') == want); await pg.evaluate('if(SCREEN==="npc")closeNpc();else{buildCity();uiShow("city")}'); await pg.wait_for_timeout(300)
                    await pg.wait_for_timeout(2500)
                    hxy = await pg.evaluate('(()=>{const k=innerWidth/LW,sc=document.querySelector("#s-city");for(let j=SOCU.folkHit.length-1;j>=0;j--){const f=SOCU.folkHit[j],x=(f.x0+f.x1)/2*k,y=(f.y0*.3+f.y1*.7)*k;if(document.elementFromPoint(x,y)===sc)return [x,y]}return null})()')
                    if hxy: await pg.touchscreen.tap(hxy[0], hxy[1]); await pg.wait_for_timeout(400); got.append(await pg.evaluate('!!document.querySelector("#soc-card.on")')); await pg.evaluate('document.querySelector("#soc-card").classList.remove("on")')
                    print('  iPad %dx%d 排法 %s 点战场、竞技场、商人、走动的人：' % (w, h, lay), got)
                    if not all(got) or not hxy: bad.append('点不中 %s %d' % (lay, w))
            if w == 844:      # 低等级：副本、竞技场、战场都还锁着
                for lay in LAYS:
                    await pg.evaluate('__dbg.mkLv("warrior","human","seal",6); CH.name="青禾"; __dbg.lay("%s")' % lay); await pg.wait_for_timeout(1500)
                    f = 'out/%s_%s_lock_%dx%d.png' % (PRE, lay, w, h); await pg.screenshot(path=f); r = await pg.evaluate(CHECK); print(f, '压在一起：', r['over'] or '没有')
                    if r['over']: bad.append(f)
            if errs: print('  报错：', errs[:4]); bad.append('报错')
            await ctx.close()
        await b.close()
        print('全程没有报错' if not bad else '有问题：' + str(bad))
asyncio.run(main())
