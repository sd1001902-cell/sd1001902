# 伤害统计点名字看详细（52_meter.js + 24_led.js）：真触摸点一遍
#   40 级猎人（驭兽）进北极天柜打一会儿 → 表上点自己那一行 → 详细（各来源占比加起来 100%）→ 点战士那一行 → 点「治疗」页签、点牧师那一行 → 点外面收起
#   → 点亮着的页签换下一页（原来「点表换页」的习惯）→「失误」页详细收起 → 账跟表对得上
# 用法：在 out/ 起网页服务（python3 -m http.server 8792），再 python3 test/meter_flow.py [网址]；截图写到 out/mt_*.png
import asyncio, json, sys, os
from playwright.async_api import async_playwright
URL = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8792/index.html'
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'out')
FAIL = []
def check(name, ok, info=''):
    print(('  ✓ ' if ok else '  ✗ ') + name + (('：' + str(info)) if info != '' else ''))
    if not ok: FAIL.append(name)
# 这个人在这一页的详细：各来源加起来 / 总量、跟表上那一行是不是同一个数
DET = '''(() => { const u = G.byId[MET.det]; if (!u) return null; const mode = HUD.meter || 0, R = metRows(G, u, mode), s = R.rows.reduce((a, r) => a + r.v, 0);
  const row = mode === 2 ? u.heal + ledAb(G, u) : u.dmg - (mode === 0 ? ((HUD.mBase || {})[u.id] || 0) : 0);
  return { who: u.name, cls: u.cls, mode, tot: Math.round(R.tot), row: Math.round(row), pct: R.tot > 0 ? s / R.tot * 100 : 0, n: R.rows.length, top: R.rows.slice(0, 5).map(r => (MET_NM[r.k] || (SK[r.k] ? SK[r.k].n : r.k)) + ' ' + (r.v / R.tot * 100).toFixed(1) + '%').join(' · ') } })()'''
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for W, H in [(844, 390), (667, 375)]:
            print('== %d×%d ==' % (W, H))
            ctx = await b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=2, has_touch=True)
            pg = await ctx.new_page(); errs = []
            pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'Failed to load' not in m.text else None); pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)))
            ev = lambda js: pg.evaluate(js)
            await pg.goto(URL); await pg.wait_for_timeout(400); await ev('localStorage.clear()'); await pg.reload(); await pg.wait_for_timeout(400)
            await ev("__dbg.mkLv('hunter', 'human', 'seal', 40)"); await pg.wait_for_timeout(300)
            await ev("(() => { (function(){const T=TREE[CH.cls],fill=ti=>{for(const t of T[ti].t)for(let i=0;i<t.max;i++)talAdd(CH,t.id)};fill(1);fill(2)})(); saveGame() })()"); await ev("__dbg.dg('tiangui')"); await pg.wait_for_timeout(500)
            await ev('__dbg.auto(1)'); await ev('__dbg.ff(50)'); await pg.wait_for_timeout(600)
            k = await ev('innerWidth / LW')
            async def tap_row(uid):
                xy = await ev('(() => { const m = HUD.meterBox, i = HUD.mRows.indexOf(%d); return [m.x + m.w / 2, m.y + 4 + 14 + i * 14 + 6] })()' % uid)
                await pg.touchscreen.tap(xy[0] * k, xy[1] * k); await pg.wait_for_timeout(250)
            async def tap_tab(i):
                xy = await ev('(() => { const m = HUD.meterBox; return [m.x + 4 + (m.w - 8) / 4 * (%d + .5), m.y + 8] })()' % i)
                await pg.touchscreen.tap(xy[0] * k, xy[1] * k); await pg.wait_for_timeout(250)
            P = await ev('G.player.id'); war = await ev("G.party.find(u => u.cls === 'warrior').id"); pri = await ev("G.party.find(u => u.cls === 'priest').id")
            await ev('HUD.meter = 1'); await pg.wait_for_timeout(200)
            if W == 844: await pg.screenshot(path=os.path.join(OUT, 'mt_before.png'))
            await tap_row(P); d = await ev(DET)
            check('点自己那一行 → 弹出自己的详细', d and d['who'] == await ev('G.player.name'), d and d['top'])
            check('各来源加起来 100%、跟表上那一行同一个数', d and abs(d['pct'] - 100) < .01 and abs(d['tot'] - d['row']) <= 1, d and ('%.2f%%，总量 %d / 表上 %d，%d 个来源' % (d['pct'], d['tot'], d['row'], d['n'])))
            check('没暂停', not await ev('PAUSED'))
            if W == 844: await pg.screenshot(path=os.path.join(OUT, 'mt_hunter.png'))
            box = await ev('JSON.stringify(MET.box)'); check('详细框放得下（在画面里、在表的左边、压不到右下的技能键）', await ev('(() => { const b = MET.box, m = HUD.meterBox; return b.x >= SAFE.l && b.x + b.w <= m.x && !HUD.btn.concat([HUD.buff, HUD.auto, HUD.pot, HUD.cyc]).some(q => q && b.x < q.x + q.r && b.x + b.w > q.x - q.r && b.y < q.y + q.r && b.y + b.h > q.y - q.r) })()'), box)
            await tap_row(war); d = await ev(DET)
            check('点战士那一行 → 换成战士的', d and d['cls'] == 'warrior' and abs(d['pct'] - 100) < .01, d and d['top'])
            if W == 844: await pg.screenshot(path=os.path.join(OUT, 'mt_warrior.png'))
            await tap_tab(2); await tap_row(pri); d = await ev(DET)
            check('点「治疗」页签、点牧师那一行 → 牧师的治疗（含护盾吸收）', d and d['cls'] == 'priest' and d['mode'] == 2 and abs(d['pct'] - 100) < .01 and abs(d['tot'] - d['row']) <= 1, d and (d['top'] + '｜总量 %d / 表上 %d' % (d['tot'], d['row'])))
            if W == 844: await pg.screenshot(path=os.path.join(OUT, 'mt_priest.png'))
            await tap_tab(0); d = await ev(DET)
            check('详细跟着页走：点「这关」→ 牧师这一关的伤害', d and d['mode'] == 0 and (d['n'] == 0 or abs(d['pct'] - 100) < .01) and abs(d['tot'] - d['row']) <= 1, d and ('%d / %d' % (d['tot'], d['row'])))
            await tap_row(pri); check('再点一下同一行 → 收起', await ev('MET.det') == 0)
            await tap_row(P); await pg.touchscreen.tap(300 * k, 220 * k); await pg.wait_for_timeout(250)
            check('点外面 → 收起（不挡那一下：没开摇杆以外的东西）', await ev('MET.det') == 0)
            await tap_tab(0); check('点亮着的页签 → 换下一页（原来点表换页的习惯）', await ev('HUD.meter') == 1)
            await tap_row(P); await tap_tab(3); check('点「失误」页签 → 详细收起', await ev('HUD.meter') == 3 and await ev('MET.det') == 0)
            await ev('__dbg.ff(5)'); await pg.wait_for_timeout(300)
            if W == 844: await pg.screenshot(path=os.path.join(OUT, 'mt_miss.png'))
            await tap_tab(3); check('「失误」页点亮着的页签 → 回到「这关」', await ev('HUD.meter') == 0)
            await tap_tab(1); await tap_row(P)
            if W == 667: await pg.screenshot(path=os.path.join(OUT, 'mt_hunter_667.png'))
            led = await ev('G.party.every(u => { const A = G.led.m[u.id] || { sd: 0, sh: 0 }; return Math.abs(A.sd - u.dmg) < 1 && Math.abs(A.sh - u.heal) < 1 })')
            check('五个人的账都跟 dmg / heal 对得上', led)
            if W == 844:      # 团本（十个人、表往下挪到小地图下面）：点一个不在前几名的人也行
                await ev("__dbg.dg('youdu')"); await pg.wait_for_timeout(500); await ev('__dbg.auto(1)'); await ev('__dbg.ff(60)'); await pg.wait_for_timeout(500); await ev('HUD.meter = 1'); await pg.wait_for_timeout(200)
                ids = await ev('HUD.mRows'); await tap_row(ids[-1]); d = await ev(DET)
                check('团本：点表上最后一行 → 他的详细，加起来 100%', d and await ev('MET.det') == ids[-1] and abs(d['pct'] - 100) < .01 and abs(d['tot'] - d['row']) <= 1, d and (d['cls'] + '：' + d['top']))
                check('团本：详细框压不到技能键', await ev('(() => { const b = MET.box; return !!b && !HUD.btn.concat([HUD.buff, HUD.auto, HUD.pot, HUD.cyc]).some(q => q && b.x < q.x + q.r && b.x + b.w > q.x - q.r && b.y < q.y + q.r && b.y + b.h > q.y - q.r) })()'), await ev('JSON.stringify(MET.box)'))
                await pg.screenshot(path=os.path.join(OUT, 'mt_raid.png'))
            check('页面没有报错', not errs, errs[:3])
            await ctx.close()
        await b.close()
    print('== 全部通过 ==' if not FAIL else '== 没过：' + '、'.join(FAIL) + ' ==')
    sys.exit(1 if FAIL else 0)
asyncio.run(main())
