# 每个路人：近处看一眼，点一下有没有反应
from f2 import *
async def main():
    g=await boot('mage',0,'T1',20)
    try:
        await g.ev(SET);await marsh(g,'village');await settle(g);await g.ev(E("QL.state.main=19;return 1"));await marsh(g,'village');S=[];L=[]
        ns=await g.ev("G.npcs.map(n=>({n:n.n,x:n.x,y:n.y,home:n.home,w:QGeo.water(n.x,n.y),mark:n.mark}))");print(len(ns),json.dumps(ns,ensure_ascii=False))
        for i,n in enumerate(ns):
            await put(g,n['x']-58,n['y']+34);await cam(g,n['x'],n['y']-20);await settle(g,15,.7)
            a=await g.ev(E("QL.status();return [HUD.ctxOn&&HUD.ctxOn.s||'',SCREEN]"))
            f=await g.ev(E("const a=W2S(%f,%f),s=CSSH/LH;return [a[0]*s,a[1]*s]"%(n['x'],n['y'])));X=max(0,min(g.w-300,f[0]-150));Y=max(0,min(g.h-230,f[1]-140));S.append(await g.shot('t/n%d'%i,88,{'x':X,'y':Y,'width':300,'height':230}))
            await g.ev(E("const a=W2S(%f,%f);__pt('down',5,a[0],a[1]-24);__pt('up',5,a[0],a[1]-24);return 1"%(n['x'],n['y'])));await asyncio.sleep(.35);b=await g.ev(E("return [SCREEN,HUD.ctxOn&&HUD.ctxOn.s||'',G.player.target||0,FX.toast&&FX.toast.txt||'']"))
            if b[0]!='play':await g.ev(E("QL.close();return 1"))
            L.append(n['n']+' 键:'+(a[0] or '无'));print(n['n'],n['home'],'靠近时按钮',a[0] or '无','点人以后',b)
        for k in range(0,len(S),15):sheet(S[k:k+15],'路人%d'%k,5,380,L[k:k+15],84)
        print('报错',g.errors[:5]);os.system('rm -rf '+os.path.join(OUT,'t'))
    finally:await bye(g)
asyncio.run(main())
