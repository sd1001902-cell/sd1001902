# 第三轮定点：python3 chk4.py solid | yards | wkenter | upslow
from f3 import *
from cloudmap import up,uv
async def main():
    mode=sys.argv[1];out=[];lab=[]
    async def snap(nm,t,clip=None,q=90):f=await g.shot(nm,q=q,clip=clip);out.append(f);lab.append(t)
    def flush(nm,c=2,w=790,n=6):
        for i in range(0,len(out),n):sheet(out[i:i+n],'%s_%02d'%(nm,i//n),c,w,lab[i:i+n],q=88)
        for f in out:os.remove(f)
    if mode=='solid':      # 会变的小物件能不能站上去
        g=await boot(cls='warrior',gear='T3',w=844,h=390,dpr=2);await into(g,'youshan',rv1(20,20,'s',sides=SIDES_S));await hud(g,False)
        for z,x,y,t in (('s10',560,243,'救人后围起来的冰窟窿'),('s17',393,196,'煎药小桌'),('s08',341,178,'铁砧'),('s11',451,226,'栈上药橇'),('s13',117,227,'晒药匾')):
            q=await g.ev("(()=>{const p=Ridge.QXY('%s',%d,%d);return [p.x,p.y]})()"%(z,x,y));a=await g.ev("(()=>{const p=Ridge.QXY('%s',%d,%d);return [p.x,p.y]})()"%(z,x-120,y+25));await hero(g,*a);await g.ev(CALM)
            # 真用摇杆方向走过去：把输入朝目标推，走 2.5 秒
            r=await g.ev(E("const T=[%f,%f];let n=0;for(let i=0;i<200;i++){const p=G.player,dx=T[0]-p.x,dy=T[1]-p.y,d=Math.hypot(dx,dy);if(d<8)break;KEYS['a']=dx<-4?1:0;KEYS['d']=dx>4?1:0;KEYS['w']=dy<-4?1:0;KEYS['s']=dy>4?1:0;__fr(1);n++}for(const k of 'wasd')KEYS[k]=0;__fr(12);return [n,Math.round(G.player.x-T[0]),Math.round(G.player.y-T[1])]"%tuple(q)));print(t,'走了帧数和离目标',r);await cam(g,q[0],q[1]-20);await fr(g,20);await snap('v%d'%len(out),t,dict(x=262,y=70,width=320,height=230));await cam(g)
        flush('SOLID',3,520,6)
    if mode=='yards':      # 从接篮台真按按钮进街、进镇、进回信埠；在街里关掉再进来
        g=await boot(cls='warrior',gear='T3',w=844,h=390,dpr=2);print('上山',await up(g));await g.ev("window.__clkOff()")
        async def go(nm,u,v):
            await uv(g,u,v);await asyncio.sleep(.6);await g.ev("Ridge.QL.status()");s=await g.ev("HUD.ctxOn&&HUD.ctxOn.s");await g.ev(E("HUD.ctxOn&&HUD.ctxOn.fn();return 1"));await asyncio.sleep(3);print(nm,'按钮',s,'到了',await g.ev("[G.ridge.id,Math.round(G.player.x*.85),Math.round(G.player.y*.527),G.npcs.map(n=>n.n+(n.mark||''))]"))
        await go('进接信街',-2700,-430);await snap('y0','接信街 进来第一眼')
        for i,(u,v) in enumerate(((-1928,1015),(-1700,1010))):await uv(g,u,v);await asyncio.sleep(1);await snap('y1%d'%i,'接信街 %d'%i)
        # 在街里刷新页面，再点继续
        await g.ev("saveGame()");await g.pg.reload();await g.pg.wait_for_function('!!window.__ev',timeout=60000);await asyncio.sleep(1.5);await g.ev(QUIET);await g.ev(TOUCH)
        print('刷新后',await g.ev("[SCREEN,(SAVE.chars||[]).length,!!CH]"));await snap('y2','在街里关掉重开：首页')
        await g.ev(E("const c=CH||(SAVE.chars||[])[0];CH=c;window.__r=0;Ridge.QL.enter('youshan',true).then(x=>window.__r=x?1:2);return 1"));print('再进',await wait(g,'window.__r',50));await asyncio.sleep(3);print(await g.ev("[SCREEN,G&&G.ridge&&G.ridge.id,!!(G&&G.ridge&&G.ridge.cloud)]"));await snap('y3','再进来')
        await g.ev(FORCE)
        for nm,u,v in (('去晒衣坡',-1520,1030),('回信埠到接篮台',1504,1030)):
            await go(nm,u,v);await snap('y4%d'%len(out),nm)
            if 'sort' in nm:pass
        for i,(u,v) in enumerate(((1002,1035),(1261,1070),(1440,1040))):
            z=await g.ev("G.ridge.id")
            if z=='wharf':await uv(g,u,v);await asyncio.sleep(1);await snap('y5%d'%i,'晒衣坡和回信埠 %d'%i)
        await g.ev(E("Ridge.QL.setup&&0;return 1"));print(await g.ev("[G.ridge.id]"))
        await uv(g,-80,-70);await asyncio.sleep(.6);await go('去风炉镇',-80,-70);await snap('y6','风炉镇 进来第一眼')
        for i,(u,v) in enumerate(((-310,975),(-160,1060))):
            if await g.ev("G.ridge.id")=='forge':await uv(g,u,v);await asyncio.sleep(1);await snap('y7%d'%i,'风炉镇 %d'%i)
        flush('YARD',2,790,6)
    if mode=='wkenter':      # 苹果内核：真时间进图，看头几秒是不是黑的
        g=await boot(cls='warrior',gear='T3',w=844,h=390,dpr=2,engine='webkit')
        for zone in ('youshan','zhuolu'):
            await setrv(g,rv1(20,40,'s' if zone=='youshan' else 'g',sides=SIDES_S if zone=='youshan' else SIDES_G));t0=time.time();await g.ev(E("window.__r=0;Ridge.QL.enter('%s').then(x=>window.__r=x?1:2);return 1"%zone))
            for i in range(9):
                f=await g.shot('w%s%d'%(zone,i),q=80);st=stats(f);print(zone,'第 %.1f 秒'%(time.time()-t0),'亮度',st['l'],'进去没',await g.ev("[window.__r,SCREEN,G&&G.ridge?G.ridge.id:'']"));out.append(f);lab.append('%s 第 %.1f 秒'%(zone,time.time()-t0));await asyncio.sleep(.7)
        flush('WKE',3,520,18)
    if mode=='upslow':      # 差网：上山、飞到接篮台、进街
        g=await boot(cls='warrior',gear='T3',w=844,h=390,dpr=2,net=(200,150));await setrv(g,rv1(20,20,'s',sides=SIDES_S,idz='s10'));await ridge(g,'youshan','s10');await g.ev(E("const s=Ridge.QL.state;s.main=20;s.journey.maps.s.main=20;return 1"));t0=time.time();n0=len(g.reqs);await g.ev(E("window.__c=0;Ridge.cross().then(r=>window.__c=r?1:2);return 1"));await asyncio.sleep(1.2);await snap('u0','点“云上回信”1 秒后');r=await wait(g,'window.__c',90);print('上山',r,round(time.time()-t0,1),'秒 下了',sum(x[1] for x in g.reqs[n0:])//1024,'KB');await snap('u1','上来了 %.0f 秒'%(time.time()-t0))
        t1=time.time();await uv(g,-900,170);await asyncio.sleep(.5);print('起飞',await g.ev("(()=>{const r=Ridge.QL.launch();return !!Ridge.Flight.active})()"))
        for i in range(12):
            await asyncio.sleep(1.5);s=await g.ev("[Math.round(G.player.x*.85),Math.round(G.player.y*.527),!!Ridge.Flight.active,G.ridge.id]");f=await g.shot('u%d'%(i+2),q=82);out.append(f);lab.append('起飞 %.1f 秒'%(time.time()-t1));print(s,stats(f)['l'])
        flush('UPS',3,520,15)
    print('报错',g.errors[:5],await g.ev("khFaults().map(r=>[r.where,r.n,r.text.slice(0,400)])"));await bye(g)
asyncio.run(main())
