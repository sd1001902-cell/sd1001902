# 外观总表：一个职业一张：档位 × 阵营男女
from base import *
async def m():
    cls=sys.argv[1]
    g=await lab()
    A=[('new','1级 新手'),('L10','10级 绿装'),('L20','20级 绿装'),('L30','30级 绿装'),('L40','40级 绿装'),('B40','40级 蓝装'),('T0','五人本 T0')]
    B=[('T1','T1 普通'),('T2','T2 普通'),('T3','T3 普通'),('H3','T3 英雄'),('OR','T3＋双橙'),('D1','青篁行客'),('D2','赤帝余烬'),('D3','星河司命')]
    for nm,S in (('a',A),('b',B)):
        p=await cvs(g,"""const S=%s,cls=%s,W=1400/S.length,H=232;const [cv,c]=__cv(1400,H*4);const R=[['seal','male','封星男'],['seal','female','封星女'],['star','male','逐星男'],['star','female','逐星女']];
        R.forEach(([fac,sex,rn],j)=>{c.fillStyle=j%%2?'#59614e':'#646c58';c.fillRect(0,j*H,1400,H);S.forEach(([k,n],i)=>{try{__man(c,W*(i+.5)-6,H*j+H-26,__L(cls,sex,fac,k),3.05,{t:1.2})}catch(e){__tx(c,String(e).slice(0,40),W*i+4,H*j+60,'#f66',12)};if(j===0)__tx(c,n,W*i+4,18,'#ffe9b0',15)});__tx(c,rn,4,H*j+H-6,'#bff',14)});return cv"""%(J(S),J(cls)),'look_%s_%s'%(cls,nm))
        print(p and os.path.basename(p))
    # 战斗大小
    print(g.errors[:3]);await bye(g)
asyncio.run(m())
