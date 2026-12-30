import sys,asyncio,os

from kh import *
SZ={'p':dict(w=844,h=390),'s':dict(w=568,h=320),'t':dict(w=1180,h=820,dpr=1.5)}
CHAP=os.environ.get('CHAP','youshan')
async def seat(g,i,w=0,on=0,lv=None,n='{}'):
    return await g.ev(E("CH.lv=%d;CH.posts={v:1};CH.posts['%s']={i:%d,w:%d,on:%d,n:%s};if(G?.ridge){syncHero();Ridge.QL.setup(Ridge.Posts.view().post.npc.at[0])};return KhPosts.view('%s',CH).phase"%(lv,CHAP,i,w,on,n,CHAP)))
async def goto(g,a,dx=0,dy=0):
    return await g.ev(E("const p=Ridge.QL.smooth(...%s),q=Ridge.QGeo.snap(p.x+%d,p.y+%d);Ridge.QL.setup('%s',q);return [q.x|0,q.y|0]"%(J(a),dx,dy,a[0])))
async def main(size,parts):
    out=[]
    g=await boot('hunter',0,'T0',22,**SZ[size])
    try:
        await g.ev("CH.pot=20")
        await seat(g,0,lv=20)
        await ridge(g,CHAP)
        await g.ev("HUD.joyTip=0")
        lvs=[[p['lv'][0]] for p in await g.ev("KhPosts.chain('%s',CH).map(p=>({lv:p.lv}))"%CHAP)]
        posts=await g.ev("KhPosts.chain('%s',CH)"%CHAP)
        for i,p in enumerate(posts):
            L=max(20 if CHAP=='youshan' else 30,int(p['lv'][0]))
            if 'npc' in parts and (size=='p' or i in (0,3)):
                await seat(g,i,lv=L);await goto(g,p['npc']['at'],70,60);await asyncio.sleep(1.6)
                out.append(await g.shot('s/%s-%d-1npc'%(size,i)))
                await g.ev("Ridge.Posts.talk()");await asyncio.sleep(.9)
                out.append(await g.shot('s/%s-%d-2talk'%(size,i)));await g.ev("uiShow('');PAUSED=false")
            if 'job' in parts:
                for w,wv in enumerate(p['waves']):
                    if size!='p' and (i,w) not in ((0,0),(2,2),(3,2),(4,0)):continue
                    await seat(g,i,w,1,L)
                    for j in wv['jobs']:
                        a=j.get('at')
                        await g.ev(E("KhPosts.focus('%s',CH,'%s');return 1"%(CHAP,j['id'])))
                        await goto(g,a,-40,60);await asyncio.sleep(2.2)
                        if j['k']=='pick':
                            await g.ev(E("const n=Ridge.Posts.nodes(Ridge.Posts.view().at)[1];G.player.x=G.player.px=n.x+20;G.player.y=G.player.py=n.y+8;return 1"));await asyncio.sleep(.62)
                        out.append(await g.shot('s/%s-%d-3w%d-%s'%(size,i,w,j['id'])))
        if 'page' in parts:
            await seat(g,1,1,1,23,"{fenglu3:5}");await asyncio.sleep(1)
            await g.ev("openMenu('quest')");await asyncio.sleep(1);out.append(await g.shot('s/%s-9page'%size))
            await g.ev("closeMenu()");await g.ev("Ridge.QL.panel('hero')");await asyncio.sleep(1);out.append(await g.shot('s/%s-9hero'%size))
            await g.ev("Ridge.QL.close()");await g.ev("Ridge.QL.panel('map')");await asyncio.sleep(1.2);out.append(await g.shot('s/%s-9map'%size))
            await g.ev("uiShow('');PAUSED=false")
        if 'walk' in parts:
            await seat(g,0,0,1,20);await asyncio.sleep(.5);await g.ev("khSetMode(2);Ridge.Posts.go()");await asyncio.sleep(3);out.append(await g.shot('s/%s-8walk'%size))
            await asyncio.sleep(16);out.append(await g.shot('s/%s-8fight'%size));print(await g.ev("[Ridge.Posts.view().jobs.map(j=>j.have),G.ridge.id,G.units.length]"))
        if 'fly' in parts:
            await seat(g,0,0,1,20);await asyncio.sleep(.5);print(await g.ev("Ridge.QL.launch(G.ridge.id)"));await asyncio.sleep(3);out.append(await g.shot('s/%s-7fly'%size));await g.ev("Ridge.Flight.touchDown()");await asyncio.sleep(1.5);out.append(await g.shot('s/%s-7land'%size))
        if 'cloud' in parts:
            await seat(g,0,0,1,20);await g.ev(E("Ridge.QL.setup('s10');return 1"));await asyncio.sleep(1.5);out.append(await g.shot('s/%s-6lake'%size))
            await g.ev(E("const q=Ridge.QL.smooth('s10',640,270);Ridge.QL.setup('s10',q);return 1"));await asyncio.sleep(1.5);out.append(await g.shot('s/%s-6basket'%size))
            await g.ev(E("openMenu('quest');return 1"));await asyncio.sleep(1);out.append(await g.shot('s/%s-6page'%size))
            await g.ev(E("closeMenu();window.__c=0;Ridge.cross().then(v=>window.__c=v?1:2);return 1"));print('上山',await wait(g,"window.__c",60));await asyncio.sleep(2);out.append(await g.shot('s/%s-6sky'%size))
            print(await g.ev("[G.ridge.cloud,G.ridge.id,KhPosts.here()&&1,HUD.track.map(t=>t.txt)]"))
            await g.ev(E("openMenu('quest');return 1"));await asyncio.sleep(1);out.append(await g.shot('s/%s-6skypage'%size))
            await g.ev(E("closeMenu();window.__c=0;Ridge.cross().then(v=>window.__c=v?1:2);return 1"));print('回来',await wait(g,"window.__c",60));await asyncio.sleep(1.5);out.append(await g.shot('s/%s-6back'%size))
            print(await g.ev("[!!G.ridge.cloud,G.ridge.id,KhPosts.here()&&1,HUD.track.map(t=>t.txt)]"))
        print('ERR',g.errors[:6]);print('404',[r for r in g.reqs if r[2] not in (200,)][:6])
    finally:await bye(g)
    return out
r=asyncio.run(main(sys.argv[1],sys.argv[2].split(',')));print(len(r))
sheet(r,os.environ['KH_OUT']+'/sheet-%s-%s.jpg'%(sys.argv[1],sys.argv[2].replace(',','_')),cols=3 if sys.argv[1]!='t' else 2,w=700)
