# 流程三：团灭弹窗、重整、撤退、退出再进、打赢分装备、周进度、打完一本、英雄普通分开
from rh import *
DG,HERO,W,H=sys.argv[1],sys.argv[2]=='1',int(sys.argv[3]),int(sys.argv[4])
async def pop(g):return await g.ev("[SCREEN,document.querySelector('#s-pop')?.innerText?.replace(/\\s+/g,' ').slice(0,700),[...document.querySelectorAll('#pbtns button')].map(b=>b.innerText)]")
async def press(g,t):return await g.ev("(()=>{const b=[...document.querySelectorAll('#s-pop button')].find(b=>b.offsetParent&&b.innerText.includes('%s'));if(b)b.click();return !!b})()"%t)
async def state(g):return await g.ev("({t:+G.t.toFixed(1),state:G.state,reg:[G.region.id,G.region.n],pos:[G.player.x|0,G.player.y|0],alive:G.party.filter(u=>u.alive).length,hp:G.party.map(u=>Math.round(100*u.hp/u.hpMax)),boss:G.bossU.map(b=>[b.mob,b.alive?Math.round(100*b.hp/b.hpMax):-1]),mobs:G.units.filter(u=>u.team===1&&u.alive&&u.kind!=='boss').length,gates:G.gates,seal:!!G.seal})")
async def main():
    g=await boot(cls='mage',tree=2,gear=GEAR[DG],w=W,h=H)
    try:
        await raid(g,DG,HERO);await prep(g);order=await g.ev("raidBosses('%s')"%DG);say('首领',order);say('进本',await state(g))
        # 团灭一次
        b0=order[0];say('开打',await g.ev("__boss('%s')"%b0));await g.ev("__adv(420)");await fr(g,2);await g.shot('f3_fight')
        await g.ev("(()=>{window.__bot=0;for(const u of G.party)if(u.alive)kill(G,u,G.boss);return 1})()");await g.ev("__adv(90)");await asyncio.sleep(.4);await fr(g,2)
        for i in range(12):
            if (await g.ev('SCREEN'))=='pop':break
            await fr(g,20);await asyncio.sleep(.1)
        await g.shot('f3_wipe');say('团灭弹窗',await pop(g))
        say('开荒册',await press(g,'开荒册'));await asyncio.sleep(.3);await g.shot('f3_book');say(await pop(g));await press(g,'返回');await asyncio.sleep(.3)
        say('站起来',await press(g,'站起来'));await fr(g,3);await g.shot('f3_regroup');say('重整后',await state(g))
        await g.ev("__adv(150)");say('5 秒后',await state(g))
        # 撤退
        await g.ev("window.__bot=1");say('再开',await g.ev("__boss('%s')"%b0));await g.ev("__adv(300)")
        await g.ev("khRetreatPrompt()");await asyncio.sleep(.2);await g.shot('f3_retreat');say('撤退弹窗',await pop(g));say(await press(g,'撤回重整'));await fr(g,3);say('撤回后',await state(g))
        # 打赢第一个，看掷点
        async def kill_boss(b,shot=''):
            r=await g.ev("__boss('%s')"%b);await g.ev("__adv(20)")
            for i in range(60):
                await g.ev("(()=>{const l=[...(G.bp?.all||[]),G.byId[G.bossU.find(u=>u.mob==='%s').id],...(G.m7&&G.bossU.find(u=>u.mob==='%s').m7c?m7Council(G,G.bossU.find(u=>u.mob==='%s')):[])];for(const u of l)if(u&&u.alive){u.hp=1;u.vulnT=0;const o=G.night;if(o){o.stage=4;o.final=G.t;o.lights=4}kill(G,u,G.player)}return 1})()"%(b,b,b));await g.ev("__adv(10)")
                if not await g.ev("G&&G.bossU.find(u=>u.mob==='%s').alive"%b):break
            if shot:
                await fr(g,2);await g.shot(shot+'_dead')
            for i in range(30):
                if (await g.ev('SCREEN'))!='play':break
                await g.ev("__adv(30)");await fr(g,1);await asyncio.sleep(.05)
            return r
        wk0=await g.ev("raidWeek(CH,%s).done"%('true' if HERO else 'false'));bag=await g.ev("CH.inv?CH.inv.length:Object.keys(CH.bag||{}).length")
        say('杀',b0,await kill_boss(b0,'f3'));await asyncio.sleep(.4);await fr(g,2);await g.shot('f3_loot');say('分装备',await pop(g))
        for i in range(12):
            s=await g.ev('SCREEN')
            if s!='pop':break
            p=await popx(g);t=[x for x in p[2] if x];c=next((x for x in t if any(k in x for k in ('需求','收','下一','放弃用不上','放弃','继续','好','确定','关闭'))),t[-1] if t else None)
            if i<4:await g.shot('f3_loot%d'%i);say('掷点',i,p[1][:240],t,'点',c)
            if not c:break
            await press(g,c[:6]);await asyncio.sleep(.5);await fr(g,3)
        say('周进度',wk0,await g.ev("[raidWeek(CH,%s),CH.khLoot,CH.stash&&CH.stash.length]"%('true' if HERO else 'false')))
        # 退出再进
        await g.ev(E("enterCity();return 1"));await fr(g,30);await asyncio.sleep(1)
        for i in range(20):
            await fr(g,10);await asyncio.sleep(.1)
        await g.ev(E("G=null;MEET.open('%s',()=>enterCity(),null,%s,'');return 1"%(DG,'true' if HERO else 'false')));await asyncio.sleep(.5);await g.shot('f3_meet2');say('再开集合石',await g.ev("document.querySelector('#s-meet').innerText.replace(/\\s+/g,' ').slice(0,260)"))
        await g.ev(E("return __hit('go')"));
        for i in range(40):
            await fr(g,5);await asyncio.sleep(.2)
            if await g.ev("SCREEN==='play'&&!!G&&G.dgId==='%s'?1:0"%DG):break
        await fr(g,3);await g.shot('f3_reenter');say('再进',await state(g))
        # 一路打穿
        for b in order[1:]:
            r=await kill_boss(b);say('杀',b,r,await g.ev("[SCREEN,G&&G.state,raidWeek(CH,%s).done.length]"%('true' if HERO else 'false')))
            for i in range(14):
                s=await g.ev('SCREEN')
                if s!='pop':break
                p=await popx(g);t=[x for x in p[2] if x]
                if '打通' in (p[1] or '') or '离开' in ''.join(t):
                    await g.shot('f3_final');say('结算页',p);break
                c=next((x for x in t if any(k in x for k in ('需求','收','下一','放弃用不上','放弃','继续','好','确定','关闭'))),t[-1] if t else None)
                if not c:break
                await press(g,c[:6]);await asyncio.sleep(.25);await fr(g,3)
        for i in range(10):
            await g.ev("__adv(30)");await fr(g,2);await asyncio.sleep(.1)
        await g.shot('f3_final2');say('全通后',await pop(g))
        await g.ev(E("enterCity();return 1"));
        for i in range(20):
            await fr(g,10);await asyncio.sleep(.1)
        for h in ('false','true'):
            await g.ev(E("G=null;MEET.open('%s',()=>enterCity(),null,%s,'');return 1"%(DG,h)));await asyncio.sleep(.4);say('打完后集合石 英雄=',h,await g.ev("[document.querySelector('#s-meet').innerText.replace(/\\s+/g,' ').slice(0,200),[...document.querySelectorAll('#s-meet [data-ms-act=\"go\"]')].map(b=>[b.innerText,b.disabled])]"))
            await g.shot('f3_done_'+h)
        await g.ev(E("G=null;openDgPick(%s);return 1"%('true' if HERO else 'false')));await asyncio.sleep(.4);await g.shot('f3_dgpick');say('副本页',await pop(g))
        say('报错',g.errors[:8])
    finally:await bye(g)
asyncio.run(main())
