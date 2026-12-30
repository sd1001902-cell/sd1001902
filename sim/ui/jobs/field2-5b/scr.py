# 不同屏幕、不同内核看几处；参数：宽 高 dpr 内核
from f2 import *
async def main():
    w,h,d,eng=int(sys.argv[1]),int(sys.argv[2]),float(sys.argv[3]),sys.argv[4];g=await boot('hunter',0,'T1',20,'star','female',w=w,h=h,dpr=d,engine=eng)
    try:
        await g.ev(SET);S=[];L=[]
        for id in ('village','gate','reed','altar','shoal','pool'):
            await marsh(g,id);await settle(g);await asyncio.sleep(.6);S.append(await g.shot('t/'+id,88));L.append(id)
        for i in (2,3):await marsh(g,'sub',i);await settle(g);await asyncio.sleep(.6);S.append(await g.shot('t/sub%d'%i,88));L.append('sub%d'%i)
        i=await g.ev("[LW,LH,PXS,VIEW.z,CV.width,CV.height,khSampleDpr()]");print(i)
        for k in range(0,len(S),4):cells(S[k:k+4],L[k:k+4],'屏%dx%d_%s_%d'%(w,h,eng,k),2,1000,84)
        # 原生像素裁一块看清晰度
        im=Image.open(S[0]);im.crop((im.width//2-500,im.height//2-300,im.width//2+500,im.height//2+300)).save(os.path.join(OUT,'原生_%dx%d_%s_村.jpg'%(w,h,eng)),quality=90);im=Image.open(S[6]);im.crop((im.width//2-500,im.height//2-300,im.width//2+500,im.height//2+300)).save(os.path.join(OUT,'原生_%dx%d_%s_旧街.jpg'%(w,h,eng)),quality=90)
        print('报错',g.errors[:5],await g.ev("khFaults().map(r=>[r.where,r.n,r.text.slice(0,200)])"),await g.ev("window.__fail"));os.system('rm -rf '+os.path.join(OUT,'t'))
    finally:await bye(g)
asyncio.run(main())
