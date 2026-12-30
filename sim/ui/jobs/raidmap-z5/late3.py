# ferry：渡船上按技能键、推摇杆有没有反应；tank 职业 天赋：坦克打黑龙第一段看不看得见自己
import sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from boss import *
async def main():
    names=[];lab=[]
    if sys.argv[1]=='ferry':
        g=await go('night');await g.ev("khSuspended=true;1");await g.ev(DRV)
        await g.ev(E("__T.clear();for(const b of G.bossU.slice())if(b.alive&&['nt_gargoyle','nt_wolf','nt_rider','nt_siren'].includes(b.mob))kill(G,b,G.player);G.gates[1]=G.gates[3]=true;G.ev.length=0;__T.quiet();__T.tick(10);__T.quiet();__T.party(6300,1200);__T.cam();__T.quiet();__T.frames(30);return 1"))
        for rnd in range(2):
            print('出发',await g.ev(E("const j=ntShortcut(G);return j?[j.n,ntTravel(G,j)]:null")));await g.ev("__T.go(40,1)")
            b=await g.ev("[HUD.btn[0].x,HUD.btn[0].y,HUD.joy.x,HUD.joy.y,G.player.x,G.player.y,JSON.stringify(G.player.cds),!!G.player.cast,G.proj.length]")
            r=await g.ev(E("const b=HUD.btn[0],j=HUD.joy;const X=G.player.x,Y=G.player.y;__pt('down',5,b.x,b.y);for(let i=0;i<20;i++)__T.frames(1);__pt('up',5,b.x,b.y);const a=[!!G.player.cast,JSON.stringify(G.player.cds),G.proj.length,FX.toast&&FX.toast.s];__pt('down',6,j.x,j.y);__pt('move',6,j.x+40,j.y);for(let i=0;i<20;i++)__T.frames(1);const c=[G.input.mx,G.player.x-X,G.player.y-Y];__pt('up',6,j.x+40,j.y);__pt('down',8,LW/2,LH/2);__T.frames(1);__pt('up',8,LW/2,LH/2);__T.frames(1);return [a,c,!!G.crownTransfer]"))
            print('按键前',json.dumps(b,ensure_ascii=False));print('按键后',json.dumps(r,ensure_ascii=False));k='fe_%d'%rnd;await g.shot(k,86);names.append(k);lab.append(k)
            await g.ev("__T.go(330,6)");print('到岸',await g.ev("[Math.round(G.player.x),Math.round(G.player.y),!!G.crownTransfer]"))
            await g.ev(E("for(const m of ['nt_count','nt_witch']){const b=__T.B(m);if(b&&b.alive)kill(G,b,G.player)}G.gates[2]=true;G.ev.length=0;__T.quiet();__T.tick(30);__T.party(-6300,-760);__T.cam();__T.frames(20);return 1"))
    else:
        cls=sys.argv[2];tree=int(sys.argv[3]);g=await go('night',False,cls=cls,tree=tree);await g.ev("khSuspended=true;1");await g.ev(DRV);print(await prep(g,'nt_dragon'),await g.ev("[isTank(G,G.player),G.tank===G.player]"))
        async def none(t):pass
        print(await pull(g,'nt_dragon',none));await g.ev("(()=>{__T.god=.7;__T.imm=1;return 1})()")
        for i in range(9):
            await g.ev("__T.go(66,6)");q=await g.ev("[Math.round(G.player.x-G.boss.x),Math.round(G.player.y-G.boss.y),+VIEW.z.toFixed(3),G.night&&G.night.title]");k='tk_%s_%d'%(cls,i);await g.shot(k,86);names.append(k);lab.append(str(q))
    print(json.dumps(dict(err=g.errors[:4],faults=await g.ev("khFaults().slice(0,3).map(r=>[r.where,r.n,r.text.slice(0,300)])")),ensure_ascii=False))
    sheet(names,'Y_'+sys.argv[1],3,560,lab,80)
    await bye(g)
asyncio.run(main())
