# 点地走路在各处一不一样；点怪、点精英、点首领；换目标键顺序；目标死了换下一只。参数：场景…
import sys
from fk import *
async def main():
    g=await boot('mage',0,'T3')
    try:
        await kit(g,False);await g.ev(DUMMY)
        for s in sys.argv[1:]:
            try:
                await go(g,s);await g.ev(E("khSetMode(0);return 1"));await asyncio.sleep(.6);o=[]
                for lab,dx,dy in (('右边一段',110,0),('上面一段',0,-75),('左上',-95,-55)):
                    r=await g.ev(E("khReleaseControls();const P=G.player,[X,Y]=W2S(P.x,P.y),x=X+%d,y=Y+%d;window.__p0=[P.x,P.y];const near=G.units.some(u=>u.team===1&&u.alive&&Math.hypot(W2S(u.x,u.y)[0]-x,W2S(u.x,u.y)[1]-y)<60);__pt('down',4,x,y);__pt('up',4,x,y);return [near,khJoyZone({x,y}),FX.toast&&FX.toast.s,SCREEN]"%(dx,dy)));await asyncio.sleep(1.6)
                    m=await g.ev("[Math.round(G.player.x-__p0[0]),Math.round(G.player.y-__p0[1])]");o.append((lab,'旁边有怪' if isinstance(r,list) and r[0] else '',m,r[2] if isinstance(r,list) else r))
                    await g.ev(E("if(SCREEN!=='play'){uiShow('');PAUSED=false}HUD.mapBig=false;return 1"))
                P('点地 %-6s'%s,SN.get(s.split(':')[0],s),o,'→ 能点地走' if any(abs(a[2][0])+abs(a[2][1])>25 for a in o) else '→ 点地没反应')
            except Exception as e:P(s,'出错',repr(e)[:200])
        # 点怪：用假怪量能点中的范围，和贴着首领的小怪
        await go(g,'waste');await g.ev(E("khSetMode(0);return 1"))
        r=await g.ev(E("const L=__dummy([[150,0],[210,0],[150,-90]]);const u=G.byId[L[1]],[X,Y]=W2S(u.x,u.y),z=VIEW.z,k=CSSH/LH;let w=0,h0=0,h1=0;const hit=(x,y)=>{G.input.target=0;__pt('down',4,x,y);const t=G.input.target;__pt('up',4,x,y);khReleaseControls();return t===u.id};const cy=Y-uz(u)*z;for(let d=0;d<120;d+=2)if(hit(X+d,cy))w=d;else break;for(let d=0;d<120;d+=2)if(hit(X,cy-d))h0=d;else break;for(let d=0;d<120;d+=2)if(hit(X,cy+d))h1=d;else break;return [Math.round(w*k),Math.round(h0*k),Math.round(h1*k),Math.round(anDim(u,z)[0]*k),Math.round(anDim(u,z)[1]*k)]"));P('点小怪：中心往右 %s、往上 %s、往下 %s 像素内都点得中，怪本身宽 %s 高 %s'%tuple(r) if isinstance(r,list) else r)
        r=await g.ev(E("const L=__dummy([[150,0],[176,0],[163,20]]);const o=[];for(const id of L){const u=G.byId[id],[X,Y]=W2S(u.x,u.y);G.input.target=0;__pt('down',4,X,Y-uz(u)*VIEW.z);o.push(G.input.target===id);__pt('up',4,X,Y);khReleaseControls()}return o"));P('三只挤一起，各点自己身子中间，点中的是不是自己：',r)
        r=await g.ev(E("const L=__dummy([[150,0],[60,40],[260,-60],[-120,30]]);const o=[];G.player.target=0;for(let i=0;i<6;i++){G.input.cycle=1;tickG(G);const t=G.byId[G.player.target];o.push(Math.round(dist(G.player,t)))}return o"));P('连按换目标，依次选中的距离',r)
        r=await g.ev(E("const L=__dummy([[150,0],[60,40]]);G.player.target=L[0];tickG(G);const t=G.byId[L[0]];t.alive=false;t.hp=0;tickG(G);return G.player.target===L[1]"));P('目标死了自动换到另一只：',r)
        r=await g.ev(E("const L=__dummy([[150,0]]);G.player.target=L[0];const y=LH*.62,x=LW*.42;__pt('down',4,x,y);__pt('up',4,x,y);tickG(G);return G.player.target===L[0]"));P('点空地后目标还在：',r)
        P('存下的报错',await g.ev(FAULT),g.errors[:3])
    finally:await bye(g)
asyncio.run(main())
