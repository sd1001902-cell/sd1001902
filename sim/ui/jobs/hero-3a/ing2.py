# 每个职业在真场景里的一套动作：站、走、跑、上马、六个键出招、受击、倒下；用假时钟逐帧推
from base import *
from PIL import Image
SC="(()=>{const P=G.player,[x,y]=W2S(P.x,P.y),k=CSSH/LH;return [x*k,y*k,VIEW.z,PXS]})()"
async def crop(g,name,w=170,h=170,up=128):
    r=await g.ev(SC)
    if not isinstance(r,list):print('crop',r);return None
    x0=max(0,min(g.w-w,r[0]-w/2));y0=max(0,min(g.h-h,r[1]-up));return await g.shot(name,clip={'x':x0,'y':y0,'width':w,'height':h})
async def m():
    cls=sys.argv[1];sex=sys.argv[2];gear=sys.argv[3]
    g=await lab(w=844,h=390);await g.char(cls,int(sys.argv[4]) if len(sys.argv)>4 else 0,gear,40,'seal',sex)
    await g.ev("(()=>{CH.mounts={horse:{time:1}};CH.khSaddle='horse';return 1})()")
    print(await south(g,'waste',1010,880));await asyncio.sleep(1.5);await hud(g,False);await g.ev(CLOCK);await g.ev(TOUCH);await g.ev("__fr(3)")
    rows=[]
    async def film(nm,n,step,pre=None,each=None):
        if pre:print(nm,await g.ev(pre))
        ps=[]
        for i in range(n):
            if each:await g.ev(each)
            await g.ev("__fr(%d)"%step);ps.append(await crop(g,'t_%s_%02d'%(cls,i)))
        ims=[Image.open(p).convert('RGB').resize((170,170)) for p in ps if p];s=Image.new('RGB',(172*len(ims),172))
        for i,im in enumerate(ims):s.paste(im,(172*i,0))
        d=ImageDraw.Draw(s);d.text((4,2),nm,font=font(17),fill='#ffe08a',stroke_width=2,stroke_fill='#000');p=os.path.join(OUT,'f_%s_%02d.jpg'%(cls,len(rows)));s.save(p,quality=88);rows.append(p)
        for p in ps:
            try:os.remove(p)
            except Exception:pass
    print(await g.ev("[VIEW.z,PXS,G.units.filter(u=>u.team===1).length]"))
    await film('站着',8,12)
    await film('轻推走',8,4,"(()=>{G.input.mx=.4;G.input.my=0;return G.player.spd})()",each="G.input.mx=.4")
    await film('深推跑',8,3,"(()=>{G.input.mx=1;return 1})()",each="G.input.mx=1")
    await g.ev("G.input.mx=0;__fr(10)")
    # 站木桩：放一只打不死的怪在右边
    r=await g.ev("(()=>{const P=G.player;let e=G.units.filter(u=>u.team===1&&u.alive).sort((a,b)=>Math.hypot(a.x-P.x,a.y-P.y)-Math.hypot(b.x-P.x,b.y-P.y))[0];if(!e)return 'no mob';for(const u of G.units)if(u.team===1&&u!==e){u.x=u.px=P.x+4000;u.y=u.py=P.y}e.hpMax=e.hp=9e8;e.dmg=0;e.x=e.px=P.x+(CLS[P.cls].rng?170:46);e.y=e.py=P.y;P.target=P.pick=e.id;P.face=0;window.__e=e.id;return [e.mob,Math.round(e.x-P.x)]})()");print('木桩',r)
    bar=await g.ev("CH.bar.slice(0,7).map(i=>[i,SK[i]&&SK[i].n])");print('技能栏',bar)
    for i in range(6):
        await g.ev("(()=>{const P=G.player,e=G.byId[__e];P.res=P.resMax;P.hp=P.hpMax;e.hp=e.hpMax;for(const k in P.cd||{})P.cd[k]=0;P.gcd=0;e.x=e.px=P.x+(CLS[P.cls].rng?170:46);e.y=e.py=P.y;P.target=e.id;P.face=0;return 1})()");await g.ev("__fr(30)")
        await g.ev("(()=>{const P=G.player;P.res=P.resMax;for(const k in P.cd||{})P.cd[k]=0;P.gcd=0;return 1})()")
        await film(str((bar[i] or ['',''])[1]),8,6,"(()=>{const b=HUD.btn[%d];__pt('down',5,b.x,b.y);__fr(1);__pt('up',5,b.x,b.y);return 1})()"%i)
        await g.ev("__fr(40)")
    await film('受击',8,3,"(()=>{const P=G.player;P.hp=P.hpMax;dealDmg(G,G.byId[__e],P,300,{phys:1,melee:1});return P.hp})()")
    await film('倒下',8,5,"(()=>{const P=G.player;P.hp=1;dealDmg(G,G.byId[__e],P,99999,{phys:1});return P.alive})()")
    p=sheet(rows,'act_'+cls,1,1376);print(p)
    for q in rows:
        try:os.remove(q)
        except Exception:pass
    print(g.errors[:5]);await bye(g)
asyncio.run(m())
