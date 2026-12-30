# 杂项：区域图、世界图、带界面的正常画面、不同屏幕、骑马
from f1 import *
PTS={'pine':[(624,546),(60,60),(1480,960),(1150,417),(780,819),(300,560)],'peach':[(1097,747),(60,60),(1480,980),(878,537),(769,232),(312,850)],'bell':[(773,640),(60,60),(1480,560),(715,815),(1070,740),(405,530)],'sun':[(855,500),(60,60),(1480,760),(886,296),(890,760),(260,540)],'waste':[(1098,1400),(60,60),(2240,1480),(1197,436),(1280,900),(300,1040)],'hollow':[(772,864),(411,345),(768,145),(1276,386),(1115,742),(449,624)],'hollow+':[(772,864),(411,345),(768,145),(780,480),(1115,742),(449,624)]}
async def main():
    mode,zones=sys.argv[1],sys.argv[2].split(',');W=[]
    for zone in zones:
        tag=zone.replace('+','o')
        if mode=='map':
            g=await start(zone);await hud(g,True);await at(g,*PTS[zone][0]);await g.ev('__fr(20)');W.append(await g.shot('hud_'+tag,q=80))
            await g.ev(E("Journey.localMap();return SCREEN"));await asyncio.sleep(1.2);W.append(await g.shot('region_'+tag,q=80))
            await g.ev(E("const b=[...document.querySelectorAll('#s-region .ra-tools button')];b[1].click();b[1].click();return b.length"));await asyncio.sleep(.5);W.append(await g.shot('regionz_'+tag,q=80))
            await g.ev(E("const b=[...document.querySelectorAll('#s-region .ra-tools button')];b[2].click();b[3].click();return 1"));await asyncio.sleep(.5);W.append(await g.shot('regionp_'+tag,q=80))
            await g.ev(E("document.querySelector('#s-region .ra-world').click();return SCREEN"));await asyncio.sleep(1.5);W.append(await g.shot('world_'+tag,q=80))
        elif mode=='size':
            w,h,dpr=[int(x) for x in sys.argv[3].split('x')];g=await start(zone,w=w,h=h,dpr=dpr,safe=False)
            print(zone,'尺寸',w,h,await g.ev("[LW,LH,PXS,VIEW.z,CV.width,CV.height]"))
            for i,p in enumerate(PTS[zone]):
                await at(g,*p);c=await cam(g);f=await g.shot('sz_%dx%d_%s_%d'%(w,h,tag,i),q=82);W.append(f);print(tag,i,[round(v,1) for v in c],await g.ev("(()=>{const x=CX.getImageData(0,0,CV.width,CV.height).data;let b=0,n=0;for(let i=0;i<x.length;i+=4*97){n++;if(x[i]<9&&x[i+1]<9&&x[i+2]<10)b++}return +(100*b/n).toFixed(2)})()"),'%黑')
        elif mode=='ride':
            g=await start(zone);print(await g.ev(E("khMountGrant(CH,'%s',{});khMountChoose(CH,'%s');khMountSync(G,CH);saveGame();return [G.khRide,khRideSpeed(G,G.player)]"%(sys.argv[3],sys.argv[3]))))
            for i,p in enumerate(PTS[zone]):await at(g,*p,n=30);W.append(await g.shot('ride_%s_%d'%(tag,i),q=82))
        print('faults',await g.ev("khFaults().map(r=>[r.where,r.n,r.at,r.text.slice(0,300)])"));print('errors',g.errors[:5]);await bye(g)
    sheet([p for p in W],'M_%s_%s'%(mode+(sys.argv[3] if len(sys.argv)>3 else ''),sys.argv[2].replace('+','o').replace(',','_')),2,784)
asyncio.run(main())
