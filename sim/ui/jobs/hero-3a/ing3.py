# 十人团本里：刺客闪避／影遁看不看得见自己；贴身时认不认得出；顺便看队友的长相重不重样
from base import *
async def m():
    cls=sys.argv[1];gear=sys.argv[2]
    g=await lab(w=844,h=390,dpr=2);await g.char(cls,2,gear,40,'seal','female' if cls=='rogue' else 'male')
    print('进本',await raid(g,'youdu'));await asyncio.sleep(1.5)
    print(await g.ev("[VIEW.z,PXS,G.party.map(u=>[u.name,u.cls,u.race,Object.values(u.gear.eq||{}).slice(0,3).join('/')])]"))
    sh=[]
    sh.append(await g.shot('r1_进场'))
    # 队友长相一览（场上用的 heroLook）
    await cvs(g,"""const P=G.party;const CW=140,H=190;const [cv,c]=__cv(CW*P.length,H);P.forEach((u,i)=>{__man(c,CW*(i+.5),H-24,heroLook(u),2.2,{t:1.2});__tx(c,u.name+' '+clsN(u.cls,u.fac),CW*i+2,14,'#ffe9b0',12)});return cv""",'mates')
    # 传到第一个首领跟前，全队围上去
    r=await g.ev("(()=>{const b=G.boss||G.units.find(u=>u.kind==='boss');if(!b)return 'no boss';window.__b=b.id;const P=G.player;G.party.forEach((u,i)=>{const a=i*.7;u.x=u.px=b.x+Math.cos(a)*(b.r+26);u.y=u.py=b.y+Math.sin(a)*(b.r+26)+10});return [b.mob,b.r,b.x,b.y]})()");print(r)
    await asyncio.sleep(2.5);sh.append(await g.shot('r2_贴身'))
    await g.ev("(()=>{addBuff(G.player,'evade',12);return 1})()");await asyncio.sleep(1.2);sh.append(await g.shot('r3_闪避中'))
    await asyncio.sleep(1.5);sh.append(await g.shot('r4_闪避中2'))
    sheet(sh,'stealth_'+cls,2,900)
    print(g.errors[:5]);await bye(g)
asyncio.run(m())
