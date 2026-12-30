# 第一次打开、第二次打开（离线缓存开着）、断网打开。python first.py 网
from ent import *
STAMP="""(()=>{window.__m={};const s=performance.now.bind(performance);const f=()=>{const m=window.__m,ui=document.querySelector('#load'),h=document.querySelector('#s-home');if(ui&&!m.loadtext)m.loadtext=s();if(window.__ev&&!m.script)m.script=s();if(document.querySelector('#khGo')&&h&&getComputedStyle(h).display!=='none'&&!ui&&window.__ev&&!m.home)m.home=s();if(!m.home)setTimeout(f,30)};f()})()"""
async def once(g,name,shots):
    t0=time.time();n0=len(g.srv.log);pics=[]
    async def snap():
        for k in shots:
            d=k-(time.time()-t0)
            if d>0:await asyncio.sleep(d)
            try:pics.append(await g.shot('%s_%05.1fs'%(name,k),70))
            except Exception as e:pass
    sn=asyncio.create_task(snap())
    try:await g.pg.goto(g.srv.base+'index.html',timeout=200000,wait_until='commit')
    except Exception as e:print('打不开',name,repr(e)[:160])
    ok=False
    try:await g.pg.wait_for_function('!!(window.__m&&window.__m.home)',timeout=200000);ok=True
    except Exception as e:print('等首页超时',name,repr(e)[:120])
    t1=time.time()-t0;m=await g.pg.evaluate("()=>({m:window.__m,fcp:(performance.getEntriesByName('first-contentful-paint')[0]||{}).startTime,nav:(e=>e&&[e.responseStart,e.responseEnd,e.domInteractive,e.loadEventEnd,e.transferSize])(performance.getEntriesByType('navigation')[0])})")
    await sn;L=g.srv.log[n0:]
    print('OPEN',J(dict(name=name,home=round(t1,2),marks=m,reqs=[[x[2],round((x[1] or time.time())-t0,2),x[3]] for x in L][:12],kb=round(sum(x[3] for x in L)/1024))),flush=True)
    if pics:sheet(pics,'S_'+name,3,520,q=72)
async def main():
    net=sys.argv[1];eng=sys.argv[2] if len(sys.argv)>2 else 'chrome';shots={'4g':(.8,2,3.5,5),'slow':(2,8,16,24,30),'wifi':(.5,1.5)}[net]
    for thr in ([0,4] if eng=='chrome' else [0]):
        g=PG(engine=eng,sw=True,init=STAMP,wire=NET[net],throttle=thr,storage=None);await g.__aenter__()
        try:
            t='%s_%s_x%d'%(eng,net,thr or 1);await once(g,'first_'+t,shots)
            if eng=='chrome':
                r=None
                for i in range(120):
                    r=await g.pg.evaluate("async()=>{const r=await navigator.serviceWorker.getRegistration();const c=await caches.open('kh05-page');const n=(await c.keys()).length;return [!!(r&&r.active),n,await caches.keys()]}")
                    if r[0] and r[1]:break
                    await asyncio.sleep(1)
                print('缓存好了',r,'又等了',i,'秒  累计流量 KB',round(sum(x[3] for x in g.srv.log)/1024),[ (x[2],x[3]) for x in g.srv.log][:8]);await g.pg.close();await g.page();await once(g,'again_'+t,shots[:3])
                await g.pg.close();await g.page();g.srv.off=True;await once(g,'offline_'+t,shots[:3]);g.srv.off=False
        finally:await bye(g)
asyncio.run(main())
