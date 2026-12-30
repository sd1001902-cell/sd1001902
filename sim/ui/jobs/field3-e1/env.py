# 不同屏幕、苹果内核、慢网、缺图：python3 env.py size 宽 高 [webkit] | x3 | slow | miss
from f3 import *
from cloudmap import up,uv
async def tour(g,t,ids):
    out=[];lab=[]
    for z in ids:
        q=await g.ev("[Ridge.QPts['%s'].x,Ridge.QPts['%s'].y]"%(z,z));await hero(g,*q);await tiles(g,*q);await g.ev(CALM);await fr(g,100);f=await g.shot(t+z,q=84);out.append(f);lab.append(t+NAME[z]);print(z,stats(f))
    return out,lab
async def main():
    mode=sys.argv[1]
    if mode=='size':
        w,h=int(sys.argv[2]),int(sys.argv[3]);eng='webkit' if len(sys.argv)>4 else 'chrome';t=('wk' if eng=='webkit' else '')+'%d_'%w
        g=await boot(cls='warrior',gear='T3',w=w,h=h,dpr=2 if w<1000 else 1.5,engine=eng);O=[];L=[]
        print('视野',await into(g,'youshan',rv1(20,20,'s',sides=SIDES_S)),await g.ev("[LW,LH,CV.width,CV.height,PXS]"));a,b=await tour(g,t,['s01','s09','s15','s17']);O+=a;L+=b
        await g.ev("window.__clkOff()");await g.ev("Ridge.QL.launch('')");await g.ev(CLOCK);await asyncio.sleep(.3);await fr(g,80);O.append(await g.shot(t+'fly',q=84));L.append(t+'飞行');await g.ev("Ridge.Flight.cancel()")
        await g.ev("window.__clkOff()");await into(g,'zhuolu',rv1(20,40,'g',sides=SIDES_G));a,b=await tour(g,t,['g01','g06','g11','g16']);O+=a;L+=b
        await bye(g);g=await boot(cls='warrior',gear='T3',w=w,h=h,dpr=2 if w<1000 else 1.5,engine=eng);print('上山',await up(g))
        for nm,u,v in (('湖',0,60),('台',-3180,-430),('台东',-2700,-420)):await uv(g,u,v);await fr(g,100);O.append(await g.shot(t+'c'+nm,q=84));L.append(t+'云上'+nm)
        for i in range(0,len(O),6):sheet(O[i:i+6],'E%s%02d'%(t,i//6),2,790,L[i:i+6],q=84)
        for f in O:os.remove(f)
    if mode=='x3':      # 三倍屏一比一局部，人和地面清晰度
        g=await boot(cls='warrior',gear='T3',w=844,h=390,dpr=3);O=[];L=[]
        for zone,k,ids in (('youshan','s',['s01','s05','s09','s12','s14']),('zhuolu','g',['g01','g05','g10','g11','g17'])):
            if k=='g':await g.ev("window.__clkOff()")
            await into(g,zone,rv1(0,20,'s') if k=='s' else rv1(20,20,'g'));print(await g.ev("[PXS,CV.width,VIEW.z]"))
            for z in ids:
                u=await g.ev("(()=>{const p=Ridge.QPts['%s'],e=G.units.filter(u=>u.team===1&&u.alive).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];return [e.x,e.y,e.name]})()"%z);await hero(g,u[0]-70,u[1]+20);await cam(g,u[0]-35,u[1]);await tiles(g,u[0],u[1]);await g.ev(CALM);await fr(g,24)
                f=await g.shot('x_'+z,q=92,clip=dict(x=290,y=95,width=264,height=190));O.append(f);L.append(NAME[z]+' '+u[2]+' 三倍屏');print(z,stats(f))
            await cam(g)
        for i in range(0,len(O),6):sheet(O[i:i+6],'X3_%02d'%(i//6),2,792,L[i:i+6],q=90)
        for f in O:os.remove(f)
    if mode=='slow':      # 差网骑马跑涿鹿，看地面多久清楚
        g=await boot(cls='warrior',gear='T3',w=844,h=390,dpr=2,net=(200,150));t0=time.time();await setrv(g,rv1(20,40,'g',sides=SIDES_G));r=await ridge(g,'zhuolu');print('差网进涿鹿用时',round(time.time()-t0,1),r);O=[];L=[];await g.shot('s0',q=84)
        n0=len(g.reqs);print('进图下了',sum(x[1] for x in g.reqs if 'art/' in x[0])//1024,'KB',len([1 for x in g.reqs if 'art/' in x[0]]),'张')
        await g.ev(E("khMountGrant(CH,'horse');khMountChoose(CH,'horse');khMountSync(G,CH);const p=Ridge.QL.spawn('g08');Ridge.QL.nav(p,'g08',12);return 1"))
        for i in range(14):
            await asyncio.sleep(2.5);f=await g.shot('slow%d'%i,q=82);O.append(f);L.append('差网骑行 %.1f 秒'%((i+1)*2.5));print(i,await g.ev("[Math.round(G.player.x),Math.round(G.player.y)]"),stats(f,(.1,.1,.9,.9)),'下了',len(g.reqs)-n0)
        for i in range(0,len(O),6):sheet(O[i:i+6],'SL_%02d'%(i//6),3,530,L[i:i+6],q=82)
        for f in O:os.remove(f)
    if mode=='miss':
        for nm,mis,zone,rv in (('少一块地面',['plain-2-7'],'zhuolu',rv1(20,40,'g')),('少一张景物',['zhuolu/shield'],'zhuolu',rv1(20,40,'g')),('远处少地面',['plain-8-','plain-9-'],'zhuolu',rv1(20,40,'g')),('雪山少一张',['s09-'],'youshan',rv1(20,20,'s')),('雪山少树图',['ridge/grove'],'youshan',rv1(20,20,'s'))):
            g=await boot(cls='warrior',gear='T3',w=844,h=390,dpr=2,missing=mis);await setrv(g,rv);t0=time.time();await g.ev(E("window.__r=0;Ridge.QL.enter('%s').then(x=>window.__r=x?1:2);return 1"%zone));r=await wait(g,'window.__r',75);print(nm,'结果',{1:'进去了',2:'没进去',None:'75 秒没反应'}.get(r,r),round(time.time()-t0,1),'秒',await g.ev("[SCREEN,G&&G.ridge?G.ridge.id:'',!!G]"));await asyncio.sleep(.5);await g.shot('miss_'+nm,q=84)
            if nm=='远处少地面' and r==1:
                q=await g.ev("[Ridge.QPts.g11.x,Ridge.QPts.g11.y]");await hero(g,*q);await asyncio.sleep(3);await g.shot('miss_远处2',q=84)
            print(g.errors[:3]);await bye(g)
        return
    print('报错',g.errors[:5],await g.ev("khFaults().map(r=>[r.where,r.n,r.text.slice(0,300)])"));await bye(g)
asyncio.run(main())
