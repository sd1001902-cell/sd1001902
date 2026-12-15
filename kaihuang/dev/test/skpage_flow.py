# 技能页真点一遍（庚第四轮）：点选放、先点格子再点技能、对调、手指拖到格子、格子之间拖着对调、增益格不动、自己换下裂锋记 lvOff，
# 换完进野外看战斗轮盘跟技能页一一对上；844×390 和 667×375 各走一遍。python3 test/skpage_flow.py http://localhost:端口/index.html
import asyncio, json, sys
from playwright.async_api import async_playwright
URL = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8770/index.html'
OUT = __file__.rsplit('/', 2)[0] + '/out/'
bad = []
def ok(c, msg):
    if not c: bad.append(msg); print('不对：' + msg)
async def run(b, w, h):
    ctx = await b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2, has_touch=True)
    pg = await ctx.new_page(); errs = []
    pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'Failed to load' not in m.text else None); pg.on('pageerror', lambda e: errs.append(str(e)))
    ev = pg.evaluate
    cdp = await ctx.new_cdp_session(pg)
    async def touch(kind, pts): await cdp.send('Input.dispatchTouchEvent', {'type': kind, 'touchPoints': [{'x': x, 'y': y, 'id': 1} for (x, y) in pts]})
    async def center(sel):
        bb = await pg.locator(sel).first.bounding_box(); return (bb['x'] + bb['width'] / 2, bb['y'] + bb['height'] / 2)
    async def tap(sel): x, y = await center(sel); await pg.touchscreen.tap(x, y); await pg.wait_for_timeout(250)
    async def drag(a, z, shot=None):
        (x0, y0), (x1, y1) = await center(a), await center(z)
        await touch('touchStart', [(x0, y0)])
        for i in range(1, 11): await touch('touchMove', [(x0 + (x1 - x0) * i / 10, y0 + (y1 - y0) * i / 10)]); await pg.wait_for_timeout(16)
        if shot: await pg.screenshot(path=OUT + shot)
        await touch('touchEnd', []); await pg.wait_for_timeout(300)
    bar = lambda: ev('JSON.stringify(CH.bar)')
    nm = lambda: ev("CH.bar.map(id => SK[id].n).join(' ')")
    await pg.goto(URL); await pg.wait_for_timeout(500); await ev('localStorage.clear()'); await pg.reload(); await pg.wait_for_timeout(500)
    # —— 猎人 40 级，主修游猎 ——
    await ev("__dbg.mkLv('hunter','human','seal',40)"); await pg.wait_for_timeout(400)
    await ev("(function(){const T=TREE[CH.cls],fill=ti=>{for(const t of T[ti].t.concat(TREE_MORE[CH.cls][ti]))for(let i=0;i<t.max;i++)talAdd(CH,t.id)};fill(2);fill(1);fill(0)})(); saveGame(); SKP.sel = null; openMenu('skill')"); await pg.wait_for_timeout(500)
    if w == 844: await pg.screenshot(path=OUT + 'skp_hunter.png')
    b0 = json.loads(await bar()); sp = await ev("skpLists().spare"); ok(len(sp) >= 2, '猎人没带上的技能不到两个：' + str(sp))
    # 1. 先点右边没带上的，再点亮的第 4 格
    await tap('.skt[data-id="%s"]' % sp[0]); ok(await ev("document.querySelectorAll('.whc.tgt').length") == 6, '点了右边的技能，轮盘上没亮六格')
    await tap('.whc[data-slot="3"]'); b1 = json.loads(await bar())
    ok(b1[3] == sp[0] and b0[3] not in b1 and b0[3] in await ev("skpLists().spare"), '点选放进第 4 格不对：' + str(b1))
    # 2. 先点第 6 格，再点右边没带上的另一个
    await tap('.whc[data-slot="5"]'); ok(await ev("SKP.sel && SKP.sel.k === 'slot' && SKP.sel.i === 5"), '点格子没选中')
    await tap('.skt[data-id="%s"]' % sp[1]); b2 = json.loads(await bar()); ok(b2[5] == sp[1] and b1[5] not in b2, '先点格子再点技能不对：' + str(b2))
    # 3. 点右边轮盘上的（第 1 格的主键），再点第 3 格：两格对调
    await tap('.skt[data-id="%s"]' % b2[0]); await tap('.whc[data-slot="2"]'); b3 = json.loads(await bar()); ok(b3[0] == b2[2] and b3[2] == b2[0], '轮盘上两格对调不对：' + str(b3))
    # 4. 手指从右边拖到第 5 格（拖着的时候截一张）
    sp2 = await ev("skpLists().spare"); await drag('.skt[data-id="%s"]' % sp2[0], '.whc[data-slot="4"]', 'skp_drag.png' if w == 844 else ('skp_drag_rot.png' if w == 390 else None))
    b4 = json.loads(await bar()); ok(b4[4] == sp2[0] and b3[4] not in b4, '拖到格子不对：' + str(b4))
    # 5. 轮盘里第 2 格拖到第 4 格：对调
    await drag('.whc[data-slot="1"]', '.whc[data-slot="3"]'); b5 = json.loads(await bar()); ok(b5[1] == b4[3] and b5[3] == b4[1], '格子之间拖着对调不对：' + str(b5))
    # 6. 拖到增益格、拖到空地：都不变
    await drag('.whc[data-slot="0"]', '.whc[data-buff]'); await drag('.whc[data-slot="0"]', '.skpd'); ok(json.loads(await bar()) == b5, '拖到增益格或空地以后技能变了')
    ok(await ev("!document.querySelector('.skghost')"), '拖完拖着的图没收掉')
    if w == 844: await pg.screenshot(path=OUT + 'skp_hunter_after.png')
    # 7. 关掉进野外：战斗里的轮盘跟技能页一一对上
    await ev("closeMenu(); __dbg.field()"); await pg.wait_for_timeout(900)
    ok(await ev("JSON.stringify(G.bar) === JSON.stringify(CH.bar) && G.bar.every((id, i) => HUD.btn[i])"), '进野外以后战斗轮盘跟技能页对不上')
    print(w, '猎人换完：', await nm(), '｜野外轮盘', await ev("G.bar.map(id => SK[id].n).join(' ')"))
    if w == 844: await pg.screenshot(path=OUT + 'skp_field.png')
    # 8. 刷新以后还在
    await pg.reload(); await pg.wait_for_timeout(500); ok(await ev("JSON.stringify(SAVE.chars[SAVE.cur].bar)") == json.dumps(b5, separators=(',', ':')), '刷新以后技能栏没存住')
    # —— 战士 40 级，主修狂澜：自己把裂锋换下来记 lvOff ——
    await ev("__dbg.mkLv('warrior','human','seal',40)"); await pg.wait_for_timeout(400)
    await ev("(function(){const T=TREE[CH.cls],fill=ti=>{for(const t of T[ti].t.concat(TREE_MORE[CH.cls][ti]))for(let i=0;i<t.max;i++)talAdd(CH,t.id)};fill(2);fill(1);fill(0)})(); saveGame(); SKP.sel = null; openMenu('skill')"); await pg.wait_for_timeout(500)
    if w == 844: await pg.screenshot(path=OUT + 'skp_warrior.png')
    j = await ev("CH.bar.indexOf('w_rend')"); ok(j >= 0, '狂澜战士栏上没有裂锋')
    await drag('.skt[data-id="w_charge"]', '.whc[data-slot="%d"]' % j); ok(await ev("CH.bar[%d] === 'w_charge' && CH.lvOff && CH.lvOff.w_rend === 1" % j), '换下裂锋没记 lvOff')
    await ev("CH.lv = 39; gainXp(CH, xpNeed(39) + 5); talFix(CH)"); ok(await ev("CH.bar.indexOf('w_rend') < 0"), '自己换下的裂锋被放回去了')
    await tap('.skt[data-id="w_rend"]'); await tap('.whc[data-slot="%d"]' % j); ok(await ev("CH.bar[%d] === 'w_rend' && !(CH.lvOff && CH.lvOff.w_rend)" % j), '自己放回裂锋没取消记号')
    # 9. 没学会的点了只看说明，格子不亮、放不进去
    no = await ev("skpLists().no.filter(id => CH.bar.indexOf(id) < 0)[0]")
    if no:
        b6 = await bar(); await tap('.skt[data-id="%s"]' % no); ok(await ev("document.querySelectorAll('.whc.tgt').length") == 0, '点了没学会的技能，格子亮了')
        h4 = await ev("document.querySelector('.skpd h4').textContent"); ok('天赋' in h4 or '级' in h4, '没学会的说明没写怎么学：' + h4)
        await tap('.whc[data-slot="1"]'); ok(await bar() == b6, '没学会的技能放进去了')
    ok(not errs, '页面报错：' + ' | '.join(errs[:3]))
    await ctx.close()
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for w, h in [(844, 390), (667, 375), (390, 844)]: await run(b, w, h)      # 最后一个是竖着拿（整块转了 90 度）
        await b.close()
    print('技能页：有 %d 处不对' % len(bad) if bad else '技能页：点选放、先点格子再点技能、对调、拖到格子、格子之间拖着对调、增益格不动、换下裂锋记号、进野外轮盘对上、刷新还在——844×390、667×375、竖着拿都对；全程没有报错')
    sys.exit(1 if bad else 0)
asyncio.run(main())
