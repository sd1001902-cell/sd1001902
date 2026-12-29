# 弹窗滑到底→直接关掉→再开别的弹窗，看是不是从半截开始
from lib2 import *
async def main():
    eng=sys.argv[1] if len(sys.argv)>1 else 'chrome'
    g=await boot2('rich',days=1,engine=eng,dpr=1.5)
    async def st():return await g.pg.evaluate("()=>{const b=document.querySelector('#pbody');return [Math.round(b.scrollTop),b.scrollHeight,b.clientHeight]}")
    for k in range(3):
        await g.ev(E("G=null;enterCity();return 1"));await wait(g,"SCREEN==='play'&&!!G&&khTownField(G)?1:0",30);await asyncio.sleep(.8)
        await tapsel(g,'#cbar [data-k="mount"]',0,.6);a=await st()
        await taptxt(g,'团本挑战','#pbtns button');await g.pg.evaluate("()=>{const b=document.querySelector('#pbody');b.scrollTop=9999}");await asyncio.sleep(.2);b=await st()
        await taptxt(g,'返回','#pbtns button');c=await st();await g.pg.evaluate("()=>{const b=document.querySelector('#pbody');b.scrollTop=9999}");await asyncio.sleep(.2);d=await st()
        await taptxt(g,'返回','#pbtns button',0,.8);s=await g.ev("SCREEN");await tapsel(g,'#cbar [data-k="mount"]',0,.6);e=await st();await g.shot('scr_%s_%d_again'%(eng,k),80)
        await taptxt(g,'返回','#pbtns button',0,.8)
        # 副本里：结算滑到底→回城→再进一趟→灭团弹窗
        print('第',k+1,'次',eng,'坐骑页刚开',a,'挑战页滑到底',b,'返回坐骑页',c,'坐骑页滑到底',d,'关掉回城',s,'再点坐骑',e,flush=True)
    await faults(g);await bye(g)
asyncio.run(main())
