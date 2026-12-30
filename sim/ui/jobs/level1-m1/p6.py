# 世界图、区域图、传送、渡船、走路过图、路点能不能走到。参数：组(world/region/gates/paths) 阵营
import sys
from l1 import *
Z=['bell','pine','waste','peach','sun','marsh','youshan','zhuolu']
async def main():
    grp,fac=sys.argv[1:3];g=await boot(char=False)
    try:
        s=Play(g,'A',2,0,True,'%s_%s'%(grp,fac));await s.start(31)
        if grp=='world':
            for lv in (1,3,9,10,19,20):
                await g.ev("SAVE.chars.length=0,1");print(await g.ev("L.mk({fac:'%s',cls:'mage',ti:0,lv:%d,i:%d,name:'阿%d'})"%(fac,lv,0 if lv<3 else 6 if lv<9 else 19 if lv<10 else 21,lv)))
                await g.ev("(CH.southV1.visits={},South.enter(CH.fac==='seal'?'pine':'peach'),1)");await wait(g,"!!G&&!!G.pine",30);await asyncio.sleep(.8);await s.frames(4)
                await g.ev("(()=>{const m=HUD.map;window.__pt('down',3,m.x+m.w/2,m.y+m.h/2);window.__pt('up',3,m.x+m.w/2,m.y+m.h/2);return 1})()");await asyncio.sleep(.25);a=await g.ev("SCREEN");await s.pic('区域图%d级'%lv,2)
                r=await s.tapdom('.ra-world',idx=0);await asyncio.sleep(.25);b=await g.ev("SCREEN");await s.pic('世界图%d级'%lv,2)
                print('## 世界图',lv,'级 点小地图→',a,'点世界地图→',b,J(await g.ev("%s.map(z=>[z,Journey.canWarp(z)||'能去'])"%J(Z))))
                await g.ev("WorldAtlas.close(),1")
                for z in Z:
                    if await g.ev("Journey.canWarp('%s')"%z):continue
                    await g.ev("(window.__w=0,Promise.resolve(Journey.warp('%s')).then(x=>window.__w=1),1)"%z);t0=time.time();await wait(g,"!!window.__w",40);await s.settle(40);await s.frames(6)
                    st=await g.ev("L.st()");print('   传送',z,'→',st.get('z'),st.get('scr'),'任务栏',st.get('track'),'按钮',st.get('ctx'),'提示',st.get('hint'),round(time.time()-t0,1),'秒')
                    if lv in(1,10,20):await s.pic('%d级到%s'%(lv,z),6)
        elif grp=='region':
            await g.ev("L.mk({fac:'%s',cls:'mage',ti:0,lv:20,i:21})"%fac)
            for z in ['bell','pine','waste','peach','sun','hollow']:
                await g.ev("(South.enter('waste'),1)");await asyncio.sleep(.5)
                if z=='hollow':await g.ev("(South.enter('hollow',{}),1)")
                else:await g.ev("(South.enter('%s'),1)"%z)
                await wait(g,"!!G&&!!G.pine",30);await asyncio.sleep(1.6);await s.frames(6);await g.ev("Journey.localMap(),1");await asyncio.sleep(.4);await s.pic('图_'+z,2)
                rows=await g.ev("[...document.querySelectorAll('.ra-row')].map(r=>r.innerText.replace(/\\n/g,' '))");print('## 区域图',z,len(rows),J(rows));await g.ev("RegionAtlas.close(),1")
                sites=await g.ev("Object.entries(DT.maps['%s'].points).map(([k,p])=>[k,p.n,p.x,p.y])"%z);bad=[]
                for a in sites:
                    n=await g.ev("(()=>{const o={};const P=DT.maps['%s'].points;for(const [k,p] of Object.entries(P)){if(k==='%s')continue;const r=DT.path('%s',P['%s'],p);if(!r.length)o[k]=1}return Object.keys(o)})()"%(z,a[0],z,a[0]))
                    if n:bad.append([a[0],n])
                print('   地标两两走不通的',bad)
        elif grp=='gates':
            await g.ev("L.mk({fac:'%s',cls:'mage',ti:0,lv:10,i:21})"%fac);await g.ev("(South.enter('bell'),1)");await wait(g,"!!G&&!!G.pine",30);await asyncio.sleep(1.5)
            for z in ['pine','waste','peach','sun','peach','waste','pine','bell']:
                a=await g.ev("[G.pine.zone,L.T()]");await g.ev("G.pine.walk('%s',DT.maps['%s'].start)"%(z,z))
                for k in range(60):
                    r=await g.ev("L.go(6,{mode:2,noact:1,notrack:1})")
                    if await g.ev("!!G&&!!G.pine&&G.pine.zone==='%s'&&!G.pine.trip"%z):break
                    if k%8==7:await g.ev("G.pine.trip?0:G.pine.walk('%s',DT.maps['%s'].start)"%(z,z))
                b=await g.ev("[G.pine.zone,L.T(),Math.round(G.pine.p.x),Math.round(G.pine.p.y)]");print('## 走过去',a[0],'→',z,'到了' if b[0]==z else '没到 '+str(b),round(b[1]-a[1]),'秒');await s.pic('走到'+z,6)
            await g.ev("G.pine.change(G.pine.zone,'port'),1");await s.frames(3);print('码头',await g.ev("[G.pine.zone,G.pine.controls().map(a=>a.label)]"))
            for k in range(2):
                await g.ev("(()=>{const a=G.pine.controls().find(a=>a.label==='渡船');if(a)a.act();return !!a})()");await asyncio.sleep(.2);await s.pic('渡船%d'%k,2);st=await g.ev("L.st()");print('   渡船弹窗',J(st.get('pop')))
                if st.get('pop'):await s.tapdom('#pbtns button',idx=0);await asyncio.sleep(1);await s.frames(4);print('   到',await g.ev("G.pine.zone"))
            # 过图口按钮
            for z,to in [('bell','toPine'),('pine','toBell'),('pine','toWaste'),('waste','toPine'),('waste','toPeach'),('waste','toMarsh'),('peach','toWaste'),('peach','toSun'),('sun','toPeach')]:
                await g.ev("G.pine.change('%s','%s'),1"%(z,to));await asyncio.sleep(.6);await s.frames(3);print('   路口',z,to,await g.ev("G.pine.controls().map(a=>a.id+':'+a.label)"));await s.pic('口_%s_%s'%(z,to),4)
        elif grp=='paths':
            await g.ev("L.mk({fac:'%s',cls:'mage',ti:0,lv:20,i:21})"%fac);await g.ev("(window.__r=0,QL.enter('bridge').then(x=>window.__r=1),1)");await wait(g,"window.__r&&!!G.ql",60)
            print('## 青岚泽地标两两',J(await g.ev("(()=>{const o=[],P=QAll.map(p=>[p.id,QL.spawn(p.id)]);for(const [a,p] of P)for(const [b,q] of P)if(a!==b&&!QGeo.path(p.x,p.y,q.x,q.y).length&&!QGeo.clear(p.x,p.y,q.x,q.y))o.push(a+'→'+b);return o})()")))
            print('## 水下六片两两',J(await g.ev("(()=>{const o=[];QL.state.depths={0:1,1:1,2:1,3:1,4:1,5:1};for(let i=0;i<6;i++)for(let j=0;j<6;j++)if(i!==j){const p=QDeep.point(i),q=QDeep.point(j);if(!QDeep.path(p.x,p.y,q.x,q.y).length)o.push(i+'→'+j)}return o})()")))
            for dep in (0,1):
                if dep:await g.ev("(window.__r=0,QL.jump('sub',QDeep.point(2)).then(x=>window.__r=1),1)");await wait(g,"window.__r",40)
                await s.frames(5);await g.ev("Journey.localMap(),1");await asyncio.sleep(.5);await s.pic('青岚泽图%d'%dep,2);print('## 图列表',J(await g.ev("[...document.querySelectorAll('.ra-row')].map(r=>r.innerText.replace(/\\n/g,' '))")));await g.ev("RegionAtlas.close(),1")
            for tab in ['journal','tasks','mates','water']:await g.ev("QL.panel('%s'),1"%tab);await asyncio.sleep(.5);await s.pic('行记_'+tab,1);await g.ev("QL.close(),1")
        await s.out('p6')
    finally:await bye(g)
asyncio.run(main())
