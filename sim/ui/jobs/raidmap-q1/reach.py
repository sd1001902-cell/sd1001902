# 用真实移动（每帧推摇杆）从每个分区中心往八个方向走到走不动为止，记录停在哪、拍下来：看人能不能走到画里的墙上、树上、屋顶上
import sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from rmlib import *
dg=sys.argv[1];part=int(sys.argv[2]);parts=int(sys.argv[3])
WALK=r"""window.__walk=(dx,dy,max)=>{const p=G.player;let n=0,stuck=0,lx=p.x,ly=p.y;const I=G.input;for(;n<max;n++){I.mx=dx;I.my=dy;for(const u of G.party)if(u!==p){u.hp=u.hpMax}G.calm=9;NOW+=TICK;tickG(G);G.ev.length=0;if(!G||G.state!=='play')break;const d=Math.hypot(p.x-lx,p.y-ly);if(d<.25)stuck++;else stuck=0;lx=p.x;ly=p.y;if(stuck>12)break}I.mx=I.my=0;return [Math.round(p.x),Math.round(p.y),n]};1"""
async def main():
    g=await go(dg);await hud(g,False);await g.ev("khSuspended=true;1");await g.ev(WALK)
    if dg=='youdu':Z=await g.ev("ydRooms.map((h,i)=>[h.reg,i+1,h.n,h.x,h.y,h.box])")
    else:Z=await g.ev("G.map.zones.map(z=>[z.reg,z.id,z.n,z.nav?z.nav[0]:z.x,z.nav?z.nav[1]:z.y,z.box||[-z.w/2,-960,z.w/2,960]])")
    only=[int(x) for x in sys.argv[4].split(',')] if len(sys.argv)>4 else None
    Z=[z for i,z in enumerate(Z) if (z[1] in only if only else i*parts//len(Z)==part)];reg=0;out=[];names=[];lab=[]
    for r,i,n,x,y,box in Z:
        if r>reg:await g.ev(E("__T.clear();__T.upto(%d);__T.tick(5);return 1"%r));reg=r
        if dg=='night' and i==17:
            await g.ev(E("for(const b of G.bossU.slice())if(b.alive&&b.mob!=='nt_dragon')kill(G,b,G.player);G.gates[4]=true;G.ev.length=0;__T.quiet();__T.tick(150);__T.quiet();return 1"))
        if dg=='night' and i in (2,3,6,9,11,14,16):   # 首领倒了再走，免得被封场拦
            await g.ev(E("for(const b of G.bossU.slice())if(b.alive&&b.arena.zone===%d)kill(G,b,G.player);G.ev.length=0;__T.quiet();__T.tick(3);return 1"%i))
        for dn,dx,dy in (('北',0,-1),('南',0,1),('西',-1,0),('东',1,0),('西北',-.7,-.7),('东北',.7,-.7),('西南',-.7,.7),('东南',.7,.7)):
            await g.ev(E("__T.clear();__T.party(%f,%f,true);__T.cam();__T.quiet();return 1"%(x,y)))
            q=await g.ev("__walk(%f,%f,1500)"%(dx,dy))
            if isinstance(q,dict):print('错',i,dn,q);continue
            out.append([i,n,dn,q])
            if dn in ('北','南') or dg!='youdu' and dn in ('西北','东北'):
                await g.ev(E("__T.cam();__T.quiet();__T.frames(4);return 1"));await asyncio.sleep(.5);await g.ev(E("__T.cam();__T.frames(16);__T.quiet();return 1"))
                k='r%02d_%s'%(i,{'北':'n','南':'s','西北':'nw','东北':'ne'}[dn]);await g.shot(k,84);names.append(k);lab.append('%d %s 往%s走到底 (%d,%d)'%(i,n,dn,q[0],q[1]))
    print(json.dumps(dict(dg=dg,rows=out,err=g.errors[:4],faults=await g.ev("khFaults().slice(0,3).map(r=>r.text.slice(0,300))")),ensure_ascii=False))
    for i in range(0,len(names),6):sheet(names[i:i+6],'R_%s_%02d_%d'%(dg,part,i//6),2,820,lab[i:i+6],80)
    for nm in names:
        f=os.path.join(OUT,nm+'.jpg');im=Image.open(f).convert('RGB');im.resize((1266,int(im.height*1266/im.width))).save(f,quality=78)
    await bye(g)
asyncio.run(main())
