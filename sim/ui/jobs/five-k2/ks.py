# 秘境抽查：和改前同一时刻的图对着看。ks.py <副本> <层>
from kh import *
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'shots.py'),encoding='utf8').read().split('HERO=')[0])
async def go():
    dg,lv=sys.argv[1],int(sys.argv[2]);g=await boot('mage',0,'T3',40,w=844,h=390,dpr=2)
    try:
        await g.ev(E(SKIP));await keystone(g,dg,lv,['taotie']);await wait(g,"khAtlas(G)&&!khAtlas(G).loading?1:0",60);await asyncio.sleep(1)
        out=[await g.shot(dg+'_01')];await g.ev(E("HUD.mapBig=true;return 1"));await asyncio.sleep(.5);out.append(await g.shot(dg+'_02_map'))
        await g.ev(E("khAtlasGuide();return 1"));await asyncio.sleep(.5);out.append(await g.shot(dg+'_03_way'));await g.ev(E("uiShow('');PAUSED=false;ACC=0;khSetMode(2);return 1"))
        print(await g.ev("__skip(300,'g.tw.activeBoss!=null&&g.boss.combat')"),await g.ev("__skip(6)"));await asyncio.sleep(.5);out.append(await g.shot(dg+'_04_boss'));print(await g.ev("[G.ks.lv,G.ks.sup,G.ks.limit]"),'错误',g.errors);sheet(out,dg+'_all',cols=2,w=844)
    finally:await bye(g)
asyncio.run(go())
