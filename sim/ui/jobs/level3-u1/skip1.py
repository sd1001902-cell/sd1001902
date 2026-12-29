from kh import *
async def m():
    g=await boot(char=False)
    r=await g.ev(E("const ch=newChar('seal','human','mage','阿远');ch.sex='male';addChar(ch);CH=ch;let v=0;for(let i=1;i<40;i++)v+=xpNeed(i);gainXp(CH,v);for(const s of SLOTS){const id=greenFor('mage',s,tierOf(40));if(ITEM[id]&&mayEquip(ch,ITEM[id]))ch.eq[s]=id}saveGame();enterCity();uiShow('');return [CH.lv,charStats(CH).il]"));print(r)
    print(await wait(g,"SCREEN==='play'&&!!G&&khTownField(G)?1:0",40));await asyncio.sleep(2);await g.shot('skip_city')
    print(await g.ev("(Capital.service('dungeon'),SCREEN)"));await asyncio.sleep(1.2);await g.shot('skip_dg')
    print(await g.ev(E("const b=document.querySelector('#pbody .dgc[data-id=\"youdu\"]');b&&b.onclick();return [SCREEN,b&&b.innerText]")));await asyncio.sleep(.3);await g.shot('skip_dg2')
    print(g.errors[:3]);await bye(g)
asyncio.run(m())
