# 主城和各章：路人、接待员、营地人物的样子，点开对话看是不是同一张脸
from base import *
async def m():
    fac=sys.argv[1];zone='bell' if fac=='seal' else 'sun';g=await lab(w=844,h=390);await g.char('mage' if fac=='seal' else 'warrior',0,'T2',40,fac,'female')
    print(await city(g));await asyncio.sleep(1.5);sh=[]
    ppl=await g.ev("G.pine.nativeArt.people.map(p=>[p.station||p.n||'',Math.round(p.x),Math.round(p.y),p.L.cls,p.L.race])");print(json.dumps(ppl,ensure_ascii=False))
    print(json.dumps(await g.ev("G.units.filter(u=>u.kind==='bot').map(u=>[u.name,u.cls,u.race,u.lv,Object.values(u.gear.eq||{}).slice(0,3).join('/')])"),ensure_ascii=False))
    await cvs(g,"""const P=G.pine.nativeArt.people,B=G.units.filter(u=>u.kind==='bot');const CW=116,H=170,n=12,T=P.length+B.length;const [cv,c]=__cv(CW*n,H*Math.ceil(T/n));P.forEach((u,i)=>{const x=i%n,y=i/n|0;__man(c,CW*(x+.5),H*y+H-20,u.L,2.1,{t:1.2});__tx(c,(u.station||u.n||'路人')+' '+u.L.cls,CW*x+2,H*y+14,'#ffe9b0',12)});B.forEach((u,k)=>{const i=P.length+k,x=i%n,y=i/n|0;__man(c,CW*(x+.5),H*y+H-20,heroLook(u),2.1,{t:1.2});__tx(c,u.name+' '+u.lv+'级',CW*x+2,H*y+14,'#bff',12)});return cv""",'city_'+fac)
    # 走一圈拍四处
    for i,(x,y) in enumerate([(ppl[0][1],ppl[0][2]),(ppl[2][1],ppl[2][2]),(ppl[3][1],ppl[3][2]),(ppl[-1][1],ppl[-1][2])]):
        await put(g,x+60,y+40);await asyncio.sleep(1.6);sh.append(await g.shot('c%d'%i))
    # 点军需官
    st=[p for p in ppl if p[0] in('军需官','货郎')]
    if st:
        await put(g,st[0][1]+20,st[0][2]+46);await asyncio.sleep(1.5);sh.append(await g.shot('c_vendor0'));r=await g.ev("(()=>{const t=HUD.ctxOn;return t?t.s:null})()");print('旁边的按钮',r)
        await g.ev("(()=>{const t=HUD.ctxOn;if(t&&t.fn)t.fn();return SCREEN})()");await asyncio.sleep(1);sh.append(await g.shot('c_vendor1'));print(await g.ev("SCREEN"))
    sheet(sh,'cityshots_'+fac,2,900);print(g.errors[:5]);await bye(g)
asyncio.run(m())
