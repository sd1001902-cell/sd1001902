# 浅水、深水、潜水、滑翔、化身：六职业
from base import *
from PIL import Image
SC="(()=>{const P=G.player,[x,y]=W2S(P.x,P.y),k=CSSH/LH;return [x*k,y*k,VIEW.z,PXS]})()"
async def crop(g,name,w=190,h=170,up=120,dy=0):
    r=await g.ev(SC)
    if not isinstance(r,list):print('crop',r);return None
    x0=max(0,min(g.w-w,r[0]-w/2));y0=max(0,min(g.h-h,r[1]-up+dy));return await g.shot(name,clip={'x':x0,'y':y0,'width':w,'height':h})
async def m():
    what=sys.argv[1];sel=sys.argv[2].split(',');gear=sys.argv[3]
    g=await lab(w=844,h=390);rows=[]
    async def film(nm,n,step,each=None,**k):
        ps=[]
        for i in range(n):
            if each:await g.ev(each)
            await g.ev("__fr(%d)"%step);ps.append(await crop(g,'t%02d'%i,**k))
        ims=[Image.open(p).convert('RGB').resize((190,170)) for p in ps if p];s=Image.new('RGB',(192*len(ims),172))
        for i,im in enumerate(ims):s.paste(im,(192*i,0))
        d=ImageDraw.Draw(s);d.text((4,2),nm,font=font(17),fill='#ffe08a',stroke_width=2,stroke_fill='#000');p=os.path.join(OUT,'f%02d.jpg'%len(rows));s.save(p,quality=88);rows.append(p)
        for p in ps:
            try:os.remove(p)
            except Exception:pass
    for j,cls in enumerate(sel):
        d=''
        if '+' in cls:cls,d=cls.split('+')
        await g.ev("window.__clkOff&&window.__clkOff();window.__ck=0;1")
        if j:await g.ev("G=null;uiShow('');1")
        await g.char(cls,0,gear,40,'seal','female' if j%2 or d=='4' else 'male')
        if d:print(await g.ev("(()=>{SAVE.khDresses={1:1,2:1,3:1,4:1};khPeach.load();return khDressWear(CH,%s)})()"%d));await asyncio.sleep(1.5)
        if what=='water':
            await marsh(g,'reed');await hud(g,False)
            # 找最近的浅水和深水
            r=await g.ev("(()=>{const P=G.player,o={};for(let r=40;r<3000&&(!o.a||!o.b);r+=30)for(let k=0;k<24;k++){const a=k*Math.PI/12,x=P.x+Math.cos(a)*r,y=P.y+Math.sin(a)*r,w=QGeo.water(x,y);if(w===1&&!o.a&&QGeo.water(x+20,y)===1&&QGeo.water(x-20,y)===1)o.a=[x,y];if(w===2&&!o.b&&QGeo.water(x+70,y)===2&&QGeo.water(x-70,y)===2)o.b=[x,y]}return o})()");print(cls,r)
            for key,n in (('a','浅水'),('b','深水')):
                if not r.get(key):continue
                await put(g,*r[key]);await asyncio.sleep(1.2);await g.ev(CLOCK);await g.ev("__fr(3)")
                await film(cls+(d and ' 时装'+d)+' '+n+' 停/游',7,6,each=None)
                await film(cls+(d and ' 时装'+d)+' '+n+' 游',7,5,each="G.input.mx=1")
                await g.ev("G.input.mx=0;__fr(4);__clkOff();window.__ck=0;1")
        if what=='dive':
            await marsh(g,'sub',0);await hud(g,False);await asyncio.sleep(1);await g.ev(CLOCK);await g.ev("__fr(3)")
            await film(cls+(d and ' 时装'+d)+' 潜水 停',7,7);await film(cls+(d and ' 时装'+d)+' 潜水 游',7,5,each="G.input.mx=1");await g.ev("G.input.mx=0;__fr(4)")
            await film(cls+(d and ' 时装'+d)+' 潜水 往左上',7,5,each="G.input.mx=-.8;G.input.my=-.6");await g.ev("G.input.mx=G.input.my=0;__fr(4);__clkOff();window.__ck=0;1")
        if what=='glide':
            await ridge(g,'youshan','s04');await hud(g,False);await asyncio.sleep(.8)
            print(cls,await g.ev("(()=>{const [x,y]=Ridge.Flight.pads.s04,q=Ridge.QXY('s04',x,y);G.player.x=G.player.px=q.x;G.player.y=G.player.py=q.y;return Ridge.Flight.start('s04')})()"))
            await g.ev(CLOCK);await film(cls+(d and ' 时装'+d)+' 滑翔',7,14,w=230,h=210,up=190);await film(cls+' 滑翔 往左',7,10,each="G.input.mx=-1",w=230,h=210,up=190)
            await g.ev("G.input.mx=0;Ridge.Flight.cancel();__clkOff();window.__ck=0;1")
        if what=='beast':
            await ridge(g,'zhuolu','g03');await hud(g,False);await asyncio.sleep(.8);await g.ev(CLOCK)
            await film('变身前',7,5)
            for f,n in (('rhino','巨犀'),('tiger','猛虎'),('ape','巨猿')):
                print(n,await g.ev("(()=>{Ridge.Beast.leave();return Ridge.Beast.enter('%s')})()"%f));await film(n+' 站',7,8);await film(n+' 走',7,5,each="G.input.mx=1");await g.ev("G.input.mx=0;__fr(4);1")
                print(await g.ev("Ridge.Beast.press(0)"));await film(n+' 普攻',7,4);await g.ev("__fr(90);1");print(await g.ev("Ridge.Beast.press(1)"));await film(n+' 招牌',7,5);await g.ev("__fr(90);1")
            await g.ev("Ridge.Beast.leave();__fr(20);__clkOff();window.__ck=0;1")
    for k in range(0,len(rows),10):print(sheet(rows[k:k+10],'%s_%d'%(what,k//10),1,1344))
    for q in rows:
        try:os.remove(q)
        except Exception:pass
    print(g.errors[:5]);await bye(g)
asyncio.run(m())
