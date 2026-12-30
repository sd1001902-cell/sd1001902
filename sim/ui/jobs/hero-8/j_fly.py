# 滑翔时套装的随身特效画在哪：11 个有随身特效的主修逐个飞
from fl import *
async def m():
    sel=[x.split('/') for x in sys.argv[1].split(',')];g=await lab(w=844,h=390);await g.ev(TOUCH);out=[];lb=[]
    for cls,tr in sel:
        await g.ev("G=null;uiShow('');1");await g.char(cls,int(tr),'T3',40,'seal','female');await ridge(g,'youshan','s04');await asyncio.sleep(.5);await hud(g,False)
        print(cls,tr,await g.ev("(()=>{const P=G.player,s=P.khSu;const [x,y]=Ridge.Flight.pads.s04,q=Ridge.QXY('s04',x,y);P.x=P.px=q.x;P.y=P.py=q.y;const ok=Ridge.Flight.start('s04');window.__iv=setInterval(()=>{const s=G&&G.player&&G.player.khSu;if(s){s.fxUntil=G.t+6;if(s.gauge)s.gauge.value=8}},30);return [ok,s?s.key:null,s?Object.keys(s).join():'']})()"))
        await asyncio.sleep(2.2);r=await g.ev(SC);x0=max(0,min(844-240,r[0]-120));y0=max(0,min(390-300,r[1]-250));p=await g.shot('fly_%s%s'%(cls,tr),clip={'x':x0,'y':y0,'width':240,'height':300});out.append(p);lb.append(cls+tr)
        await g.ev("clearInterval(window.__iv);Ridge.Flight.cancel();1")
    sheet(out,'fly',6,232,lb);await faults(g);await bye(g)
asyncio.run(m())
