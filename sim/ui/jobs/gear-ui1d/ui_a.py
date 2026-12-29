# 角色页、背包页、各类装备的说明、换装提醒、卖出、待领取、方案、试穿
import sys;from gl import *
W,H=int(sys.argv[1]),int(sys.argv[2]);EN=sys.argv[3] if len(sys.argv)>3 else 'chrome';CLS_=sys.argv[4] if len(sys.argv)>4 else 'mage';T='%d_%s_%s'%(W,EN,CLS_)
async def main():
    g=await boot(cls=CLS_,tree=0,gear='T2',w=W,h=H,engine=EN)
    await city(g);print('装填',await g.ev(FILL),await g.ev(STASH%23))
    async def S(n,sel='#s-menu'):await shots(g,T+'_'+n,sel)
    await g.ev(E("openMenu('char');return 1"));await asyncio.sleep(.5);await S('01角色')
    for i,s in enumerate(['weapon','chest','ring','trinket2']):
        await click(g,'[data-khslot="%s"]'%s);
        if i<3:await S('02格子_'+s)
        await click(g,'[data-khslot="%s"]'%s)
    await click(g,'[data-khf="stats"]');await S('03详细属性','#s-pop');await click(g,'#pbtns button','返回')
    await g.ev(E("openMenu('bag');return 1"));await asyncio.sleep(.5);await S('04背包')
    n=await g.ev("CH.bag.length");seen=set();K=await g.ev("CH.bag.map(id=>{const i=ITEM[id];return i.khOrange?(i.khOrange.common?'通用橙':'核心橙'):i.legend?'封存橙武':i.ks?'镇石':i.khRare?'稀有':i.setTier?(i.setCls===CH.cls?'自己套装':'别人套装')+(i.heroic?'英雄':''):i.legacyWeave?'专用散件':['白','绿','蓝','紫'][i.q]+(canUse(CH.cls,i)?'':'别职业')})")
    for i in range(n):
        if K[i] in seen:continue
        seen.add(K[i]);await click(g,'[data-khbag="%d"]'%i);await S('05选_'+K[i]);print('  文字',K[i],await text(g,'.khFSide'));await click(g,'[data-khbag="%d"]'%i,wait_=.05)
    # 穿橙：同类替换提醒；穿套装外散件掉套装提醒
    i=K.index('核心橙');await click(g,'[data-khbag="%d"]'%i);r=await click(g,'[data-khf="wear"]');print('穿核心橙',r,await g.ev("SCREEN"),await text(g,'#s-pop') if await g.ev("SCREEN==='pop'") else '');await S('06穿核心橙','#s-pop')
    if await g.ev("SCREEN==='pop'"):print(await click(g,'#pbtns button','确认'))
    print('穿后',await g.ev("[SCREEN,Object.values(CH.eq).filter(id=>ITEM[id].khOrange).map(id=>ITEM[id].n),CH.bag.length]"))
    K=await g.ev("CH.bag.map(id=>ITEM[id].ks?'镇石':ITEM[id].q)");i=K.index('镇石');await g.ev(E("openMenu('bag');return 1"))
    for j in [x for x,k in enumerate(K) if k=='镇石'][:5]:
        s=await g.ev("ITEM[CH.bag[%d]].slot"%j)
        if s in('head','chest','hands','legs','feet','shoulder'):
            await click(g,'[data-khbag="%d"]'%j);r=await click(g,'[data-khf="wear"]');print('拆套装',s,r,await g.ev("SCREEN"));await S('07拆套装提醒','#s-pop');print(await text(g,'#s-pop'));await click(g,'#pbtns button','取消');break
    await g.ev(E("openMenu('bag');return 1"))
    i=[x for x,k in enumerate(await g.ev("CH.bag.map(id=>ITEM[id].q)")) if k==3][0]
    await click(g,'[data-khbag="%d"]'%i);await click(g,'[data-khf="try"]',wait_=.6);await S('08试穿','#s-pop');await click(g,'#pbtns button','返回')
    await click(g,'[data-khf="sell"]');await S('09卖紫装确认','#s-pop');await click(g,'#pbtns button','取消')
    await click(g,'[data-khf="stash"]',wait_=.5);await S('10待领取','#s-pop');b0=await g.ev("[CH.bag.length,CH.khStash.length]");print('领取',await click(g,'#pbtns button','领取'),b0,await g.ev("[CH.bag.length,(CH.khStash||[]).length]"));await S('11待领取满包','#s-pop');await click(g,'#pbtns button','返回')
    await S('12背包满');r=await click(g,'[data-khf="junk"]');print('卖杂物',r,await g.ev("[CH.bag.length,CH.gold]"))
    r=await click(g,'[data-khf="best"]');print('换更好',r,await g.ev("[charStats(CH).il,CH.bag.length]"));await S('13换更好后')
    await g.ev(E("openMenu('char');return 1"));await click(g,'[data-khf="fits"]',wait_=.4);await S('14方案','#s-pop')
    await click(g,'[data-khedit="0"]');await S('15存方案','#s-pop');await click(g,'#pbtns button','保存');await S('16方案存好','#s-pop');await click(g,'#pbtns button','返回')
    await fin(g)
asyncio.run(main())
