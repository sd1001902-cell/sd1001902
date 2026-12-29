# 王庭转场和零碎：渡船去西翼/东翼、升降台、关着的门、吊桥放下、天亮、续打。transit.py 段名
import sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from boss import *
async def main():
    seg=sys.argv[1];g=await go('night');await g.ev("khSuspended=true;1");await g.ev(DRV);names=[];lab=[]
    async def snap(t,hudon=True):
        k='t_%s_%02d'%(seg,len(names));q=await g.ev("[+(G.t).toFixed(1),G.stage&&G.stage.n,+VIEW.z.toFixed(3),Math.round(G.player.x),Math.round(G.player.y),HUD.ctxOn&&HUD.ctxOn.s||'']");await g.shot(k,86);names.append(k);lab.append('%s %s'%(t,str(q)));print(k,t,q)
    async def step(n,r=2):return await g.ev("__T.go(%d,%d)"%(n,r))
    if seg in('west','east','lift'):
        dest={'west':2,'east':3,'lift':4}[seg]
        # 集市里倒了狼王就能登船；升降台要两翼都清
        kills=['nt_gargoyle','nt_wolf']+(['nt_rider','nt_siren'] if seg=='west' else ['nt_count','nt_witch'] if seg=='east' else ['nt_count','nt_witch','nt_rider','nt_siren'])
        await g.ev(E("__T.clear();for(const b of G.bossU.slice())if(b.alive&&%s.includes(b.mob))kill(G,b,G.player);G.gates[1]=true;%s G.ev.length=0;__T.quiet();__T.tick(10);__T.quiet();return 1"%(J(kills),'G.gates[2]=G.gates[3]=true;' if seg=='lift' else 'G.gates[%d]=true;'%(3 if seg=='west' else 2))))
        px,py={'west':(6300,1200),'east':(-6300,-760),'lift':(6300,1200)}[seg]
        await g.ev(E("__T.party(%f,%f);__T.cam();__T.quiet();__T.frames(30);return 1"%(px,py)));await asyncio.sleep(.5);await g.ev("__T.frames(20);1");await snap('按钮出现前后')
        q=await g.ev(E("const j=ntShortcut(G);return j?[j.id,j.n]:null"));print('捷径',q)
        r=await g.ev(E("const j=ntShortcut(G);if(!j)return 0;return ntTravel(G,j)?1:2"));print('出发',r)
        for i in range(16):
            await step(20,1);await asyncio.sleep(.03);await snap('%.1f秒'%((i+1)*20/30))
        for i in range(2):await step(45,2);await snap('到岸后%d'%i)
    elif seg=='bridge':
        await prep(g,'nt_king');await g.ev(E("const b=__T.B('nt_king');kill(G,b,G.player);G.ev.length=0;__T.quiet();__T.party(3150,-900);__T.cam();return 1"))
        for i in range(10):await step(12,1);await asyncio.sleep(.05);await snap('伪王倒后 %.1f秒'%((i+1)*.4))
        for x in (3500,3900,4300,4700,5100):
            await g.ev(E("__T.clear();__T.party(%f,-960);__T.cam();__T.quiet();__T.frames(10);return 1"%x));await asyncio.sleep(.3);await g.ev("__T.frames(16);1");await snap('过桥 x=%d'%x)
    elif seg=='dawn':
        await prep(g,'nt_dragon');await g.ev(E("const b=__T.B('nt_dragon');kill(G,b,G.player);G.ev.length=0;__T.quiet();return 1"))
        for i in range(10):await step(30,2);await asyncio.sleep(.05);await snap('黑龙倒后 %.1f秒'%(i+1))
        for x,y in ((5850,-500),(4500,-960),(2625,-600),(875,-960)):
            await g.ev(E("__T.party(%f,%f);__T.cam();__T.quiet();__T.frames(10);return 1"%(x,y)));await asyncio.sleep(.4);await g.ev("__T.frames(16);1");await snap('天亮后 (%d,%d)'%(x,y))
    elif seg=='gates':
        # 没开的门：外城两道门、狼王前后栅、伯爵/骑士两道栅、龙巢断桥
        for n,x,y in (('去西翼的门(没开)',-740,150),('去东翼的门(没开)',-150,960),('长桥东口(石像鬼没倒)',-3560,960),('狩猎场东口(狼王没倒)',-1830,960)):
            await at(g,x,y,solo=False);await snap(n)
        await g.ev(E("__T.upto(2);__T.tick(5);return 1"))
        for n,x,y in (('宴会厅西口(伯爵没倒)',-2740,-960),('西翼到王宫(没开)',-150,-960),('西翼南门(开)',-740,-150)):
            await at(g,x,y,solo=False);await snap(n)
        for n,x,y in (('演武场东口(骑士没倒)',2700,1100),('东翼北门(没开)',765,150),('东翼西门(开)',150,960)):
            await at(g,x,y,solo=False);await snap(n)
        await g.ev(E("__T.upto(4);__T.tick(5);return 1"))
        for n,x,y in (('王宫西门(开)',150,-960),('王宫南门(开)',765,-150),('王座东侧断桥(伪王没倒)',3420,-900)):
            await at(g,x,y,solo=False);await snap(n)
    print(json.dumps(dict(seg=seg,err=g.errors[:4],faults=await g.ev("khFaults().slice(0,3).map(r=>r.text.slice(0,300))")),ensure_ascii=False))
    for i in range(0,len(names),6):sheet(names[i:i+6],'T_%s_%d'%(seg,i//6),2,820,lab[i:i+6],80)
    for nm in names:
        f=os.path.join(OUT,nm+'.jpg');im=Image.open(f).convert('RGB');im.resize((1266,int(im.height*1266/im.width))).save(f,quality=78)
    await bye(g)
asyncio.run(main())
