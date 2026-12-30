# 逐场景量每帧耗时：python draw.py 场景,场景 [机型 s=844 t=1180 p=1366] [引擎] [throttle 列表 1,4,6] [画质 1 正常 2 省电 0 自动] [帧数]
from scn import *
async def one(k,dev,eng,thr,q,n):
    W,H,D={'s':(844,390,2),'t':(1180,820,2),'p':(1366,1024,2),'m':(667,375,2),'s3':(844,390,3)}[dev];s=SC[k];raidish=k[:5] in('youdu','tianq','night') or k[:3]=='fx_';g=await pboot(**s['char'],w=W,h=H,dpr=D,engine=eng,init=MEM)
    try:
        await g.ev("SAVE.set.quality=%d;khApplyQuality();1"%q);t0=time.time();await s['f'](g,*s['a'],**s['kw']);await loaded(g,14);tl=time.time()-t0;st=await g.ev("[SCREEN,PAUSED,document.querySelector('#ptitle')?.textContent]")
        if st[0]=='pop':print('有弹窗',k,st);await g.ev(E("const b=document.querySelector('#pbtns .big')||document.querySelector('#pbtns button');if(b)b.click();return 1"));await asyncio.sleep(.3)
        await tools(g);pulled=None
        if raidish or k in('arena','bg'):await g.ev(DRIVE);await g.ev("window.__revive=1;window.__bosshp=.55;1")
        if raidish:pulled=await pull(g)
        await warm(g,120)
        for t in thr:
            if g.cdp and t!=1:await g.cdp.send('Emulation.setCPUThrottlingRate',{'rate':t})
            r=await aev(g,"__bench(%d,{cap:%d})"%(n if t==1 else n//3,45000));r.update(k=k,cn=s['n'],dev=dev,eng=eng,thr=t,q=q,load=round(tl,1),pulled=pulled)
            if t==thr[0]:r['cnt']=await aev(g,"__count(60)")
            print('DRAW',J(r),flush=True)
        if g.cdp and thr[-1]!=1:await g.cdp.send('Emulation.setCPUThrottlingRate',{'rate':1})
        print('SNAP',J(dict(await mem(g,True),k=k,dev=dev,eng=eng)),flush=True);await g.shot('%s_%s'%(k,dev),66)
        fl=await g.ev("khFaults().map(r=>[r.where,r.n,r.at,r.scr,r.text.slice(0,300)])");st=await g.ev("[SCREEN,PAUSED,KH_FAULT.open,document.querySelector('#ptitle')?.textContent]")
        if fl or g.errors:print('报错',k,J(fl),g.errors[:4],flush=True)
        if st[0]!='play' or st[1] or st[2]:print('停住了',k,st,flush=True)
    except Exception as e:print('ERR',k,repr(e)[:500],flush=True)
    finally:await bye(g)
async def main():
    a=sys.argv+['']*9;ks=a[1].split(',');dev=a[2] or 's';eng=a[3] or 'chrome';thr=[int(x) for x in (a[4] or '1').split(',')];q=int(a[5] or 1);n=int(a[6] or 420)
    for k in ks:
        try:await one(k,dev,eng,thr,q,n)
        except Exception as e:print('ERR2',k,repr(e)[:300],flush=True)
    P=[os.path.join(OUT,'%s_%s.jpg'%(k,dev)) for k in ks];P=[p for p in P if os.path.exists(p)]
    if P:
        sheet(P,'D_%s_%s_%s'%(ks[0],dev,eng),3,560,labels=None,q=74)
        for p in P:os.remove(p)
asyncio.run(main())
