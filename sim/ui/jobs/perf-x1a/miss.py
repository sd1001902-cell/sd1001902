# 图下不来会怎样：python miss.py 模式 入口… 。模式 err 全部图断、hang 全部图不回、one 只坏一张、flap 时通时断
from ent import *
ART=r'^(art|maps|preview)/'
async def main():
    mode=sys.argv[1]
    for k in sys.argv[2].split(','):
        try:
            kw={};pat=[ART]
            if mode=='one':
                r0,g=await entry(k,'full',cap=30);await bye(g);F=[f for f in r0['files'] if re.match(ART,f)]
                pick=F[len(F)//2] if F else None
                if not pick:print('MISS',J(dict(k=k,mode=mode,note='这个入口不下图')));continue
                res=[]
                for f in ([sys.argv[3]] if len(sys.argv)>3 else [F[0],pick,F[-1]]):
                    r,g=await entry(k,'full',miss=[re.escape(f)+'$'],bad='404',cap=45,shots=(3,))
                    try:
                        await asyncio.sleep(3);st=await g.ev("[SCREEN,G&&(G.dgId||G.zone&&G.zone.id),PAUSED,document.querySelector('#qloading')?.textContent,document.querySelector('#khToast')?.textContent,document.querySelector('#ptitle')?.textContent]")
                        await g.shot('one_%s_%s'%(k,os.path.basename(f)[:12]),70);print('MISS',J(dict(k=k,cn=ENT[k]['n'],mode=mode,file=f,move=r['move'],full=r['full'],state=st,errors=r['errors'][:2],bad=r['bad'])),flush=True)
                    finally:await bye(g)
                continue
            if mode=='flap':r,g=await entry(k,'4g',flap=(3,5),cap=150,shots=(4,15,40))
            else:r,g=await entry(k,'full',miss=pat,bad=mode,cap=75,shots=(3,20,45))
            try:
                st=await g.ev("[SCREEN,G&&(G.dgId||G.zone&&G.zone.id),PAUSED,!!(G&&khAtlas(G)?.loading),document.querySelector('#qloading')?.classList.contains('on'),document.querySelector('#qloading')?.textContent,document.querySelector('#khToast')?.textContent]")
                await g.shot('%s_%s_a'%(mode,k),70);out=dict(k=k,cn=ENT[k]['n'],mode=mode,move=r['move'],full=r['full'],bad=r['bad'],req=r['req'],state=st,errors=r['errors'][:2])
                # 网好了以后自己会不会恢复
                g.srv.miss=[];g.srv.flap=None;n=len(g.srv.log);t=time.time();rec=None
                while time.time()-t<40:
                    await asyncio.sleep(.5);L=[x for x in g.srv.log[n:] if x[4]==200 and not x[2].endswith('.mp3')]
                    if L and g.srv.active==0 and time.time()-max(x[1] for x in L)>4:rec=round(max(x[1] for x in L)-t,1);break
                out['recover']=rec;out['after']=await g.ev("[SCREEN,G&&(G.dgId||G.zone&&G.zone.id),PAUSED]");await g.shot('%s_%s_b'%(mode,k),70);print('MISS',J(out),flush=True)
            finally:await bye(g)
        except Exception as e:print('ERR',k,mode,repr(e)[:400],flush=True)
    P=sorted(glob.glob(OUT+'/*.jpg'))
    if P:
        sheet(P,'M_%s_%s'%(mode,sys.argv[2].split(',')[0]),4,420,q=72)
        for p in P:os.remove(p)
asyncio.run(main())
