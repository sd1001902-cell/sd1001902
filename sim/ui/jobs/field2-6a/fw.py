# 水里打架、同伴和狗在水里、倒在水里；参数 职业
from f2 import *
from water import crop,strip
async def main():
    cls=sys.argv[1];g=await boot(cls,0,'T1',20,'seal','male')
    try:
        await g.ev(SET);await marsh(g,'shoal');await g.ev(E("QL.state.mates=true;QL.state.mateClass=%s;QL.setup('shoal');return 1"%J('hunter' if cls!='hunter' else 'warrior')));await settle(g);await hud(g,False);await g.ev(CLOCK);A=[]
        for nm,sub,x,y in (('浅',0,-2000,640),('深',0,-600,700),('水下',1,260,-900)):
            if sub:
                await g.ev("__clkOff()");await marsh(g,'sub',2);await settle(g);await g.ev(E("window.__ck=0;return 1"));await g.ev(CLOCK)
            await g.ev(E("G.units=G.units.filter(u=>u.team===0);G.spawns=[];G.respawn=[];return 1"));await put(g,x,y);await g.ev("__fr(30)");await settle(g,8,0)
            await g.ev(E("const m=mkMob(G,'ranyi',20,%f,%f,{dmgK:.2,hpK:40});m.face=Math.PI;engage(G,m,G.player);G.player.pick=G.input.target=m.id;setAuto(true);return m.id"%(x+(60 if cls in('warrior','rogue','paladin') else 190),y+10)))
            for i in range(8):
                await g.ev("__fr(14)");f,p=await crop(g,'t/%s%d'%(nm,i),w=380,h=250);A.append((f,p))
            await g.ev(E("setAuto(false);const p=G.player;p.hp=1;dealDmg(G,G.units.find(u=>u.team===1),p,1e6,{raw:1,av:1});return p.alive"));await g.ev("__fr(30)");A.append(await crop(g,'t/%sd'%nm,w=380,h=250));await g.ev(E("const p=G.player;p.alive=true;p.hp=p.hpMax;p.buffs=[];p.act='';G.pdead=0;G.units=G.units.filter(u=>u.team===0);for(const u of G.party)u.hp=u.hpMax;return 1"));await g.ev("__fr(60)")
        strip(A,'水里打_%s'%cls,6,330);print('报错',g.errors[:5],await g.ev("khFaults().map(r=>[r.where,r.n,r.text.slice(0,300)])"));os.system('rm -rf '+os.path.join(OUT,'t'))
    finally:await bye(g)
asyncio.run(main())
