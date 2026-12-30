import asyncio
from kh import *
async def main():
    g=await boot(char=False)
    try:
        await g.ev(E("const c=newChar('seal','human','warrior','初行');c.lv=9;equipBest(c);eachSkillBar(c,lvLearn);addChar(c);CH=c;KhPosts.state('south',c);c.posts.south={i:4,w:0,on:1,n:{}};South.enter('waste',{x:1197,y:440});uiShow('');return 1"))
        await wait(g,"SCREEN==='play'&&!!G&&!!G.pine&&PineView.percent()>=100?1:0",60)
        print('门口按键',await g.ev("G.pine.controls().map(a=>a.label)"),await g.ev("[Math.round(G.pine.p.x),Math.round(G.pine.p.y)]"))
        await g.ev("G.pine.controls().find(a=>a.id==='ruins').act()");await asyncio.sleep(1.5);print('集合石',await g.ev("[SCREEN,!!G]"));await g.shot('1集合石')
        await g.ev(MEETGO);await g.ev("__hit('go')");print('进本',await wait(g,"SCREEN==='play'&&!!G&&G.dgId==='ruins'?1:0",40),await g.ev("!!G.southRuins"));await asyncio.sleep(1);await g.shot('2本里')
        await g.ev("khPostClear(Object.assign(G,{raid:false}))");print('计数',await g.ev("KhPosts.view('south',CH).jobs[0].have"))
        await g.ev("enterCity()");await wait(g,"SCREEN==='play'&&!!G&&!!G.pine?1:0",40);await asyncio.sleep(2)
        print('回来',await g.ev("[G.pine.zone,Math.round(G.pine.p.x),Math.round(G.pine.p.y),HUD.track.map(r=>r.txt)]"));await g.shot('3回来');print('errors',g.errors[:5],await g.ev('KH_FAULT.open'))
    finally:await bye(g)
asyncio.run(main())
