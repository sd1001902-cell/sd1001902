# 首领开打到首领曲响起隔几秒；王庭的曲子是现场合成的，单独量。参数：团本 手机减速倍数 网速KB(0=不限)
from kh import *
import traceback
async def main():
    dg,thr,net=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);WK=len(sys.argv)>4 and sys.argv[4]=='webkit'
    g=await boot('mage',0,'T3',quiet=False,throttle=thr,net=(net,80) if net else None,**({'engine':'webkit'} if WK else {'args':['--autoplay-policy=no-user-gesture-required']}))
    try:
        await g.ev(E("for(const [k,v] of [['raid','3'],['night',NT_HERO_GUIDE],['dg','1'],['field','1']])localStorage.setItem('kh_party05_tut_'+k,v);SAVE.set.snd=1;SND_ON=true;SAVE.set.quality=0;CH.qd.q11=1;return 1"));await g.tap(400,60);await asyncio.sleep(.5);await g.ev('sndInit(),1')
        await city(g);await asyncio.sleep(1.5)
        await g.ev(E("""window.__m=[];window.__fr2=[];let l=performance.now();const f=t=>{const n=performance.now();window.__fr2.push([n,n-l]);l=n;if(window.__fr2.length>9000)window.__fr2.splice(0,3000);requestAnimationFrame(f)};requestAnimationFrame(f);
         let a='',b='';setInterval(()=>{const w=khSceneKey(),k=KHS.voice?KHS.key:'';if(w!==a||k!==b){a=w;b=k;window.__m.push([Math.round(performance.now()),w,k])}},25);return 1"""))
        print('进',await raid(g,dg,True));await g.ev(E("for(const u of G.party)u.hpMax=u.hp=9e8;return 1"))
        for k in range(120):
            await asyncio.sleep(.25);m=await g.ev("[khSceneKey(),KHS.key,!!KHS.voice]")
            if m[0]==m[1] and m[2]:break
        def gap(M,key):
            t0=next((t for t,w,k in M if w==key),None);t1=next((t for t,w,k in M if k==key and t0 is not None and t>=t0),None);return None if t0 is None or t1 is None else round((t1-t0)/1000,2)
        M=await g.ev("window.__m");print('首次 '+J(['路上曲',dg,'隔秒',gap(M,dg)]))
        B=await g.ev("(G.bossU||G.units.filter(u=>u.kind==='boss')).map(u=>[u.id,u.mob,u.n])")
        seen=set()
        for id,mob,n in B:
            for rnd in (0,1):
                await g.ev(E("window.__m.length=0;window.__fr2.length=0;const b=G.byId[%s];window.__t=performance.now();window.__h=setInterval(()=>{G.boss=b;b.combat=true;b.alive=true;G.state='play'},15);return 1"%J(id)));w=None
                for k in range(170):
                    await asyncio.sleep(.12);m=await g.ev("[khSceneKey(),KHS.key,!!KHS.voice]")
                    if m[0]!=dg and m[0]==m[1] and m[2]:break
                await asyncio.sleep(.3);M=await g.ev("window.__m");key=(await g.ev("khSceneKey()"));fr=await g.ev(E("const F=window.__fr2.map(x=>x[1]).filter(x=>x<3000).sort((a,b)=>a-b);return [F.length,Math.round(F[F.length*.5|0]),Math.round(F[F.length*.95|0]),Math.round(F[F.length-1]||0)]"))
                print('曲 '+J([n,mob,key,'第%d次'%(rnd+1),'隔秒',gap(M,key),'帧 数/中位/95分位/最长毫秒',fr]),flush=True)
                await g.ev(E("clearInterval(window.__h);const b=G.byId[%s];b.combat=false;return 1"%J(id)))
                for k in range(60):
                    await asyncio.sleep(.1);m=await g.ev("[khSceneKey(),KHS.key]")
                    if m[0]==m[1]:break
                if key in seen:break
                seen.add(key)
    except Exception:traceback.print_exc()
    print('报错',J(g.errors[:4]),J(await g.ev("khFaults().map(r=>[r.where,r.n,r.text.slice(0,200)])")));await bye(g)
asyncio.run(main())
