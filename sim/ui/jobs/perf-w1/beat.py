# 首次打开后主线程有没有长时间卡住：每 50 毫秒打一次点。python beat.py 引擎 降速
from ent import *
B="""(()=>{const L=window.__b=[];let p=performance.now();setInterval(()=>{const n=performance.now();if(n-p>180)L.push([Math.round(p),Math.round(n-p)]);p=n},50)})()"""
async def main():
    eng=sys.argv[1];thr=int(sys.argv[2]) if len(sys.argv)>2 else 0
    for i in range(2):
        g=PG(engine=eng,init=B,throttle=thr);await g.__aenter__()
        try:
            t=time.time();await g.pg.goto(g.srv.base+'index.html',timeout=200000);await g.pg.wait_for_function('!!window.__ev',timeout=200000);a=time.time()-t;await asyncio.sleep(9)
            n=await g.pg.evaluate("()=>{const e=performance.getEntriesByType('navigation')[0];return [window.__b,[e.responseEnd,e.domInteractive,e.loadEventStart,e.loadEventEnd].map(Math.round),(performance.getEntriesByName('first-contentful-paint')[0]||{}).startTime]}")
            print('BEAT',J(dict(eng=eng,thr=thr,ready=round(a,2),stalls=n[0],nav=n[1],fcp=n[2])),flush=True)
            await g.ev(QUIET);r=await g.char('mage',0,'T3',40,'seal','male');await g.pg.evaluate("()=>{window.__b.length=0}");t=time.time();await city(g);print('进城',round(time.time()-t,2),await g.pg.evaluate("()=>window.__b"),flush=True)
        finally:await bye(g)
asyncio.run(main())
