# 走路时踩出来的声音对不对：到处走几步，记脚步用的是哪种声音、脚下到底有没有水；骑马、滑翔、水下、化身也各试一次
from kh import *
import traceback
HK=r"""(()=>{if(window.__ft)return 1;window.__ft=[];const o0=khOne;khOne=function(i,v,r,b){window.__ft.push([i,+v.toFixed(3)]);return o0(i,v,r,b)};const h0=khRideHooves;khRideHooves=function(g,id,env,t){const r=h0(g,id,env,t);if(r)window.__ft.push(['蹄',env]);return r};
window.__dep=()=>{const u=G.player;try{if(G.ql)return G.ql.sub?3:QGeo.water(u.x,u.y);const a=typeof khAtlas==='function'&&khAtlas(G);if(a&&a.depth)return a.depth(G,u,u.x,u.y)||0}catch(e){return String(e).slice(0,60)}return null};return 1})()"""
async def walk(g,label,n=7):
    out=[]
    for k in range(n):
        await g.ev(E("window.__ft.length=0;const a=%f;G.input.mx=Math.cos(a);G.input.my=Math.sin(a);JOY.on=false;return 1"%(k*2.4)));d=[]
        for j in range(5):await asyncio.sleep(.3);d.append(await g.ev("__dep()"))
        F=await g.ev("window.__ft.slice()");await g.ev("(G.input.mx=G.input.my=0,1)");out.append((F,d))
    from collections import Counter
    C=Counter(str(f[0])+(':'+f[1] if f[0]=='蹄' else '') for F,_ in out for f in F);dry=sum(1 for F,d in out if d and all(x==0 for x in d) and any(f[0]==25 for f in F));wet=sum(1 for F,d in out if d and all(isinstance(x,(int,float)) and x>0 for x in d));print('脚 '+J([label,dict(C),'脚下全是干地却踩水声的段数',dry,'脚下全是水的段数',wet,'共',len(out),'水深样',[d for _,d in out][:3]]),flush=True)
async def main():
    g=await boot('warrior',0,'T3',quiet=False,args=['--autoplay-policy=no-user-gesture-required'])
    try:
        await g.ev(E("for(const [k,v] of [['raid','3'],['night',NT_HERO_GUIDE],['dg','1'],['field','1']])localStorage.setItem('kh_party05_tut_'+k,v);SAVE.set.snd=1;SND_ON=true;SAVE.set.quality=2;CH.qd.q11=1;sndInit();return 1"));await g.ev(HK)
        part=sys.argv[1]
        if part=='field':
            for z in ['bell','pine','peach','waste','hollow','sun']:
                await south(g,z);await asyncio.sleep(1.5);await walk(g,z,4)
            for p in ['bridge','seal','village','deer','bamboo','snake','shoal','bay']:
                await marsh(g,p);await asyncio.sleep(1);await walk(g,'青岚泽·'+p,5)
            await marsh(g,'sub',0);await asyncio.sleep(1);await walk(g,'青岚泽·水下',4)
            for z in ['youshan','zhuolu']:
                await ridge(g,z);await asyncio.sleep(1);await walk(g,z,4)
        else:
            await ridge(g,'youshan','s03');await asyncio.sleep(1);print('起飞',await g.ev(E("Ridge.QL.launch('s03');return 1")));await asyncio.sleep(1.2)
            print('在飞',await g.ev("!!Ridge.Flight.active"),await g.ev("G.player.moving"));await walk(g,'滑翔中',4);print('还在飞',await g.ev("!!Ridge.Flight.active"));await g.shot('fly')
            for dg in ['xuangong','xiong','liubo','tiangui','ruins']:
                r=await keystone(g,dg,8,['taotie']);await wait(g,"khAtlas(G)&&!khAtlas(G).loading?1:0",45);await g.ev(E("G.units=G.units.filter(u=>u.team===0);return 1"));L=await g.ev(E("return rooms.map(r=>[r.name,r.at[0]-SX,(r.at[1]-SY)/KY])"))
                for n,x,y in L[::3][:5]:
                    await put(g,x,y);await asyncio.sleep(.3);await walk(g,'秘境 '+dg+' '+n,3)
            for dg in ['xuangong','xiong','liubo']:
                await five(g,dg);await asyncio.sleep(1);await g.ev(E("G.units=G.units.filter(u=>u.team===0);return 1"));await walk(g,'五人本 '+dg,4)
            await arena(g);await asyncio.sleep(1);await walk(g,'竞技场',3);await bg(g);await asyncio.sleep(1);await walk(g,'战场',3)
            await south(g,'waste');await g.ev(E("CH.mounts=CH.mounts||{};khMountToggle(G);return 1"));await asyncio.sleep(1.5);print('骑',await g.ev("[G.khRide,khRider(G,G.player)]"));await walk(g,'骑马 荒原',3)
    except Exception:traceback.print_exc()
    print('报错',J(g.errors[:5]),J(await g.ev("khFaults().map(r=>[r.where,r.n,r.text.slice(0,200)])")));await bye(g)
asyncio.run(main())
