# 对战画面测试的公用件
from kh import *
UNTIL=E("window.__until=(n,f,ms=50)=>{for(let i=0;i<n;i++){__fr(1,ms);if(f())return i}return -1};window.__txt=s=>[...document.querySelectorAll(s)].filter(e=>e.offsetParent).map(e=>e.textContent.trim());window.__clk=(s,i=0)=>{const b=[...document.querySelectorAll(s)].filter(e=>e.offsetParent)[i];if(b)b.click();return !!b};return 1")
async def ready(g):
    await g.ev(CLOCK);await g.ev(UNTIL)
async def until(g,n,cond,ms=50):
    return await g.ev("__until(%d,()=>%s,%d)"%(n,cond,ms))
async def pop(g):
    return await g.ev("SCREEN==='pop'?[document.querySelector('#ptitle')?.textContent||'',(document.querySelector('#pbody')?.innerText||'').slice(0,400),[...document.querySelectorAll('#pbtns button')].map(b=>b.textContent)]:SCREEN")
async def popbtn(g,t):
    return await g.ev("(()=>{const b=[...document.querySelectorAll('#pbtns button')].find(b=>b.textContent.includes(%s));if(b)b.click();return !!b})()"%J(t))
FEED=E("window.__banner=[];const b0=banner,t0=toast;banner=function(s,c,t){window.__banner.push('横幅:'+s);return b0.apply(this,arguments)};toast=function(s){window.__banner.push('提示:'+s);return t0.apply(this,arguments)};return 1")
def say(*a):print(*[x if isinstance(x,str) else J(x) for x in a],flush=True)
async def faults(g):
    say('游戏自己记下的报错',await g.ev("khFaults().map(r=>[r.where,r.n,r.at,r.boss,r.text.slice(0,300)])"))
