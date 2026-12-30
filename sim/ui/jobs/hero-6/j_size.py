# 不同屏幕：人有多高、清不清楚（按真实像素裁，不缩放）
from fl import *
async def m():
    out=[]
    for w,h,d in ((667,375,2),(844,390,3),(932,430,3),(1180,820,2)):
        g=await lab(w=w,h=h,dpr=d);await g.char('mage',0,'T3',40,'seal','female');await g.ev("CH.qd.q11=1;1");await five(g,'xiong');await asyncio.sleep(1.5)
        r=await g.ev(SC);p=await g.shot('s%d'%w);im=Image.open(p);x,y=r[0]*d,r[1]*d;c=im.crop((int(x-170),int(y-250),int(x+170),int(y+50)));c.save(os.path.join(OUT,'c%d.jpg'%w),quality=92);out.append(os.path.join(OUT,'c%d.jpg'%w))
        print(w,h,d,'镜头',r[2],'画布倍率',r[3],'人高(屏幕点)',await g.ev("Math.round(86*VIEW.z*CSSH/LH)"),'占屏高%',await g.ev("Math.round(100*86*VIEW.z/LH)"));await bye(g)
    s=Image.new('RGB',(344*4,304));
    for i,p in enumerate(out):s.paste(Image.open(p),(344*i,0))
    s.save(os.path.join(OUT,'clear.jpg'),quality=92)
asyncio.run(m())
