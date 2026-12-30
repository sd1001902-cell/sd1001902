# 共用：开游戏、装上画人工具、把画布存成 jpg
import os,sys,base64,json,asyncio
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from kh import *

# 假时钟：排队存回调（弹页面、换场景不丢主循环），performance.now 跟着假时间走
CLOCK=r"""(()=>{if(window.__ck)return 1;window.__ck=1;const raf=window.requestAnimationFrame.bind(window);let q=[];window.requestAnimationFrame=f=>{if(window.__ck===2)return raf(f);q.push(f);return q.length};window.__vt=performance.now()+300;const pn=performance.now.bind(performance);performance.now=()=>window.__ck===1?window.__vt:pn();
window.__fr=(n=1,ms=1000/60)=>{for(let i=0;i<n;i++){window.__vt=Math.max(window.__vt+ms,LAST+1);const L=q;q=[];for(const f of L){try{f(window.__vt)}catch(e){console.error(String(e))}}}return 1};window.__clkOff=()=>{window.__ck=2;const L=q;q=[];for(const f of L)raf(f);return 1};return 1})()"""
HERE=os.path.dirname(os.path.abspath(__file__))
async def lab(**kw):
    g=await boot(char=False,**kw)
    t=open(g.root+'/tests/heroic-gear-sim.cjs',encoding='utf8').read();f=t[t.index('  function outfit('):t.index('  function fight(')]
    await g.ev("(()=>{const assert=Object.assign((v,m)=>{if(!v)throw Error(m||'assert')},{equal(a,b){if(a!==b)throw Error(a+'!='+b)}});"+f+";window.__of=outfit;return 1})()")
    r=await g.ev(open(HERE+'/lab.js',encoding='utf8').read())
    if r!=1:print('lab 出错',r)
    return g
async def cvs(g,js,name,q=.86):
    """js: 一段函数体，返回画布；存 KH_OUT/<name>.jpg"""
    r=await g.pg.evaluate("async s=>{try{let v=window.__ev(s);if(v&&v.then)v=await v;return v.toDataURL('image/jpeg',%f)}catch(e){return 'ERR '+String(e&&e.stack||e).slice(0,900)}}"%q,"(async()=>{"+js+"})()")
    if not isinstance(r,str) or r.startswith('ERR'):print(name,r);return None
    p=os.path.join(OUT,name+'.jpg');os.makedirs(os.path.dirname(p),exist_ok=True);open(p,'wb').write(base64.b64decode(r.split(',',1)[1]));return p
async def aev(g,js):
    r=await g.pg.evaluate("async s=>{try{let v=window.__ev(s);if(v&&v.then)v=await v;return JSON.stringify(v===undefined?null:v)}catch(e){return JSON.stringify({__err:String(e&&e.stack||e).slice(0,900)})}}","(async()=>{"+js+"})()")
    return json.loads(r)
CLS=['warrior','paladin','hunter','rogue','priest','mage']
CN={'warrior':'战士','paladin':'圣骑','hunter':'猎人','rogue':'刺客','priest':'牧师','mage':'法师'}
