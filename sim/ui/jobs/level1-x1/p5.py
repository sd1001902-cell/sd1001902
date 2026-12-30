# 折腾：重进、断网、切后台、战斗中乱点、精英和隐藏首领、敌对冒险者、同伴、凶水泽接续。参数：组 阵营 职业 天赋系
import sys
from l1 import *
async def enter(g,z,**k):
    await g.ev("(South.enter('%s'),1)"%z);await wait(g,"!!G&&!!G.pine&&!!G.pine.nativeGame",40);await asyncio.sleep(1.3)
async def goto(s,z,x,y,sec=90):
    """用游戏自己的寻路走过去"""
    g=s.g;await g.ev("G.pine.walk('%s',{x:%f,y:%f})"%(z,x,y));t=await g.ev("L.T()")
    while (await g.ev("L.T()"))-t<sec:
        r=await g.ev("L.go(4,{mode:%d,noact:1,notrack:1})"%s.mode)
        if r not in('time','key'):return r
        if not await g.ev("!!G.pine.trip&&!G.pine.fight.info().battle"):
            if await g.ev("Math.hypot(G.pine.p.x-%f,G.pine.p.y-%f)<26"%(x,y)):return 'ok'
            await g.ev("G.pine.fight.info().battle||G.pine.trip?0:G.pine.walk('%s',{x:%f,y:%f})"%(z,x,y))
    return 'far'
async def main():
    grp,fac,cls,ti=sys.argv[1:5];ti=int(ti);g=await boot(char=False)
    try:
        s=Play(g,'A',2,ti,True,'%s_%s'%(grp,fac));await s.start(57)
        mk=lambda lv,i:g.ev("L.mk({fac:'%s',cls:'%s',ti:%d,lv:%d,i:%d})"%(fac,cls,ti,lv,i))
        home,city0,ohome,ocity=('pine','bell','peach','sun') if fac=='seal' else ('peach','sun','pine','bell')
        if grp=='home':                                   # 1 级新号玩一分钟就关掉，再打开看到什么
            await mk(1,0);await g.ev("CH.southV1={story:{},mode:1,seconds:0,visits:{},pins:{},notes:[]},1");await enter(g,home);await s.frames(20);await s.pic('第一次进村')
            await s.run("CH.southV1.story.i>=1",maxsec=200,wall=60);await s.pic('走之前')
            print('## 重进',await s.reload(),J(s.bad),J(s.home))
            await g.ev("(Journey.home(),1)");await asyncio.sleep(1.5);await s.frames(20);await s.pic('重新进来在主城',10);st=await g.ev("L.st()");print('主城任务栏',st.get('track'),st.get('hint'),st.get('ctx'))
            await g.ev("L.tapTrack()");await s.frames(20);st=await g.ev("L.st()");print('点任务后',st.get('track'),st.get('trip'));t=await g.ev("L.T()")
            for k in range(40):
                await g.ev("L.go(5,{mode:2,noact:1})")
                if await g.ev("G.pine.zone==='%s'&&!G.pine.trip"%home):break
            print('## 从主城走回村里用了',round((await g.ev("L.T()"))-t),'秒');await s.pic('走回村')
        elif grp=='enemy':                                 # 1 级去对面阵营
            await mk(1,0);await g.ev("CH.southV1={story:{},mode:1,seconds:0,visits:{},pins:{},notes:[]},1");await enter(g,home)
            for z in (ocity,ohome):
                await g.ev("(window.__w=0,Promise.resolve(Journey.warp('%s')).then(x=>window.__w=1),1)"%z);await wait(g,"!!window.__w",30);await asyncio.sleep(1.5);await s.frames(12);st=await g.ev("L.st()");await s.pic('一级到'+z);print('## 1级传到',z,J({k:st.get(k) for k in('z','track','ctx','hint','mark')}),'附近事件',J(await g.ev("G.pine.story.rumors().map(a=>a.desc)")))
            await g.ev("CH.lv=10,CH.southV1.story.i=21,1")
        elif grp=='offline':
            await mk(10,21);await enter(g,city0);g.offline=True
            for z in ('waste',home):
                await g.ev("(South.enter('%s'),1)"%z);await asyncio.sleep(3);await s.frames(10);await s.pic('断网进'+z);print('## 断网进',z,J(await g.ev("L.st()"))[:300])
            t0=time.time();r=await g.ev("(window.__w=0,QL.enter('bridge').then(x=>window.__w=[x]),1)")
            for k in range(8):
                await asyncio.sleep(2);await g.ev("window.__fr(2),1");w=await g.ev("window.__w");tx=await g.ev("document.querySelector('#qloading').innerText")
                if k in(0,3):await s.pic('断网渡泽%d'%k,1)
                if w:break
            print('## 断网去青岚泽',w,'等了',round(time.time()-t0),'秒 加载条',tx,'提示',await g.ev("L.log.slice(-3)"));await s.pic('断网渡泽后',3)
            g.offline=False;await asyncio.sleep(4);await s.frames(20);await s.pic('联网4秒后');await asyncio.sleep(5);await s.frames(20);await s.pic('联网9秒后');print('## 联网后 地图图片',await g.ev("DArt.preload('%s').naturalWidth"%home))
            print('## 再去青岚泽',await g.ev("(window.__w=0,QL.enter('bridge').then(x=>window.__w=[x]),1)"),await wait(g,"window.__w",40));await s.frames(5);await s.pic('联网后到青岚泽')
        elif grp=='bg':                                    # 切后台 4 秒、40 秒、20 分钟：赶路、打架、坐船、弹窗、水下
            await mk(10,21);await enter(g,'waste')
            for sec in (4,40,1200):
                await g.ev("G.pine.change('waste','camp'),1");await s.frames(5);await g.ev("G.pine.walk('waste','north'),1");await g.ev("L.adv(20)");a=await g.ev("[SCREEN,!!G.pine.trip,PAUSED]");await s.hide(sec);b=await g.ev("[SCREEN,!!G.pine.trip,PAUSED,L.st().pop]");await s.pic('赶路切走%d秒'%sec,2);print('## 赶路切后台',sec,'秒',a,'→',J(b))
                for k in range(6):
                    st=await g.ev("L.st()")
                    if st.get('pop'):print('   弹窗',st['pop']['title'],st['pop']['body'][:80].replace('\n',' '),st['pop']['btns']);await s.tapdom('#pbtns button',idx=0);await asyncio.sleep(.2)
                    else:break
                for k in range(8):
                    if await g.ev("SCREEN")=='play' and not await g.ev("PAUSED"):break
                    await asyncio.sleep(.6);await g.ev("window.__fr(20),1")
                print('   恢复后',await g.ev("[SCREEN,PAUSED,!!G.pine.trip]"))
            await g.ev("(South.enter('hollow',{}),1)");await asyncio.sleep(2);await g.ev("CH.southV1.hollow={...(CH.southV1.hollow||{}),boat:1,basket:1},1");await enter(g,'waste');await g.ev("(South.enter('hollow',DT.maps.hollow.points.port),1)");await asyncio.sleep(1.5);await s.frames(4)
            print('船',await g.ev("G.pine.controls().map(a=>a.label)"));await g.ev("G.pine.controls().find(a=>a.id==='sail')?.act(),1");await g.ev("L.adv(20)");await s.pic('船上',4);await s.hide(5);print('## 船上切后台',await g.ev("[SCREEN,PAUSED,!!G.pine.voyage]"));print('船上传送',await g.ev("Journey.canWarp('bell')"));await g.ev("PAUSED?0:L.adv(90)");print('   靠岸',await g.ev("[!!G.pine?.voyage,SCREEN,PAUSED]"));await s.pic('靠岸',4)
        elif grp=='elite':                                  # 野外稀有、游荡精英、隐藏首领
            await mk(6 if fac=='seal' else 6,9 if False else 21);await g.ev("CH.lv=8,1")
            for z in ('pine','peach','waste'):
                await enter(g,z);
                if z=='waste':await g.ev("CH.southV1.story.props={pit:'kill',crystal:'kill'},1");await g.ev("L.adv(30)")
                R=await g.ev("G.units.filter(u=>u.pineActor?.rare).map(u=>[u.id,u.name,u.lv,u.pineActor.x,u.pineActor.y,u.hpMax,!!u.pineActor.roamer])");print('## 稀有怪',z,J(R));P=await g.ev("G.units.filter(u=>u.team===1&&u.mob).map(u=>u.name+u.lv)");print('   全部怪',len(P),J(P))
                for e in R:
                    a=await g.ev("[CH.xp,CH.lv,CH.gold,CH.bag.length,L.T()]");r=await goto(s,z,e[3],e[4],150);await s.pic('精英_'+e[1],4)
                    await g.ev("(()=>{const u=G.byId[%d];if(u?.alive){G.input.target=u.id;return 1}return 0})()"%e[0])
                    for k in range(24):
                        await g.ev("(()=>{const u=G.byId[%d];if(u?.alive&&G.player.alive&&G.player.target!==u.id)G.input.target=u.id;return 1})()"%e[0]);await g.ev("L.go(4,{mode:2,noact:1,notrack:1})")
                        if k==1:await s.pic('打_'+e[1],4)
                        if not await g.ev("!!G.byId[%d]?.alive"%e[0]):break
                    b=await g.ev("[CH.xp,CH.lv,CH.gold,CH.bag.length,L.T()]");print('   精英',e[1],e[2],'级 血',e[5],r,'打死' if k<23 else '没打死',a,'→',b,'提示',[x[2] for x in await g.ev("L.log.slice(-6)")]);
        elif grp=='mates':
            await mk(3,6);tot=0
            for z in (home,'waste',city0,ohome):
                await enter(g,z);await s.frames(10);n=await g.ev("G.pine.friends?(G.pine.friends.menu(),1):0");await asyncio.sleep(.2);await s.pic('同伴名单_'+z,1);st=await g.ev("L.st()");print('## 同伴名单',z,J(st.get('pop')))
                names=[b for b in (st.get('pop') or {}).get('btns',[]) if b!='稍后']
                for nm in names:
                    await s.tapdom('#pbtns button',text=nm);await asyncio.sleep(.2);st=await g.ev("L.st()");p=st.get('pop') or {};print('   ',nm,'|',p.get('body','').replace('\n',' ')[:170],'|',p.get('btns'))
                    if nm==names[0]:await s.pic('同伴_'+nm,1)
                    b=next((x for x in p.get('btns',[]) if '同行' in x),None)
                    if b:await s.tapdom('#pbtns button',text=b);await asyncio.sleep(.15);await g.ev("L.adv(20)");print('       邀请后 队伍',await g.ev("G.party.length"),'提示',(await g.ev("L.log.slice(-1)")))
                    await g.ev("SCREEN==='pop'?($$('#pbtns button')[$$('#pbtns button').length-1].click(),1):0");await asyncio.sleep(.2);await g.ev("G.pine.friends.menu(),1");await asyncio.sleep(.18)
                await g.ev("SCREEN==='pop'?($$('#pbtns button')[$$('#pbtns button').length-1].click(),1):0");await asyncio.sleep(.2);await g.ev("L.adv(80)");await s.pic('结伴_'+z,6);print('   离开前队伍',await g.ev("G.party.map(u=>u.name)"))
        elif grp=='rival':
            await mk(7,21);await enter(g,'waste');await g.ev("L.adv(10)")
            R=await g.ev("G.units.filter(u=>u.pineActor?.rival).map(u=>[u.id,u.name,u.lv,u.pineActor.x,u.pineActor.y])");print('## 敌对冒险者',J(R))
            for e in R[:4]:
                r=await goto(s,'waste',e[3],e[4],120);await s.pic('遇敌_'+e[1],4);a=await g.ev("[CH.southV1.pkWins||0,G.player.alive,L.T()]")
                for k in range(16):
                    await g.ev("(()=>{const u=G.byId[%d];if(u?.alive&&G.player.alive&&G.player.target!==u.id)G.input.target=u.id;return 1})()"%e[0]);await g.ev("L.go(4,{mode:2,noact:1,notrack:1})")
                    if k==1:await s.pic('对打_'+e[1],4)
                    if not await g.ev("!!G.byId[%d]?.alive&&G.player.alive"%e[0]):break
                print('   打',e[1],e[2],'级',r,a,'→',await g.ev("[CH.southV1.pkWins||0,G.player.alive,L.T(),G.pine.fight.info().protect]"),[x[2] for x in await g.ev("L.log.slice(-4)")]);await g.ev("L.adv(80)")
            print('## 两军相遇任务',await g.ev("[G.pine.state.story.pk,G.pine.story.log().filter(q=>q.id==='raid'||q.id==='contest').map(q=>[q.title,q.desc])]"))
        elif grp=='xiong':                                   # 凶水泽：从祭坛进、打一场、退出、再进接着打
            await mk(18,21);await g.ev("CH.qlV1={id:'altar',main:20,part:0,visits:{altar:true},done:{},flags:{},wild:{},extras:{},depths:{},xpSlots:[],clock:0,mode:2},1");await g.ev("(window.__r=0,QL.enter().then(x=>window.__r=1),1)");await wait(g,"window.__r&&!!G.ql",60);await s.frames(6);await s.pic('祭坛')
            print('按钮',await g.ev("L.st().ctx"),await g.ev("L.st().track"));await g.ev("QStory.dungeon(),1");await asyncio.sleep(.3);st=await g.ev("L.st()");await s.pic('进本弹窗',1);print('## 进本弹窗',J(st.get('qd')))
            await s.tapdom('#s-ql [data-choice]',idx=0);await asyncio.sleep(2.5);await s.frames(6);print('进去了',await g.ev("[G.kind,G.dgId,!!G.qlFerry,G.stage.n,SCREEN]"));
            if await g.ev("SCREEN")=='pop':st=await g.ev("L.st()");print('   首次弹窗',st['pop']['title']);await s.pic('首次弹窗',1);await s.tapdom('#pbtns button',idx=0);await asyncio.sleep(.3)
            await s.pic('本内',6);t=await g.ev("L.t");first=None
            for rnd in range(2):
                for k in range(140):
                    r=await g.ev("(()=>{for(let i=0;i<30&&SCREEN==='play';i++)L.adv(1);return [SCREEN,G.five?.done,G.state,!!G.qlFerry]})()")
                    if r[0]=='pop' or r[0]=='ql':
                        st=await g.ev("L.st()");p=st.get('pop') or {};bt=p.get('btns') or [];
                        if p.get('title')!=first:first=p.get('title');print('   弹窗',p.get('title'),bt);await s.pic('本_'+str(p.get('title'))[:8],1)
                        await s.tapdom('#pbtns button',idx=0);await asyncio.sleep(.2)
                    if rnd==0 and (r[1] or 0)>=2 or not await g.ev("!!G.qlFerry"):break
                print('## 凶水泽 第',rnd+1,'次 停在',r,'用了',round((await g.ev("L.t")-t)/30),'秒')
                if rnd==0:
                    await s.frames(3);await g.ev("(()=>{const b=HUD.menu;window.__pt('down',3,b.x,b.y);window.__pt('up',3,b.x,b.y);return 1})()");await asyncio.sleep(.2);await s.pic('本内菜单',1);st=await g.ev("L.st()");print('   菜单',J(st.get('pop')));await s.tapdom('#pbtns button',text='回青岚泽');await asyncio.sleep(1.5);print('   出来',await g.ev("[!!G.ql,G.ql?.id,QL.state.ferry]"),await g.ev("L.log.slice(-2)"));await s.frames(4);await s.pic('出本')
                    await g.ev("QStory.dungeon(),1");await asyncio.sleep(.3)
                    if await g.ev("SCREEN")=='ql':await s.tapdom('#s-ql [data-choice]',idx=0)
                    else:await g.ev("L.go(60,{mode:2,noact:1})");await g.ev("QStory.dungeon(),1");await asyncio.sleep(.3);await s.tapdom('#s-ql [data-choice]',idx=0)
                    await asyncio.sleep(2);print('   再进',await g.ev("[!!G.qlFerry,G.five?.done,G.stage?.n]"))
            print('   结束',J(await g.ev("L.st()"))[:300])
        print('## 卡住',s.stuck,'报错',len(g.errors),J(g.errors[:4]),J(await g.ev("khFaults().slice(0,4)")));await s.out('p5')
    finally:await bye(g)
asyncio.run(main())
