# 新玩家第一次打开：黑屏多久、「载入中」看不看得见（fix=1 时给外框补上宽高再量一遍）；挑角色 n 秒后进村，地面多久出来。python newchar.py 网 引擎 挑角色秒数 fix
from ent import *
STAMP="""(()=>{window.__m={};const s=performance.now.bind(performance);const f=()=>{const m=window.__m,ui=document.querySelector('#load'),h=document.querySelector('#s-home');if(ui&&!m.loadtext){m.loadtext=s();const r=ui.getBoundingClientRect();m.box=[r.width,r.height]}if(window.__ev&&!m.script)m.script=s();if(document.querySelector('#khGo')&&h&&getComputedStyle(h).display!=='none'&&!ui&&window.__ev&&!m.home)m.home=s();if(!m.home)setTimeout(f,30)};f()})()"""
FIX=lambda s:s.replace("#app{position:fixed;left:0;top:0;","#app{position:fixed;left:0;top:0;width:100%;height:100%;",1)
async def main():
    net,eng,pick,fix=sys.argv[1],sys.argv[2],float(sys.argv[3]),sys.argv[4]=='1';tag='%s_%s_%s'%(net,eng,'fix' if fix else 'now')
    g=PG(engine=eng,sw=eng!='webkit',init=STAMP,wire=NET[net],edit=FIX if fix else None);await g.__aenter__()
    try:
        t0=time.time();pics=[];shots=(1.5,3,4.5) if net=='4g' else (3,10,20)
        async def snap():
            for k in shots:
                d=k-(time.time()-t0)
                if d>0:await asyncio.sleep(d)
                try:pics.append(await g.shot('%s_a%05.1fs'%(tag,k),72))
                except Exception as e:print('截图失败',k,repr(e)[:80])
        sn=asyncio.create_task(snap());await g.pg.goto(g.srv.base+'index.html',timeout=240000,wait_until='commit');await g.pg.wait_for_function('!!(window.__m&&window.__m.home)',timeout=240000);home=time.time()-t0;await sn
        m=await g.pg.evaluate("()=>({m:window.__m,fcp:(performance.getEntriesByName('first-contentful-paint')[0]||{}).startTime})")
        await g.ev(QUIET);await g.ev("SAVE.set.snd=1;SND_ON=true;1");await asyncio.sleep(1.5);n0=len(g.srv.log)
        await g.pg.evaluate("()=>document.querySelector('#khGo').click()");await asyncio.sleep(.8);s0=await g.ev('SCREEN')
        if s0!='create':await g.ev("openCreate();1");await asyncio.sleep(.5)
        await asyncio.sleep(max(0,pick-1.3));pre=[x[2] for x in g.srv.log[n0:]];t1=time.time();n1=len(g.srv.log)
        await g.pg.evaluate("()=>document.querySelector('#cok').click()");ev=[];see=None;ready=None;full=None;nxt=[.8,2,4,7] if net=='4g' else [1,6,14,25,40]
        while time.time()-t1<90:
            t=time.time()-t1
            if nxt and t>=nxt[0]:pics.append(await g.shot('%s_b%05.1fs'%(tag,nxt.pop(0)),72))
            r=await g.ev("[SCREEN,G&&G.pine&&G.pine.zone,G&&G.pine?PineView.ready(G.pine.zone):0,G&&G.pine?DArt.preload(G.pine.zone).naturalWidth:0,G&&G.pine&&ChapterArt.preview(G.pine.zone)?ChapterArt.preview(G.pine.zone).naturalWidth:-1]")
            if isinstance(r,list) and r[1]:
                if see is None and r[3]:see=round(t,2)
                if ready is None and r[2]:ready=round(t,2)
            L=[x for x in g.srv.log[n1:] if not x[2].endswith('.mp3')]
            if ready is not None and not nxt and g.srv.active==0 and time.time()-max([x[1] or 0 for x in L] or [0])>2:full=round(max(x[1] for x in L)-t1,2);break
            await asyncio.sleep(.08)
        L=g.srv.log;idx=[x for x in L if x[2] in('index.html','')]
        print('NEWC',J(dict(net=net,eng=eng,fix=fix,home=round(home,1),marks=m,after_go=s0,last=r,see=see,ready=ready,full=full,prefetch=pre[:8],page=[[round(x[0]-t0,1),round((x[1] or 0)-t0,1),round(x[3]/1024)] for x in idx],kb=round(sum(x[3] for x in L)/1024),mapkb=round(sum(x[3] for x in L[n1:] if x[2].startswith(('art','maps')))/1024),errors=g.errors[:3])),flush=True)
        sheet(pics,'NEWC_'+tag,4,480,q=74)
        for p in pics:os.remove(p)
    finally:await bye(g)
asyncio.run(main())
