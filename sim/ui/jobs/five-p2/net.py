# 慢网和断网进普通本：net.py <副本> <每秒KB> <延迟毫秒> [坏掉的图正则]
from kh import *
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'shots.py'),encoding='utf8').read().split('async def go():')[0])
async def go():
    dg,kb,ms=sys.argv[1],float(sys.argv[2]),float(sys.argv[3]);miss=sys.argv[4:5]
    lv={'ruins':8,'xiong':18,'xuangong':24,'liubo':32,'tiangui':38}[dg]
    g=await boot(char=False,quiet=False,w=844,h=390,net=None)
    try:
        await g.ev(E("SAVE.set.snd=0;SND_ON=false;return 1"));await g.ev(E(HERO%J(['mage',0,lv])))
        await g.ev(E("enterCity();return 1"));await asyncio.sleep(3)
        g.net=(kb,ms);g.missing=miss;n0=len(g.reqs);t0=time.time()
        await g.ev(E("enterDungeon('%s');return 1"%dg));await asyncio.sleep(1.5);await g.shot('%s_%d_load%s'%(dg,kb,'_bad' if miss else ''))
        print('刚进',await g.ev("[SCREEN,!!khAtlas(G)?.loading,PAUSED]"))
        t=None
        for k in range(200):
            r=await g.ev("G&&khAtlas(G)?khAtlas(G).loading?0:1:-1")
            if r:t=time.time()-t0;break
            await asyncio.sleep(.25)
        a=[x for x in g.reqs[n0:] if x[2]==200];print(dg,kb,'KB/s 结果',{1:'展开了',-1:'退回去了'}.get(r,r),'用时 %.1f 秒'%(t or -1),'开打前下载 %d 张 %.2f MB'%(len(a),sum(x[1] for x in a)/1048576))
        await asyncio.sleep(1);await g.shot('%s_%d_after%s'%(dg,kb,'_bad' if miss else ''));print(await g.ev("[SCREEN,G&&G.dgId||(G&&G.pine&&G.pine.zone)||null,!!khActiveAtlas,FX.toast&&FX.toast.s]"),'错误',g.errors)
    finally:await bye(g)
asyncio.run(go())
