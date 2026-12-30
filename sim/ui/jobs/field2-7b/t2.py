# 第二批小核对：part a 断网提示+事件条+脚步声+坐骑来信；b 地图四边；c 水下打架；d 猎人同伴跑多远
from f2 import *
async def main():
    part=sys.argv[1];cls=sys.argv[2] if len(sys.argv)>2 else 'mage'
    kw={}
    if part=='a':kw=dict(args=['--autoplay-policy=no-user-gesture-required'])
    if part=='b2':kw=dict(w=1180,h=820)
    g=await boot(cls,0,'T1',20,**kw)
    try:
        await g.ev(SET)
        if part=='a':
            await marsh(g,'reed');await settle(g);print('进来时左上角提示',await g.ev("FX.feed.map(f=>f.s)"),'坐骑按钮能用',await g.ev("khMountAvailable(G)"))
            print('主线各步在哪一层',await g.ev(E("const o=[];for(let i=0;i<20;i++){QL.state.main=i;QL.state.part=0;const c=QStory.current();o.push(i+':'+(c?c.area:'-'))}QL.state.main=0;return o.join(' ')")))
            g.offline=True;await g.ev(E("QL.jump('altar');return 1"));L=[]
            for i in range(8):
                L.append(await g.ev(E("return FX.toast&&FX.toast.s||''")))
                if i==2:await g.shot('断网传送提示',86)
                await asyncio.sleep(.2)
            print('断网传送后的提示',L);g.offline=False
            # 事件条压职业资源条
            await g.ev(E("QL.state.main=0;QL.state.track='';return 1"));await marsh(g,'shoal');await settle(g);await asyncio.sleep(1);await g.shot('附近事件压资源条',88)
            await g.ev(E("QL.state.wild.w_cargo={i:1,branch:'race'};QL.state.track='w_cargo';return 1"));await marsh(g,'bay');await settle(g);await asyncio.sleep(1.2);await g.shot('船队倒计时压资源条',88)
            await g.ev(E("QL.state.wild={};QL.state.track='';return 1"))
            # 脚步声：记下每一步放的是第几个音
            r=await g.ev(E("SAVE.set.snd=1;SND_ON=true;try{sndInit&&0}catch(e){};return 1"))
            print('声音启动',await g.ev(E("AC||(AC=new AudioContext(),khInitMix());AC.resume();window.__ft=[];khOne=(i,v,r)=>{window.__ft.push(i)};KHS.sprite=KHS.sprite||{};return AC.state")))
            await asyncio.sleep(1);print('声音状态',await g.ev("[AC.state,SND_ON]"))
            for nm,id,x,y,sub in (('石桥','bridge',-200,2790,0),('水寨木板','seal',-2800,1750,0),('草地','bamboo',3300,-300,0),('浅水','shoal',-2100,640,0),('深水','reed',-900,800,0),('水下','sub',0,0,1)):
                await (marsh(g,'sub',2) if sub else marsh(g,id));await settle(g,10)
                if not sub:await put(g,x,y)
                await g.ev(E("G.units=G.units.filter(u=>u.team===0);window.__ft=[];KEYS.d=1;return 1"));await asyncio.sleep(2);r=await g.ev(E("KEYS.d=0;return [window.__ft,G.ql.sub?3:QGeo.water(G.player.x,G.player.y),khSceneKey()]"));print('脚步',nm,'水',r[1],'音',r[0][:8],r[2])
            await g.ev(E("SND_ON=false;return 1"))
        elif part in('b1','b2'):
            await marsh(g,'bridge');await settle(g);await hud(g,False);S=[];L=[]
            for nm,x,y in (('西北角',-3800,-4050),('北边',-800,-4060),('东北角',3800,-4050),('东边',3810,500),('东南角',3800,4050),('南边',1400,4060),('西南角',-3800,4050),('西边',-3810,1500)):
                p=await stand(g,x,y);await g.ev(E("CAM.x=G.player.x;CAM.y=G.player.y-16;return 1"));await settle(g);await asyncio.sleep(1.2);c=await g.ev("[CAM.x,CAM.y,LW,LH,VIEW.z,G.player.x,G.player.y]");hw=c[2]/2/c[4];hh=c[3]/2/(c[4]*.62)
                S.append(await g.shot('t/%s%d'%(part,len(S)),86));L.append('%s 看到 x%.0f..%.0f y%.0f..%.0f'%(nm,c[0]-hw,c[0]+hw,c[1]-hh,c[1]+hh));print(L[-1],'人',p)
            cells(S[:4],L[:4],part+'_四边1',2,1000,82);cells(S[4:],L[4:],part+'_四边2',2,1000,82)
        elif part=='c':
            from water import crop,strip
            await marsh(g,'sub',2);await settle(g);await hud(g,False);await g.ev(CLOCK);await asyncio.sleep(.4);await g.ev(E("G.units=G.units.filter(u=>u.team===0);G.spawns=[];G.respawn=[];return 1"));await put(g,260,-900);await g.ev("__fr(30)");A=[]
            await g.ev(E("const m=mkMob(G,'ranyi',20,%f,-890,{dmgK:.2,hpK:40});m.face=Math.PI;engage(G,m,G.player);G.player.pick=G.input.target=m.id;setAuto(true);return m.id"%(260+(60 if cls in('warrior','rogue','paladin') else 190))))
            for i in range(11):
                await g.ev("__fr(14)");A.append(await crop(g,'t/u%d'%i,w=380,h=250))
            await g.ev(E("setAuto(false);const p=G.player;p.hp=1;dealDmg(G,G.units.find(u=>u.team===1),p,1e7,{raw:1,av:1});return p.alive"));await g.ev("__fr(30)");A.append(await crop(g,'t/ud',w=380,h=250));strip(A,'水下打架_%s'%cls,6,330)
        elif part=='d':
            await marsh(g,'shoal');await g.ev(E("QL.state.mates=true;QL.state.mateClass='hunter';QL.setup('shoal');return 1"));await settle(g);await g.ev(CLOCK);await asyncio.sleep(.4)
            for nm,x,y in (('草地',-3300,2350),('浅水',-2000,640),('深水',-600,700)):
                await g.ev(E("G.units=G.units.filter(u=>u.team===0);G.spawns=[];G.respawn=[];return 1"));await put(g,x,y);await g.ev("__fr(30)");await g.ev(E("const m=mkMob(G,'ranyi',20,%f,%f,{dmgK:.1,hpK:60});engage(G,m,G.player);G.player.pick=G.input.target=m.id;setAuto(true);return 1"%(x+190,y+10)));T=[]
                for i in range(14):
                    await g.ev("__fr(60)");T.append(await g.ev(E("const a=G.ql.ally,m=G.units.find(u=>u.team===1&&u.alive),p=G.player;return m?[Math.round(Math.hypot(a.x-m.x,a.y-m.y)),Math.round(Math.hypot(a.x-p.x,a.y-p.y))]:0")))
                print('猎人同伴',nm,'每秒 [离怪,离主角]',T);await g.ev(E("setAuto(false);return 1"))
        print('报错',g.errors[:5],await g.ev("khFaults().map(r=>[r.where,r.n,r.text.slice(0,300)])"));os.system('rm -rf '+os.path.join(OUT,'t'))
    finally:await bye(g)
asyncio.run(main())
