# 竞技场连打几场、战场一局。参数：职业 系 装备 策略 arena|bg 几场
from vt import *
C,TI,GR,POL,KIND,N=sys.argv[1],int(sys.argv[2]),sys.argv[3],sys.argv[4],sys.argv[5],int(sys.argv[6])
async def main():
    g,a=await vet(C,TI,GR,extra="ch.arena={w:9,s:1,b:3,n:14};" if 0 else '')
    try:
        await login(a);
        spot={'arena':(243,175),'bg':(601,185)}[KIND];await a.tap(*spot,after=1.2);await asyncio.sleep(.6);await a.fr(.5);await a.shot('点了人');a.log(await a.screen())
        if (await a.st())['SCREEN']=='play':
            await a.fr(3);await a.shot('等三秒');a.log(await a.screen())
        for k in range(N):
            b=[x[0] for x in await a.btns('#ui')];a.log('键',b)
            go=next((x for x in b if x.startswith(('开打','开始','再来'))),None)
            if not go:a.log('找不到开始键');break
            t=a.vt;await a.tt(go,root='#ui',after=.5);await loaded(a,30);await a.shot('开场');await auto_to(a,'hand') if KIND=='bg' else 0
            a.log('开场',await a.st());last=-99;t0=time.time();await a.texts()
            while time.time()-t0<700:
                s=await a.st()
                if s.get('SCREEN')!='play':break
                await a.ev("H.run(2.5,H.%s,10)"%(POL if KIND=='arena' or await a.ev("H.foes().some(e=>H.near(e,600))?1:0") else 'bg'))
                now=s.get('t',0)
                if now-last>(20 if KIND=='arena' else 45):last=now;await a.shot('战%d'%now);a.log(s,await a.ev("G.arena?[Math.round(G.arena.a.hp/G.arena.a.hpMax*100),Math.round(G.arena.b.hp/G.arena.b.hpMax*100)]:G.bg?[G.bg.sc.map(Math.round),G.bg.kills]:0"),'死',await a.ev("H.deaths"))
            await a.fr(1);await a.shot('结果');a.log('结果',(await a.txt('#s-pop',700)),[x[0] for x in await a.btns('#s-pop')]);print('画面上的字');[print('  ',x) for x in await a.texts(.5) if len(x[0])>=4][:40]
        await a.tt('回主城',root='#ui',after=1);await asyncio.sleep(1.5);await a.fr(1);await a.shot('回城');a.log(await a.st(),await a.errs())
    finally:await bye(g)
asyncio.run(main())
