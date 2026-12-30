# 灭团重整、退本再进的落点：每个大区各来一次，站的地方对不对、有没有站进墙里或悬空。spots.py 团本
import sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from rmlib import *
dg=sys.argv[1]
async def main():
    g=await go(dg);await g.ev("khSuspended=true;1");names=[];lab=[]
    async def snap(t):
        q=await g.ev("[G.stage&&G.stage.n,Math.round(G.player.x),Math.round(G.player.y),G.door&&[Math.round(G.door.x),Math.round(G.door.y)],G.party.filter(u=>u.alive).length,G.party.map(u=>[Math.round(u.x),Math.round(u.y)])]")
        k='s_%s_%02d'%(dg,len(names));await g.shot(k,86);names.append(k);lab.append('%s %s'%(t,str(q[:3]) if isinstance(q,list) else '?'));print(k,t,json.dumps(q,ensure_ascii=False))
    n=await g.ev("G.bossU.length");order=await g.ev("G.bossU.map(b=>[b.mob,b.arena.reg])")
    for i in range(0,n+0):
        # 前 i 个首领已倒，全队在这一区灭了，点「撤回重整」
        r=await g.ev(E("const L=%s;for(const b of G.bossU.slice())if(b.alive&&L.includes(b.mob))kill(G,b,G.player);const reg=%d;for(let k=1;k<reg;k++)G.gates[k]=true;G.ev.length=0;__T.quiet();__T.tick(8);__T.quiet();const b=G.bossU.find(b=>b.alive);if(!b)return 0;const x=b.x-300,y=b.y+60;__T.party(x,y);__T.tick(3);try{khRegroup()}catch(e){return String(e)}__T.cam();__T.quiet();__T.frames(6);return [b.mob,b.arena.reg]"%(J([o[0] for o in order[:i]]),order[i][1])));await asyncio.sleep(.5)
        await g.ev("__T.cam();__T.frames(12);__T.quiet();__T.frames(1);1");await snap('打 %s 灭团重整'%CN.get(order[i][0],order[i][0]))
        if r==0 or isinstance(r,str):print('!!',r)
    # 退本再进：清掉前几个后回城，再从集合石进同一周进度
    print(json.dumps(dict(dg=dg,err=g.errors[:4],faults=await g.ev("khFaults().slice(0,3).map(r=>r.text.slice(0,300))")),ensure_ascii=False))
    for i in range(0,len(names),6):sheet(names[i:i+6],'S_%s_%d'%(dg,i//6),2,820,lab[i:i+6],80)
    for nm in names:
        f=os.path.join(OUT,nm+'.jpg');im=Image.open(f).convert('RGB');im.resize((1266,int(im.height*1266/im.width))).save(f,quality=76)
    await bye(g)
asyncio.run(main())
