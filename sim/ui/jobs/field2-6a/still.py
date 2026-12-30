# 哪些东西会动：隔 0.5、1.0 秒各拍一张，量一小块里像素变化
from f2 import *
import io
async def main():
    g=await boot('mage',0,'T1',20)
    try:
        await g.ev(SET);await marsh(g,'altar');await hud(g,False)
        async def one(n,x,y,w=110,h=90):
            await cam(g,x,y);await g.ev(E("const p=G.player;p.x=p.px=%f;p.y=p.py=%f;return 1"%(x,y+900 if y<0 else y-900)));await g.ev(E("G.units=G.units.filter(u=>u===G.player||u.team===0);G.npcs=[];return 1"));await settle(g,20,.8);F=[]
            for k in range(4):
                b=await g.pg.screenshot(type='png',clip={'x':g.w/2-w/2,'y':g.h/2-h/2,'width':w,'height':h});F.append(Image.open(io.BytesIO(b)).convert('L'));await asyncio.sleep(.5)
            d=[sum(abs(a-b) for a,b in zip(F[0].getdata(),f.getdata()))/(F[0].width*F[0].height) for f in F[1:]];print(n,'平均每像素变化',[round(v,2) for v in d],'静止' if max(d)<.05 else '会动')
        for a in (('祭坛火盆',-20,-3640),('祭坛绿光门',425,-3850),('祭坛瀑布',80,-3880),('祭坛灯笼',230,-3790),('湖心水面',475,337)):await one(*a)
        await marsh(g,'pool')
        for a in (('龙眠潭瀑布',-3050,-2680),('龙头喷水',-3465,-2400),('石柱灯',-2625,-2290)):await one(*a)
        await marsh(g,'shoal');await one('浅滩水面',-2000,560)
        await marsh(g,'fog');await one('雾隐岛雾',-1700,-1700);await one('孤亭灯笼',-1430,-1640)
        await marsh(g,'gate');await one('古城灯笼',75,-1100)
        await marsh(g,'sub',2);await hud(g,False)
        for a in (('旧街气泡',800,-1500),('旧街水光',500,-900),('小铜灯',-46,-1073),('窗灯',-132,-1292)):await one(*a)
        await marsh(g,'sub',5);await one('水闸闸孔',-2780,110);await one('水闸火盆',-3480,-20)
        await marsh(g,'sub',4);await one('温泉热气',-1930,60)
        await marsh(g,'sub',3);await one('钟楼挂灯',-416,60)
        print('报错',g.errors[:5])
    finally:await bye(g)
asyncio.run(main())
