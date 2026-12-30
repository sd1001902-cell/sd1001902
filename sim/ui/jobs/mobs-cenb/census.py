# 各处实际刷出来的怪：名字、等级、用的是新画稿还是旧画法
import sys,os
D=os.path.dirname(os.path.abspath(__file__))
if os.environ.get('KH_LOCAL'):sys.path.insert(0,os.path.join(D,'..','..'))
from kh import *
LIST=E("const m={};for(const u of G.units)if(u.team===1){const k=u.mob+'|'+u.name;const o=m[k]=m[k]||{n:0,lv:[99,0],art:khBeastMotion.pick(u)?'新':u.def.art[0],boss:u.kind==='boss'?1:0,elite:u.elite?1:0,h:Math.round(utop(u))};o.n++;o.lv=[Math.min(o.lv[0],u.lv),Math.max(o.lv[1],u.lv)]}return m")
async def main():
    what=sys.argv[1]
    if what=='south':
        for fac in ('seal','star'):
            g=await boot(cls='warrior',tree=0,gear='T0',lv=10,fac=fac)
            for z in (['pine','bell','peach','waste','hollow'] if fac=='seal' else ['sun','waste']):
                try:await south(g,z);await asyncio.sleep(1.5);print('ENUM '+J(['南境·'+fac+'·'+z,await g.ev(LIST)]),flush=True)
                except Exception as e:print('ERR',z,repr(e)[:200])
            print('FAULT',J(await g.ev("khFaults().slice(0,4).map(r=>[r.where,r.n,r.at,r.text.slice(0,200)])")));await bye(g)
    if what=='qing':
        g=await boot(cls='warrior',tree=0,gear='T1',lv=20)
        for id in await (marsh(g,'bridge')) and (await g.ev("QAll.map(a=>a.id)")) or []:
            try:await marsh(g,id);await asyncio.sleep(1);print('ENUM '+J(['青岚泽·'+id,await g.ev(LIST)]),flush=True)
            except Exception as e:print('ERR',id,repr(e)[:200])
        for i in range(6):
            try:await marsh(g,'sub',i);await asyncio.sleep(1);print('ENUM '+J(['青岚泽水下·%d'%i,await g.ev(LIST)]),flush=True)
            except Exception as e:print('ERR sub',i,repr(e)[:200])
        await bye(g)
    if what=='ridge':
        g=await boot(cls='warrior',tree=0,gear='T1',lv=40)
        for z in ('youshan','zhuolu'):
            await ridge(g,z,'s01' if z=='youshan' else 'g01');await asyncio.sleep(1);print('ENUM '+J([z,await g.ev(LIST)]),flush=True)
        await bye(g)
    if what=='five':
        g=await boot(cls='warrior',tree=0,gear='T0',lv=40)
        for dg in ('ruins','xiong','xuangong','liubo','tiangui'):
            await g.ev("(()=>{dgWhy=()=>'';G=null;uiShow('');enterDungeon('%s');return 1})()"%dg);await asyncio.sleep(1)
            for i in range(5):
                await g.ev(E("G.five.done=%d;for(const u of G.units)if(u.team===1)u.alive=false;G.units=G.units.filter(u=>u.team===0);setupStage(G,%d,false);return 1"%(i,i)));print('ENUM '+J([dg+'·普通·%d'%i,await g.ev(LIST)]),flush=True)
        await bye(g)
    if what=='ks':
        g=await boot(cls='warrior',tree=0,gear='T3',lv=40)
        for dg in ('ruins','xiong','xuangong','liubo','tiangui'):
            print(dg,await keystone(g,dg,16,['taotie']));print('ENUM '+J(['秘境·'+dg,await g.ev(LIST)]),flush=True)
        await bye(g)
    if what=='raid':
        for dg in ('youdu','tianqing','night'):
            g=await boot(cls='warrior',tree=0,gear='T3',lv=40);print(dg,await raid(g,dg,False));print('ENUM '+J(['团本·'+dg,await g.ev(LIST)]),flush=True);await bye(g)
asyncio.run(main())
