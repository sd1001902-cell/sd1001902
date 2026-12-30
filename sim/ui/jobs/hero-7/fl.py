from base import *
from PIL import Image
SC="(()=>{const P=G.player,[x,y]=W2S(P.x,P.y),k=CSSH/LH;return [x*k,y*k,VIEW.z,PXS]})()"
ROWS=[]
async def crop(g,name,w=170,h=170,up=128,at=None):
    r=await g.ev(at or SC)
    if not isinstance(r,list):print('crop',r);return None
    x0=max(0,min(g.w-w,r[0]-w/2));y0=max(0,min(g.h-h,r[1]-up));return await g.shot(name,clip={'x':x0,'y':y0,'width':w,'height':h})
async def joy(g,dx=0,dy=0):
    """按住摇杆往 (dx,dy)；(0,0) 松手"""
    if dx or dy:return await g.ev("(()=>{const J=HUD.joy;if(!window.__jd){__pt('down',9,J.x,J.y);window.__jd=1}__pt('move',9,J.x+%f,J.y+%f);return [JOY.on,JOY.kx,JOY.ky]})()"%(dx*44,dy*44))
    return await g.ev("(()=>{const J=HUD.joy;if(window.__jd){__pt('up',9,J.x,J.y);window.__jd=0}return 1})()")
async def film(g,nm,n,step,each=None,w=170,h=170,up=128,at=None):
    ps=[]
    for i in range(n):
        if each:await g.ev(each)
        await g.ev("__fr(%d)"%step);ps.append(await crop(g,'t%02d'%i,w,h,up,at))
    ims=[Image.open(p).convert('RGB').resize((w,h)) for p in ps if p]
    if not ims:return
    s=Image.new('RGB',((w+2)*len(ims),h+2))
    for i,im in enumerate(ims):s.paste(im,((w+2)*i,0))
    d=ImageDraw.Draw(s);d.text((4,2),nm,font=font(17),fill='#ffe08a',stroke_width=2,stroke_fill='#000');p=os.path.join(OUT,'f%02d.jpg'%len(ROWS));s.save(p,quality=88);ROWS.append(p)
    for p in ps:
        try:os.remove(p)
        except Exception:pass
def flush(name,per=9,w=1360):
    for k in range(0,len(ROWS),per):print(sheet(ROWS[k:k+per],'%s_%d'%(name,k//per),1,w,labels=['']*per))
    for q in ROWS:
        try:os.remove(q)
        except Exception:pass
    ROWS.clear()
async def faults(g):print('错误',g.errors[:5],await g.ev("(()=>{try{return khFaults().map(r=>[r.where,r.n,r.text.slice(0,200)])}catch(e){return []}})()"))
