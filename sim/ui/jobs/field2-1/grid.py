# 藏界面、固定镜头，按格子拍满全图。参数：land|sub 从第几格 到第几格
from f2 import *
async def main():
    kind,a,b=sys.argv[1],int(sys.argv[2]),int(sys.argv[3])
    if kind=='land':C=[(-3330+951.43*i,-3716+675.6*j) for j in range(12) for i in range(8)]
    else:C=[(-3147+943.5*i,-1248+713*j) for j in range(4) for i in range(5)]
    g=await boot('mage',0,'T1',20)
    try:
        await g.ev(SET);r=await (marsh(g,'sub',2) if kind=='sub' else marsh(g,'bridge'));print('进图',r)
        await g.ev(E("PAUSED=true;return SCREEN"));await hud(g,False);S=[];L=[];k0=a
        for k in range(a,min(b,len(C))):
            x,y=C[k];await cam(g,x,y);p=await stand(g,x,y);ok=await settle(g);n='%s%03d'%(kind,k);S.append(await g.shot('t/'+n,84));L.append('%s #%d  x%d y%d'%(kind,k,x,y));print(n,round(x),round(y),'人站',p,'图齐',ok)
            if len(S)==4 or k==min(b,len(C))-1:cells(S,L,'%s_%03d'%(kind,k0),2,1000,80);[os.remove(q) for q in S];S=[];L=[];k0=k+1
        print('报错',g.errors[:5],'图块失败',await g.ev("window.__fail"))
    finally:await bye(g)
asyncio.run(main())
