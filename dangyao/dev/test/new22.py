# 2.2 新页面逐个看一遍并截图：升阶二选一、开匣升级并页、集市的词条和角标、无尽
import asyncio, sys
from playwright.async_api import async_playwright
URL = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8765/index.html'
SIZES = [(390, 844, 'a'), (375, 667, 'b')]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        for W, H, tag in SIZES:
            pg = await b.new_page(viewport={'width': W, 'height': H}, device_scale_factor=2, has_touch=True)
            errs = []
            pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and '404' not in m.text else None)
            pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)))
            await pg.goto(URL); await pg.wait_for_timeout(900)
            await pg.evaluate("__dbg.unlockAll()")
            # 出征页：点本命兵器看升阶的路
            await pg.click('#tGo'); await pg.wait_for_timeout(400); await pg.click('#sgBtn'); await pg.wait_for_timeout(300)
            await pg.screenshot(path=f'out/shots/n_{tag}_prep_paths.png'); await pg.click('#inX')
            # 升阶二选一
            await pg.evaluate("__dbg.start('xingtian',0,0,'bo')"); await pg.wait_for_timeout(300)
            print(tag, '快进到第一次升阶:', await pg.evaluate("__dbg.auto(99,'sigup')"))
            await pg.wait_for_timeout(700); await pg.screenshot(path=f'out/shots/n_{tag}_sigup.png')
            await pg.click('.sgc'); await pg.wait_for_timeout(500)
            print(tag, '挑完:', await pg.evaluate("G.state+' 选了='+upsText()+' 匣='+G.crateQ.length+' 待升='+G.pend"))
            # 开匣和升级并在一页：硬塞两个匣子，保证两段都在
            await pg.evaluate("(()=>{ if(G.state==='shop'){ G.crateQ.push(1,2); G.pend+=2; G.state='waveEnd'; nextStep() } else { G.crateQ.push(2,1); G.crate=rollItem(2); showLoot(true) } })()")
            await pg.wait_for_timeout(700); await pg.screenshot(path=f'out/shots/n_{tag}_loot.png')
            print(tag, '并页:', await pg.evaluate("G.state+' 有匣='+!!G.crate+' 有升级='+!!G.choices+' 两段='+document.querySelectorAll('#s-level .lsec').length"))
            n = 0
            while await pg.evaluate("G.state") == 'loot' and n < 20:
                n += 1
                if await pg.evaluate("!!G.crate") and n % 2: await pg.click('#crTake')
                elif await pg.evaluate("!!G.choices"): await pg.click('.ups .up')
                else: await pg.click('#crSell')
                await pg.wait_for_timeout(330)
            print(tag, '点了', n, '下进集市:', await pg.evaluate("G.state+' 灵物='+G.itemN"))
            # 集市：词条条、角标
            await pg.evaluate("(()=>{ G.nextAff='zhong'; G.gold+=400; const w=G.weapons[0]; G.shop[0]={k:'w',id:w.id,tier:w.tier,price:10,sold:false,lock:false}; G.shop[1]={k:'i',id:I_KEYS.find(k=>ITEMS[k].m[FORMS[G.H.sig.form].st]>0),tier:0,price:12,sold:false,lock:false}; showShop() })()")
            await pg.wait_for_timeout(400); await pg.screenshot(path=f'out/shots/n_{tag}_shop.png')
            print(tag, '角标:', await pg.evaluate("[...document.querySelectorAll('.good .pic u')].map(u=>u.textContent).join('')+' 词条条='+!!document.querySelector('.affbar')"))
            await pg.click('#shSig'); await pg.wait_for_timeout(300); await pg.screenshot(path=f'out/shots/n_{tag}_siginfo.png'); await pg.click('#inX')
            await pg.click('#shGo'); await pg.wait_for_timeout(1600); await pg.screenshot(path=f'out/shots/n_{tag}_wave_aff.png')
            print(tag, '带词条的一波:', await pg.evaluate("G.state+' 词条='+(G.aff&&G.aff.n)+' 标签='+document.querySelector('#wave').textContent"))
            # 通关 → 结算页 → 打无尽
            print(tag, '快进到通关:', await pg.evaluate("(()=>{ G.up.dmg=(G.up.dmg||0)+3000; recalc(); return __dbg.auto(99) })()"))
            await pg.wait_for_timeout(1500); await pg.screenshot(path=f'out/shots/n_{tag}_win.png')
            print(tag, '结算:', await pg.evaluate("G.state+' 有无尽键='+!!document.querySelector('#rsEnd')+' 通关记录='+JSON.stringify(SV.clear.qingqiu)"))
            await pg.click('#rsEnd'); await pg.wait_for_timeout(900)
            print(tag, '进无尽:', await pg.evaluate("G.state+' endless='+G.endless+' wave='+G.wave"))
            await pg.screenshot(path=f'out/shots/n_{tag}_end_step.png')
            print(tag, '无尽快进:', await pg.evaluate("(()=>{ G.up.dmg-=3000; recalc(); return __dbg.auto(99) })()"))
            await pg.wait_for_timeout(1600); await pg.screenshot(path=f'out/shots/n_{tag}_end_result.png')
            print(tag, '无尽结算:', await pg.evaluate("G.state+' 打完='+G.run.wave+' 纪录='+JSON.stringify(SV.endless)+' runs='+SV.runs+' wins='+SV.wins+' 大字='+document.querySelector('#s-result .big').textContent"))
            await pg.click('#rsBack'); await pg.wait_for_timeout(500); await pg.screenshot(path=f'out/shots/n_{tag}_prep_end.png')
            print(tag, '报错:', errs[:6]); await pg.close()
        await b.close()
asyncio.run(main())
