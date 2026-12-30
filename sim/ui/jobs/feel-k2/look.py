# 首领战、怪群截图和压字检查。参数：宽 高 职业 主修 难度(0普通1英雄) 首领…
import sys
from bossk import *
W,H,cls,tree,hero=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3],int(sys.argv[4]),sys.argv[5]=='1';MS=sys.argv[6:]
async def main():
    for m in MS:
        g=None
        try:
            g=await bossgame(m,W,H,cls,tree,hero)
            await prep(g,m);await g.ev('__T.frames(3)');await g.shot('%s_0前_%d'%(m,W))
            ok=await pull(g,m);await g.ev('__T.imm=true;__T.cap=.93;1');n=0;ov=collections.Counter();small=collections.Counter();danger=0
            for k in range(26):
                r=await g.ev("__T.go(36,4)");
                z=await g.ev("(()=>{const P=G.player;return [G.zones.length,!!(G.boss&&G.boss.bc),FX.banner&&FX.banner.s,FX.toast&&FX.toast.s,G.khDuty&&G.khDuty.text||'',P.hp/P.hpMax,G.units.filter(u=>u.team===1&&u.alive&&u.combat).length,G.t]})()")
                t=await g.ev('__T.texts()')
                if isinstance(t,dict) and 'ov' in t:
                    for x in t['ov']:ov[re.sub(r'\d+%$','',re.sub(r'\d+(\.\d+)?','#',x))]+=1
                if isinstance(z,list) and (z[0] or z[2] or z[1]) and n<5 and (k%3==0 or z[0]>=2):
                    n+=1;await g.shot('%s_%d_%d'%(m,n,W));P('   ',m,'图',n,'第%d秒'%z[7],'红圈',z[0],'读条',z[1],'大字',z[2],'小字',z[3],'怪',z[6])
                if isinstance(r,list) and r[0]=='停':break
            P(m,CN.get(m),'开打',ok,'压字',ov.most_common(14));P('   记录的报错',await g.ev("khFaults().map(r=>[r.where,r.n,r.text.slice(0,200)])"),g.errors[:3])
        except Exception as e:P(m,'出错',repr(e)[:300])
        finally:
            if g:await bye(g)
asyncio.run(main())
