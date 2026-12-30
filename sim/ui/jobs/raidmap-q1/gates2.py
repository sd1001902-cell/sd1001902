# 用真移动去推每一道没开的门：停在哪、画面上看不看得出有门、有没有字提示。gates2.py 团本
import sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from rmlib import *
dg=sys.argv[1]
WALK=r"""window.__walk=(dx,dy,max)=>{const p=G.player,I=G.input;let n=0,stuck=0,lx=p.x,ly=p.y;const S=new Set();for(;n<max;n++){I.mx=dx;I.my=dy;for(const u of G.party)if(u!==p){u.hp=u.hpMax}G.calm=9;NOW+=TICK;tickG(G);G.ev.length=0;if(FX.toast?.s)S.add('字:'+FX.toast.s);if(FX.banner?.s||FX.banner?.t)S.add('横幅:'+(FX.banner.s||FX.banner.t));if(HUD.ctxOn?.s)S.add('按钮:'+HUD.ctxOn.s);if(!G||G.state!=='play')break;const d=Math.hypot(p.x-lx,p.y-ly);if(d<.25)stuck++;else stuck=0;lx=p.x;ly=p.y;if(stuck>25)break}I.mx=I.my=0;return [Math.round(p.x),Math.round(p.y),n,[...S]]};1"""
P={'night':[(1,'集市往北·去西翼(没开)',-740,420,0,-1),(1,'集市往东·去东翼(没开)',-330,960,1,0),(1,'长桥往东(石像鬼没倒)',-3860,960,1,0),(1,'狩猎场往东(狼王没倒)',-2100,1300,1,0),
 (2,'宴会厅往西(伯爵没倒)',-2450,-960,-1,0),(2,'西翼往东·去王宫(没开)',-330,-960,1,0),(3,'演武场往东(骑士没倒)',2450,1000,1,0),(3,'军营往北·去王宫(没开)',765,420,0,-1),(4,'王座往东·去龙巢(伪王没倒)',3250,-960,1,0)],
 'tianqing':[(1,'北冥云海往北(鲲鹏没倒)',-2250,1750,0,-1),(2,'三祝水坛往东(三祝没倒)',-1800,-2110,1,0),(3,'斗将台往南(叔戈没倒)',2040,-1750,0,1)],
 'youdu':[(1,'镇狱闸门往北(梼杌没倒)',0,-1330,0,-1),(2,'断风闸往东(穷奇没倒)',3100,-6100,1,0),(3,'宴门往南(浑沌没倒)',8230,-2560,0,1)]}[dg]
async def main():
    g=await go(dg);await g.ev("khSuspended=true;1");await g.ev(WALK);reg=1;out=[];names=[];lab=[]
    for r,n,x,y,dx,dy in P:
        if r>reg:
            await g.ev(E("for(const b of G.bossU.slice())if(b.alive&&b.arena.reg<%d)kill(G,b,G.player);for(let k=1;k<%d;k++)G.gates[k]=true;G.ev.length=0;__T.quiet();__T.tick(5);return 1"%(r,r)));reg=r
        await g.ev(E("__T.clear();FX.toast=null;__T.party(%f,%f);__T.cam();__T.quiet();__T.frames(4);return 1"%(x,y)));await asyncio.sleep(.5)
        # 首领不拉：把首领挪远一点不行，会破坏场景；只把警戒关掉
        q=await g.ev("__walk(%f,%f,260)"%(dx,dy))
        await g.ev(E("G.calm=9;__T.frames(14);return 1"));k='g_%s_%02d'%(dg,len(names));await g.shot(k,88);names.append(k);lab.append('%s 停在%s'%(n,q[:2] if isinstance(q,list) else q));out.append([n,q])
        print(json.dumps(out[-1],ensure_ascii=False))
    print(json.dumps(dict(dg=dg,err=g.errors[:4],faults=await g.ev("khFaults().slice(0,3).map(r=>r.text.slice(0,300))")),ensure_ascii=False))
    for i in range(0,len(names),6):sheet(names[i:i+6],'G_%s_%d'%(dg,i//6),2,820,lab[i:i+6],82)
    await bye(g)
asyncio.run(main())
