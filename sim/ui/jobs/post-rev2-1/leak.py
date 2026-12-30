from kh import *
# 反复进出四张野外，看内存、每帧耗时、单位、timers
INIT="""(()=>{const s=window.setInterval,c=window.clearInterval;window.__iv=new Set();window.setInterval=(...a)=>{const i=s(...a);__iv.add(i);return i};window.clearInterval=i=>{__iv.delete(i);c(i)};const st=window.setTimeout,ct=window.clearTimeout;window.__to=new Set();window.setTimeout=(f,ms,...a)=>{const i=st((...b)=>{__to.delete(i);f(...b)},ms,...a);__to.add(i);return i};window.clearTimeout=i=>{__to.delete(i);ct(i)};const al=EventTarget.prototype.addEventListener,rl=EventTarget.prototype.removeEventListener;window.__ls=0;EventTarget.prototype.addEventListener=function(...a){if(this===window||this===document)__ls++;return al.apply(this,a)};EventTarget.prototype.removeEventListener=function(...a){if(this===window||this===document)__ls--;return rl.apply(this,a)}})()"""
async def main():
    g=await boot('hunter',0,'T3',40,init=INIT,args=['--js-flags=--expose-gc','--enable-precise-memory-info'])
    try:
        await g.ev("G=null;pickChar(0);enterCity();1");await asyncio.sleep(2)
        for r in range(4):
            for z in ['waste','marsh','youshan','zhuolu','bell']:
                if z in('waste','bell'):
                    await south(g,z)
                elif z=='marsh':await marsh(g,['bridge','snake'][r%2])
                else:await ridge(g,z)
                await asyncio.sleep(3)
                m=await g.ev("(()=>{window.gc&&gc();gc&&gc();return [Math.round(performance.memory.usedJSHeapSize/1e6),G?.units.length,__iv.size,__to.size,__ls,document.querySelectorAll('*').length]})()")
                print(r,z,J(m),flush=True)
        if g.errors:print('错误',g.errors[:5])
    finally:await bye(g)
asyncio.run(main())
