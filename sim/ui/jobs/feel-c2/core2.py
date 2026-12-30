# 核心增益格和小圆圈：每个主修穿满套装和双橙，打一阵，截血条那一块。参数：职业 主修…
import sys
from fk import *
L=[a.split(':') for a in sys.argv[1:]]
async def main():
    for cls,tr in L:
        tr=int(tr);g=await boot(cls,tr,'H3',char=False)
        try:
            await g.char(cls,tr,'H3',extra="ch.khOrT={};{const a=khOrangeId('%s',%d);ch.eq[ITEM[a].slot]=a;ch.khOrT[a]=3;const b=khOrangeComId('%s');ch.eq[ITEM[b].slot]=b;ch.khOrT[b]=3}"%(cls,tr,cls))
            await kit(g,False);await go(g,'ks');n=0;im=[]
            await g.ev(E("setAuto(true);for(let i=0;i<500&&live();i++){NOW+=TICK;tickG(G);G.ev.length=0;G.player.hp=G.player.hpMax}return 1"))
            for k in range(24):
                await g.ev(E("for(let i=0;i<18&&live();i++){tickG(G);if(i<17)G.ev.length=0;G.player.hp=Math.max(G.player.hp,G.player.hpMax*.7)}return 1"));await asyncio.sleep(.09)
                s=await g.ev("(()=>{const L=stCollect(G,G.player,'me'),c=L.filter(khCoreCell);return [(G.pull||G.player.combat||G.units.some(u=>u.team===1&&u.combat&&u.alive))?1:0,c.slice(0,3).map(e=>[e.label||e.n,e.value,!!e.hot]),L.filter(e=>!c.includes(e)&&!e.long).map(e=>e.n),HUD.vitals]})()")
                if isinstance(s,list) and s[0] and len(s[1])>=1 and n<4:
                    v=s[3];kk=await g.ev('CSSH/LH');n+=1;f=await g.shot('core_%s%d_%d'%(cls,tr,n),92,dict(x=(v['x']-40)*kk,y=(v['y']-62)*kk,width=(v['w']+80)*kk,height=100*kk));im.append(f);P('  ',cls,tr,'格子',s[1],'小圈',s[2])
                    ov,off,small=textcheck([t for t in (await g.ev('__texts()') or []) if (v['y']-60)*kk<t[2]],844,390);
                    if ov:P('     底部压字',[(a,b,p) for a,b,x,y,p,q in ov][:6])
            if im:sheet(im,'core_%s%d'%(cls,tr),2,640);
            await g.shot('corefull_%s%d'%(cls,tr))
            for f in im:os.remove(f)
            P('  存下的报错',await g.ev(FAULT),g.errors[:3])
        except Exception as e:P(cls,tr,'出错',repr(e)[:300])
        finally:await bye(g)
asyncio.run(main())
