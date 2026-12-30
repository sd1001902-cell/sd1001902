# 刺客真按「闪避」：首领脚下，按之前和按之后各一张；另一个团本再来一次
from fl import *
async def m():
    dg=sys.argv[1];g=await lab(w=844,h=390,dpr=3);await g.char('rogue',2,'T3',40,'seal','female');print(await raid(g,dg));await asyncio.sleep(1.2)
    print(await g.ev("(()=>{const b=G.units.filter(u=>u.team===1&&u.boss||u.kind==='boss')[0]||G.boss;if(!b)return 'no';window.__b=b.id;G.party.forEach((u,i)=>{const a=.4+i*.62;u.x=u.px=b.x+Math.cos(a)*(b.r+22);u.y=u.py=b.y+Math.sin(a)*(b.r+22)*.8+12});return [b.mob,b.name]})()"));await asyncio.sleep(1.6)
    a=await crop(g,'e1',260,200,140);i=await g.ev("CH.bar.slice(0,7).indexOf('r_evade')");print('闪避在第几个键',i)
    if i>=0:await g.ev("(()=>{const b=HUD.btn[%d];__pt('down',5,b.x,b.y);setTimeout(()=>__pt('up',5,b.x,b.y),80);return 1})()"%i)
    else:await g.ev("addBuff(G.player,'evade',6);1")
    await asyncio.sleep(.9);b=await crop(g,'e2',260,200,140);print('生效',await g.ev("!!hasBuff(G.player,'evade')"));sheet([a,b],'ev_'+dg,2,690,['按之前','按之后']);await faults(g);await bye(g)
asyncio.run(m())
