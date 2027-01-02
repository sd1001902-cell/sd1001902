import sys;from kh import *
async def main():
    g=await boot('mage',1,'T1',w=844,h=390)
    try:
        await g.ev(E("CH.gold=5000;SAVE.soc||socWorld();return 1"))
        print('进本',await raid(g,'youdu',True));await asyncio.sleep(2)
        names=[]
        async def sh(n):names.append(await g.shot(n,70))
        # 玩家耐久 20，全队死过几次
        print(await g.ev(E("const r=khGearRepair;for(const p of khEco.get('gearTrade').equipped(CH))p.dur=10;G.party.forEach(u=>{if(u.kind==='bot')for(let i=0;i<4;i++){u.alive=true;u.hp=u.hpMax;kill(G,u,null)}});G.party.forEach(u=>{u.alive=true;u.hp=u.hpMax});G.ev.length=0;return G.party.map(u=>[u.name,u.soc,r.crewWear(u).min,u.il])")))
        await asyncio.sleep(1.5);await sh('1_我的耐久10')
        # 走到首领跟前开打，连灭三次，看团灭页
        for k in range(4):
            await g.ev(E("const b=G.bossU.find(u=>u.alive);for(const u of G.units)if(u.team===1&&u.kind!=='boss')u.alive=false;G.party.forEach((u,i)=>{u.x=u.px=b.x+(i%5-2)*60;u.y=u.py=b.y+160+Math.floor(i/5)*45;u.alive=true;u.hp=u.hpMax});G.input.pull=1;G.input.ntPullId=b.id;return 1"))
            await asyncio.sleep(1.2)
            if k==0:
                # 战斗中点战鼓
                print('战斗中敲鼓',await g.ev(E("const c=khEco.get('craft');khEco.tx(CH,d=>c.changeStock(d,'drum4',1,CH)&&c.changeStock(d,'membrane4',3,CH));const w=()=>CH.khEco.gather.work;const q=c.inspect(CH,'drum4');return [q&&q.useReason,khGearLocked(CH)]")))
                # 指挥盘
                await g.ev(E("G.khWheel={end:G.t+6};return 1"));await asyncio.sleep(.5);await sh('2_指挥盘')
            await g.ev(E("G.khCrew&&(G.khCrew.start=G.t-60);for(const u of G.party)u.hp=1;for(const u of G.party.slice())kill(G,u,G.boss);return 1"))
            await wait(g,"SCREEN==='pop'",12);await asyncio.sleep(.8)
            print('团灭页',k,await g.ev(E("return document.querySelector('#s-pop').innerText.replace(/\\s+/g,' ').slice(0,700)")))
            if k in(0,3):await sh('3_团灭页%d'%k)
            await g.ev(E("const b=[...document.querySelectorAll('#pbtns button')].find(b=>/站起来/.test(b.innerText));b&&b.click();return 1"));await asyncio.sleep(2.2)
        # 强制一个人想歇
        await g.ev(E("const u=G.party.find(u=>u.kind==='bot'&&u.soc!==undefined);u.khBreak=true;G.khCrew.ask=u.id;openCrewCard(u);return 1"));await asyncio.sleep(.8);await sh('4_想歇一场')
        print('换人卡',await g.ev(E("return document.querySelector('#s-pop').innerText.replace(/\\s+/g,' ').slice(0,500)")))
        print('换人名单',await g.ev(E("const b=[...document.querySelectorAll('#pbtns button')].find(b=>/休息|换人/.test(b.innerText));b&&b.click();return 1")));await asyncio.sleep(1);await sh('5_换人名单')
        print('名单',await g.ev(E("return document.querySelector('#s-pop').innerText.replace(/\\s+/g,' ').slice(0,600)")))
        print('换上',await g.ev(E("const b=document.querySelector('#pbody .zr');b&&b.click();return G.party.map(u=>[u.name,u.soc===undefined?0:1,u.il])")));await asyncio.sleep(1)
        # 敲鼓、大宴、药鼎、机器人
        print('敲鼓',await g.ev(E("const c=khEco.get('craft');const w=()=>CH.khEco.gather.work;khEco.tx(CH,d=>['pot4','banquet4','repairbot4'].every(id=>c.changeStock(d,id,2,CH)));const a=(id)=>{const q=c.inspect(CH,id);return [id,q.useReason,c.act(CH,{kind:'use',id,seq:q.seq,replace:q.replace})]};const o=[a('drum4')];o.push(['敲',c.configure(CH,w().seq,'beat')]);o.push(a('banquet4'));o.push(a('pot4'));o.push(['机器人',khGearRepair.placeRobot(G),khGearRepair.canOpen('robot',G),khGearRepair.needRobot(G)]);return o")));await asyncio.sleep(.6);await sh('6_道具都放下')
        print('状态格',await g.ev(E("return Object.keys(CH.khEco.gather.work.buffs)")))
        print('报错',g.errors[:5])
        sheet(names,'拼',2,820)
    finally:await bye(g)
asyncio.run(main())
