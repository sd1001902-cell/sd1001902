# 攻击动作样板图·续（甲）：黑水玄宫三只、幽都山三只精英、幽都狱五只、涿鹿之野三只精英，每一招截一条连环画（蓄势 → 出手 → 收招）。
# 用法：python3 test/anim2.py [网址] [只做哪几只，逗号隔开] [只做哪几招]   → out/anim_<怪>.png，再拼成 out/动作样板_6～9_*.png
# 做法和 test/anim.py（己）一样：借它的 main 和 test/anim_board.js，只换一张 BOARDS 表。
import sys, os, asyncio
R = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(R, '..', 'out')
src = open(os.path.join(R, 'anim.py'), encoding='utf8').read().replace('asyncio.run(main())', '')
NS = {'__file__': os.path.join(R, 'anim.py'), '__name__': 'anim'}; exec(compile(src, 'anim.py', 'exec'), NS)
BIG, FLD, DG, FD = NS['BIG'], NS['FLD'], NS['DG'], NS['FD']
RAIDB = dict(w=420, h=330, dy=.6, fy=-70, pin='[-35, 30]')
# 黑水玄宫的招在 m4 里：把要截的那一招的计时拨到 0，别的往后推
M4 = lambda n: f"for (const s of e.m4t) s.t = s.a.n === '{n}' ? 0 : Math.max(s.t, 40)"
M4HOLD = "for (const s of e.m4t) s.t = Math.max(s.t, 40)"
# 团本：进幽都狱，门全开，只留要截的那只首领，全队摆到它跟前
RAID = lambda mob: (f"__dbg.mk('warrior','human','seal',1); __dbg.raid(40); __dbg.pause(1); const G = __dbg.G; for (const r of G.map.regions) G.gates[r.id] = 1; AB.solo('{mob}'); "
                    f"const e = G.units.find(u => u.mob === '{mob}'); G.party.forEach((u, i) => {{ u.x = u.px = e.x + ((i % 5) - 2) * 46; u.y = u.py = e.y + 120 + Math.floor(i / 5) * 46 }}); G.auto = true; for (let i = 0; i < 260; i++) AB.step()")
FAR = "const P = G.player; P.x = P.px = e.x + 210; P.y = P.py = e.y - 40; e.bc = null; for (let i = G.zones.length - 1; i >= 0; i--) if (G.zones[i].s === e.id) G.zones.splice(i, 1); e.combat = false; e.reset = false; engage(G, e, P)"
LINE_FOCUS = '[an.x0 + Math.cos(an.ang) * 150, an.y0 + Math.sin(an.ang) * 150]'
BOARDS = {
  'gudiao': ('独角凶雕 · 蛊雕（黑水玄宫一号）', DG('xuangong', 1), [
    dict(n='atk', title='普通攻击', sub='扑上去一爪', prep=M4HOLD), dict(n='角啄', sub='扇形：收颈→猛啄，扫一道弧', prep=M4HOLD),
    dict(n='掠食', sub='叼住一个人，扇着翅膀悬到半空（被叼的人是 45_mech4.js 画的）', prep=M4('掠食'), taus='[.04, W, W + .15, W + .4, W + 1.5, W + 3]', w=380, h=330, dy=.66),
    dict(n='掠食', title='掠食 · 松口', sub='打够了它松口，从半空落下来、晕住', prep=M4('掠食'), keepHp=1, each="const g = G.m4 && G.m4.grab; if (g && g.dur - g.t > 1.2) e.hp = g.hp0 - g.need - 1", taus='[W + .6, W + 1.15, W + 1.3, W + 1.45, W + 1.7, W + 2.2]', w=380, h=330, dy=.66),
    dict(n='角羽', sub='张翅一抖，带角的羽毛射上天（落下来的是 45_mech4.js 画的）', prep=M4('角羽'), taus='[.1, .22, W, W + .12, W + .3, W + .6]', w=380, h=330, dy=.66),
  ], BIG),
  'jiuweihu': ('青丘妖狐 · 九尾狐（黑水玄宫二号）', DG('xuangong', 3), [
    dict(n='atk', title='普通攻击', sub='扑咬', prep=M4HOLD), dict(n='狐尾扫', sub='扇形：拧身一转，尾弧只扫面前', prep=M4HOLD),
    dict(n='九尾幻身', sub='化烟落到别处：打着转显出来，狐火绕身炸开', prep=M4('九尾幻身'), taus='[.05, .2, .33, W, W + .2, W + .45]'),
    dict(n='媚眼', sub='读条 2.4 秒（粉色的蓄力，能打断）', prep=M4('媚眼'), each="if (G.intr) G.intr.done = 1", taus='[.4, 1.2, W - .3, W, W + .1, W + .3]'),
  ], BIG),
  'yayu': ('不死凶兽 · 猰貐（黑水玄宫三号）', DG('xuangong', 4), [
    dict(n='atk', title='普通攻击', sub='一爪', prep=M4HOLD), dict(n='龙首噬', sub='扇形：龙首探出去一口', prep=M4HOLD),
    dict(n='不死药', sub='朝天长嗥，巫像开始灌药', prep=M4('不死药'), taus='[.1, .3, W, W + .2, W + .5, W + .9]'),
    dict(n='桎梏', sub='一吼，两个人被锁在一起', prep=M4('桎梏'), taus='[.1, .3, W, W + .15, W + .4, W + .7]'),
    dict(n='潜渊', title='潜渊 · 潜下去', sub='昂头，一头扎进弱水、身子缩没了', prep=M4('潜渊'), taus='[.1, .3, .5, .7, .88, 1.3]', focus='[an.x0, an.y0]'),
    dict(n='潜渊', title='潜渊 · 冒出来', sub='2.8 秒后从圈里破水而出、张嘴一口', prep=M4('潜渊'), taus='[W - .5, W - .2, W + .04, W + .14, W + .3, W + .6]', focus='[an.tx, an.ty - 20]'),
  ], BIG),
  'baishou': ('白首（幽都山精英，大鬿雀）', FD(0, -250, 22, 'youshan', mob='baishou'), [
    dict(n='atk', title='普通攻击', sub='一爪', each='G.auto = true'), dict(n='虎爪', sub='扇形：腾起半身、双爪横撕', each='G.auto = false'),
    dict(n='发狂', k='咆哮', title='发狂', sub='血到三成半「食人」', prep='e.frz = 0; e.hp = e.hpMax * .34', keepHp=1, taus='[.1, W, W + .15, W + .35, W + .6, W + .85]'),
  ], FLD),
  'wulie': ('乌鬣（幽都山精英，玄虎）', FD(1400, -480, 25, 'youshan', mob='wulie'), [
    dict(n='atk', title='普通攻击', sub='扑咬', each='G.auto = true'),
    dict(n='猛扑', sub='直线：伏低扭两下，腾空扑过去', w=420, h=230, each='G.auto = false', prep="const P = G.player; P.x = P.px = e.x + 220; P.y = P.py = e.y + 30", taus='[.3, W - .4, W - .12, W + .02, W + .1, W + .2, W + .45]', focus=LINE_FOCUS),
    dict(n='虎啸', sub='身边一圈：昂头一啸'),
  ], FLD),
  'fengjun': ('蜂君（幽都山精英，骄虫）', FD(-1260, -1050, 28, 'youshan', mob='fengjun'), [
    dict(n='atk', title='普通攻击', sub='往前一蹿螫一下', each='G.auto = true'),
    dict(n='螫雨', sub='点人脚下：尾针朝天一抖，毒针射上天再扎下来', each='G.auto = false', w=380, h=260, taus='[.12, .3, .45, W - .3, W, W + .15, W + .4]', focus='[(an.x0 * 2 + an.tx) / 3, (an.y0 * 2 + an.ty) / 3 - 30]'),
    dict(n='唤蜂', sub='血到五成半：小蜂涌出来飞散', prep='e.sumI = 0; e.hp = e.hpMax * .54', keepHp=1, taus='[W * .4, W * .8, W, W + .25, W + .5, W + .75]'),
    dict(n='嗡鸣', sub='读条 2.6 秒：越振越快，读完全身一震（能打断）', place='[120, -15]', taus='[.4, 1.4, W - .3, W, W + .12, W + .35]', w=330, h=230),
  ], FLD),
  't_fei': ('疫主 · 蜚（幽都狱一号）', RAID('t_fei'), [
    dict(n='atk', title='普通攻击', sub='独角一挑'), dict(n='疫角', sub='扇形：一整道带青绿边的弧'),
    dict(n='疫潮', sub='点两个人：朝头一个被点的人喷疫气', taus='[.1, .25, W, W + .15, W + .35, W + .55]', w=460),
  ], RAIDB),
  't_taowu': ('傲狠 · 梼杌（幽都狱二号）', RAID('t_taowu'), [
    dict(n='atk', title='普通攻击', sub='一爪'), dict(n='獠牙横扫', sub='扇形：低头别牙→甩头，两道象牙弧'),
    dict(n='碎骨', sub='对着坦克蓄一下，重重一口'), dict(n='凶顽', sub='人人脚下一个圈：一吼'),
    dict(n='震狱', sub='读条 2.5 秒：人立→砸地', taus='[.5, 1.6, W - .1, W, W + .12, W + .4]'),
  ], RAIDB),
  't_qiongqi': ('翼虎 · 穷奇（幽都狱二号）', RAID('t_qiongqi'), [
    dict(n='atk', title='普通攻击', sub='一爪'), dict(n='扑爪', sub='扇形：三道爪弧'), dict(n='噬义', sub='点两个人：一吼'),
    dict(n='风旋', sub='人立张翅，猛一扇，旋风从墙边起', taus='[.4, W - .3, W - .1, W, W + .12, W + .35]'),
    dict(n='腾空', sub='半血：伏低一扇，跳起来（起跳的地方）', prep='e.hp = e.hpMax * .49', keepHp=1, taus='[.15, .3, W, W + .1, W + .2, W + .3]', w=460, h=420, dy=.72, focus='[e.x, e.y + 40]'),
    dict(n='腾空', title='腾空 · 落上狱墙', sub='划一道高弧落到狱墙上，蹲在上面（不画晕）', prep='if (e.fly) { e.x = e.px = e.fly.x0; e.y = e.py = e.fly.y0 } e.fly = null; e.flyDone = 0; e.stun = 0; e.hp = e.hpMax * .49', keepHp=1, taus='[W + .3, W + .5, W + .7, W + .9, W + 1.2, W + 3]', w=460, h=420, dy=.62, focus='[e.fly ? e.fly.tx : e.x, (e.fly ? e.fly.ty : e.y) + 60]'),
  ], RAIDB),
  't_hundun': ('无面 · 浑沌（幽都狱三号）', RAID('t_hundun'), [
    dict(n='atk', title='普通攻击', sub='一爪'), dict(n='噬心', sub='朝主坦喷一口暗红'),
    dict(n='坍缩', sub='点一个人：鼓起来→猛一缩', taus='[.2, .5, W - .05, W + .03, W + .15, W + .35]', w=460),
    dict(n='乱舞', sub='3 秒：一拍一跳一转身，最后转一圈', taus='[.3, .9, 1.6, W - .15, W, W + .2]'),
  ], RAIDB),
  't_taotie': ('贪食 · 饕餮（幽都狱四号）', RAID('t_taotie'), [
    dict(n='atk', title='普通攻击', sub='一爪'), dict(n='横咬', sub='扇形：两道牙弧'),
    dict(n='吞噬', sub='张嘴吸 6 秒：后仰张嘴→贴地一直吸→一口吞下', taus='[.5, 1.1, 2, 4, W, W + .2, W + .5]', w=460),
    dict(n='吞坦', sub='扑上去把坦克吞进肚子'),
    dict(n='饥饿', sub='血到三成五：一吼（内核的事件不带名字，按 k 认）', prep='e.hp = e.hpMax * .34', keepHp=1, taus='[.1, W, W + .15, W + .35, W + .6, W + .85]'),
    dict(n='换阶段', k='咆哮', title='换阶段 · 百凶反刍', sub='血到七成：读条 3 秒伏低吸气→仰头吼', prep='e.hp = e.hpMax * .69', keepHp=1, taus='[.5, 1.5, W - .25, W, W + .15, W + .45]'),
    dict(n='碎骨', title='二阶段 · 碎骨', sub='借梼杌的本事：甩獠牙', prep='e.ph3 = 2'),
    dict(n='喷泥', title='二阶段 · 疫潮＋喷泥', sub='疫潮和喷泥同一拍出：动作接的是喷泥（借鼍的本事：肚子越鼓越大，5 秒后泥浆顺线冲出去）', prep='e.ph3 = 2', taus='[.5, 2.5, 4.5, W - .1, W + .06, W + .3]', w=480),
    dict(n='振翅', title='二阶段 · 振翅', sub='借鸓的本事：人立一扇', prep='e.ph3 = 2'),
    dict(n='四目', title='三阶段 · 四目', sub='借颙的本事：四只眼睁开、金光一闪', prep='e.ph3 = 3', taus='[.4, 1.5, W - .2, W, W + .12, W + .35]'),
  ], RAIDB),
  't_tuo': ('鼓腹 · 鼍（幽都狱 · 第二步新首领）', RAID('t_tuo'), [
    dict(n='atk', title='普通攻击', sub='咬'), dict(n='鼍吻', sub='扇形：两道牙弧'),
    dict(n='沉泥', sub='打滚翻泥（之后躺在泥里半陷下去）', taus='[.1, .25, W, W + .15, W + .4, W + 1.5]'),
    dict(n='喷泥', sub='点一个人：5 秒里肚子越鼓越大、嘴边冒泥泡，到点泥浆顺着线冲出去', taus='[.5, 2.5, 4.5, W - .1, W + .06, W + .3]', w=480),
    dict(n='鼍鼓', sub='人立起来敲三下肚皮', taus='[.3, W, W + .2, W + .8, W + 1.02, W + 2.02]'),
  ], RAIDB),
  't_lei': ('两首 · 鸓（幽都狱 · 第二步新首领）', RAID('t_lei'), [
    dict(n='atk', title='普通攻击', sub='一爪'), dict(n='赤喙', sub='扇形：收颈猛啄'),
    dict(n='双首齐啄', sub='读条 2.2 秒：两个头一起缩、一起啄', taus='[.4, 1.4, W - .2, W, W + .1, W + .3]'),
    dict(n='焚风', sub='读条 6 秒：双翅慢慢张开、火越烧越旺→一扇', taus='[1, 3, 5, W - .1, W + .08, W + .3]', w=480, h=360),
    dict(n='振翅', sub='读条 2.2 秒：人立张翅→一扇，把人扇开', taus='[.4, 1.4, W - .15, W, W + .12, W + .35]', w=460),
  ], RAIDB),
  't_yong': ('大旱 · 颙（幽都狱 · 第二步新首领）', RAID('t_yong'), [
    dict(n='atk', title='普通攻击', sub='啄'), dict(n='枭爪', sub='扇形：双爪横撕'),
    dict(n='四目', sub='读条 2.6 秒：四只金眼一点点睁开→一闪，金光朝前射', taus='[.4, 1.4, W - .3, W, W + .12, W + .3]', w=460),
    dict(n='自号', sub='读条 2.2 秒：仰头叫自己的名字', taus='[.4, 1.4, W - .2, W, W + .2, W + .5]'),
    dict(n='大旱', sub='泉眼冒出来那一下：尖叫一声（大旱是一直挂着的，只有这一下有动静）', prep="e.yda = null; const Y = G.yd; if (Y && Y.dr) Y.dr.wave = .2", keepHp=1, max=3000, taus='[.05, W, W + .15, W + .35, W + .6, W + .85]'),
  ], RAIDB),
  'e_shukui': ('戍魁（涿鹿之野精英，凿齿）', FD(0, -220, 32, 'zhuolu', mob='e_shukui'), [
    dict(n='atk', title='普通攻击', sub='长戈直捅', each='G.auto = true'),
    dict(n='盾冲', sub='直线：举盾低头刨地→冲', w=420, h=230, each='G.auto = false', prep="const P = G.player; P.x = P.px = e.x + 220; P.y = P.py = e.y + 30", taus='[.3, W - .4, W - .1, W + .03, W + .12, W + .4]', focus=LINE_FOCUS),
    dict(n='投戈', sub='点人脚下：后仰举戈→扔出去扎进圈里', prep="const P = G.player; P.x = P.px = e.x + 170; P.y = P.py = e.y + 20", w=380, taus='[.3, W - .62, W - .4, W - .15, W, W + .25]'),
  ], dict(FLD, h=250, fy=-30)),
  'e_heyu': ('洪彘（涿鹿之野精英，合窳）', FD(1360, -460, 35, 'zhuolu', mob='e_heyu'), [
    dict(n='atk', title='普通攻击', sub='扑咬', each='G.auto = true'), dict(n='践踏', sub='身边一圈：人立→跺地', each='G.auto = false', w=330, h=220),
    dict(n='啖尸', sub='读条 2.8 秒：低头啃尸骨回血（能打断）', prep='e.hp = e.hpMax * .6', keepHp=1, taus='[.4, 1.2, W - .3, W, W + .15, W + .35]'),
  ], FLD),
  'e_mafu': ('啼虎（涿鹿之野精英，马腹）', FD(-1280, -1070, 38, 'zhuolu', mob='e_mafu'), [
    dict(n='atk', title='普通攻击', sub='一爪', each='G.auto = true'), dict(n='扑噬', sub='扇形：伏身双爪一扑一撕', each='G.auto = false'),
    dict(n='婴啼', sub='血到一半：仰头学婴儿哭，引来两只猲狙', prep='e.sumI = 0; e.hp = e.hpMax * .49', keepHp=1, taus='[W * .4, W - .1, W + .1, W + .35, W + .6, W + 1]'),
  ], FLD),
}
GROUPS = [('6_黑水玄宫', ['gudiao', 'jiuweihu', 'yayu']), ('7_幽都山精英', ['baishou', 'wulie', 'fengjun']), ('8_幽都狱', ['t_fei', 't_taowu', 't_qiongqi', 't_hundun', 't_taotie']), ('8b_幽都狱第二步', ['t_tuo', 't_lei', 't_yong']), ('9_涿鹿之野精英', ['e_shukui', 'e_heyu', 'e_mafu'])]
NS['BOARDS'] = BOARDS
asyncio.run(NS['main']())
if not NS['ONLY'] and not NS['MV']:      # 全做了才拼总图
    from PIL import Image
    for name, mobs in GROUPS:
        ims = [Image.open(os.path.join(OUT, f'anim_{m}.png')).convert('RGB') for m in mobs if os.path.exists(os.path.join(OUT, f'anim_{m}.png'))]
        if not ims: continue
        ims = [im.resize((int(im.width * min(1, 3000 / im.width)), int(im.height * min(1, 3000 / im.width))), Image.LANCZOS) for im in ims]
        W = max(im.width for im in ims); H = sum(im.height for im in ims) + 16 * (len(ims) - 1); out = Image.new('RGB', (W, H), (22, 19, 15)); y = 0
        for im in ims: out.paste(im, (0, y)); y += im.height + 16
        fn = os.path.join(OUT, f'动作样板_{name}.png'); out.save(fn, optimize=True); print(fn, out.size)
