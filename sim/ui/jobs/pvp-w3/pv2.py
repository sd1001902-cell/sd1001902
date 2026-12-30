# pv.py 的第二版假时钟：页面自己也会要一帧，用队列存回调，主循环不会丢
from pv import *
import pv
CLOCK2=r"""(()=>{if(window.__ck)return 1;window.__ck=1;const raf=window.requestAnimationFrame.bind(window);let q=[];window.requestAnimationFrame=f=>{if(window.__ck===2)return raf(f);q.push(f);return q.length};window.__vt=performance.now()+300;
window.__fr=(n=1,ms=1000/60)=>{for(let i=0;i<n;i++){window.__vt+=ms;const L=q;q=[];for(const f of L){try{f(window.__vt)}catch(e){console.error(String(e))}}}return 1};window.__clkOff=()=>{window.__ck=2;const L=q;q=[];for(const f of L)raf(f);return 1};window.__clkOn=()=>{window.__ck=1;window.__vt=performance.now()+300;return 1};return 1})()"""
async def ready(g):
    await g.ev(CLOCK2);await g.ev(UNTIL);await asyncio.sleep(.3)
async def duel(g,cls,tree,tier=2,cd=.05):
    return await g.ev(E("openArena();ARENA_UI.foe=arenaFoe(CH,MRND,{cls:'%s',tree:%d,tier:%d});enterArena();G.arena.cd=%f;__fr(6,30);return [G.arena.b.name,G.arena.b.cls]"%(cls,tree,tier,cd)))
SFX=E("window.__sfx=[];{const f=sfx;sfx=function(n,v){window.__sfx.push([+NOW.toFixed(1),n]);return f.apply(this,arguments)}}return 1")
