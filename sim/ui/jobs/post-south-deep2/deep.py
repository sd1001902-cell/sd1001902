import asyncio
from kh import *
R="SCREEN==='play'&&!!G&&!!G.pine&&PineView.percent()>=100?1:0"
async def main():
    g=await boot(char=False,w=844,h=390)
    try:
        await g.ev(E("const c=newChar('seal','human','hunter','初行');c.lv=8;c.pot=5;for(const s of SLOTS){const id=greenFor('hunter',s,3);if(ITEM[id]&&mayEquip(c,ITEM[id]))c.eq[s]=id}addChar(c);CH=c;KhPosts.state('south',c);eachSkillBar(c,lvLearn);c.posts.south={i:3,w:3,on:0,n:{}};South.enter('waste',{x:1432,y:668});uiShow('');return 1"))
        print(await wait(g,R,60));await asyncio.sleep(1)
        await g.ev("KhPosts.here().go()");await wait(g,"SCREEN==='pop'?1:0",20);await asyncio.sleep(.6);await g.shot('1接任务')
        await g.ev("document.querySelector('#pbtns .big').click()");await asyncio.sleep(.5)
        # 自己走到井口，看大按键
        await g.ev(E("const d=G.pine;d.stop();const q=DT.snap('waste',1290,934);G.player.x=G.player.px=q.x*d.K;G.player.y=G.player.py=q.y*d.KY;PineField.sync(G);CAM.x=G.player.x;CAM.y=G.player.y-40;return 1"));await asyncio.sleep(9);await g.shot('2井口')
        print('井口',await g.ev("[G.pine.controls().map(a=>a.label),G.pine.quest.info().hint,HUD.track.map(r=>r.txt)]"))
        await g.ev("HUD.ctxOn.fn()");print('下井',await wait(g,"G&&G.pine&&G.pine.zone==='hollow'&&PineView.percent()>=100?1:0",60));await asyncio.sleep(1.5)
        print('井下',await g.ev("[G.pine.controls().map(a=>a.label),G.pine.quest.info().hint,HUD.track.map(r=>r.txt)]"))
        await g.ev("KhPosts.here().go()");await asyncio.sleep(3.5);await g.shot('3井下带路')
        print('到玄狐',await wait(g,"!G.pine.trip?1:0",60));await asyncio.sleep(1);print(await g.ev("[G.pine.controls().map(a=>a.label),G.pine.quest.info().hint]"));await g.shot('3b玄狐跟前')
        await g.ev("openMenu('quest')");await asyncio.sleep(.8);await g.shot('3c任务页');await g.ev("closeMenu()")
        await g.ev("CH.posts.south={i:3,w:4,on:1,n:{}};G.pine.quest.refresh();khSetMode(2);G.pine.quest.go()")
        print('开打',await wait(g,"G.pine.fight.battle()?1:0",90));await asyncio.sleep(3.5);await g.shot('4打负星龟')
        print('打完上来开口',await wait(g,"SCREEN==='pop'?1:0",180,.5),await g.ev("G.pine.zone"));await asyncio.sleep(.6);await g.shot('5交差')
        await g.ev("document.querySelector('#pbtns .big').click()");await asyncio.sleep(1);print(await g.ev("[SCREEN,document.querySelector('#pbody').textContent.slice(0,60)]"))
        print('errors',g.errors[:4],await g.ev('KH_FAULT.open'))
    finally:await bye(g)
asyncio.run(main())
