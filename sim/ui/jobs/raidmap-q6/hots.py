# 支线地标做之前、之后：hots.py 团本
import sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from rmlib import *
dg=sys.argv[1]
async def main():
    g=await go(dg);await g.ev("khSuspended=true;1");names=[];lab=[]
    async def snap(t):
        await g.ev("__T.quiet();__T.frames(1);1");k='h_%s_%02d'%(dg,len(names));await g.shot(k,86);names.append(k);q=await g.ev("[HUD.ctxOn&&HUD.ctxOn.s||'',G.stage.n]");lab.append('%s 按钮:%s'%(t,q[0]));print(k,t,q)
    async def stand(x,y,n=22):
        await g.ev(E("G.calm=9;__T.party(%f,%f);__T.cam();__T.quiet();__T.frames(4);return 1"%(x,y)));await asyncio.sleep(.5);await g.ev(E("__T.party(%f,%f);__T.cam();G.calm=9;__T.frames(%d);return 1"%(x,y,n)))
    if dg=='tianqing':
        await stand(-1012,1797,4);await snap('架起浮渡 守军还在(名牌)')
        await g.ev(E("__T.clear();G.seal=null;return 1"))
        for s in await g.ev("G.map.spots.map(s=>[s.id,s.key,s.label,s.x,s.y,s.reg,s.guards,s.withdraw])"):
            i,key,label,x,y,reg,gd,wd=s
            await g.ev(E("for(const b of G.bossU.slice())if(b.alive&&b.arena.reg<%d)kill(G,b,G.player);for(let k=1;k<%d;k++)G.gates[k]=true;G.ev.length=0;__T.quiet();__T.tick(4);return 1"%(reg,reg)))
            await g.ev(E("__T.clear();return 1"))
            await g.ev(E("for(const e of G.units.slice())if(e.team===1&&e.alive&&%s.includes(e.pk?.o))kill(G,e,G.player);G.ev.length=0;__T.quiet();return 1"%J(gd)))
            await stand(x-120,y+90);await snap('%s 可以操作'%label)
            r=await g.ev(E("const a=khLandAction(G);if(!a)return '没有动作';const n=a.label;return [n,a.run()]"));print('操作',label,r)
            await g.ev("__T.frames(40);1");await snap('%s 做完'%label)
            await g.ev("__T.frames(60);1");await snap('%s 做完两秒后'%label)
        # 清完一区后的云渡
        await g.ev(E("for(const b of G.bossU.slice())if(b.alive&&b.arena.reg<=1)kill(G,b,G.player);G.gates[1]=true;__T.clear();__T.tick(4);return 1"));z=await g.ev("(z=>[z.x,z.y])(G.map.zones[3])");await stand(*z);await snap('云渡按钮')
        r=await g.ev(E("const a=khLandAction(G);return a?[a.label,a.run()]:null"));print('云渡',r);await g.ev("__T.frames(6);1");await snap('云渡之后0.2秒');await g.ev("__T.frames(40);1");await snap('云渡之后1.5秒')
    elif dg=='youdu':
        print(await g.ev("Object.entries(ydVisitFlags)"))
        seq=[('court','断枷刑场','ydFreed',1),('winch','风眼绞盘','ydWinch',2),('workshop','无面工坊','ydMask',3),('store','供膳仓','ydSupply',4)]
        for key,n,fl,reg in seq:
            await g.ev(E("for(const b of G.bossU.slice())if(b.alive&&b.arena.reg<%d)kill(G,b,G.player);for(let k=1;k<%d;k++)G.gates[k]=true;G.ev.length=0;__T.quiet();__T.tick(4);return 1"%(reg,reg)))
            x,y=await g.ev("(h=>[h.x+(h.box[0]+h.box[2])/2,h.y+(h.box[1]+h.box[3])/2])(ydRooms.find(h=>h.key==='%s'))"%key)
            await stand(x,y+60,4);await snap(n+' 守军还在')
            await g.ev(E("__T.clear();__T.tick(6);return 1"));await stand(x,y+60);await snap(n+' 守军清完');print(n,await g.ev("[G.ydFreed,G.ydWinch,G.ydMask,G.ydSupply]"))
            r=await g.ev(E("const a=ydAction(G);return a?[a.label,a.run()]:null"));print('动作',r);await g.ev("__T.frames(30);1");await snap(n+' 做完')
        # 饕餮四口火鼎
        x,y=await g.ev("(a=>[a.x,a.y])(G.map.arenas.find(a=>a.boss==='t_taotie'))");await stand(x-560,y);await snap('饕餮四口火鼎')
        await g.ev(E("const h=G.ydPots&&G.ydPots[0];if(h){__T.party(h.x,h.y);__T.frames(30)}return 1"));await snap('踩一口鼎')
    else:
        async def act(t):
            r=await g.ev(E("const a=ntWardAction(G);return a?[a.label,a.run()]:null"));print('动作',t,r);return r
        await g.ev(E("__T.clear();for(const m of ['nt_gargoyle','nt_wolf']){const b=__T.B(m);if(b&&b.alive)kill(G,b,G.player)}G.gates[1]=true;G.ev.length=0;__T.quiet();__T.tick(30);__T.quiet();return 1"))
        await stand(-1440,1420);await snap('地下当铺');await act('当铺');await g.ev("__T.frames(30);1");await snap('当铺 开战');await g.ev(E("__T.clear();__T.tick(20);return 1"));await stand(-1440,1420);await snap('当铺 打完')
        await stand(-1200,600);await snap('集市摊位(商人获救)')
        await stand(-1230,-1360);await snap('后厨小门');await act('后厨');await g.ev("__T.frames(20);1");await snap('后厨 之后')
        await stand(-2100,-700);await snap('宴会厅宾客')
        await g.ev(E("for(const m of ['nt_count']){const b=__T.B(m);if(b&&b.alive)kill(G,b,G.player)}G.ev.length=0;__T.tick(10);return 1"));await stand(-3950,-1560);await snap('旧王碑');await act('王碑');await g.ev("__T.frames(20);1");await snap('王碑 拓完')
        await g.ev(E("for(const m of ['nt_witch','nt_rider']){const b=__T.B(m);if(b&&b.alive)kill(G,b,G.player)}G.gates[2]=true;G.ev.length=0;__T.tick(200);__T.quiet();return 1"));c=await g.ev("(q=>[q.x,q.y])(ntCoffin(G))");await stand(c[0]-60,c[1]+70);await snap('运棺车');await act('运棺车');await g.ev("__T.frames(20);1");await snap('墓道 出来')
        await stand(-875,1300);await snap('集市(骑士伯爵倒后)')
        await g.ev(E("for(const m of ['nt_siren']){const b=__T.B(m);if(b&&b.alive)kill(G,b,G.player)}G.gates[3]=true;G.ev.length=0;__T.tick(20);__T.quiet();return 1"));await stand(1450,-1500);await snap('王室宝库');await act('宝库');await g.ev("__T.frames(30);1");await snap('宝库 开战');await g.ev(E("__T.clear();__T.tick(20);return 1"));await stand(1450,-1500);await snap('宝库 打完')
    print(json.dumps(dict(dg=dg,err=g.errors[:4],faults=await g.ev("khFaults().slice(0,3).map(r=>r.text.slice(0,300))")),ensure_ascii=False))
    for i in range(0,len(names),6):sheet(names[i:i+6],'H_%s_%d'%(dg,i//6),2,820,lab[i:i+6],82)
    for nm in names:
        f=os.path.join(OUT,nm+'.jpg');im=Image.open(f).convert('RGB');im.resize((1266,int(im.height*1266/im.width))).save(f,quality=78)
    await bye(g)
asyncio.run(main())
