# 坐骑：领马、骑、下马、进战斗、下水、五人本、灵角鹿走四章
from fl import *
async def m():
    g=await lab(w=844,h=390);sh=[]
    await g.char('hunter',0,'T1',7,'seal','male',name='丙');print('7级能领吗',await g.ev("[khMountClaimable(CH,'horse'),khMountAvailable(G)]"))
    await g.ev("CH.lv=8;1");print('8级能领吗',await g.ev("khMountClaimable(CH,'horse')"))
    await g.ev("CH.lv=40;1");print(await city(g));await asyncio.sleep(1);await g.ev(TOUCH);sh.append(await g.shot('m1_主城'))
    await g.ev("khMountPage(()=>uiShow(''),'horse')");await asyncio.sleep(.8);sh.append(await g.shot('m2_坐骑页'))
    b=await g.pg.evaluate("()=>[...document.querySelectorAll('#pbtns button')].map(e=>{const r=e.getBoundingClientRect();return [e.innerText,r.x+r.width/2,r.y+r.height/2]})");print(b)
    for t,x,y in b:
        if '领取' in t:await g.tap(x,y);await asyncio.sleep(.8)
    print('领了吗',await g.ev("[khMountOwned(CH,'horse'),CH.khMounted,CH.khSaddle]"));sh.append(await g.shot('m3_领完'))
    cut=await g.pg.evaluate("()=>{const e=document.querySelector('[data-stable=\"starstag\"]').getBoundingClientRect(),p=document.querySelector('#pbody').getBoundingClientRect();return [e.top,e.bottom,p.top,p.bottom,document.querySelector('#pbody').scrollHeight-document.querySelector('#pbody').clientHeight]}");print('最后一格 上下边、框上下边、可滚多少',cut)
    await g.ev("uiShow('');1");await asyncio.sleep(1);sh.append(await g.shot('m4_骑上'))
    # 灵角鹿：四章各进一次
    log=[]
    for nm,f in (('荒原',lambda:south(g,'waste')),('青岚泽',lambda:marsh(g,'reed')),('幽都山',lambda:ridge(g,'youshan','s05')),('涿鹿',lambda:ridge(g,'zhuolu','g08'))):
        await f();await asyncio.sleep(2.2);log.append([nm,await g.ev("[CH.khTrail||null,khMountClaimable(CH,'deer'),khMountOwned(CH,'deer'),G.khRide,!!khRider(G,G.player)]")]);sh.append(await g.shot('m5_'+nm))
    print(json.dumps(log,ensure_ascii=False))
    # 五人本里骑马，队友也骑；开打以后
    await g.ev("CH.qd.q11=1;1");print(await five(g,'xiong'));await asyncio.sleep(1.4);sh.append(await g.shot('m6_五人本'));print('队友坐骑',await g.ev("G.party.map(u=>[u.name,khRider(G,u)])"))
    await g.ev("SAVE.set.muteRiders=1;khMountSync(G,CH);1");await asyncio.sleep(.5);sh.append(await g.shot('m7_隐藏队友坐骑'));await g.ev("SAVE.set.muteRiders=0;khMountSync(G,CH);1")
    await g.ev("(()=>{const e=G.units.find(u=>u.team===1&&u.alive);G.party.forEach((u,i)=>{u.x=u.px=e.x-60-i*20;u.y=u.py=e.y+30});return 1})()");await asyncio.sleep(2.5);sh.append(await g.shot('m8_骑着打'))
    sheet(sh,'mount_flow',3,640);await faults(g);await bye(g)
asyncio.run(m())
