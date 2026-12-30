# 第一次打开后台又下了一遍网页：fix=1 时让安装那一步先用浏览器刚下好的那份。python dupfix.py fix
from ent import *
async def main():
    fix=sys.argv[1]=='1';g=PG(sw=True,wire=(1250,50));await g.__aenter__()
    try:
        if fix:
            s=open(ROOT+'/sw.js',encoding='utf8').read();a="async function fresh(c,expected,before) {";b="const r = await fetch(INDEX, { cache: 'no-store' });";c="await fresh(await caches.open(PAGE),V);"
            assert a in s and b in s and c in s;s=s.replace(a,"async function fresh(c,expected,before,mode='no-store') {").replace(b,"const r = await fetch(INDEX, { cache: mode });").replace(c,"const pg=await caches.open(PAGE);await fresh(pg,V,undefined,'force-cache').catch(()=>fresh(pg,V));");g.srv.over['sw.js']=s.encode()
        t0=time.time();await g.open()
        for i in range(60):
            r=await g.pg.evaluate("async()=>{const r=await navigator.serviceWorker.getRegistration();const c=await caches.open('kh05-page');return !!(r&&r.active)&&(await c.keys()).length>0}")
            if r:break
            await asyncio.sleep(.5)
        L=[x for x in g.srv.log if x[2] in('','index.html')];print('DUP',J(dict(fix=fix,downloads=[[round(x[0]-t0,1),round((x[1] or 0)-t0,1),round(x[3]/1024)] for x in L],total=round(sum(x[3] for x in g.srv.log)/1024),cached=r,ver=await g.ev('khVer()'))),flush=True)
        await g.pg.close();await g.page();g.srv.off=True;t=time.time();await g.open();print('断网再开',round(time.time()-t,1),'秒',await g.ev('[khVer(),SCREEN]'))
    finally:await bye(g)
asyncio.run(main())
