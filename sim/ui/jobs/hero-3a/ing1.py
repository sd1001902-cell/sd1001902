# 换装立刻变样吗：八个部位逐件换上、逐件脱下、幻化、染色、时装，都看主角画面和头像是不是马上跟着变
from base import *
SC="(()=>{const P=G.player,[x,y]=W2S(P.x,P.y),k=CSSH/LH;return [x*k,y*k,VIEW.z,PXS]})()"
async def crop(g,name,w=190,h=200,up=150):
    r=await g.ev(SC)
    if not isinstance(r,list):print('crop',r);return None
    x0=max(0,min(g.w-w,r[0]-w/2));y0=max(0,min(g.h-h,r[1]-up));return await g.shot(name,clip={'x':x0,'y':y0,'width':w,'height':h})
async def m():
    cls=sys.argv[1];sex=sys.argv[2]
    g=await lab(w=844,h=390);await g.char(cls,0,'T1',40,'seal',sex)
    print('进城',await city(g));await asyncio.sleep(1.2);await hud(g,False)
    sh=[];lb=[]
    async def snap(n):
        await asyncio.sleep(.25);p=await crop(g,'%s_%02d'%(cls,len(sh)));sh.append(p);lb.append(n)
    await g.ev("window.__h=()=>{const a=__px(heroLook(G.player),2.6,{t:1.2}),b=__px(heroLook(CH),2.6,{t:1.2});const f=d=>{let h=0;for(let i=0;i<d.length;i+=5)h=(h*31+d[i])|0;return h};return [f(a),f(b)]}")
    await snap('T1 原样');h0=await g.ev("__h()");log=[]
    slots=await g.ev("KH_VANITY_SLOTS")
    await g.ev("(()=>{const o=__of('T3',%s,0);window.__t3=o.eq;CH.bag=KH_VANITY_SLOTS.map(s=>o.eq[s]);return 1})()"%J(cls))
    for s in slots:
        r=await g.ev("(()=>{const id=__t3[%s],i=CH.bag.indexOf(id);const ok=equip(CH,i,%s);syncHero();return [ok,CH.eq[%s]===id]})()"%(J(s),J(s),J(s)))
        h=await g.ev("__h()");log.append([s,'穿上',r,h[0]!=h0[0],h[0]==h[1]]);h0=h;await snap('换上 '+s)
    for s in slots:
        r=await g.ev("(()=>{const ok=khUnequip(CH,%s);syncHero();return [ok,CH.eq[%s]||null]})()"%(J(s),J(s)))
        h=await g.ev("__h()");log.append([s,'脱下',r,h[0]!=h0[0],h[0]==h[1]]);h0=h;await snap('脱下 '+s)
    print(json.dumps(log,ensure_ascii=False))
    # 光着身子：头像、立绘
    await g.ev("openMenu('char')");await asyncio.sleep(.7);await g.shot(cls+'_naked')
    await g.ev("(()=>{uiShow('');CH.eq={...__of('T3',%s,0).eq};CH.khDawn=1;SAVE.khDresses={1:1,2:1,3:1,4:1};syncHero();return 1})()"%J(cls));await snap('穿回 T3');h0=await g.ev("__h()")
    for nm,js in (('染朱砂',"CH.vanity=Object.fromEntries(KH_VANITY_SLOTS.map(s=>[s,{dye:'ember'}]))"),('还原',"delete CH.vanity"),('幻化成 T1 胸甲',"CH.khFinds={['set1_%s_chest']:{time:1}};CH.vanity={chest:{id:'set1_%s_chest'}}"%(cls,cls)),('青篁行客',"khDressWear(CH,1)"),('赤帝余烬',"khDressWear(CH,2)"),('星河司命',"khDressWear(CH,3)"),('脱下时装',"khDressWear(CH,0)")):
        r=await g.ev("(()=>{%s;syncHero();return 1})()"%js);h=await g.ev("__h()");log=[nm,r,h[0]!=h0[0],h[0]==h[1]];print(json.dumps(log,ensure_ascii=False));h0=h;await snap(nm)
    sheet(sh,'eq_'+cls,8,230,lb)
    for p in sh:
        try:os.remove(p)
        except Exception:pass
    print(g.errors[:5]);await bye(g)
asyncio.run(m())
