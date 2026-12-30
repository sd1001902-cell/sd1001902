# 出了新版以后第一次打开要等多久、屏幕上是什么；第一次打开时后台重复下载了多少，和新角色进村抢不抢网。python upd.py 网
from ent import *
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'first.py'),encoding='utf8').read().split('async def main')[0].split('from ent import *')[1])
async def main():
    net=sys.argv[1]
    # 1. 新玩家：第一次打开后马上建角色进村，离线缓存开着 / 关着 各一次
    for sw in (True,False):
        g=PG(sw=sw,init=STAMP,wire=NET[net]);await g.__aenter__()
        try:
            t0=time.time();await g.pg.goto(g.srv.base+'index.html',timeout=240000,wait_until='commit');await g.pg.wait_for_function('!!(window.__m&&window.__m.home)',timeout=240000);home=time.time()-t0
            await g.ev(QUIET);await g.ev("SAVE.set.snd=1;SND_ON=true;1");await asyncio.sleep(2.5)       # 看首页、点开始
            n0=len(g.srv.log);r=await timeit(g,E("openCreate();document.querySelector('#cok').click();return SCREEN"),"(!!G&&!!G.pine&&SCREEN==='play')",150,(1,4,8,14,22,35) if net=='slow' else (1,3,6,9),'new_%s_%s'%(net,'sw' if sw else 'nosw'))
            L=g.srv.log;idx=[x for x in L if x[2] in('index.html','')]
            print('NEW',J(dict(net=net,sw=sw,home=round(home,1),move=r['move'],full=r['full'],kb=r['kb'],snd=r['sndkb'],page_downloads=[[round(x[0]-t0,1),round((x[1] or 0)-t0,1),round(x[3]/1024)] for x in idx],total_kb=round(sum(x[3] for x in L)/1024),zone=await g.ev("G&&G.pine&&G.pine.zone"),bad=r['bad'])),flush=True)
            P=sorted(glob.glob(OUT+'/new_%s_%s_*.jpg'%(net,'sw' if sw else 'nosw')));sheet(P,'N_%s_%s'%(net,'sw' if sw else 'nosw'),3,520,q=72)
        finally:await bye(g)
    # 2. 更新：先存好旧版，再换服务器上的版本
    g=PG(sw=True,init=STAMP,wire=(0,0));await g.__aenter__()
    try:
        await g.pg.goto(g.srv.base+'index.html',timeout=240000);await g.pg.wait_for_function('!!(window.__m&&window.__m.home)',timeout=240000)
        for i in range(60):
            r=await g.pg.evaluate("async()=>{const r=await navigator.serviceWorker.getRegistration();const c=await caches.open('kh05-page');return !!(r&&r.active)&&(await c.keys()).length>0}")
            if r:break
            await asyncio.sleep(.5)
        ver=open(ROOT+'/ver.txt').read().strip();new='0123456789ab';g.srv.html=g.srv.html.replace(ver.encode(),new.encode());g.srv.over['ver.txt']=(new+'\n').encode();g.srv.over['sw.js']=open(ROOT+'/sw.js','rb').read().replace(ver.encode(),new.encode())
        g.srv.kb,g.srv.lat=NET[net][0],NET[net][1]/1000;await g.pg.close();await g.page();await once(g,'update_'+net,(1,3,5,7,9.5));print('更新后这一页的版本',await g.ev('khVer()'),'首页有没有「换上新版」',await g.pg.evaluate("()=>{const b=document.getElementById('khUpdate');return b&&!b.hidden}"))
        await asyncio.sleep(3);await g.pg.close();await g.page();await once(g,'update2_'+net,(1,3));print('再开一次的版本',await g.ev('khVer()'))
    finally:await bye(g)
asyncio.run(main())
