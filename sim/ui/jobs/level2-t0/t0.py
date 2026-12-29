from l2 import *
async def m():
    g=await start('warrior','seal',20,1)
    print(await g.ev(E("window.__r=0;Ridge.QL.enter('youshan').then(x=>window.__r=x?1:2);return 1")));print(await wait(g,"window.__r",60))
    t=time.time();s=await ff(g,60);print(J(s));print('60 帧',time.time()-t)
    print(J(await bt(g)));await pic(g,'enter');t=time.time();s=await ff(g,3600);print('3600 帧用时',round(time.time()-t,2),J(s))
    await tapk(g,'track');s=await ff(g,6);print(J(s));await pic(g,'track')
    s=await until(g,"!s.road||s.locked",6000);print(J(s));await pic(g,'arrive');print(say(await took(g)))
    await tapk(g,'ctx');await asyncio.sleep(.2);print(await st(g));await pic(g,'talk',n=0);print(await text(g,'#s-ql p'),await dom(g,'#answer'));s=await ff(g,6);print(J(s));await pic(g,'after')
    print(g.errors[:5]);flush(g,'t0');await bye(g)
asyncio.run(m())
