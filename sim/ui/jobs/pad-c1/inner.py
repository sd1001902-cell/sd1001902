# 在旧版苹果内核里走一遍主要流程（跑在容器里）。不依赖别的文件
import asyncio,json,os,sys,time,re,traceback
from playwright.async_api import async_playwright
ROOT='/game';OUT='/out';W,H=int(sys.argv[1]),int(sys.argv[2])
CT={'mp3':'audio/mpeg','m4a':'audio/mp4','html':'text/html; charset=utf-8','webp':'image/webp','png':'image/png','jpg':'image/jpeg','svg':'image/svg+xml','js':'text/javascript','css':'text/css','json':'application/json','webmanifest':'application/manifest+json','txt':'text/plain; charset=utf-8'}
E=lambda b:"(()=>{"+b+"})()"
J=lambda x:json.dumps(x,ensure_ascii=False)
FEAT=r"""()=>{const c=document.createElement('canvas').getContext('2d'),s=x=>{try{return CSS.supports(x)}catch(e){return 'err'}};return {ua:navigator.userAgent,at:!![].at,findLastIndex:!![].findLastIndex,hasOwn:!!Object.hasOwn,roundRect:!!c.roundRect,ctxFilter:'filter' in c,ctxReset:!!c.reset,conic:!!c.createConicGradient,CompressionStream:typeof CompressionStream,createImageBitmap:typeof createImageBitmap,ric:typeof requestIdleCallback,wakeLock:!!navigator.wakeLock,estimate:!!(navigator.storage&&navigator.storage.estimate),sw:!!navigator.serviceWorker,structuredClone:typeof structuredClone,has:s('selector(:has(a))'),container:s('container-type:inline-size'),cqi:s('font-size:1cqi'),aspect:s('aspect-ratio:1'),inset:s('inset:0'),mask:s('mask-image:none'),overscroll:s('overscroll-behavior:none'),scrollbar:s('scrollbar-width:thin'),accent:s('accent-color:red'),gap:s('gap:1px')}}"""
async def main():
    t0=time.time()
    async with async_playwright() as p:
        b=await p.webkit.launch();print('内核',b.version)
        ctx=await b.new_context(viewport={'width':W,'height':H},device_scale_factor=1,is_mobile=True,has_touch=True,locale='zh-CN')
        pg=await ctx.new_page();errs=[];src=open(ROOT+'/index.html',encoding='utf8').read();lines=src.split('\n');src=src.replace('/* party05-end */','window.__ev=s=>eval(s);/* party05-end */')
        def loc(s):
            n=[int(x) for x in re.findall(r':(\d+):\d+\)?',s)[:4]];return s[:400]+''.join('\n   @%d %s'%(x,lines[x-1].strip()[:200]) for x in n if 0<x<=len(lines))
        pg.on('pageerror',lambda e:errs.append(loc((e.message if hasattr(e,'message') else '')+' '+(getattr(e,'stack',None) or str(e)))))
        pg.on('console',lambda m:errs.append('console '+m.text[:300]) if m.type=='error' and 'Failed to load' not in m.text else None)
        async def route(r):
            u=r.request.url
            if not u.startswith('http://game.test/'):return await r.abort()
            path=u[len('http://game.test/'):].split('?')[0].split('#')[0]
            if path in('','index.html'):return await r.fulfill(body=src,content_type=CT['html'])
            try:body=open(ROOT+'/'+path,'rb').read()
            except Exception:return await r.fulfill(status=404,body='')
            try:await r.fulfill(body=body,content_type=CT.get(path.rsplit('.',1)[-1],'application/octet-stream'))
            except Exception:pass
        await ctx.route('**/*',route)
        async def ev(s):
            r=await pg.evaluate("s=>{try{const v=window.__ev(s);return v===undefined?null:JSON.stringify(v)}catch(e){return JSON.stringify({__err:String(e&&e.message)+' '+String(e&&e.stack||'').slice(0,500)})}}",s)
            r=None if r is None else json.loads(r)
            if isinstance(r,dict) and '__err' in r:r['__err']=loc(r['__err'])
            return r
        n=[0]
        async def shot(name):
            n[0]+=1
            try:await pg.screenshot(path='%s/%02d_%s.jpg'%(OUT,n[0],name),type='jpeg',quality=70)
            except Exception as e:print('截图失败',name,str(e)[:120])
        async def step(name,s,wait=.6,shoot=True):
            k=len(errs);r=await ev(s);await asyncio.sleep(wait)
            if shoot:await shot(name)
            bad=isinstance(r,dict) and '__err' in r;print('步',name,'出错 '+r['__err'][:900] if bad else 'ok '+J(r)[:200],'新报错 %d'%(len(errs)-k) if len(errs)>k else '',flush=True)
            for e in errs[k:k+2]:print('    ',e[:900])
            return r
        async def until(cond,sec=40):
            t=time.time()
            while time.time()-t<sec:
                r=await ev(cond)
                if r and not isinstance(r,dict):return True
                await asyncio.sleep(.4)
            return False
        await pg.goto('http://game.test/index.html',timeout=120000)
        try:await pg.wait_for_function('!!window.__ev',timeout=60000)
        except Exception as e:print('!! 游戏没跑起来',str(e)[:200])
        await asyncio.sleep(1.5);print('能力',J(await pg.evaluate(FEAT)));await shot('首页')
        if errs:print('开场报错',J(errs[:4])[:1500])
        await step('建角色',"$('#khGo').onclick?($('#khGo').click(),SCREEN):SCREEN",1)
        await step('进新手村',"($('#cok').click(),SCREEN)",6)
        t=open(ROOT+'/tests/heroic-gear-sim.cjs',encoding='utf8').read();f=t[t.index('  function outfit('):t.index('  function fight(')]
        await step('造满级号',"(()=>{SAVE.set.quality=1;const assert=Object.assign((v,m)=>{if(!v)throw Error(m||'assert')},{equal(a,b){if(a!==b)throw Error(a+'!='+b)}});"+f+"const ch=outfit('T3','mage',0);ch.name='旧机检查';ch.lv=40;ch.fac='seal';ch.race='human';ch.sex='female';ch.qd=ch.qd||{};ch.qd.q11=1;addChar(ch);CH=ch;saveGame();return ch.name})()",.2,False)
        await ev(E("for(const [k,v] of [['raid','3'],['night',NT_HERO_GUIDE],['dg','1'],['field','1']])localStorage.setItem('kh_party05_tut_'+k,v);return 1"))
        await step('主城',E("G=null;enterCity();return SCREEN"),6)
        for k in ('char','bag','skill','tal','quest','set'):await step('页_'+k,"openMenu('%s')"%k)
        R={'坐骑':"khMountPage()",'收藏':"khCollectionPage()",'时装':"khDressScreen(()=>{uiShow('city')},true)",'幻化':"khVanityPage()",'聊天':"openSoc('w')",'公会':"openSoc('g')",'好友':"khBondsOpen()",'集合石':"openMeetStone('youdu')",'秘境组队':"openMeetKs()",'竞技场页':"openArena()",'战场页':"openBg()",'开荒册':"khBook(()=>{uiShow('city')},'youdu')",'工坊':"khWorkshop()",'套装':"khSetsPage(()=>{uiShow('city')},1)"}
        for k,s in R.items():await step(k,E("G=null;eval(%s);return SCREEN"%J(s)),.8)
        await step('世界地图',E("G=null;enterCity();return 1"),3,False);await step('世界地图',"WorldAtlas.open()",1);await ev("WorldAtlas.close()")
        async def scene(name,s,cond,sec=45,run=5):
            r=await ev(s)
            if isinstance(r,dict):print('步',name,'出错',r.get('__err','')[:900])
            ok=await until(cond,sec);await asyncio.sleep(2);k=len(errs);await ev("(()=>{try{setAuto(true)}catch(e){}return 1})()");await asyncio.sleep(run);await shot(name);print('场景',name,'进去了' if ok else '没进去',J(await ev("[SCREEN,G&&G.kind,G&&G.dgId,G&&Math.round(G.t),G&&G.units.length]")),flush=True)
        await scene('五人本',E("G=null;uiShow('');enterDungeon('ruins');return 1"),"SCREEN==='play'&&!!G&&G.dgId==='ruins'?1:0")
        await scene('秘境',E("G=null;uiShow('');ksLaunch('xiong',12,{aff:['taotie'],own:true,pre:true},null);return 1"),"SCREEN==='play'&&!!G&&!!G.ks&&G.units.length>1?1:0")
        await scene('竞技场',E("G=null;uiShow('');enterArena();return 1"),"!!G&&G.kind==='arena'?1:0",20)
        await scene('战场',E("G=null;uiShow('');enterBg();return 1"),"!!G&&G.kind==='bg'?1:0",20)
        await scene('荒原',E("G=null;enterCity();return 1"),"SCREEN==='play'&&!!G&&!!G.pine",30,1);await scene('荒原',E("South.enter('waste');return 1"),"!!G&&!!G.pine&&G.pine.zone==='waste'?1:0")
        await scene('青岚泽',E("QL.enter('bridge');return 1"),"!!G&&!!G.ql&&!G.ridge?1:0")
        await scene('幽都山',E("Ridge.QL.enter('youshan');return 1"),"!!G&&!!G.ridge?1:0",60)
        print('全部报错 %d 条'%len(errs));seen=set()
        for e in errs:
            k=e[:80]
            if k in seen:continue
            seen.add(k);print('  !!',e[:1000])
        print('游戏自己记的',J(await ev("khFaults().map(r=>[r.where,r.n,r.at,r.boss,r.text.slice(0,400)])"))[:3000]);print('用时',round(time.time()-t0));await b.close()
asyncio.run(main())
