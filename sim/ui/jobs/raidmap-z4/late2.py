# heart：黑龙直接到第十三响末尾，进龙心、打死、看倒下和天亮；coffin：骑士倒后等运棺车走一圈
import sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from boss import *
async def main():
    names=[];lab=[]
    if sys.argv[1]=='heart':
        g=await go('night',False);await g.ev("khSuspended=true;1");await g.ev(DRV);await prep(g,'nt_dragon')
        async def none(t):pass
        print(await pull(g,'nt_dragon',none));await g.ev("(()=>{__T.god=.7;__T.imm=1;__T.auto=true;return 1})()")
        async def snap(t):
            k='he_%02d'%len(names);q=await g.ev("[+G.t.toFixed(1),G.night?G.night.stage:null,G.night?G.night.title:null,G.boss?+(100*G.boss.hp/G.boss.hpMax).toFixed(1):null,G.state]");await g.shot(k,86);names.append(k);lab.append('%s %s'%(t,q));print(k,t,json.dumps(q,ensure_ascii=False))
        # 正常换阶段：每次只把血压到阶段线下
        for i in range(150):
            await g.ev("__T.go(36,6)");n=await g.ev("G.night?G.night.stage:0")
            if n==4 or n==0:break
            await g.ev(E("const n=G.night;if(!n||!G.boss)return 0;const t=n.stage===1?.705:n.stage===2?.305:.105;if(%d%%4===3)for(const e of G.units)if(e.alive&&e.team===1&&e!==G.boss&&/^nt_/.test(e.mob))e.hp=Math.min(e.hp,1);G.boss.hp=Math.max(Math.min(G.boss.hp,Math.round(G.boss.hpMax*t)),Math.round(G.boss.hpMax*(t-.004)));return n.stage"%i))
            if i%12==0:print(i,await g.ev("G.night&&[G.night.stage,G.night.lights,G.night.count,+(G.night.final-G.t).toFixed(0)]"))
        await snap('进龙心')
        for i in range(5):await g.ev("__T.go(20,4)");await snap('龙心 %d'%i)
        await g.ev(E("if(G.boss)G.boss.hp=Math.round(G.boss.hpMax*.002);return 1"))
        for j,n in enumerate((6,8,10,14,20,30,45,60,90)):
            await g.ev("__T.go(%d,3)"%n);await snap('倒下 %d'%j)
    else:
        g=await go('night');await g.ev("khSuspended=true;1");await g.ev(E("for(const m of ['nt_gargoyle','nt_wolf','nt_rider']){const b=__T.B(m);if(b&&b.alive)kill(G,b,G.player)}G.gates[1]=true;G.ev.length=0;__T.quiet();__T.tick(30);__T.quiet();return 1"))
        for i in range(6):
            await g.ev(E("G.t=(G.ntCartAt??0)+%f;const c=ntCoffin(G);__T.clear();__T.party(c.x-90,c.y+70,true);G.player.x=G.player.px=c.x-90;G.player.y=G.player.py=c.y+70;__T.cam();__T.quiet();__T.frames(3);return 1"%(.4+i*3.4)));await asyncio.sleep(.45)
            await g.ev("__T.cam();__T.frames(10);__T.quiet();1");k='co_%d'%i;await g.shot(k,86);names.append(k);lab.append(str(await g.ev("(c=>[Math.round(c.x),Math.round(c.y),c.moving])(ntCoffin(G))")))
    print(json.dumps(dict(err=g.errors[:4],faults=await g.ev("khFaults().slice(0,3).map(r=>[r.where,r.n,r.text.slice(0,300)])")),ensure_ascii=False))
    sheet(names,'X_'+sys.argv[1],3,560,lab,80)
    for nm in names:
        f=os.path.join(OUT,nm+'.jpg');im=Image.open(f).convert('RGB');im.resize((1266,int(im.height*1266/im.width))).save(f,quality=78)
    await bye(g)
asyncio.run(main())
