from kh import *
import json
HERE=os.path.dirname(os.path.abspath(__file__))
async def main():
    g=await boot(cls='mage',tree=0,gear='T3')
    S=open(HERE+'/save30.py',encoding='utf8').read()[1:]
    await g.pg.evaluate("s=>{window.__S30=s}",S)
    r=await g.ev(E("SAVE=JSON.parse(window.__S30);CH=SAVE.chars[0];G=null;SAVE.set.snd=0;SND_ON=false;const r=saveGame();return [r,CH.name,CH.khRel.mail.filter(m=>!m.read).length,CH.khPals.length]"));print('载入',r)
    await city(g);await asyncio.sleep(2)
    L=[]
    async def s(n):L.append(await g.shot(n))
    await s('a_city')
    await g.ev(E("khBondsOpen();return 1"));await asyncio.sleep(1);await s('b_friends')
    print('好友页文字',await g.ev(E("return document.querySelector('#s-bonds').innerText.slice(0,1500)")))
    r=await g.ev(E("const t=document.querySelector('#s-bonds').innerText;return ['陌生人','认识','熟人','好友','固定队友','挚友','生死之交','亲近','信任','敬重'].filter(x=>t.includes(x))"));print('好友页出现的关系字样',r)
    await g.ev(E("const a=[...document.querySelectorAll('#s-bonds button')].find(b=>b.textContent.trim()==='···'||b.textContent.includes('⋯')||b.getAttribute('aria-label')==='更多');if(a)a.click();return !!a"));await asyncio.sleep(.6);await s('c_more')
    await g.ev(E("document.querySelector('#s-bonds')?.remove();openSoc('g');return 1"));await asyncio.sleep(1);await s('d_guild')
    await g.ev(E("const b=document.querySelector('#gauto');if(b)b.click();return !!b"));await asyncio.sleep(1.2);await s('e_daily')
    print('日报文字',await g.ev(E("return (document.querySelector('.scr.on')||document.body).innerText.slice(0,1800)")))
    await g.ev(E("openSoc('w');return 1"));await asyncio.sleep(1);await s('f_world')
    await g.ev(E("openMeetStone(null,()=>{buildCity();uiShow('city')});return 1"));await asyncio.sleep(1.5);await s('g_meet')
    r=await g.ev(E("const b=[...document.querySelectorAll('#s-meet button')].find(b=>b.textContent.trim()==='团本');if(b)b.click();return !!b"));await asyncio.sleep(1);
    await g.ev(E("const r=[...document.querySelectorAll('#s-meet [data-ms-act=\"seat\"],#s-meet .ms-seat')].find(b=>/Tiger|小满/.test(b.textContent));if(r)r.click();return r?r.textContent:''"));await asyncio.sleep(.8);await s('h_meet_raid')
    r=await g.ev(E("const b=[...document.querySelectorAll('#s-meet button')].find(b=>b.textContent.trim()==='成长');if(b)b.click();return !!b"));print('成长按钮',r);await asyncio.sleep(1);await s('i_growth')
    print('成长文字',await g.ev(E("return document.querySelector('#s-meet .ms-story')?.innerText.slice(0,900)||''")))
    print('报错',g.errors[:5])
    sheet(L,'第30天社交',3,900)
    await bye(g)
asyncio.run(main())
