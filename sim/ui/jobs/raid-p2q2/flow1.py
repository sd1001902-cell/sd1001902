# 流程一：集合石没开的本、缺人、组满、存队、难度切换、策略，进本，第一屏
from rh import *
async def txt(g,sel='#s-meet'):return await g.ev("document.querySelector('%s')?.innerText?.replace(/\\s+/g,' ').slice(0,900)||''"%sel)
async def btn(g,act,v=None):return await g.ev("(()=>{const b=[...document.querySelectorAll('#s-meet [data-ms-act=\"%s\"]')].filter(b=>%s);return b.map(b=>[b.innerText.replace(/\\s+/g,' ').slice(0,40),b.disabled,(r=>[Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)])(b.getBoundingClientRect())])})()"%(act,'true' if v is None else "b.dataset.v==='%s'"%v))
async def click(g,act,v=None):return await g.ev("(()=>{const b=[...document.querySelectorAll('#s-meet [data-ms-act=\"%s\"]')].find(b=>(%s)&&!b.disabled);if(b)b.click();return !!b})()"%(act,'true' if v is None else "b.dataset.v==='%s'"%v))
async def main():
    W,H=int(sys.argv[1]),int(sys.argv[2]);g=await boot(cls='mage',tree=2,gear='T0',w=W,h=H,quiet=False)
    try:
        await g.ev(E("SAVE.set.snd=0;SND_ON=false;return 1"));await city(g);await g.ev(E("CH.qd.q11=1;return 1"))
        for dg in ('youdu','tianqing','night'):
            for h in ('false','true'):
                await g.ev(E("G=null;MEET.open('%s',()=>enterCity(),null,%s,'');return SCREEN"%(dg,h)));await asyncio.sleep(.5)
                say('五人本装开',dg,h,await txt(g),'出发键',await btn(g,'go'))
            await g.shot('meet_T0_'+dg)
        # 组队：先空着点出发，再一个个挑
        await g.ev(E("G=null;MEET.open('youdu',()=>enterCity(),null,false,'');return SCREEN"));await asyncio.sleep(.5)
        say('空队出发',await click(g,'go'),await g.ev('SCREEN'))
        picks=[]
        for k in range(12):
            free=await g.ev("document.querySelectorAll('#s-meet .ms-free').length")
            if not free:break
            r=await g.ev(E("const f=document.querySelector('#s-meet .ms-free');f.click();const b=[...document.querySelectorAll('#s-meet [data-ms-act=\"pick\"]')];const n=b.length;if(b[0])b[0].click();const i=[...document.querySelectorAll('#s-meet [data-ms-act=\"invite\"]')][0];const t=i?.innerText;if(i&&!i.disabled)i.click();return [n,t]"))
            picks.append(r)
            if k==4:
                await g.shot('meet_half');say('一半时出发键',await btn(g,'go'),(await txt(g))[-260:])
        say('挑人',picks);await g.shot('meet_full');say('满员',await btn(g,'go'),(await txt(g))[-300:])
        say('存队',await click(g,'save'),(await txt(g))[-200:])
        # 推进策略、难度、选本
        for a,v in (('modal','marchPace'),):
            say('策略',await click(g,a,v));await asyncio.sleep(.2);await g.shot('meet_pace');say(await txt(g,'#s-meet .ms-story'));await click(g,'modal','')
        await click(g,'modal','dg');await asyncio.sleep(.2);await g.shot('meet_dg');say('选本',await txt(g,'#s-meet .ms-grid'));await click(g,'modal','')
        await click(g,'difficulty','heroic');await asyncio.sleep(.2);say('英雄',await btn(g,'go'),(await txt(g))[-300:]);await click(g,'difficulty','normal')
        say('成长页',await click(g,'row','1'));await asyncio.sleep(.2);await click(g,'modal','journey');await asyncio.sleep(.2);await g.shot('meet_journey');await click(g,'modal','')
        t=time.time();say('出发',await click(g,'go'));r=await wait(g,"SCREEN!=='meet'&&!!G&&G.dgId==='youdu'?1:0",40)
        await asyncio.sleep(1.5);say('进本',r,round(time.time()-t,1),await g.ev('SCREEN'),await txt(g,'#s-pop'),await txt(g,'#s-guide'));await g.shot('in_first')
        for k in range(8):
            s=await g.ev('SCREEN')
            if s=='play':break
            q=await g.ev("(()=>{const bs=[...document.querySelectorAll('#s-pop.on button,#s-guide button,#pbtns button,button')].filter(b=>b.offsetParent&&b.getBoundingClientRect().width>0);const t=bs.map(b=>b.innerText.slice(0,20));const b=bs[bs.length-1];if(b)b.click();return t})()");say('点掉引导',s,q);await asyncio.sleep(.6);await g.shot('in_guide%d'%k)
        await asyncio.sleep(1);await g.shot('in_play');say('提示',await g.ev("[G.khNotice&&G.khNotice.s,G.party.map(u=>[u.name,u.cls,roleOf(u),u.il]),G.region.n,CH.raid,CH.khHeroWeek]"),g.errors[:5])
    finally:await bye(g)
asyncio.run(main())
