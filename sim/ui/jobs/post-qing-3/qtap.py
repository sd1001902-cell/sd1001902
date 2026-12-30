import sys
from kh import *
async def main():
    g=await boot('warrior',0,'T0',19,w=844,h=390,dpr=1)
    try:
        await marsh(g,'altar')
        await g.ev(E("window.__log=[];for(const t of ['pointerdown','pointerup','pointercancel','touchstart','touchend','touchcancel','click','contextmenu'])document.addEventListener(t,e=>__log.push(t+':'+(e.target.id||e.target.className||e.target.tagName)+'@'+Math.round(performance.now())%100000),true);const p=popup;popup=(...a)=>{__log.push('POP '+a[0]+'@'+Math.round(performance.now())%100000);return p(...a)};const f=QFerry.enter;QFerry.enter=()=>{__log.push('ENTER')};CH.posts.qing={i:4,w:0,on:1,n:{}};QL.status();return 1"));await asyncio.sleep(1)
        for how in ['door','row','door','row','door','row','door','row','door','row']:
            await g.ev(E("__log.length=0;return 1"))
            if how=='door':await g.ev(E("QPosts.door();return 1"))
            else:
                r=await g.ev("(()=>{const b=HUD.trackBox[1],k=CSSH/LH;return [(LW-SAFE.r-60)*k,(b.y0+b.y1)/2*k]})()");await g.tap(r[0],r[1])
            await wait(g,"SCREEN==='pop'?1:0",15);await g.pg.locator('#pbtns .big').tap();await asyncio.sleep(1.2)
            print(how,await g.ev("[SCREEN,__log]"),flush=True)
            await g.ev(E("uiShow('');PAUSED=false;return 1"));await asyncio.sleep(.6)
        print(g.errors)
    finally:await bye(g)
asyncio.run(main())
