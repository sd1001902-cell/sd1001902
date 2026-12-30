# 降速 4 倍的手机：普通本全自动走 30 秒，每秒画几帧、一帧多少毫秒。改前改后各跑一次。
from kh import *
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'shots.py'),encoding='utf8').read().split('async def go():')[0])
async def go():
    dg=sys.argv[1];lv={'ruins':8,'liubo':32,'tiangui':38}[dg];g=await boot(char=False,quiet=False,w=844,h=390,dpr=2,throttle=4)
    try:
        await g.ev(E("SAVE.set.snd=0;SND_ON=false;localStorage.setItem('kh_party05_tut_dg','1');localStorage.setItem('kh_party05_tut_field','1');return 1"));await g.ev(E(HERO%J(['hunter',0,lv])))
        await five(g,dg);await asyncio.sleep(6);await g.ev(E("khSetMode(2);window.__t=[];const f=n=>{__t.push(n);if(__t.length<9999)requestAnimationFrame(f)};requestAnimationFrame(f);return 1"));t0=await g.ev("G.t");await asyncio.sleep(30)
        print(dg,await g.ev("(()=>{const d=__t.slice(1).map((v,i)=>v-__t[i]).sort((a,b)=>a-b),q=k=>Math.round(d[Math.floor(d.length*k)]);return {帧每秒:Math.round(1e4*d.length/(__t.at(-1)-__t[0]))/10,中位:q(.5),九成:q(.9),游戏秒:Math.round(10*(G.t-%s))/10,画质:[FX.low,khSamplePerf.step]}})()"%t0),'错误',g.errors)
    finally:await bye(g)
asyncio.run(go())
