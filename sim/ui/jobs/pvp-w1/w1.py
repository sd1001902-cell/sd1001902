# 真时钟：点接待员 → 页面底色多久变暗、盖没盖满 → 开打 → 画面有没有在动。参数：arena|battle 内核 dpr 宽 高
from pv import *
async def main():
    k,eng=sys.argv[1],sys.argv[2];dpr=float(sys.argv[3]);w,h=int(sys.argv[4]),int(sys.argv[5]);T='%s_%s_%d'%(k,eng[0],w);S='arena' if k=='arena' else 'bg'
    g=await boot(cls='mage',tree=0,gear='T3',lv=40,w=w,h=h,dpr=dpr,engine=eng);await g.ev(FEED)
    await city(g);await asyncio.sleep(2.5);await g.ev("__banner.splice(0)")
    await g.ev(E("window.__px=()=>{const q=(x,y)=>{const d=CX.getImageData(Math.round(x*CV.width),Math.round(y*CV.height),1,1).data;return [d[0],d[1],d[2],d[3]].join()};return [SCREEN,!!G,khPaintMode,+CX.getTransform().a.toFixed(2),+PXS.toFixed(2),q(.1,.05),q(.5,.12),q(.5,.6),q(.97,.95)]};window.__n=0;const f=khFrame;khFrame=function(t){window.__n++;return f(t)};return 1"))
    say('城里',await g.ev("__px()"))
    p=await g.ev(E("const n=Capital.locals().find(a=>a.kind==='%s'),d=G.pine;const q=W2S(n.x*d.K,n.y*d.KY),s=CSSH/LH;return [n.name,q[0]*s,(q[1]-24*VIEW.z)*s]"%k));t0=time.time();await g.tap(p[1],p[2])
    for t in (.15,.4,.8,1.5,3,5):
        await asyncio.sleep(max(0,t-(time.time()-t0)));say('点后 %.2f 秒'%(time.time()-t0),await g.ev("[__n,...__px()]"))
        if t in (.4,1.5,5):await g.shot(T+'_p%03d'%int(t*100))
    if await g.ev("SCREEN")!=S:say('没打开页面');await g.ev("Capital.service('%s')"%k);await asyncio.sleep(1.5)
    await g.ev("$('#%s').click()"%('avgo' if k=='arena' else 'bggo'));t0=time.time()
    for t in (.3,.8,1.5,3,5,8,12):
        await asyncio.sleep(max(0,t-(time.time()-t0)));say('开打后 %.2f 秒'%(time.time()-t0),await g.ev("[__n,SCREEN,G&&G.kind,G&&+G.t.toFixed(2),G&&(G.arena?[+G.arena.cd.toFixed(1),+G.arena.t.toFixed(1)]:G.bg&&[+G.bg.cd.toFixed(1),+G.bg.t.toFixed(1)]),+CX.getTransform().a.toFixed(2),Math.round(1000/Math.max(1,PERF.ema)),FX.low]"))
        if t in (.8,3,8):await g.shot(T+'_f%03d'%int(t*10))
    say('提示',await g.ev("__banner.splice(0)"))
    say('报错',g.errors[:6]);await faults(g);sheet([T+'_p040',T+'_p150',T+'_p500',T+'_f008',T+'_f030',T+'_f080'],T+'_sheet',3,640);await bye(g)
asyncio.run(main())
