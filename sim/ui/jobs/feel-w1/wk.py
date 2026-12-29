# 苹果内核抽查：界面排版、点技能、拖选、摇杆、暂停。参数：宽 高
import sys
from fk import *
W,H=int(sys.argv[1]),int(sys.argv[2])
async def main():
    g=await boot('mage',0,'T3',w=W,h=H,engine='webkit')
    try:
        await kit(g,False);await g.ev(DUMMY)
        for s in ('waste','ks','raid'):
            await go(g,s);await asyncio.sleep(.5);await g.shot('wk_%s_%d'%(s,W));T=await g.ev('__texts()');ov,off,small=textcheck(T if isinstance(T,list) else [],W,H);P('苹果内核',s,'字',len(T) if isinstance(T,list) else T,'压字',[(a,b,p) for a,b,x,y,p,n in ov if not n][:6],'出屏',off[:4])
        await go(g,'waste');await g.ev(E("khSetMode(0);__dummy([[170,0],[200,70],[170,-70]]);%s;window.__rec.length=0;return 1"%FULL));k=await g.ev('CSSH/LH')
        b=await g.ev('[HUD.btn[1].x,HUD.btn[1].y]');await g.tap(b[0]*k,b[1]*k);await asyncio.sleep(.6);r=await recs(g);P('  真点一下冰刺 →',[e[2]+':'+str(e[3]) for e in r if e[1]=='ev' and e[2] in('sk','cast','fail')])
        await g.ev(E("%sconst b=HUD.btn[1];__pt('down',5,b.x,b.y);return 1"%FULL));await asyncio.sleep(.1)
        for i in range(1,9):await g.ev("__pt('move',5,HUD.btn[1].x-%d,HUD.btn[1].y-%d)"%(i*6,i*2));await asyncio.sleep(.03)
        await asyncio.sleep(.25);P('  拖选亮着',await g.ev('khAim&&khAim.pick'));await g.shot('wk_aim_%d'%W);await g.ev("__pt('up',5,HUD.btn[1].x-48,HUD.btn[1].y-16)");await asyncio.sleep(.4);r=await recs(g);P('  松手 →',[e[2]+':'+str(e[3]) for e in r if e[1]=='ev' and e[2] in('sk','cast','fail')])
        x0=await g.ev('G.player.x');await g.ev("(()=>{const j=HUD.joy;__pt('down',9,j.x,j.y);__pt('move',9,j.x+40,j.y);return 1})()");await asyncio.sleep(1);await g.ev("__pt('up',9,HUD.joy.x+40,HUD.joy.y)");P('  推摇杆一秒走了',round(await g.ev('G.player.x')-x0))
        P('存下的报错',await g.ev(FAULT),g.errors[:4])
    finally:await bye(g)
asyncio.run(main())
