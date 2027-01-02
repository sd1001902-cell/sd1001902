from kh import *
HERE=os.path.dirname(os.path.abspath(__file__))
async def main():
    g=await boot(cls='mage',tree=0,gear='T3')
    await g.pg.evaluate("s=>{window.__S30=s}",open(HERE+'/save30.py',encoding='utf8').read()[1:])
    await g.ev(E("SAVE=JSON.parse(window.__S30);CH=SAVE.chars[0];G=null;SAVE.set.snd=0;SND_ON=false;return saveGame()"))
    L=[]
    async def s(n):L.append(await g.shot(n))
    async def clk(sel,txt=''):
        r=await g.ev(E("const b=[...document.querySelectorAll(%s)].find(b=>b.offsetParent&&b.textContent.includes(%s));if(b)b.click();return b?b.textContent.trim().slice(0,40):''"%(J(sel),J(txt))));await asyncio.sleep(1);return r
    await city(g);await asyncio.sleep(1.5)
    print(await clk('#cbar [data-k=social]'),await clk('[data-city-action=friends]'))
    if not await g.ev("!!document.querySelector('#s-bonds')"):await g.ev(E("G=null;khBondsOpen();return 1"));await asyncio.sleep(1)
    await s('好友')
    print('好友页:',await g.ev(E("return document.querySelector('#s-bonds')?.innerText.slice(0,900)")))
    for n in ['Tiger','雪落无痕','老何']:
        r=await clk('#s-bonds .kp-row',n);await s('好友-'+n);print(r,'关系字样:',await g.ev(E("const t=document.querySelector('#s-bonds').innerText;return ['陌生人','认识','熟人','固定队友','挚友','生死之交','亲近','信任','敬重','首杀','一起'].filter(x=>t.includes(x))")))
    await g.ev(E("document.querySelector('#s-bonds')?.remove();G=null;CH.qd.q11=1;MEET.open('night',()=>enterCity(),null,false,'');return SCREEN"));await asyncio.sleep(1.2);await s('集合石团本')
    print('集合石:',(await g.ev(E("return document.querySelector('#s-meet')?.innerText.slice(0,700)"))))
    print('座位',await g.ev(E("const b=[...document.querySelectorAll('#s-meet button')].filter(b=>b.textContent.includes('小满')||b.textContent.includes('Tiger'));b[0]?.click();return b.map(x=>x.dataset.msAct+':'+x.textContent.slice(0,40))")));await asyncio.sleep(.8);await s('集合石-队友')
    print(await g.ev(E("return window.document.querySelector('[data-ms-act=modal][data-v=journey]')?.click()||1")));await asyncio.sleep(1);await s('成长')
    print('成长:',await g.ev(E("return document.querySelector('#s-meet .ms-story')?.innerText.slice(0,900)")))
    print('报错',g.errors[:5]);sheet(L,'第30天社交',3,900);await bye(g)
asyncio.run(main())
