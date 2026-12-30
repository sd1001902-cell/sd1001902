import sys,asyncio
from kh import *
SZ={'844':(844,390,2),'568':(568,320,2),'1180':(1180,820,1)}
async def one(k,only=None):
    w,h,d=SZ[k];g=await boot('warrior',0,'T0',30,w=w,h=h,dpr=d);n=[]
    async def st(i,wv,on,ns='{}'):
        return await g.ev(E("if(SCREEN!=='play'){uiShow('')}PAUSED=false;const p=KhPosts.book('zhuolu').posts[%d];CH.lv=Math.floor(p.lv[0]);CH.xp=1000;CH.posts={v:1,zhuolu:{i:%d,w:%d,on:%d,n:%s}};syncHero();Ridge.QL.status();return 1"%(i,i,wv,on,ns)))
    async def to(a,dx=0,dy=0,sec=2.2):
        await g.ev(E("Ridge.Posts.halt();const q=Ridge.QL.smooth(%s,%f,%f),p=G.player;p.x=p.px=q.x;p.y=p.py=q.y;p.hp=p.hpMax;p.target=0;CAM.x=q.x;CAM.y=q.y;Ridge.QL.status();return 1"%(J(a[0]),a[1]+dx,a[2]+dy)));await asyncio.sleep(sec)
        await g.ev("G.player.hp=G.player.hpMax;1")
    async def snap(name):n.append(await g.shot('%s/%s'%(k,name)))
    try:
        print(k,await ridge(g,'zhuolu','g02'));await g.ev("localStorage.setItem('kh_party05_tut_field','1');khSetMode(0);1")
        book=await g.ev("KhPosts.book('zhuolu').posts.map(p=>({id:p.id,npc:p.npc,w:p.waves.map(w=>w.jobs)}))")
        for i,p in enumerate(book):
            if only is not None and i not in only:continue
            await st(i,0,0);await to(p['npc']['at'],55,28,3.4);await snap('%d-%s-1站位'%(i+1,p['id']))
            await g.ev("KhPosts.here().talk()");await asyncio.sleep(1.4);await snap('%d-%s-2接任务'%(i+1,p['id']))
            await g.ev(E("uiShow('');PAUSED=false;ACC=0;LAST=performance.now();return 1"))
            if i<4:
                w=len(p['w'])-1;full=J({j['id']:j.get('n',1) for j in p['w'][w]});await st(i,w,1,full);await to(p['npc']['at'],55,28,1.6)
                await g.ev("KhPosts.here().talk()");await asyncio.sleep(1.2);await snap('%d-%s-4交任务'%(i+1,p['id']))
                b=await g.ev(E("const b=[...document.querySelectorAll('button')].find(b=>b.offsetParent&&b.textContent.trim()==='交任务');if(!b)return null;const r=b.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]"))
                if b:await g.tap(*b);await asyncio.sleep(1.3);await snap('%d-%s-5指下一站'%(i+1,p['id']))
                else:print('没找到交任务按钮',p['id'])
                b=await g.ev(E("const b=[...document.querySelectorAll('button')].find(b=>b.offsetParent&&b.textContent.trim()==='出发');if(!b)return null;const r=b.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]"))
                if b:await g.tap(*b);await asyncio.sleep(2);print(p['id'],'出发后在赶路',await g.ev("[!!G.ridge.road?.length,G.ridge.routeLabel]"))
                else:print('没找到出发按钮',p['id'])
                await g.ev(E("uiShow('');PAUSED=false;ACC=0;LAST=performance.now();return 1"))
            if i==4:
                await st(4,0,1);await to(['g16',432,230]);await snap('5-duanji-3北极天柜门口');await to(['g12',432,230],0,0,3);await snap('5-duanji-4流波海墟门口');continue
            for wv,jobs in enumerate(p['w']):
                for j in jobs:
                    c={'kill':'怪窝','boss':'精英','pick':'采集','look':'探路'}[j['k']]
                    if c=='探路' or c=='怪窝' and wv==1 and k!='844':continue
                    first=J({j['id']:3 if j['k']=='kill' else 1 if j['k']=='pick' else 0});await st(i,wv,1,first)
                    await g.ev("KhPosts.focus('zhuolu',CH,%s)"%J(j['id']))
                    a=j['spots'][0] if c=='采集' else j['at']
                    if c=='怪窝':await to(p['npc']['at'],55,28,1.2);await to(a,200,60,1.6)
                    await to(a,*((0,0) if c!='精英' else (-110,35)),sec=.75 if c=='采集' else 2.4);await snap('%d-%s-3%s-%s'%(i+1,p['id'],c,j['id']))
        print(k,len(n),g.errors[:6]);
        for a,b in enumerate(range(0,len(n),12)):sheet(n[b:b+12],'拼图-%s-%d'%(k,a+1),cols=3,w=620)
    finally:await bye(g)
async def main():
    k=sys.argv[1];only=[int(x) for x in sys.argv[2].split(',')] if len(sys.argv)>2 else None
    await one(k,only)
asyncio.run(main())
