#!/usr/bin/env python3
"""第二个团本「天倾墟」的截图：进门、大地图、每个首领的机制各截一张、选副本的七张牌，拼成一张图。
用法：python3 test/raid2shot.py [网址] → out/tq_*.png 和 out/tq_sheet.png（要先在 out/ 下起本地服务：python3 -m http.server 端口）"""
import os, sys, json, asyncio
from playwright.async_api import async_playwright
R = os.path.dirname(os.path.abspath(__file__)); O = os.path.join(R, '..', 'out')
url = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8792/index.html'
# 进团本：done 是这周已经打倒的首领（跳到后面的首领）；把十个人都挪到首领场地边上、开自动，快进到某个机制出来
ENTER = """(done => { __dbg.mk('warrior', 'human', 'seal'); CH.lv = 40; CH.xp = 0; for (const s of ['weapon','head','chest','hands','legs','feet']) { const it = Object.values(ITEM).find(i => i.from === 'tq_xiqu' && i.slot === s && canUse(CH.cls, i)) || Object.values(ITEM).find(i => i.q === 3 && i.slot === s && canUse(CH.cls, i)); if (it) CH.eq[s] = it.id }
  CH.raid = { wk: weekKey(Date.now()), done }; __dbg.dg('tianqing'); return G.dgId + ' ' + G.party.length + ' 人 · 装等 ' + charStats(CH).il })(%s)"""
TPALL = """((x, y) => { PAUSED = false; G.party.forEach((u, i) => { u.x = u.px = x + (i %% 5 - 2) * 40; u.y = u.py = y + Math.floor(i / 5) * 40 }); CAM.x = x; CAM.y = y - 60; __dbg.auto(1); return 'ok' })(%d, %d)"""
UNTIL = """(cond => { PAUSED = false; const f = new Function('G', 'return ' + cond); for (let i = 0; i < 4000 && G.state === 'play'; i++) { if (f(G)) { PAUSED = true; return 'ok ' + G.t.toFixed(0) } __dbg.ff(.1) } return 'no ' + G.state + ' ' + G.t.toFixed(0) })(%s)"""      # 等到了就停住（截图那一刻机制还在）
CAMB = "(() => { const B = G.boss || G.player; CAM.x = (B.x + G.player.x) / 2; CAM.y = (B.y + G.player.y) / 2 - 40; return 'cam' })()"
def S(js, wait=300, shot=None, part=1): return {'js': js, 'wait': wait, 'shot': shot, 'part': part}
steps = [
  S(ENTER % '[]', 900, 'tq_enter'),
  S("HUD.mapBig = true", 400, 'tq_map'), S("HUD.mapBig = false", 200),
  S(TPALL % (1350, 1500), 300), S(UNTIL % json.dumps("G.m7 && G.m7.gore && G.m7.gore.warn < 1.6"), 300), S(CAMB, 250, 'tq_trash_gore'),
  S(TPALL % (250, 1700), 300), S(UNTIL % json.dumps("G.boss && G.boss.mob === 'tq_xiqu' && G.m7.gore && G.m7.gore.s === G.boss.id && G.m7.gore.warn < 1.2"), 300), S(CAMB, 250, 'tq_xiqu_gore'),
  S(UNTIL % json.dumps("G.zones.some(z => z.m7 && z.n === '撼林' && z.t < 1.2)"), 300), S(CAMB, 250, 'tq_xiqu_lanes'),
  S(ENTER % '["tq_xiqu"]', 700), S(TPALL % (-1480, 1700), 300), S(UNTIL % json.dumps("G.boss && G.boss.mob === 'tq_kunpeng' && G.m7.teth.length && G.m7.teth[0].t < 4"), 300), S(CAMB, 250, 'tq_kunpeng_teth'),
  S(UNTIL % json.dumps("G.m7.sink && G.m7.sink.t < 2.5"), 300), S(CAMB, 250, 'tq_kunpeng_sink'),
  S(UNTIL % json.dumps("G.m7.sea.length >= 2 && G.m7.teth.length"), 300), S(CAMB, 250, 'tq_kunpeng_sea'),
  S(ENTER % '["tq_xiqu","tq_kunpeng"]', 700), S(TPALL % (-1500, 60), 300), S(UNTIL % json.dumps("G.boss && G.boss.mob === 'tq_xiangliu' && G.m7.stumps.some(s => s.kind === 'neck' && s.t < 9)"), 300), S(CAMB, 250, 'tq_xiangliu_neck'),
  S(UNTIL % json.dumps("G.m7.chorus && G.m7.chorus.warn < 1.2"), 300), S(CAMB, 250, 'tq_xiangliu_chorus'),
  S(ENTER % '["tq_xiqu","tq_kunpeng","tq_xiangliu"]', 700), S(TPALL % (-1500, -1200), 300), S(UNTIL % json.dumps("G.boss && G.boss.combat && G.t - G.boss.combatT > 4"), 300), S(CAMB, 250, 'tq_council_bond'),
  S(UNTIL % json.dumps("G.m7.gore && G.m7.gore.warn < 1.4"), 300), S(CAMB, 250, 'tq_council_gore'),
  S(UNTIL % json.dumps("G.units.some(u => u.mob === 'tq_chao' && !u.alive && !u.m7dd) || G.m7.us.some(u => u.mob === 'tq_chao' && !u.alive) && G.m7.teth.length"), 300), S(CAMB, 250, 'tq_council_late'),
  S(ENTER % '["tq_xiqu","tq_kunpeng","tq_xiangliu","tq_chen"]', 700, None, 2), S(TPALL % (120, -1050), 300, None, 2), S(UNTIL % json.dumps("G.boss && G.boss.mob === 'tq_zhurong' && G.m7.cores.length && G.m7.cores[0].t < 15"), 300, None, 2), S(CAMB, 250, 'tq2_zhurong_core', 2),
  S(UNTIL % json.dumps("G.party.some(p => p.m7kin && p.m7kin.t > 1)"), 300, None, 2), S(CAMB, 250, 'tq2_zhurong_kindle', 2),
  S(ENTER % '["tq_xiqu","tq_kunpeng","tq_xiangliu","tq_chen","tq_zhurong"]', 700, None, 2), S(TPALL % (1380, -1050), 300, None, 2), S(UNTIL % json.dumps("G.boss && G.boss.mob === 'tq_ge' && G.boss.m7arm && G.m7.balls.some(b => b.p > .8)"), 300, None, 2), S("(() => { const b = G.m7.balls.find(q => q.p > 0) || G.m7.balls[0]; CAM.x = (b.x + G.boss.x) / 2; CAM.y = (b.y + G.boss.y) / 2 - 30; return 'cam' })()", 250, 'tq2_ge_armor', 2),
  S(UNTIL % json.dumps("G.m7.duel && G.m7.duel.t < 8"), 300, None, 2), S(CAMB, 250, 'tq2_ge_duel', 2),
  S(ENTER % '["tq_xiqu","tq_kunpeng","tq_xiangliu","tq_chen","tq_zhurong","tq_ge"]', 700, None, 2), S(TPALL % (1420, -230), 300, None, 2), S(UNTIL % json.dumps("G.boss && G.boss.mob === 'tq_chiyou' && G.zones.some(z => z.m7s && z.n === '矛' && z.t < .6)"), 300, None, 2), S(CAMB, 250, 'tq2_chiyou_spear', 2),
  S(UNTIL % json.dumps("G.m7.fog && G.m7.fog.t < 14 && G.zones.some(z => z.m7s)"), 300, None, 2), S("(() => { CAM.x = G.m7.fog.x; CAM.y = G.m7.fog.y - 40; return 'cam' })()", 250, 'tq2_chiyou_fog', 2),
  S(ENTER % '["tq_xiqu","tq_kunpeng","tq_xiangliu","tq_chen","tq_zhurong","tq_ge","tq_chiyou"]', 700, None, 2), S(TPALL % (50, 450), 300, None, 2), S(UNTIL % json.dumps("G.boss && G.boss.mob === 'tq_gonggong' && G.m7.ram && G.m7.ram.warn < 1.5"), 300, None, 2), S(CAMB, 250, 'tq2_gonggong_ram', 2),
  S(UNTIL % json.dumps("G.m7.tilt >= 40 && G.m7.teth.length"), 300, None, 2), S("(() => { const B = G.boss; CAM.x = B.x - 120; CAM.y = B.y - 120; return 'cam' })()", 250, 'tq2_gonggong_tilt', 2),
  S(UNTIL % json.dumps("G.boss && (G.boss.m7ph || 1) >= 3 && (G.m7.sink || G.m7.sea.length)"), 300, None, 2), S(CAMB, 250, 'tq2_gonggong_p3', 2),
  S("(() => { PAUSED = false; __dbg.city(); CH.raid = { wk: weekKey(Date.now()), done: [] }; openDgPick(); return DG_LIST.join(',') })()", 900, 'tq_pick'),
]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 844, 'height': 390}, device_scale_factor=2, has_touch=True)
        pg = await ctx.new_page(); errs = []
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'favicon' not in m.text else None)
        pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)))
        await pg.goto(url); await pg.wait_for_timeout(800)
        for st in steps:
            try:
                r = await pg.evaluate(st['js'])
                if r is not None: print('JS>', str(r)[:300])
            except Exception as e: print('EVALERR>', str(e)[:400])
            await pg.wait_for_timeout(st['wait'])
            if st['shot']: await pg.screenshot(path=os.path.join(O, st['shot'] + '.png')); print('截图', st['shot'])
        for e in errs[:12]: print('ERR>', e[:400])
        print('全程没有报错' if not errs else '有 %d 条报错' % len(errs)); await b.close()
    from PIL import Image, ImageDraw, ImageFont
    for part, nm in [(1, 'tq_sheet'), (2, 'tq_sheet2')]:      # 第一步的、第二步的各拼一张（选副本那张两张都放）
      names = [s['shot'] for s in steps if s['shot'] and (s['part'] == part or s['shot'] == 'tq_pick')]; ims = [Image.open(os.path.join(O, n + '.png')) for n in names]
      w, h = ims[0].size; k = .5; tw, th = int(w * k), int(h * k); cols = 3; rows = (len(ims) + cols - 1) // cols
      sheet = Image.new('RGB', (cols * tw, rows * th), (20, 18, 16))
      for i, im in enumerate(ims): sheet.paste(im.resize((tw, th)), ((i % cols) * tw, (i // cols) * th))
      sheet.save(os.path.join(O, nm + '.png')); print('拼图', os.path.join(O, nm + '.png'), sheet.size)
asyncio.run(main())
