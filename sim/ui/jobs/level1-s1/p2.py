# 第一章支线、巡猎、秘藏、路边活动、野外事件：满足条件的角色逐个做完，两种选法。参数：阵营 职业 天赋系 策略 组(town/waste1/waste2/river/find/folk/wind) 拍照
import sys
from l1 import *
G1={'town':['grain','chime','sealPatrol','stars','foxlight','day','roots','oath','herbs','millSong','pineRope','paw','tea','paper','fox','boatSong','lamp','letter'],
 'waste1':['tools','teeth','millHunt','pitHunt','boatBed','lastWater','tithe','bones'],'waste2':['shards','other','penitent','archHunt','fordHunt','sentinel'],'river':['rope','pillar','northBoat','beacon','firstSail','fishLamp','starShell']}
async def main():
    fac,cls,ti,pol,grp,shots=sys.argv[1:7];g=await boot(char=False)
    try:
        s=Play(g,pol,2,int(ti),shots=='1','%s_%s_%s'%(grp,fac,pol));await s.start(777)
        print(await g.ev("L.mk({fac:'%s',cls:'%s',ti:%s,lv:10,i:21})"%(fac,cls,ti)))
        zone={'town':'bell' if fac=='seal' else 'sun'}.get(grp,'waste')
        await g.ev("(South.enter('%s'),1)"%zone);await wait(g,"!!G&&!!G.pine&&!!G.pine.nativeGame",40);await asyncio.sleep(1.5)
        if grp in G1:
            for id in G1[grp]:
                if id=='other':await g.ev("G.pine.state.story.branch=%s,1"%J('pit' if pol=='A' else 'crystal'))
                if id=='sentinel':await g.ev("CH.dg.golem=1,G.pine.state.story.firstBoss=1,1")
                a=await g.ev("[CH.lv,CH.xp,CH.gold,CH.pot,CH.bag.length,L.T()]");r0=await g.ev("G.pine.story.track(%s)"%J(id))
                if r0 is not True:print('## 接不了',id,r0,await g.ev("G.pine.story.log().filter(q=>q.id===%s)"%J(id)));continue
                n=len(s.rows);w0=s.t0;s.t0=time.time()
                r=await s.run("!!G.pine&&G.pine.story.log().some(q=>q.id===%s&&q.done)"%J(id),maxsec=99999,wall=240,step=90)
                b=await g.ev("[CH.lv,CH.xp,CH.gold,CH.pot,CH.bag.length,L.T()]");print('## 支线',id,r,'前',a,'后',b,'步',len([x for x in s.rows[n:] if x['k']=='办']),await g.ev("G.pine?G.pine.story.log().filter(q=>q.id===%s).map(q=>[q.title,q.desc,q.done]):0"%J(id)))
                again=await g.ev("G.pine?[G.pine.story.track(%s),G.pine.story.interact(%s)]:0"%(J(id),J(id)));print('   再点一次',again)
        elif grp=='find':
            for z in ['bell','pine','waste','peach','sun']:
                await g.ev("(South.enter('%s'),1)"%z);await asyncio.sleep(1.2)
                for a in await g.ev("G.pine.story.relics('%s').map(a=>[a.id,a.title,a.at.x,a.at.y,a.label])"%z):
                    await g.ev("G.pine.walk('%s',{x:%f,y:%f})"%(z,a[2],a[3]));t0=await g.ev("L.T()")
                    for k in range(40):
                        r=await g.ev("L.go(4,{mode:2,noact:1,notrack:1})");c=await g.ev("G.pine?G.pine.controls().map(x=>[x.id,x.label]):[]")
                        if any(x[0]==a[0] for x in c) or (await g.ev("SCREEN"))!='play':break
                    st=await g.ev("L.st()");p1=await s.pic('秘_'+a[1]);ok=False;got=await g.ev("[CH.gold,L.T()]")
                    for k in range(5):
                        await g.ev("(()=>{const a=G.pine.controls().find(x=>x.id===%s);if(a)a.act();return !!a})()"%J(a[0]));await asyncio.sleep(.05);st=await g.ev("L.st()")
                        if st.get('pop'):await s.popup(st)
                        ok=await g.ev("CH.southV1.story.found[%s]===2"%J(a[0]))
                        if ok:break
                    print('## 秘藏',z,a[0],a[1],'拿到' if ok else '没拿到','走了',round(got[1]-t0,1),'秒 控件',c,'金币',got[0],'→',await g.ev("CH.gold"));await s.pic('秘后_'+a[1],8)
        elif grp=='folk':
            T={'needle':1.8,'wind':2.7,'echo':1.56};K={'petals':'trail','skiff':'needle','otter':'hold','escapement':'needle','mail':'trail','sail':'wind','drum':'echo','firefly':'trail','wish':'hold','stars':'needle','cinder':'trail','stoneBeat':'echo'}
            for z in ['pine','peach','bell','sun','waste']:
                await g.ev("(South.enter('%s'),1)"%z);await asyncio.sleep(1.2)
                for a in await g.ev("G.pine.events.places().map(a=>[a.key,a.title,a.at.x,a.at.y,a.desc])"):
                    await g.ev("G.pine.walk('%s',{x:%f,y:%f})"%(z,a[2],a[3]));gold=await g.ev("CH.gold");n0=await g.ev("L.log.length");t0=await g.ev("L.T()")
                    for k in range(30):
                        await g.ev("L.go(4,{mode:2,noact:1,notrack:1})")
                        if not await g.ev("!!G.pine.trip"):break
                    c=await g.ev("G.pine.controls().map(x=>[x.id,x.label])");p1=await s.pic('路_'+a[1]);kind=K.get(a[0],'pine');res=[]
                    async def hit():return await g.ev("(()=>{const x=G.pine.events.action();if(!x)return null;x.act();return x.label})()")
                    done="!!CH.southV1.pineDays?.[%s]"%J(a[0])
                    res.append(await hit())
                    if kind in T:
                        await g.ev("L.pt=G.pine.t,1");await g.ev("L.adv(5)");res.append('早按:'+str(await hit()));await g.ev("L.adv(1)");n1=await g.ev("L.log.length")
                        for k in range(6):
                            if await g.ev(done):break
                            # 从“早按/重按”那刻不重置周期，按绘制同一公式等到对的时刻
                            await g.ev("(()=>{const cyc=%f,want=%f;const t=G.pine.t-L.pt;const k=(want/cyc-(t/cyc)%%1+1)%%1;L.adv(Math.max(1,Math.round(k*cyc*10)));return 1})()"%({'echo':2.4}.get(kind,3.6),T[kind])) if await g.ev("L.pt!=null") else await g.ev("L.adv(3)")
                            nb=await g.ev("L.log.length");res.append(await hit())
                            if a[0]=='drum' and not any('两圈' in x[2] for x in await g.ev("L.log.slice(%d)"%nb)):await g.ev("L.pt=G.pine.t,1")
                            await g.ev("L.adv(1)")
                    elif kind=='trail':
                        for k in range(8):
                            if await g.ev(done):break
                            res.append(await hit());
                            for q in range(12):
                                await g.ev("L.adv(5)")
                                if not await g.ev("!!G.pine.trip"):break
                            await g.ev("L.adv(4)")
                    elif kind=='hold':await g.ev("L.adv(32)")
                    else:
                        for k in range(8):
                            if await g.ev(done):break
                            await g.ev("L.go(8,{mode:2,noact:1,notrack:1})");lb=await g.ev("G.pine.events.action()?.label||''")
                            if '等' in lb:
                                for q in range(40):
                                    await g.ev("L.adv(1)");lb=await g.ev("G.pine.events.action()?.label||''")
                                    if '咬钩' in lb:break
                            res.append(await hit())
                    await s.pic('路后_'+a[1],8);print('## 路边',z,a[0],a[1],'完成' if await g.ev(done) else '没完成','按过',res,'控件',c,'金币',gold,'→',await g.ev("CH.gold"),'提示',[x[2] for x in (await g.ev("L.log.slice(%d)"%n0)) if x[1]=='toast'][:8])
        elif grp=='wind':
            for id in ['wagon','herd','ore','ferry']:
                at={'wagon':(565,877),'herd':(978,810),'ore':(1264,553),'ferry':(926,82)}[id];await south(g,'waste',at[0]*1.5+30,at[1]*1.5+26);await s.ev("PineField.sync(G),1")
                for k in range(24):
                    await g.ev("L.adv(80)")
                    if await g.ev("G.pine.wind.sites().some(a=>a.id===%s)"%J(id)):break
                a=await g.ev("[CH.lv,CH.xp,CH.gold,L.T()]")
                for rep in range(2):
                    for k in range(40):
                        st=await g.ev("L.st()")
                        if st.get('pop'):await s.popup(st);continue
                        if await g.ev("(CH.southV1.wind8.won[%s]||0)>%d"%(J(id),rep)):break
                        w=await g.ev("(()=>{const a=G.pine.wind.action();if(a&&!G.pine.fight.info().battle){a.act();return a.label}const x=G.pine.wind.sites().find(a=>a.id===%s);if(x&&!G.pine.trip&&dDist(G.pine.p,x.at)>20&&!G.pine.fight.info().battle)G.pine.walk('waste',x.at);return ''})()"%J(id))
                        if w:await s.pic('事件_%s_%s'%(id,w[:8]));continue
                        await g.ev("L.go(5,{mode:2,noact:1,notrack:1,ti:%s})"%ti)
                    b=await g.ev("[CH.lv,CH.xp,CH.gold,L.T(),CH.southV1.wind8.won]");print('## 野外事件',id,'第',rep+1,'次',a,'→',b);a=b
                    await g.ev("L.adv(1300)")
        print('## 卡住',s.stuck,'报错',len(g.errors));await s.out('p2')
    finally:await bye(g)
asyncio.run(main())
