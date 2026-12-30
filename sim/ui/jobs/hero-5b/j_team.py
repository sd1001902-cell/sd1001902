# 同一个队友：队伍框、场上、统计页、通关结算、团灭页，是不是同一张脸同一身衣服
from fl import *
async def m():
    kind=sys.argv[1];g=await lab(w=844,h=390);await g.char('priest',0,'T2',40,'seal','female');sh=[]
    await g.ev("CH.qd.q11=1;1")
    if kind=='raid':print('进本',await raid(g,'youdu'))
    else:print('进本',await five(g,'xiong'))
    await asyncio.sleep(1.5)
    await g.ev("(()=>{const P=G.player;let i=0;for(const u of G.party){if(u===P)continue;u.x=u.px=P.x-200+(i%5)*100;u.y=u.py=P.y+(i<5?-46:60);i++}return 1})()");await asyncio.sleep(.35);sh.append(await g.shot('t1_场上'))
    print(json.dumps(await g.ev("G.party.map(u=>[u.name,u.cls,u.race])"),ensure_ascii=False))
    await g.ev("(()=>{G.party.forEach((u,i)=>{u.dmg=9e5-i*4e4;u.heal=u.cls==='priest'?7e5:0;u.taken=1e5});G.t=900;return 1})()")
    print(await g.ev("(()=>{try{khOpenMeter&&khOpenMeter()}catch(e){return String(e)}return SCREEN})()"))
    print('结算',await g.ev("(()=>{try{showResult()}catch(e){return String(e.stack).slice(0,300)}return SCREEN})()"));await asyncio.sleep(1);sh.append(await g.shot('t2_通关结算'))
    if kind=='raid':print('团灭',await g.ev("(()=>{try{showRaidWipe()}catch(e){return String(e.stack).slice(0,300)}return SCREEN})()"));await asyncio.sleep(1);sh.append(await g.shot('t3_团灭'))
    sheet(sh,'team_'+kind,1,1300);await faults(g);await bye(g)
asyncio.run(m())
