# 区域地图、小地图、行记各页（只看样子），几种屏幕
from f2 import *
async def main():
    w,h=int(sys.argv[1]),int(sys.argv[2]);g=await boot('mage',0,'T1',20,w=w,h=h)
    try:
        await g.ev(SET);S=[];L=[]
        async def s(n):S.append(await g.shot('t/%02d'%len(S),86));L.append(n)
        await marsh(g,'village');await settle(g);await s('听雨村 界面')
        await g.ev(E("RegionAtlas.open();return 1"));await asyncio.sleep(1);await s('区域地图 水面')
        await g.ev(E("document.querySelectorAll('#s-region .ra-tools button')[1].click();document.querySelectorAll('#s-region .ra-tools button')[1].click();return 1"));await asyncio.sleep(.5);await s('区域地图 放大')
        await g.ev(E("RegionAtlas.close();return 1"))
        for t in ('journal','tasks','mates','water'):
            await g.ev(E("QL.panel('%s');return 1"%t));await asyncio.sleep(.9);await s('行记 '+t);await g.ev(E("QL.close();return 1"))
        await marsh(g,'sub',2);await settle(g);await s('水下旧街 界面')
        await g.ev(E("RegionAtlas.open();return 1"));await asyncio.sleep(1.5);await s('区域地图 水下');await g.ev(E("RegionAtlas.close();return 1"))
        await g.ev(E("WorldAtlas.open();return 1"));await asyncio.sleep(1);await s('世界地图');await g.ev(E("document.querySelector('.wa-close').click();return 1"))
        for k in range(0,len(S),4):cells(S[k:k+4],L[k:k+4],'图%dx%d_%d'%(w,h,k),2,1000,84)
        print('报错',g.errors[:5],await g.ev("window.__fail"));os.system('rm -rf '+os.path.join(OUT,'t'))
    finally:await bye(g)
asyncio.run(main())
