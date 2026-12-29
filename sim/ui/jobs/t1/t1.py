from kh import *
async def m():
  eng=sys.argv[1];t=time.time();g=await boot('mage',0,'T2',engine=eng);print('开好',round(time.time()-t,1),'秒',await city(g),await g.ev("navigator.userAgent"));await asyncio.sleep(2);await g.shot('city')
  print(await keystone(g,'xiong',8));await asyncio.sleep(1.5);await g.shot('ks')
  n=await g.ev("(()=>{window.__n=0;const t=performance.now();const f=()=>{window.__n++;if(performance.now()-t<4000)requestAnimationFrame(f)};requestAnimationFrame(f);return 1})()");await asyncio.sleep(4.5);print('每秒帧数',(await g.ev('window.__n'))/4)
  print(g.errors[:3],len(g.reqs),round(time.time()-t,1));await bye(g)
asyncio.run(m())
