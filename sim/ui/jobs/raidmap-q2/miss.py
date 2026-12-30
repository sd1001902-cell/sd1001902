# 底图没下到时地图长什么样：一直没有 / 第一次失败 15 秒后再要；以及慢网首次进本多久有图、下了多少。miss.py 团本 none|retry|slow
import sys,os,time
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from rmlib import *
dg=sys.argv[1];mode=sys.argv[2]
async def main():
    g=await boot('mage',0,GEAR[dg],w=844,h=390)
    M=await g.ev("KH_VISTA_MATERIALS['%s']||null"%dg);print('图',len(M or {}))
    names=[];lab=[]
    async def snap(t):
        k='m_%s_%s_%02d'%(dg,mode,len(names));await g.shot(k,86);names.append(k);lab.append(t)
    if mode in('none','retry'):g.missing=['^maps/']
    if mode=='slow':g.net=(250,120)
    n0=len(g.reqs)
    t0=time.time();r=await raid(g,dg,False);print('进本',r,round(time.time()-t0,1))
    await g.ev(LIB)
    Z={'youdu':[(-1590,1160),(-1590,-1210),(-1680,-6050)],'tianqing':[(2250,2050),(870,2050),(-2250,-1162)],'night':[(-6300,960),(-4375,960),(-2625,960),(-875,960)]}[dg]
    if mode=='slow':
        for t in (0,2,4,8,15,30):
            while time.time()-t0<t:await asyncio.sleep(.2)
            await g.ev("__T.frames(2);1");await snap('慢网 250KB/秒 进本后 %d 秒'%t)
        # 走进下一区：第一次看到它要等多久才有真图
        await g.ev(E("__T.clear();return 1"))
        for j,(x,y) in enumerate(Z[1:3]):
            await g.ev(E("khSuspended=true;__T.upto(1);__T.party(%f,%f);__T.cam();__T.quiet();__T.frames(2);return 1"%(x,y)));t1=time.time()
            for t in (.3,1.5,4,8):
                while time.time()-t1<t:await asyncio.sleep(.05)
                await g.ev("__T.cam();__T.frames(2);__T.quiet();1");await snap('慢网 走进第 %d 区 %.1f 秒'%(j+2,t))
        L=await g.ev(E("return performance.getEntriesByType('resource').filter(e=>/maps\\//.test(e.name)).map(e=>[e.name.split('/').pop(),Math.round(e.startTime),Math.round(e.duration),e.transferSize||e.encodedBodySize])"));print('maps 资源',json.dumps(L)[:3000])
    else:
        await g.ev("khSuspended=true;1")
        for x,y in Z:
            await at(g,x,y,solo=False);await snap('图都没下到 (%d,%d)'%(x,y))
        if mode=='retry':
            g.missing=[]
            x,y=Z[-1]
            for t in (5,16,18):
                await g.ev(E("NOW+=%d;__T.frames(3);return NOW"%t));await asyncio.sleep(1.2);await g.ev("__T.frames(8);1");await snap('网恢复，过 %d 秒后'%t)
    req=[q for q in g.reqs[n0:]];ok=[q for q in req if q[2]==200]
    print('进本以后的请求',len(req),'下到',len(ok),'共 KB',round(sum(q[1] for q in ok)/1024),'其中 maps KB',round(sum(q[1] for q in ok if q[0].startswith('maps/'))/1024),'最大几张',json.dumps(sorted([[round(q[1]/1024),q[0]] for q in ok],reverse=True)[:8]))
    print(json.dumps(dict(dg=dg,mode=mode,err=g.errors[:4],faults=await g.ev("khFaults().slice(0,3).map(r=>r.text.slice(0,300))")),ensure_ascii=False))
    for i in range(0,len(names),6):sheet(names[i:i+6],'M_%s_%s_%d'%(dg,mode,i//6),2,820,lab[i:i+6],80)
    await bye(g)
asyncio.run(main())
