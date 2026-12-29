# 缺图、慢网、断网时进青岚泽；跑图时缺一块
from f2 import *
async def one(tag,**kw):
    g=await boot('mage',0,'T1',20,**kw)
    try:
        await g.ev(SET);t=time.time();await g.ev(E("window.__r=null;QL.enter('bridge').then(x=>window.__r=[x]);return 1"));S=[];L=[]
        r=None
        for i in range(60):
            r=await g.ev("window.__r");
            if i in(2,8,20,40):S.append(await g.shot('t/%s%d'%(tag,i),80));L.append('%s %.0f秒'%(tag,time.time()-t))
            if r:break
            await asyncio.sleep(1)
        print(tag,'结果',r,'用时 %.1f 秒'%(time.time()-t),'失败图',await g.ev("window.__fail"),'提示',await g.ev(E("return [SCREEN,!!(G&&G.ql),(FX.toast&&FX.toast.txt)||'',document.querySelector('#qloading')?.className]")))
        await asyncio.sleep(1);S.append(await g.shot('t/%sz'%tag,80));L.append(tag+' 之后')
        n=[a for a in g.reqs if a[0].startswith('art/')];print(tag,'下了',len(n),'张',sum(a[1] for a in n)//1024,'KB')
        return S,L,g
    except Exception as e:print(tag,'出错',e);return S,L,g
async def main():
    S=[];L=[]
    a,b,g=await one('少一块地 6-7',missing=['art/land/6-7']);S+=a;L+=b;await bye(g)
    a,b,g=await one('慢网200KB',net=(200,150));S+=a;L+=b
    await bye(g)
    a,b,g=await one('正常');S+=a;L+=b
    g.missing=['art/land/5-']
    await marsh(g,'reed');await asyncio.sleep(3);S.append(await g.shot('t/miss5',84));L.append('芦荡缺第5列图');print('跳芦荡',await g.ev(E("return [G.ql.id,FX.toast&&FX.toast.txt||'',window.__fail.slice(-5)]")))
    await put(g,-300,1900);await asyncio.sleep(3);S.append(await g.shot('t/miss5b',84));L.append('走到缺图处')
    g.missing=[];await asyncio.sleep(8);S.append(await g.shot('t/miss5c',84));L.append('网好了 8 秒后');print('失败图',await g.ev("window.__fail.length"))
    g.offline=True;await g.ev(E("QL.jump('altar');return 1"));await asyncio.sleep(3);S.append(await g.shot('t/off1',84));L.append('断网点传送 3 秒');await asyncio.sleep(4);S.append(await g.shot('t/off2',84));L.append('断网点传送 7 秒');print('断网传送',await g.ev(E("return [G.ql.id,PAUSED,SCREEN,FX.toast&&FX.toast.txt||'',document.querySelector('#qloading').className]")))
    await bye(g);sheet(S,'缺图慢网',4,560,L,80);print('完')
asyncio.run(main())
