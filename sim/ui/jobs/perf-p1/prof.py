# 找出慢在哪个函数：python prof.py 场景,场景 。用浏览器自带的采样器跑 360 帧
from scn import *
def agg(p,lines):
    N={n['id']:n for n in p['nodes']};par={}
    for n in p['nodes']:
        for c in n.get('children',[]):par[c]=n['id']
    self_={};dt=p['timeDeltas'];tot=sum(dt)
    for s,d in zip(p['samples'],dt):self_[s]=self_.get(s,0)+d
    F={};I={}
    def key(n):
        c=n['callFrame'];return (c['functionName'] or '(匿名)',c['lineNumber']+1 if c['url'] else 0)
    for i,t in self_.items():
        k=key(N[i]);F[k]=F.get(k,0)+t;seen=set();j=i
        while j in N:
            q=key(N[j])
            if q not in seen:I[q]=I.get(q,0)+t;seen.add(q)
            if j not in par:break
            j=par[j]
    return tot,F,I
async def main():
    g=None;ch=None
    for k in sys.argv[1].split(','):
        s=SC[k]
        try:
            g=await pboot(**s['char'],w=844,h=390,dpr=2)
            await g.ev("SAVE.set.quality=1;khApplyQuality();1");await s['f'](g,*s['a'],**s['kw']);await loaded(g,14);await tools(g)
            if k[:5] in('youdu','tianq','night') or k[:3]=='fx_' or k in('arena','bg'):await g.ev(DRIVE);await g.ev("window.__revive=1;window.__bosshp=.55;1")
            if k[:5] in('youdu','tianq','night') or k[:3]=='fx_':await pull(g)
            await warm(g,150);c=g.cdp;await c.send('Profiler.enable');await c.send('Profiler.setSamplingInterval',{'interval':200});await c.send('Profiler.start')
            await g.pg.evaluate("async()=>{for(let i=0;i<360;i++){__keep();__fr(1);if(i%6===5)await new Promise(r=>setTimeout(r,0))}return 1}")
            p=(await c.send('Profiler.stop'))['profile'];tot,F,I=agg(p,g.lines)
            idle=sum(v for (n,l),v in F.items() if n in('(idle)','(program)','(garbage collector)') and n=='(idle)');busy=tot-idle
            top=lambda D:[['%s:%d'%k,round(100*v/busy,1)] for k,v in sorted(D.items(),key=lambda x:-x[1]) if k[0] not in('(root)','(idle)','(program)','(匿名)')][:26]
            print('PROF',J(dict(k=k,cn=s['n'],ms_per_frame=round(busy/360/1000,2),gc=round(100*F.get(('(garbage collector)',0),0)/busy,1),self=top(F),incl=top(I))),flush=True)
        except Exception as e:print('ERR',k,repr(e)[:400],flush=True)
        if g:await bye(g);g=None
asyncio.run(main())
