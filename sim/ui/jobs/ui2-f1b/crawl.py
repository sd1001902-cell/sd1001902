# 爬虫：crawl.py 状态 根,根 宽 高 [引擎] [等级]；SHEET=1 时把图拼成大图省地方
from lib2 import *
async def main():
    a=sys.argv[1:];state,roots,w,h=a[0],a[1].split(','),int(a[2]),int(a[3]);eng=a[4] if len(a)>4 else 'chrome';lv=int(a[5]) if len(a)>5 else (40 if state=='rich' else 1)
    fac=os.environ.get('FAC','seal')
    g=await boot2(state,lv=lv,w=w,h=h,engine=eng,dpr=float(os.environ.get('DPR','1.3')),**({'fac':fac} if state=='rich' else {}))
    tag='%s%d'%('r' if state=='rich' else 'n%d_'%lv,w)+('k' if eng=='webkit' else '')+('s' if fac=='star' else '')
    names=[]
    for r in roots:
        print('######',r,w,h,eng,state,lv,flush=True)
        try:
            P,_=await crawl(g,r,ROOTS[r],tag,maxpages=int(os.environ.get('MP','34')),maxdepth=int(os.environ.get('MD','4')),per=int(os.environ.get('PER','5')),secs=int(os.environ.get('SECS','230')));names+=[p['name'] for p in P if p['scr']!='play']
            for p in P:
                if p['scr']=='play':
                    try:os.remove(os.path.join(OUT,p['name']+'.jpg'))
                    except OSError:pass
        except Exception as e:import traceback;traceback.print_exc()
        sys.stdout.flush()
    await faults(g)
    if os.environ.get('SHEET'):
        n=int(os.environ['SHEET'])
        for i in range(0,len(names),n):sheet(names[i:i+n],'S_%s_%s_%d'%(tag,roots[0],i//n),2,w=720 if w<1000 else 760,q=74)
        for x in names:
            try:os.remove(os.path.join(OUT,x+'.jpg'))
            except OSError:pass
    await bye(g)
asyncio.run(main())
