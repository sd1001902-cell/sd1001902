# 爬虫：crawl.py 状态 根,根 宽 高 [引擎] [等级]
from lib2 import *
async def main():
    a=sys.argv[1:];state,roots,w,h=a[0],a[1].split(','),int(a[2]),int(a[3]);eng=a[4] if len(a)>4 else 'chrome';lv=int(a[5]) if len(a)>5 else (40 if state=='rich' else 1)
    g=await boot2(state,lv=lv,w=w,h=h,engine=eng,dpr=1.5 if w<1000 else 1.2)
    for r in roots:
        print('######',r,w,h,eng,state,lv,flush=True)
        try:await crawl(g,r,ROOTS[r],'%s%d'%('r' if state=='rich' else 'n',w)+('k' if eng=='webkit' else ''),maxpages=int(os.environ.get('MP','34')),per=int(os.environ.get('PER','5')),secs=int(os.environ.get('SECS','230')))
        except Exception as e:import traceback;traceback.print_exc()
        sys.stdout.flush()
    await bye(g)
asyncio.run(main())
