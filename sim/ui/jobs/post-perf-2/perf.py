import sys
from kh import *
# args: 地点  x y（south 用图集坐标，其余用世界坐标由名册换算）
PLACES={'pine':('south','pine',1,217,371),'waste1':('south','waste',5,620,1011),'waste2':('south','waste',8,1106,716),'waste3':('south','waste',7,1786,991),
 'marsh1':('marsh','bridge',11,-477,441),'marsh2':('marsh','reed',11,400,190),'marsh3':('marsh','snake',16,430,215),
 'you1':('ridge:youshan','s02',21,440,270),'you2':('ridge:youshan','s14',26,430,200),'zhu1':('ridge:zhuolu','g02',31,420,620),'zhu2':('ridge:zhuolu','g17',38,120,250),'town':('south','bell',5,None,None)}
METER=r"""(()=>{window.__m={on:0,f:[],j:[],u:[]};const raf=window.requestAnimationFrame.bind(window);let last=0;window.requestAnimationFrame=cb=>raf(t=>{const a=performance.now();cb(t);const b=performance.now();if(__m.on){__m.j.push(b-a);if(last)__m.f.push(a-last)}last=a});return 1})()"""
async def main(name,auto):
    kind,z,lv,x,y=PLACES[name]
    g=await boot('hunter',0,'T0',lv,throttle=4,extra='') if False else await boot('hunter',0,'T0',lv,throttle=4)
    try:
        await g.ev(E("CH.xp=0;CH.lv=%d;for(const k in CH.eq)if(ITEM[CH.eq[k]]?.lv>CH.lv)delete CH.eq[k];return 1"%lv))
        await g.ev(E("for(const s of SLOTS){const id=greenFor(CH.cls,s,tierOf(CH.lv));if(ITEM[id]&&mayEquip(CH,ITEM[id]))CH.eq[s]=id}CH.pot=20;eachSkillBar(CH,lvLearn);saveGame();return 1"))
        await g.ev("G=null;pickChar(0);enterCity();1");await asyncio.sleep(2)
        if kind=='south':await south(g,z,x,y)
        elif kind=='marsh':
            await marsh(g,z);await g.ev(E("const q=QL.smooth('%s',%d,%d);G.player.x=G.player.px=q.x;G.player.y=G.player.py=q.y;return 1"%(z,x,y)))
        else:
            await ridge(g,kind.split(':')[1]);await g.ev(E("const q=Ridge.QL.spawn?Ridge.QXY('%s',%d,%d):0,p=Ridge.QGeo.snap(q.x,q.y);G.player.x=G.player.px=p.x;G.player.y=G.player.py=p.y;return 1"%(z,x,y)))
        await g.ev(METER)
        # 接下当前任务（新版），全自动
        await g.ev(E("try{if(typeof KhPosts!=='undefined'){for(const c of KhPosts.CHAPS){KhPosts.accept(c,CH)}}}catch(e){};PAUSED=false;uiShow('');khSetMode(%d);G.player.hpMax*=20;G.player.hp=G.player.hpMax;return 1"%(2 if auto else 1)))
        await asyncio.sleep(4)
        await g.ev("__m.on=1;1")
        us=[]
        for i in range(20):
            await asyncio.sleep(1)
            us.append(await g.ev("G?[G.units.filter(u=>u.alive&&u.team===1).length,G.units.filter(u=>u.alive&&u.team===1&&Math.hypot(u.x-G.player.x,u.y-G.player.y)<600).length,G.units.filter(u=>u.combat&&u.team===1&&u.alive).length]:0"))
        r=await g.ev("(()=>{__m.on=0;const q=(a,p)=>{a=[...a].sort((x,y)=>x-y);return +(a[Math.floor(a.length*p)]||0).toFixed(1)},av=a=>+(a.reduce((x,y)=>x+y,0)/a.length).toFixed(1);return {n:__m.f.length,frame:[av(__m.f),q(__m.f,.5),q(__m.f,.95),q(__m.f,.9999)],js:[av(__m.j),q(__m.j,.5),q(__m.j,.95),q(__m.j,.9999)],heap:performance.memory?Math.round(performance.memory.usedJSHeapSize/1e6):0,scr:SCREEN,at:[Math.round(G.player.x),Math.round(G.player.y)]}})()")
        print(name,'auto' if auto else 'hand',J(r),'怪(全图/近600/交战)',J([us[2],us[10],us[-1]]))
        await g.shot(name+('_a' if auto else ''))
        if g.errors:print('错误',g.errors[:3])
    finally:await bye(g)
if __name__=='__main__':asyncio.run(main(sys.argv[1],sys.argv[2]=='1'))
