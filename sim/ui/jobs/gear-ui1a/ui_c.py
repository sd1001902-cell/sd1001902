# 整理（四页）、山海志（九页）、坐骑、时装、幻化、兑换码框、商人、周进度、周宝箱、秘境碑
import sys;from gl import *
W,H=int(sys.argv[1]),int(sys.argv[2]);EN=sys.argv[3] if len(sys.argv)>3 else 'chrome';T='%d_%s'%(W,EN)
async def main():
    g=await boot(cls='warrior',tree=1,gear='T3',w=W,h=H,engine=EN,fac='star')
    await city(g);await g.ev(FILL);S=lambda n,sel='#s-pop':shots(g,T+'_'+n,sel)
    await g.ev(E("CH.khHeroBook={};for(const b of raidBosses('night'))CH.khHeroBook[b]={first:Date.now(),tries:3,wipes:1,wins:1};CH.bag.push('set3_warrior_head','set3_warrior_hands');CH.keystone={dg:'xiong',lv:9,wk:weekKey(Date.now())};saveGame();return 1"))
    await g.ev(E("openMenu('bag');return 1"));await asyncio.sleep(1.5);print('开整理前',await g.ev("SCREEN"))
    for k in range(4):
        r=await click(g,'[data-khf="tidy"]',wait_=.7);z=await g.ev("SCREEN");print('点整理',r,z)
        if z=='pop':break
        await g.ev(E("openMenu('bag');return 1"));await asyncio.sleep(.8)
    await S('20整理紫装');print(await text(g,'#pbody'))
    print(await click(g,'#pbtns button','分解'));await S('21分解确认');print(await text(g,'#pbody'),await g.ev("[CH.khEssence,CH.bag.length]"));await click(g,'#pbtns button','确认');print('分解后',await g.ev("[SCREEN,CH.khEssence,CH.bag.length]"))
    for k,n in [('set','22兑换套装'),('hero','23升英雄'),('buy','24扩容')]:
        await click(g,'[data-forge="%s"]'%k);await S(n);print(n,await text(g,'#pbody'))
        if k=='set':
            await click(g,'[data-forge="tier3"]');r=await click(g,'#pbody [data-forge^="set3_"]');print('点兑换',r);await S('22b兑换确认');print(await text(g,'#pbody'));await click(g,'#pbtns button','确认');print('兑后',await g.ev("[CH.khEssence,CH.bag.length,CH.bag.slice(-1)]"))
        if k=='hero':
            r=await g.ev("[...document.querySelectorAll('#pbody [data-forge^=\"up \"]')].map(b=>[b.textContent,b.disabled])");print(J(r));r=await click(g,'#pbody [data-forge^="up "]:not([disabled])');print('点升',r);await S('23b升英雄确认');await click(g,'#pbtns button','确认');print('升后',J(await g.ev("[CH.khShards,CH.khHeroUpWk,CH.bag.filter(i=>/^set3_warrior/.test(i)),Object.values(CH.eq).filter(i=>/_hero$/.test(i))]")))
        if k=='buy':
            for b in ['扩到','曙金','镇石']:
                r=await click(g,'#pbody [data-forge]:not([disabled])',b);print(b,r);print(await text(g,'#pbody'));await click(g,'#pbtns button','确认',wait_=.4);print('  后',J(await g.ev("[CH.gold,CH.khBagCap,CH.khDawn,CH.keystone]")))
            await S('24b扩容后')
    await click(g,'#pbtns button','返回');await shots(g,T+'_25背包72格','#s-menu')
    # 山海志
    await g.ev(E("CH.khWish=['set3_warrior_chest','rare6_nt_dragon'];khCollectionPage();return 1"));await asyncio.sleep(.6)
    for k in ['boss','item','rare','set','legend','mount','wish','found','dress']:
        r=await click(g,'[data-jtab="%s"]'%k,wait_=.7);await S('30志_'+k);t=await text(g,'#pbody');print('志',k,r,(t or '')[:500])
        if k in('item','rare','set'):
            r=await click(g,'[data-jmode="heroic"]',wait_=.4);await S('30志_%s英雄'%k)
            await click(g,'[data-jmode="normal"]',wait_=.2)
        if k=='item':
            await click(g,'[data-jgo="mine"]',wait_=.4);await S('30志_item全职业');print((await text(g,'#pbody') or '')[:300])
        if k=='dress':break
    await g.ev(E("khMountPage();return 1"));await asyncio.sleep(.5);await S('40坐骑')
    for m in ['jukun','starstag','deer','emberwing','dragon']:
        await click(g,'[data-stable="%s"]'%m,wait_=.35);await S('41坐骑_'+m);print(m,await text(g,'.khSaddle'))
    await g.ev(E("khVanityPage();return 1"));await asyncio.sleep(.7);await S('45幻化');await g.ev(E("khDressScreen(()=>{});return 1"));await asyncio.sleep(.8);await S('46时装')
    await g.ev(E("G=null;enterCity();uiShow('');return 1"));await asyncio.sleep(1)
    await g.ev(E("NPC_ON={id:'vendor',n:'货郎'};buildNpc('');uiShow('npc');return 1"));await asyncio.sleep(.4);await S('50商人','#s-npc');print('商人',await text(g,'#s-npc'));p0=await g.ev("[CH.pot,CH.gold]");await click(g,'[data-buy="5"]');print('买5',p0,await g.ev("[CH.pot,CH.gold]"))
    r=await click(g,'[data-sell]');print('卖杂物',r,await text(g,'#s-npc'));await S('51卖完','#s-npc')
    await g.ev(E("CH.ksChest={lv:12,wk:weekKey(Date.now()-7*864e5),waiting:[{lv:9,wk:weekKey(Date.now())}]};ksChestPick();return 1"));await asyncio.sleep(.4);await S('52周宝箱');print(await text(g,'#pbody'));await click(g,'[data-slot="trinket"]',wait_=.4);await S('53宝箱开出');print(await text(g,'#pbody'));await click(g,'#pbtns button','好',wait_=1);await shots(g,T+'_54集合石秘境','#s-meet')
    await g.ev(E("G=null;enterCity();buildCity();uiShow('city');return 1"));await asyncio.sleep(1.2);await shots(g,T+'_55主城','#s-city')
    await fin(g)
asyncio.run(main())
