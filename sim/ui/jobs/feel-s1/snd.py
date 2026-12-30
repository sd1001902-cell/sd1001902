# 每个技能按下去那一下有没有声音、第一声隔多久、有没有光效事件。参数：职业:主修 …
import sys
from fk import *
async def main():
    for a in sys.argv[1:]:
        cls,tr=a.split(':');g=await boot(cls,int(tr),'T3')
        try:
            await kit(g);await g.ev(DUMMY);await go(g,'waste');await fr(g,40);await g.ev(E("setAuto(false);G.khBasic=false;__fr(2);return 1"));near={'warrior':60,'paladin':60,'rogue':60}.get(cls,200)
            await g.ev(r"""(()=>{window.__fx=[];for(const n of ['burst','ring','beam','ftext','part']){const f=eval(n);eval(n+'=function(...a){window.__fx.push(n);return f.apply(this,a)}')}return 1})()""".replace("eval(n)","({burst,ring,beam,ftext,part})[n]").replace("eval(n+'=function(...a){window.__fx.push(n);return f.apply(this,a)}')","if(n==='burst')burst=function(...a){__fx.push(n);return f.apply(this,a)};else if(n==='ring')ring=function(...a){__fx.push(n);return f.apply(this,a)};else if(n==='beam')beam=function(...a){__fx.push(n);return f.apply(this,a)};else if(n==='ftext')ftext=function(...a){__fx.push(n);return f.apply(this,a)};else part=function(...a){__fx.push(n);return f.apply(this,a)}"))
            bar=await g.ev("G.bar.map((id,i)=>[i,id,SK[id]?khBarName(id,SK[id],G.player.flags):'空',SK[id]&&SK[id].cast||0,G.player.sk[i]?1:0]).concat([[-3,G.player.sk[SK_SLOTS],SK[G.player.sk[SK_SLOTS]]&&SK[G.player.sk[SK_SLOTS]].n,0,1]])")
            for i,id_,name,ct,known in bar:
                if not id_ or not known:continue
                await g.ev(E("khReleaseControls();__dummy([[%d,0]]);const P=G.player;%sP.combat=true;P.autoT=30;if(P.cp!==undefined)P.cp=5;P.hot=0;__fr(4);P.autoT=30;window.__rec.length=0;window.__fx.length=0;window.__t0=Math.round(NOW*1000);if(%d===2||1)P.hp=P.hpMax*.6;__tapk(%d,3);return 1"%(near,FULL,i,i)))
                o=[]
                for k in range(4):
                    await g.ev("G.player.autoT=30;1");await fr(g,30);
                r=await recs(g);t0=await g.ev('__t0');fx=await g.ev('__fx.slice(0,400)')
                cast=[e for e in r if e[1]=='ev' and e[2] in('cast','sk','khBurst')];s=[(e[2],e[0]-t0) for e in r if e[1]=='sfx' and e[2]!='click' and e[2]!='swing' or e[1]=='sfx' and e[2]=='swing'][:4]
                P('%s%s 键%s %-6s 读条%.1f 起手 %s 声音 %s 光效 %d 个 %s'%(cls,tr,i+1 if i>=0 else '爆发',name,ct,cast[0][0]-t0 if cast else '没放出去 '+str([e[3] for e in r if e[2]=='fail'][:2]),s or '没有声音',len(fx or []),'' if (s and cast and s[0][1]-(cast[0][0]-t0)<=80) else '  <<< 出手那一下没声音'))
            P('  报错',await g.ev(FAULT),g.errors[:3])
        except Exception as e:P(a,'出错',repr(e)[:300])
        finally:await bye(g)
asyncio.run(main())
