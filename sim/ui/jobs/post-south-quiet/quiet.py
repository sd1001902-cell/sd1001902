import sys,asyncio
from kh import *
async def main():
    W,H=int(sys.argv[1]),int(sys.argv[2]);g=await boot(char=False,w=W,h=H)
    try:
        await g.ev(E("const c=newChar('seal','human','hunter','初行');addChar(c);CH=c;South.enter('pine');uiShow('');return 1"))
        await wait(g,"SCREEN==='play'&&!!G&&!!G.pine&&PineView.percent()>=100?1:0",60);await asyncio.sleep(1)
        await g.ev("KhPosts.here().go()");await wait(g,"SCREEN==='pop'?1:0",25);await g.ev("document.querySelector('#pbtns .big')?.click()")
        await asyncio.sleep(1.2);print(await g.ev("[G.pine.quest.info().hint,CH.southV1.story.tips]"));await g.shot('%d-1提示换全自动'%W)
        await wait(g,"!G.pine.trip?1:0",40);await asyncio.sleep(1.5);print(await g.ev("[G.pine.controls().map(a=>a.label),G.pine.quest.info().hint]"));await g.shot('%d-2怪跟前'%W)
        print('errors',g.errors[:4],await g.ev('KH_FAULT.open'))
    finally:await bye(g)
asyncio.run(main())
