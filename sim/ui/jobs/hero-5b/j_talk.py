# 主城接待员、各章有名有姓的人：站着什么样，点开以后头像什么样
from fl import *
async def m():
    fac=sys.argv[1];g=await lab(w=844,h=390);await g.char('paladin' if fac=='seal' else 'mage',0,'T2',40,fac,'male' if fac=='seal' else 'female');sh=[]
    await g.ev("CH.qd.q11=1;CH.gold=9999;1");print('进城',await city(g));await asyncio.sleep(1)
    st=await g.ev("G.pine.nativeArt.people.filter(p=>p.station).map(p=>[p.station,Math.round(p.x),Math.round(p.y),p.L.cls])");print(json.dumps(st,ensure_ascii=False))
    for n,x,y,c in st:
        if not await g.ev("!!G&&!!G.pine"):await city(g);await asyncio.sleep(1)
        await put(g,x+16,y+44);await asyncio.sleep(1.2);sh.append(await g.shot('k_%s_1'%n));b=await g.ev("HUD.ctxOn?HUD.ctxOn.s:null")
        await g.ev("(()=>{const t=HUD.ctxOn;if(t&&t.fn)t.fn();return SCREEN})()");await asyncio.sleep(1.2);sh.append(await g.shot('k_%s_2'%n));print(n,b,await g.ev("[SCREEN,!!G]"))
        await g.ev("(()=>{try{closeNpc()}catch(e){}return 1})()") if n in('军需官','货郎') else await g.ev("G=null;1")
    sheet(sh,'talk_'+fac,2,900);await faults(g);await bye(g)
asyncio.run(m())
