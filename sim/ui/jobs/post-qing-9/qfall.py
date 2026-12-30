import sys
from kh import *
async def main():
    g=await boot('mage',0,'T0',17,w=844,h=390,dpr=2)
    try:
        await marsh(g,'pool');await asyncio.sleep(1)
        await g.ev(E("CH.posts={v:1,qing:{i:3,w:2,on:1,n:{heishui5:4}}};G.ql.view=null;QL.status();khSetMode(2);return 1"));await asyncio.sleep(1.5)
        await g.ev(E("kill(G,G.player,null);return 1"));await asyncio.sleep(1.5);await g.shot('90-倒下')
        await wait(g,"G.player.alive?1:0",12,.1);await g.shot('91-回到关尉身边');print('复活',await g.ev("[Math.round(G.player.x),Math.round(G.player.y),QPosts.host.near(),G.ql.chase,Math.round(Math.min(...G.units.filter(u=>u.team===1&&u.alive).map(u=>dist(u,G.player))))]"))
        await asyncio.sleep(4);await g.shot('92-自己接着去');print('四秒后',await g.ev("[!!G.ql.road,HUD.track.map(t=>t.txt),Math.round(G.player.x),Math.round(G.player.y)]"));print('报错',g.errors)
    finally:await bye(g)
asyncio.run(main())
