# 攻击动作的样板图：每个首领、每个精英的每一招截一条连环画（蓄势 → 出手 → 收招），一只怪一张图。
# 用法：python3 test/anim.py [网址] [只做哪几只，逗号隔开]   → out/anim_<怪>.png
# 做法：打开游戏页面，停掉主循环，用 test/anim_board.js 把内核的时间一拍一拍往前拨，等到那一招就在几个时刻截真实的战场画面。
import sys, os, base64, asyncio
from playwright.async_api import async_playwright
R = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(R, '..', 'out')
URL = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8786/index.html'
ONLY = sys.argv[2].split(',') if len(sys.argv) > 2 and sys.argv[2] else None
MV = sys.argv[3].split(',') if len(sys.argv) > 3 else None      # 只做哪几招（调的时候用）
BIG = dict(w=360, h=290, dy=.58, fy=-55, pin='[-35, 26]')
FLD = dict(place='[34, -28]')      # 首领个头大：截大一点，镜头往上抬一点
HALF = "e.hp = Math.min(e.hp, e.hpMax * .49)"
# 每只怪：怎么进场（JS），然后一招一行。mv 里的 prep / each 是在页面里跑的 JS（e 是那只怪，G 是这一局）
DG = lambda dg, st, cls='warrior': f"__dbg.mk('{cls}','human','seal',1); __dbg.lv(20); __dbg.dg('{dg}'); __dbg.stage({st}); __dbg.pause(1); __dbg.G.auto = true; for (let i = 0; i < 150; i++) AB.step()"
FD = lambda x, y, lv, zone='wastes', cls='warrior', mob='': f"__dbg.mk('{cls}','human','seal',1); __dbg.lv({lv}); __dbg.field({x},{y},'{zone}'); __dbg.pause(1); __dbg.G.auto = false; AB.solo('{mob}'); for (let i = 0; i < 20; i++) AB.step()"
BOARDS = {
  'badger': ('凶猿 · 朱厌（星陨遗迹一号）', DG('ruins', 1), [
    dict(n='atk', odd=1, title='普通攻击 · 右臂', sub='高举过头往下砸'), dict(n='atk', odd=0, title='普通攻击 · 左臂', sub='反手横着抡'),
    dict(n='横臂', sub='扇形'), dict(n='追猎', sub='盯一个人追 7 秒', taus='[.06, .2, .34, .5, .7, 1.1]', w=320),
    dict(n='啸聚', sub='召三只狌狌', prep='e.sumI = 0; e.hp = e.hpMax * .6', keepHp=1, taus='[W * .4, W - .1, W + .1, W + .35, W + .6, W + .9]'),
  ], BIG),
  'tusk': ('四角凶牛 · 诸怀（星陨遗迹二号）', DG('ruins', 3), [
    dict(n='atk', title='普通攻击', sub='低头顶角'),
    dict(n='冲撞', sub='瞄 2.6 秒再冲；撞柱子', w=420, h=230, taus='[.4, 1.6, W - .2, W - .03, W + .04, W + .2, W + .6, W + 1.6]', focus='[(an.x0 + (e.bc ? an.x0 + Math.cos(an.ang) * 200 : e.x)) / 2, an.y0 + Math.sin(an.ang) * 100]'),
    dict(n='震地', sub='分摊金圈（4 秒里它照样普通攻击，最后半秒人立起来砸）', w=460, h=350, dy=.62, taus='[.3, W - .6, W - .25, W, W + .12, W + .45]', focus='[(an.x0 + an.tx) / 2, Math.min(an.y0, an.ty) - 20]'),
    dict(n='瘴气', sub='点一个人中毒', taus='[.1, .25, W, W + .1, W + .25, W + .45]', w=300),
    dict(n='发狂', k='咆哮', title='发狂', sub='血到三成', prep='e.frz = 0; e.hp = e.hpMax * .29', keepHp=1, taus='[.1, W, W + .15, W + .35, W + .6, W + .85]'),
  ], BIG),
  'greymane': ('灰鬃（陨星荒原精英，猲狙王）', FD(150, 640, 3, mob='greymane'), [
    dict(n='跃扑', sub='新招：隔着老远跳过来', w=340, h=200, prep="const P = G.player; P.x = P.px = e.x + 230; P.y = P.py = e.y - 30; e.bc = null; for (let i = G.zones.length - 1; i >= 0; i--) if (G.zones[i].s === e.id) G.zones.splice(i, 1); e.combat = false; e.reset = false; engage(G, e, P)", taus='[.25, W - .5, W - .3, W - .12, W, W + .12, W + .4]'),
    dict(n='atk', title='普通攻击', sub='扑咬', each='G.auto = true'), dict(n='扑杀', sub='点人脚下', each='G.auto = false'),
    dict(n='嗥叫', sub='血到一半召一只猲狙', prep='e.sumI = 0; e.hp = e.hpMax * .49', keepHp=1, taus='[W * .4, W - .1, W + .1, W + .35, W + .6, W + 1]'),
  ], FLD),
  'hook': ('铁钩（陨星荒原精英，盗墓贼头子）', FD(-1100, -400, 6, mob='hook'), [
    dict(n='飞钩', title='飞钩 · 钩中', sub='新招：站着不动被拉过去', w=440, h=210, prep="const P = G.player; P.x = P.px = e.x + 240; P.y = P.py = e.y + 30; e.bc = null; for (let i = G.zones.length - 1; i >= 0; i--) if (G.zones[i].s === e.id) G.zones.splice(i, 1); e.combat = false; e.reset = false; engage(G, e, P)", taus='[.3, .8, W - .1, W, W + .07, W + .16, W + .3, W + .55]', focus='[an.x0 + Math.cos(an.ang) * 120, an.y0 + Math.sin(an.ang) * 120]'),
    dict(n='飞钩', title='飞钩 · 躲开', sub='往旁边跨一步', w=440, h=230, prep="const P = G.player; P.x = P.px = e.x + 240; P.y = P.py = e.y + 30; e.bc = null; for (let i = G.zones.length - 1; i >= 0; i--) if (G.zones[i].s === e.id) G.zones.splice(i, 1); e.combat = false; e.reset = false; engage(G, e, P)", each="G.input.my = e.bc && e.bc.id === 'pull' && e.bc.t > e.bc.dur - .6 ? -1 : 0", taus='[.3, .8, W - .08, W, W + .15, W + .4]', focus='[an.x0 + Math.cos(an.ang) * 120, an.y0 + Math.sin(an.ang) * 120 - 30]', after=40),
    dict(n='atk', title='普通攻击', sub='抡钩子', each='G.input.my = 0; G.auto = true'), dict(n='横钩', sub='扇形', each='G.auto = false'),
    dict(n='土雷', sub='点人脚下', w=330, prep="const P = G.player; P.x = P.px = e.x + 170; P.y = P.py = e.y + 20", taus='[.15, .33, .7, 1.2, W, W + .1, W + .3]'),
  ], FLD),
  'shardmom': ('晶母（陨星荒原精英）', FD(1130, -440, 8, mob='shardmom'), [
    dict(n='裂地', sub='新招：晶刺沿一条线依次冒出来', w=400, h=200, prep="const P = G.player; P.x = P.px = e.x + 200; P.y = P.py = e.y + 20", taus='[.4, W - .1, W + .05, W + .2, W + .36, W + .56, W + .9]', focus='[an.x0 + Math.cos(an.ang) * 150, an.y0 + Math.sin(an.ang) * 150]'),
    dict(n='晶刺', sub='点人脚下两个圈'), dict(n='atk', title='普通攻击', sub='扑上去一撞', each='G.auto = true'),
    dict(n='分裂', sub='血到一半召两只裂片', prep='e.sumI = 0; e.hp = e.hpMax * .49', keepHp=1, each='G.auto = false', taus='[W * .4, W - .1, W + .1, W + .35, W + .6, W + .9]'),
  ], FLD),
  'bifang': ('独足火鸟 · 毕方（凶水泽一号）', DG('xiong', 1), [
    dict(n='atk', title='普通攻击', sub='探颈啄'), dict(n='喙啄', sub='扇形：仰头收颈→长喙猛啄'),
    dict(n='火引', sub='点两个人：仰头长鸣、抖翅甩火星', taus='[.1, W, W + .2, W + .45, W + .7, W + 1]'),
    dict(n='焚天', sub='读条 5.2 秒：单足立定、双翅慢慢张到最大→猛扇', taus='[.5, 2.6, W - .5, W - .05, W + .06, W + .2, W + .45]', w=420),
  ], BIG),
  'qinpi': ('大鹗 · 钦䲹（凶水泽二号 · 近身的那只）', DG('xiong', 3), [
    dict(n='atk', title='普通攻击', sub='扑上去一爪'), dict(n='裂爪', sub='扇形：腾起半身、双爪后收→横撕'),
    dict(still=1, title='披护羽', sub='收翅裹身（轮到它披的时候）', when='e.guardK > 0 && !e.swing && !e.bc && !(e.down > 0)', each='for (const b of e.abil) b.t = 40', frames=3, gap=8),
    dict(still=1, title='垂死 → 站起来', sub='趴地、翅膀摊开；10 秒后站起来抖翅', prep='e.hp = 1', mortal=1, when='e.down > 0', each='const o = G.twins.find(t => t !== e); o.hp = o.hpMax; for (const u of G.party) { u.hp = u.hpMax; u.alive = true }', frames=3, gap=45, labs=['垂死 · 趴地', '垂死', '垂死'], then='!(e.down > 0)', frames2=3, gap2=6, labs2=['站起来 · 抖翅', '抖翅', '抖翅']),
  ], BIG),
  'gu': ('鵕鸟 · 鼓（凶水泽二号 · 远远打的那只）', DG('xiong', 3), [
    dict(n='atk', title='普通攻击', sub='甩头射羽刃（内核当场射出，没有蓄势）', taus='[.03, .1, .17, .27]'),
    dict(n='坠羽', sub='点两个人脚下：仰头张翅抖羽，金羽扎下来', taus='[.3, .9, W - .15, W, W + .12, W + .4]', w=420, focus='[(an.x0 + an.tx) / 2, (an.y0 + an.ty) / 2]'),
  ], dict(BIG, pin=None)),
  'jiuying': ('水火之怪 · 九婴（凶水泽三号）', DG('xiong', 4), [
    dict(n='atk', title='普通攻击', sub='探一个头咬'), dict(n='九首横扫', sub='扇形：九首后仰→齐扫'),
    dict(n='九首连啼', title='连啼 · 被打断', sub='每声张口蓄力；断掉头一缩', taus='[.3, .7, 1.1, 1.5, 1.9, 2.4]'),
    dict(n='九首连啼', title='连啼 · 没断掉', sub='一圈声浪', each='if (G.intr) G.intr.done = 1', taus='[.5, W - .3, W + .1, W + .3, W + .55, W + .8]'),
    dict(n='水火分界', sub='朝要烧的那半边：先张嘴，3.4 秒后喷', each='if (G.intr) G.intr.done = 0', taus='[.6, W - .2, W + .1, W + .4, W + 1.5, W + 3]', w=420),
    dict(n='水幕', sub='蜷成一团、吐火婴', taus='[.1, W, W + .2, W + .5, W + 1.5, W + 3]', w=420),
  ], dict(BIG, pin='[-35, 32]')),
  'panmu': ('判木（青岚泽精英，旋龟）', FD(150, 160, 12, 'marsh', mob='panmu'), [
    dict(n='atk', title='普通攻击', sub='慢慢啄', each='G.auto = true'), dict(n='震壳', sub='身边一圈：缩进壳里往地上砸', w=330, h=210),
    dict(n='裂木啸', sub='读条 2.4 秒：伸长脖子→一声劈出去', place='[120, -15]', each='G.auto = false; if (G.intr) G.intr.done = 1', taus='[.5, W - .4, W - .05, W + .06, W + .2, W + .4]'),
  ], FLD),
  'baisuo': ('白蓑（青岚泽精英，獓狠）', FD(1490, -300, 15, 'marsh', mob='baisuo'), [
    dict(n='atk', title='普通攻击', sub='角顶', each='G.auto = true'),
    dict(n='顶撞', sub='直线：低头刨地→冲', w=400, h=200, each='G.auto = false', prep="const P = G.player; P.x = P.px = e.x + 200; P.y = P.py = e.y + 30", taus='[.3, W - .3, W - .06, W + .03, W + .12, W + .4]', focus='[an.x0 + Math.cos(an.ang) * 150, an.y0 + Math.sin(an.ang) * 150]'),
    dict(n='横角', sub='扇形：甩头四角横扫', w=330, h=210),
    dict(n='发狂', k='咆哮', title='发狂', sub='血到三成', prep='e.frz = 0; e.hp = e.hpMax * .29', keepHp=1, taus='[.1, W, W + .15, W + .35, W + .6, W + .85]'),
  ], FLD),
  'zhenyuan': ('镇渊（青岚泽精英，龙龟）', FD(-1110, -1020, 18, 'marsh', mob='zhenyuan'), [
    dict(n='atk', title='普通攻击', sub='咬', each='G.auto = true'),
    dict(n='涌泉', sub='两个泉眼：昂头一吼，冒泡→水柱', w=360, h=220, each='G.auto = false', taus='[.4, W - .15, W + .03, W + .15, W + .35, W + .6]'),
    dict(n='唤潮', sub='血到一半召两条鱼', prep='e.sumI = 0; e.hp = e.hpMax * .49', keepHp=1, taus='[W * .4, W - .1, W + .1, W + .35, W + .6, W + .9]'),
  ], FLD),
  # 兜底：一只没配任何动作的新首领（蛇形，借「大蛇」的画法，只在样板页里临时造出来），看自动挑的动作对不对
  'demo_snake': ('兜底样板：没配动作的新首领（蛇形）', DG('ruins', 1) + "; const G = __dbg.G; MOB.demo_snake = { n: '兜底蛇', boss: 1, art: ['dyb', 'dashe', 1.1], hp: 90000, dmg: 300, iv: 1.8, spd: 100, r: 30, abil: [{ k: 'pbaoe', n: '缠绞', r: 100, wind: 1.3, dmg: 100, cd: 9 }, { k: 'cone', n: '扫尾', range: 160, half: 1, wind: 1.2, dmg: 100, cd: 9 }, { k: 'circleT', n: '毒涎', cnt: 1, r: 60, delay: 1.4, dmg: 100, cd: 9 }, { k: 'cast', n: '蛇啸', cast: 2, eff: 'shock', pct: .03, cd: 9 }, { k: 'summon', at: [.5], mob: 'wolf', cnt: 1, n: '唤蛇' }] }; for (let i = G.units.length - 1; i >= 0; i--) { const u = G.units[i]; if (u.team === 1) { G.units.splice(i, 1); delete G.byId[u.id] } } G.boss = mkMob(G, 'demo_snake', 10, 0, -140, {}); for (let i = 0; i < 60; i++) AB.step()", [
    dict(n='atk', title='普通攻击', sub='没配 → 按体型挑'), dict(n='缠绞', sub='身边一圈 → 甩尾'), dict(n='扫尾', sub='扇形 → 横扫'),
    dict(n='毒涎', sub='点人脚下 → 扑咬或喷吐（看远近）'), dict(n='蛇啸', sub='读条 → 蓄力', taus='[.3, 1, W - .3, W, W + .1, W + .3]'),
    dict(n='唤蛇', sub='召唤 → 咆哮', prep='e.sumI = 0; e.hp = e.hpMax * .49', keepHp=1, taus='[W * .4, W - .1, W + .1, W + .35, W + .6, W + .9]'),
  ], dict(BIG, pin='[-35, 26]')),
}
JS_MOVE = "(() => {{ const o = {{ {body} }}; return AB.{fn}(o) }})()"
def mv_js(mob, m, base):
    m = dict(base, **m); parts = [f"mob: '{mob}'"]
    for k, v in m.items():
        if k in ('prep', 'each'): parts.append(f"{k}: (e, G) => {{ {v} }}")
        elif k in ('when', 'then'): parts.append(f"{k}: (e, G) => ({v})")
        elif k in ('labs', 'labs2'): parts.append(f"{k}: {v!r}")
        elif k in ('pin', 'place'):
            if v: parts.append(f"{k}: {v}")
        elif k == 'taus': parts.append(f"taus: (W, R) => {v}")
        elif k == 'focus': parts.append(f"focus: (an, e) => {v}")
        elif isinstance(v, str): parts.append(f"{k}: '{v}'")
        else: parts.append(f"{k}: {v}")
    return JS_MOVE.format(body=', '.join(parts), fn='still' if m.get('still') else 'move')
async def main():
    js = open(os.path.join(R, 'anim_board.js'), encoding='utf8').read()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for mob, (name, enter, moves, *rest) in BOARDS.items():
            base = rest[0] if rest else {}
            if ONLY and mob not in ONLY: continue
            pg = await b.new_page(viewport={'width': 844, 'height': 390}, device_scale_factor=2); errs = []
            pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'favicon' not in m.text and '404' not in m.text else None)
            pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)))
            await pg.goto(URL); await pg.wait_for_timeout(700); await pg.evaluate(js)
            try:
                await pg.evaluate(enter)
                for m in moves:
                    if MV and m.get('title', m.get('n')) not in MV and m.get('n') not in MV: continue
                    r = await pg.evaluate(mv_js(mob, m, base)); print(mob, r)
                res = await pg.evaluate(f"AB.rows.length ? AB.sheet('{name}') : null")
                if res:
                    fn = os.path.join(OUT, f'anim_{mob}.png'); open(fn, 'wb').write(base64.b64decode(res['url'].split(',')[1])); print('  →', f'out/anim_{mob}.png')
                    if os.environ.get('ROWS'):      # 调的时候用：每一行另存一张小图（out/row_<怪>_<第几行>.png），方便一行一行放大看
                        from PIL import Image
                        import json; json.dump({'geo': res['geo'], 'fw': res['fw'], 'tw': res['tw']}, open(os.path.join(OUT, f'geo_{mob}.json'), 'w'))
                        im = Image.open(fn)
                        for i, (y, h, w) in enumerate(res['geo']):
                            c = im.crop((0, y, min(im.width, w), y + h)); k = min(1, 1900 / c.width); c.resize((int(c.width * k), int(c.height * k)), Image.LANCZOS).save(os.path.join(OUT, f'row_{mob}_{i}.png'))
            except Exception as e: print('EVALERR>', mob, str(e)[:900])
            for e in errs[:8]: print('ERR>', e[:400])
            await pg.close()
        await b.close()
asyncio.run(main())
