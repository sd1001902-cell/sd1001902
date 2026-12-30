# 同一场首领战，手机和平板各看得到多少：view.py 团本 起 止 [秒]。参数前三个占位给 pcom
import sys
D,A0,A1=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);SEC=int(sys.argv[4]) if len(sys.argv)>4 else 45
sys.argv=['x','1180','820','v','1','c']
from pcom import *
from scenelib import RAID,settle,ks,SEED
SMP=E(r"""const inn=(x,y,t=26,b=0)=>{const [X,Y]=W2S(x,y);return X>=0&&X<=LW&&Y>=t&&Y<=LH-b};
const free=(x,y)=>{const [X,Y]=W2S(x,y);return X>=SAFE.l+150&&X<=LW-SAFE.r-110&&Y>=40&&Y<=(HUD.vitals?.y||LH-46)-20};
let z0=0,z1=0,zn=0,me=0,meOff=0;const P=G.player;for(const z of G.zones){if(z.team===0&&z.ally)continue;const pts=[[z.x,z.y]];const r=z.r||0;if(r)for(let i=0;i<8;i++)pts.push([z.x+Math.cos(i*PI/4)*r*.9,z.y+Math.sin(i*PI/4)*r*.9]);else if(z.len)for(let i=1;i<=6;i++)pts.push([z.x+Math.cos(z.a||0)*z.len*i/6,z.y+Math.sin(z.a||0)*z.len*i/6]);
 zn++;const s=pts.filter(p=>inn(p[0],p[1])).length/pts.length;z0+=s;if(s<.999)z1++;let hit=false;try{hit=inZone(z,P.x,P.y,0)}catch(e){}if(hit){me++;if(!inn(z.x,z.y))meOff++}}
const F=G.units.filter(u=>u.team===1&&u.alive&&u.combat),M=G.party.filter(u=>u.alive),b=G.boss;const v=typeof khSampleRecord==='function'?khSampleRecord(G).point:null;
return {t:G.t,z:VIEW.z,b:b&&b.alive?[inn(b.x,b.y-40)?1:0,free(b.x,b.y-40)?1:0]:null,f:[F.filter(u=>inn(u.x,u.y-20)).length,F.length],m:[M.filter(u=>inn(u.x,u.y-20)).length,M.length],zn,z0,z1,me,meOff,pt:v?(inn(v.x,v.y)?1:0):null}""")
async def main():
    for w,h,L_ in ((844,390,47),(1180,820,0)):
        kh.SAFECSS='#probe{padding:0px %dpx %dpx %dpx !important}'%(L_,21 if L_ else 20,L_)
        g=await boot('mage',0,'T3',40,w=w,h=h,dpr=1,safe=True,init=FONTINIT);g.eng='c'
        print(w,h,'进团',await raid(g,D),flush=True)
        for k in range(A0,A1):
            r=await g.ev(E("__T&&0;return 1") if False else E(RAID%(D,'false',k,k)));await asyncio.sleep(.8);await g.ev(T_LIB);await g.ev("__T.quiet()");await g.ev("__T.on(false)");await g.ev(SEED);await g.ev(E("const b=G.bossU.find(u=>u.alive);G.player.target=b.id;G.input.pull=1;window.__pullid=b.id;return 1"))
            for i in range(20):
                q=await g.ev(E("__T.ff(.3,{god:1});const b=G.byId[window.__pullid];if(!b)return 'none';if(!b.combat){G.player.target=b.id;G.input.pull=1}return !!b.combat"))
                if q is True:break
            await g.ev("(()=>{setAuto(true);return 1})()");S=[]
            for i in range(SEC*2):
                x=await g.ev("(()=>{const r=__T.ff(.5,{god:1,each:g=>{const b=g.boss;if(b&&b.alive&&b.hp<b.hpMax*.35)b.hp=b.hpMax*.6}});if(!G||SCREEN!=='play')return null;__T.frames(2);return 1})()")
                if x is None or isinstance(x,dict):break
                S.append(await g.ev(SMP))
            S=[s for s in S if isinstance(s,dict) and 'zn' in s];n=len(S) or 1
            f=lambda a:sum(a)/max(1,len(a))
            zz=sum(s['zn'] for s in S);print(w,r[0] if isinstance(r,list) else r,'样本',len(S),'倍率 %.2f'%f([s['z'] for s in S]),'首领在画面里 %.0f%% 且没被界面挡 %.0f%%'%(100*f([s['b'][0] for s in S if s['b']]),100*f([s['b'][1] for s in S if s['b']])),'敌人在画面里 %.0f%%'%(100*sum(s['f'][0] for s in S)/max(1,sum(s['f'][1] for s in S))),'队友在画面里 %.0f%%'%(100*sum(s['m'][0] for s in S)/max(1,sum(s['m'][1] for s in S))),'预警圈看得到的面积 %.0f%%，有一部分在屏外的占 %.0f%%（%d 个）'%(100*sum(s['z0'] for s in S)/max(1,zz),100*sum(s['z1'] for s in S)/max(1,zz),zz),'我站在圈里但圈心看不见 %d/%d'%(sum(s['meOff'] for s in S),sum(s['me'] for s in S)),'要去的点在画面里 %s'%('%.0f%%(%d)'%(100*f([s['pt'] for s in S if s['pt'] is not None]),len([1 for s in S if s['pt'] is not None])) if any(s['pt'] is not None for s in S) else '无'),flush=True)
        print('报错',g.errors[:2],J(await g.ev("khFaults().map(r=>[r.where,r.n,r.text.slice(0,160)])"))[:400]);await bye(g)
asyncio.run(main())
