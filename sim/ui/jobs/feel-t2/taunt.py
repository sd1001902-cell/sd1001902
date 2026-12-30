# 坦克玩家：三座团本轮到自己嘲讽时，大字、嘲讽键金圈、小字有没有出来；上轮说天倾、王庭看不懂。参数：首领…
import sys
from bossk import *
async def main():
    for m in sys.argv[1:]:
        g=None
        try:
            g=await bossgame(m,844,390,'warrior',0,False);await g.ev(REC);await prep(g,m)
            # 玩家当副坦：让电脑坦克先开
            await pull(g,m);await g.ev(E("__T.imm=true;__T.cap=.95;__T.auto=false;const o=G.tanks.find(u=>u!==G.player);if(o){G.tank=o;const b=G.boss;b.target=o.id;b.threat[o.id]=(b.threat[G.player.id]||0)+1e6}return 1"));n=0;t=0;seen=collections.Counter()
            for i in range(170):
                r=await g.ev("__T.go(12,6)")
                await g.ev(E("const P=G.player,b=G.boss;if(!b)return 0;const o=G.tanks.find(u=>u!==P&&u.alive);if(o&&!window.__mine){P.x=P.px=b.x-b.r-60;P.y=P.py=b.y+50}for(const u of G.party){u.hp=Math.max(u.hp,u.hpMax*.7)}return 1"))
                s=await g.ev("[G.r3&&G.r3.tauntMe||0,FX.banner&&FX.banner.s||'',G.khNotice&&G.khNotice.until>G.t?G.khNotice.s:'',G.bar.findIndex(x=>x==='w_taunt'),+G.t.toFixed(1),G.boss&&G.boss.target===G.player.id]")
                if isinstance(s,list) and s[0]:
                    t+=1;seen[re.sub(r'[\d.]+','#',s[1] or s[2])]+=1
                    if n<2 and (n==0 or t%9==0):n+=1;await g.shot('taunt_%s_%d'%(m,n))
                    if t%14==0:await g.ev(E("const b=G.boss,P=G.player;G.input.target=b.id;P.cds.w_taunt=0;G.input.press.push(%d);return 1"%s[3]))
                if isinstance(r,list) and r[0]=='停':break
            P(CN[m],'轮到自己嘲讽时出现提示 %d 次'%t,dict(seen),'嘲讽键在第',s[3]+1 if isinstance(s,list) else s,'格','报错',await g.ev(FAULT),g.errors[:2])
        except Exception as e:P(m,'出错',repr(e)[:200])
        finally:
            if g:await bye(g)
asyncio.run(main())
