# 野外几条字会不会压到血条、核心格、按钮：青岚泽附近事件条、任务完成横幅、经验金币播报；飞行、化身、潜水的键
import sys
from fk import *
W,H=int(sys.argv[1]),int(sys.argv[2])
async def tx(g,lab):
    T=await g.ev('__texts()');ov,off,small=textcheck(T if isinstance(T,list) else [],W,H);P('  〔%s〕压字 %s｜出屏 %s'%(lab,[f'{a}×{b}@{x},{y} {p}%' for a,b,x,y,p,n in ov if not n][:8],off[:5]))
async def main():
    g=await boot('mage',0,'T3',w=W,h=H)
    try:
        await kit(g,False);await go(g,'reed');await g.ev(E("run_=0;return 1") if False else '1')
        await g.ev(E("const w=G.ql.wild||(QWild.spawn(G),G.ql.wild);w.banner={until:G.t+30,text:'附近事件 · 芦苇荡里的小船'};feed('化蛇　经验 +126　金币 +8','#c8b8f0');feed('得到 【青岚护腕】 ↑ 比身上的好','#5ac85a');feed('山泽行迹　青岚泽 2/4','#bdb899');toast('太远了，靠近点');return 1"));await asyncio.sleep(.4);await g.shot('strip_reed_%d'%W);await tx(g,'青岚泽事件条')
        P('  事件条和核心格',await g.ev("(()=>{const y=HUD.vitals.y;return {事件条:[y-37,y-11],核心格:[y-3-ST_SZ.me/2-9,y-3-ST_SZ.me/2+9],血条:y}})()"))
        r=await g.ev(E("return [typeof QL.dive,typeof QL.panel]"));await marsh(g,'sub',2);await asyncio.sleep(.8);await g.shot('strip_sub_%d'%W);await tx(g,'水下')
        await go(g,'youshan');await g.ev(E("feed('猲狙　经验 +126　金币 +8','#c8b8f0');feed('得到 【青岚护腕】 ↑ 比身上的好','#5ac85a');feed('驿站来信　点左下角「坐骑」领取青骢马','#e2c37e');G.ridge.reward={at:NOW,title:'雪夜送药',gold:52,xp:1200,msg:'背包已满，已转入待领取'};return 1"));await asyncio.sleep(.4);await g.shot('strip_you_%d'%W);await tx(g,'雪山播报')
        await g.ev(E("CH.lv=40;Ridge.Flight.start(G.ridge.id);return 1"));await asyncio.sleep(2.5);await g.shot('fly_%d'%W);await tx(g,'飞行')
        x0=await g.ev('[G.player.x,G.player.y]');await g.ev("(()=>{__pt('down',9,HUD.joy.x,HUD.joy.y);__pt('move',9,HUD.joy.x+38,HUD.joy.y);return 1})()");await asyncio.sleep(1.2);x1=await g.ev('[G.player.x,G.player.y]');await g.ev("__pt('up',9,HUD.joy.x+38,HUD.joy.y)");P('  飞行推摇杆 1.2 秒移动',[round(b-a) for a,b in zip(x0,x1)] if isinstance(x0,list) else x0)
        await g.ev('Ridge.Flight.cancel();1');await go(g,'zhuolu');
        P('  兽形',await g.ev("(()=>{try{return [Ridge.Journey.forms(),Object.keys(Ridge.Beast)]}catch(e){return String(e)}})()"))
        await g.ev(E("try{Ridge.Beast.enter('rhino')}catch(e){return String(e)}return Ridge.Beast.form"));await asyncio.sleep(1);await g.shot('beast_%d'%W);await tx(g,'化身');P('  化身后按键 1、2、4 →',await g.ev(E("const o=[];for(const i of [0,1,2,3]){const b=HUD.btn[i],f0=Ridge.Beast.form;__pt('down',5,b.x,b.y);__pt('up',5,b.x,b.y);o.push([i+1,f0,Ridge.Beast.form,FX.toast&&FX.toast.s])}return o")))
        P('存下的报错',await g.ev(FAULT),g.errors[:4])
    finally:await bye(g)
asyncio.run(main())
