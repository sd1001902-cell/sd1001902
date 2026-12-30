# 第三批：main 0|1 主线 20 步的落点和实物；misc 摆渡、中途返回、跑图缺块、侧渠打通后、自动寻路、宝箱
from f2 import *
async def cr(g,name,x,y,w=420,h=300):
    p=await g.ev(E("const a=W2S(%f,%f),s=CSSH/LH;return [a[0]*s,a[1]*s]"%(x,y)));X=max(0,min(g.w-w,p[0]-w/2));Y=max(0,min(g.h-h,p[1]-h*.62));return await g.shot(name,88,{'x':X,'y':Y,'width':w,'height':h})
async def main():
    part=sys.argv[1];g=await boot('mage' if part=='main' else 'hunter',0,'T1',20)
    try:
        await g.ev(SET);await marsh(g,'bridge');await settle(g);S=[];L=[]
        if part=='main':
            k=int(sys.argv[2])
            for i in range(k*10,k*10+10):
                await g.ev(E("QL.state.main=%d;QL.state.part=0;QL.state.track='';QL.state.flags={};QL.state.depths={0:true,1:true,2:true,3:true,4:true,5:true};return 1"%i))
                a=await g.ev(E("const c=QStory.current();return [c.area,c.room||0,QStory.names[%d]]"%i))
                await (marsh(g,'sub',a[1]) if a[0]=='sub' else marsh(g,a[0]));await g.ev(E("QL.state.main=%d;QL.state.part=0;return 1"%i))
                t=await g.ev(E("const t=QStory.target();return [t.pt.x,t.pt.y,t.label,!!t.active]"))
                await put(g,t[0]-72,t[1]+44);await cam(g,t[0],t[1]-30);await settle(g,20,1.3);b=await g.ev(E("QL.status();return HUD.ctxOn&&HUD.ctxOn.s||''"));S.append(await cr(g,'t/m%02d'%i,t[0],t[1]));L.append('%d %s·%s 键:%s'%(i+1,a[2],t[2],b or '无'));print(L[-1],a[0],round(t[0]),round(t[1]),'怪' if t[3] else '')
            sheet(S,'主线%d'%k,4,480,L,84)
        else:
            # 摆渡
            await g.ev(E("QL.state.main=8;QL.state.part=0;return 1"));await marsh(g,'village');await settle(g);await g.ev(E("QL.state.main=8;QL.status();return 1"));print('听雨村落脚点按钮',await g.ev("HUD.ctxOn&&HUD.ctxOn.s"),await g.ev("[Math.round(G.player.x),Math.round(G.player.y)]"))
            await g.ev(E("HUD.ctxOn.fn();return 1"));t=time.time()
            for i in range(6):S.append(await g.shot('t/b%d'%i,80));L.append('乘船 %.1f秒'%(time.time()-t));await asyncio.sleep(.05)
            print('到了',await g.ev("[G.ql.id,Math.round(G.player.x),Math.round(G.player.y),HUD.ctxOn&&HUD.ctxOn.s]"));sheet(S,'摆渡',3,560,L,80);S=[];L=[]
            # 慢网中途点返回
            g.net=(40,400);await g.ev(E("window.__r=null;QL.jump('altar').then(v=>window.__r=[v]);return 1"));await asyncio.sleep(1.2);S.append(await g.shot('t/s0',80));L.append('慢网 渡泽中')
            print('加载层',await g.ev("document.querySelector('#qloading').innerText"));await g.ev(E("document.querySelector('#qloading button').click();return 1"));await asyncio.sleep(.35);S.append(await g.shot('t/s1',80));L.append('点了返回原地');print('返回后',await g.ev("[window.__r,G.ql.id,PAUSED,FX.toast&&FX.toast.s]"));g.net=None
            # 跑图缺块：先显示低清图，网好了补上
            g.missing=['art/land/\\d'];await g.ev(E("const p=QGeo.snap(3300,1100);for(const u of G.party){u.x=u.px=p.x;u.y=u.py=p.y}return 1"));await asyncio.sleep(1.5);S.append(await g.shot('t/q0',84));L.append('图下不来：先用低清');g.missing=[]
            t=time.time();await asyncio.sleep(1)
            for _ in range(20):
                if await g.ev("window.__pend")==0 and time.time()-t>6:break
                await asyncio.sleep(1)
            S.append(await g.shot('t/q1',84));L.append('网好了 %.0f 秒后'%(time.time()-t));print('缺块失败数',await g.ev("window.__fail.length"),'补图用时',round(time.time()-t))
            # 侧渠打通
            await g.ev(E("QL.state.depths={0:true,1:true,2:true,3:true,4:true,5:true};return 1"));await marsh(g,'sub',1);await g.ev(E("QL.state.depths[4]=true;return 1"));await put(g,-1260,-260);await settle(g,15,1);S.append(await g.shot('t/c0',84));L.append('侧渠打通后 沉船坞这头');await put(g,-1260,20);await asyncio.sleep(1);S.append(await g.shot('t/c1',84));L.append('侧渠打通后 泉窟那头')
            sheet(S,'返回缺块侧渠',3,640,L,84)
            # 自动寻路：点任务从长桥走到各处
            await g.ev(CLOCK);await asyncio.sleep(.4)
            for to in ('reed','seal','deer','village','bamboo','pass','snake','east','altar'):
                await g.ev("__clkOff()");await marsh(g,'bridge');await g.ev(E("window.__ck=0;return 1"));await g.ev(CLOCK);await asyncio.sleep(.5)
                r=await g.ev(E("G.units=G.units.filter(u=>u.team===0);G.spawns=[];G.respawn=[];const p=QL.spawn('%s');QL.nav(p,'%s');let n=0;while(G.ql.road&&n<260){__fr(30,50);n++}return [Math.round(n*1.5),Math.round(Math.hypot(G.player.x-p.x,G.player.y-p.y)),FX.toast&&FX.toast.s]"%(to,to)));print('寻路 长桥→',to,r)
        print('报错',g.errors[:5],await g.ev("khFaults().map(r=>[r.where,r.n,r.text.slice(0,300)])"),await g.ev("window.__fail.length"));os.system('rm -rf '+os.path.join(OUT,'t'))
    finally:await bye(g)
asyncio.run(main())
