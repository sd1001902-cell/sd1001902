# 带界面、带怪、带首领的实景。参数：模式 副本 [屏幕]
from kh import *
mode,dg=sys.argv[1],sys.argv[2];scr=sys.argv[3] if len(sys.argv)>3 else '844x390';W0,H0=map(int,scr.split('x'));TAG='%s_%s'%(mode,dg)+('' if scr=='844x390' else '_'+scr)
SIM=E(r"""window.__sim=(n,kill1)=>{for(let i=0;i<n;i++){tickG(G);try{metaEvents()}catch(e){}try{drainEvents(G)}catch(e){}G.ev.length=0;if(kill1){const P=G.player;for(const u of G.units)if(u.team===1&&u.alive&&u.combat&&u.kind!=='boss'&&!u.sumBy)kill(G,u,P)}if(G.state!=='play')break}return [G.t,G.state,G.pull]};
window.__crop=(X,Y,w,h,dx,dy)=>{FDT=0;const v=VIG;VIG=null;VIEW.z=.85;CAM.x=X;CAM.y=Y;CAM.sx=CAM.sy=0;FX.shake=0;render(G,1);VIG=v;const s=CV.width/LW;__mc.drawImage(CV,(LW-w)/2*s,(LH-h)/2*s,w*s,h*s,dx,dy,w,h);return 1};
window.__mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;window.__M=c;window.__mc=c.getContext('2d');__mc.fillStyle='#222';__mc.fillRect(0,0,w,h);return 1};
window.__txt=(s,x,y)=>{__mc.font='bold 17px sans-serif';__mc.fillStyle='#000c';__mc.fillRect(x,y,__mc.measureText(s).width+8,22);__mc.fillStyle='#ffe08a';__mc.fillText(s,x+4,y+17);return 1};return 1""")
import base64
async def savem(g,name):
    d=await g.pg.evaluate("()=>window.__M.toDataURL('image/jpeg',.85)");open(os.path.join(OUT,name+'.jpg'),'wb').write(base64.b64decode(d.split(',')[1]))
async def freeze(g):
    await g.ev(CLOCK)
    for k in range(60):
        await asyncio.sleep(.1);a=await g.ev("G.t");await g.ev("__fr(2)")
        if (await g.ev("G.t"))!=a or await g.ev("PAUSED"):return True
    return False
async def tap(g,x,y,id=5):await g.ev("__pt('down',%d,%f,%f)"%(id,x,y));await g.ev("__fr(1)");await g.ev("__pt('up',%d,%f,%f)"%(id,x,y));await g.ev("__fr(2)")
async def faults(g):print('报错',await g.ev("khFaults().map(r=>[r.where,r.n,r.text.slice(0,300)])"),g.errors[:4]);print('缺图',[r for r in g.reqs if r[2]!=200][:6])
async def enter(g):
    r=await keystone(g,dg,int(os.environ.get('KSLV','12')),['taotie','xiangliu']);print('进场',r,await wait(g,"khAtlas(G)&&!khAtlas(G).loading?1:0",60));await asyncio.sleep(1);print('冻结',await freeze(g));await g.ev(SIM)
async def ui(g):
    await city(g);await g.ev(E("G=null;uiShow('');ksLaunch('%s',12,{aff:['taotie','xiangliu'],own:true,pre:true},null);return 1"%dg));await g.shot(TAG+'_load')
    print(await wait(g,"khAtlas(G)&&!khAtlas(G).loading?1:0",60));await asyncio.sleep(.6);print('冻结',await freeze(g));await g.ev(SIM)
    for t,n in [(1,'a'),(5,'b'),(12,'c'),(21,'d')]:
        while (await g.ev("G.t"))<t:await g.ev("__fr(20)")
        await g.shot(TAG+'_'+n)
    m=await g.ev("HUD.map");await tap(g,m['x']+m['w']/2,m['y']+m['h']/2);print('大地图',await g.ev("HUD.mapBig"));await g.shot(TAG+'_map',q=90)
    # 逐个地标在大地图上点一下，看走去的地方对不对
    P=await g.ev(E("return rooms.map(r=>[r.name,r.zone,r.center])"));out=[]
    for n,z,c in P:
        await g.ev("HUD.mapBig=true");await g.ev("__fr(2)")
        r=await g.ev(E("""const a=khAtlas(G);const R=(()=>{for(const s of ['xiongMapRect','palaceMap','seaMap','tgMapRect']){}return null})();return [LW,LH]"""))
        # 用玩家自己的位置反推地图投影：把玩家放到地标中心，画一帧，读青色点位置不现实，改用同一公式算出屏幕点
        q=await g.ev(E("""const lim=SCENE.lim,x0=lim.x0+SX,y0=lim.y0*KY+SY,w0=(lim.x1-lim.x0),h0=(lim.y1-lim.y0)*KY;window.__rect=window.__rect||null;return [(%f-x0)/w0,(%f-y0)/h0]"""%(c[0],c[1])));out.append([n,z,round(q[0],3),round(q[1],3)])
    print('地标在图上的比例位置',J(out));await faults(g)
async def units(g):
    if mode=='units':await enter(g)
    await g.ev(E("const P=G.player;P.target=0;P.x=P.px=9e5;P.y=P.py=9e5;P.alive=false;G.units=G.units.filter(u=>u.team===1);G.party=[P];return 1"))
    L=await g.ev(E("return groups.map((s,i)=>{const p=G.tw.packs?G.tw.packs[i]:G.units.filter(u=>u.twIdx===i);if(!p.length)return null;const x=p.reduce((a,u)=>a+u.x,0)/p.length,y=p.reduce((a,u)=>a+u.y,0)/p.length;return [i,rooms[s[0]].name,x,y,p.length]}).filter(Boolean)"))
    cw,ch=560,330;per=15
    for k in range(0,len(L),per):
        S=L[k:k+per];await g.ev("__mk(%d,%d)"%(cw*3+8,(ch+4)*5))
        for j,(i,n,x,y,c) in enumerate(S):
            for z in range(3):await g.ev("__crop(%f,%f,%d,%d,%d,%d)"%(x,y-30,cw,ch,(j%3)*(cw+4),(j//3)*(ch+4)));await asyncio.sleep(.2)
            await g.ev("__txt(%s,%d,%d)"%(J('#%d %s'%(i,n)),(j%3)*(cw+4),(j//3)*(ch+4)))
        await savem(g,TAG+'_%d'%(k//per))
    print('怪群',len(L));await faults(g)
async def boss(g):
    await enter(g);await g.ev("setAuto(true)")
    for z in (7,12,15):
        if z==15:await g.ev(E("const q=G.tw;for(const k of [7,12])q.beaten[q.bossGroups[k]]=true;return 1"))
        r=await g.ev(E("""const q=G.tw,i=q.bossGroups[%d],b=q.packs[i][0],[X,Y]=twNear(G,groups[i][1]+20,groups[i][2]+175);for(const u of G.units)if(u.team===1&&u.twIdx!==i&&u.alive&&dist(u,b)<900){u.x=u.px=u.hx=u.x+20000}
          G.party.forEach((u,k)=>{const [a,c]=twNear(G,X+[0,-50,50,-90,90][k],Y+[0,20,20,46,46][k]);u.alive=true;u.hp=u.hpMax;u.x=u.px=a-SX;u.y=u.py=(c-SY)/KY;u.dash=u.chase=null});khAtlas(G).target(b);return [b.mob,twFind(G,X,Y)]"""%z))
        for k in range(30):
            await g.ev("__fr(12)")
            if await g.ev("G.units.some(u=>u.team===1&&u.combat)"):break
        for n,f in (('1',60),('2',240),('3',420)):
            await g.ev("__fr(%d)"%f);await g.shot(TAG+'_z%d_%s'%(z,n),q=84)
        print(z,r,await g.ev("[G.t,G.pull,G.player.alive,VIEW.z,G.boss&&G.boss.hp/G.boss.hpMax]"))
        await g.ev(E("for(const u of G.units)if(u.team===1&&u.alive&&u.combat&&!u.sumBy){kill(G,u,G.player)}return 1"));await g.ev("__sim(60)")
        await g.ev(E("for(const u of G.units)if(u.team===1&&u.alive&&u.combat){kill(G,u,G.player)}return 1"));await g.ev("__sim(60)")
    await faults(g)
async def fivewalk(g):
    await g.ev(E("CH.qd.q11=1;return 1"));print(await five(g,dg),await wait(g,"twArtId===G.dgId?1:0",60));await asyncio.sleep(1);print('冻结',await freeze(g));await g.ev(SIM)
    await g.ev("__fr(60)");await g.shot(TAG+'_start');m=await g.ev("HUD.map");await tap(g,m['x']+m['w']/2,m['y']+m['h']/2);await g.shot(TAG+'_mapnear',q=90)
    b=await g.ev("twMapButtons.filter(b=>b.id==='toggle').map(b=>[b.x+b.w/2,b.y+b.h/2])")
    if b:await tap(g,*b[0]);await g.ev("HUD.mapBig=true");await g.ev("__fr(3)");await asyncio.sleep(.5);await g.ev("__fr(3)");await g.shot(TAG+'_mapall',q=90)
    await g.ev("HUD.mapBig=false");await g.ev("setAuto(true)");seen=set()
    for k in range(900):
        s=await g.ev("[G.stageI,G.cleared,G.pull,G.tw.where,G.t,G.state,!!(G.boss&&G.boss.alive&&G.boss.combat),rooms[G.tw.where].name,rooms[G.tw.where].zone]")
        if s[5]!='play':break
        if s[3] not in seen and s[1]:
            seen.add(s[3]);await g.ev("__fr(30)");await g.shot(TAG+'_room%02d'%s[8],q=80);print('路过',s[7],round(s[4],1))
        if s[2]:
            key='b%d'%s[0]
            if key not in seen:
                seen.add(key);await g.ev("__fr(110)");await g.shot(TAG+'_st%d_1'%s[0],q=82)
                if s[0] in (1,3,4):await g.ev("__fr(330)");await g.shot(TAG+'_st%d_2'%s[0],q=82)
            await g.ev(E("for(const u of G.units)if(u.team===1&&u.alive&&u.combat)kill(G,u,G.player);return 1"))
        await g.ev("__sim(20)")
    print('末态',s,'见过',sorted(map(str,seen)));await faults(g)
async def pvp(g):
    if dg.endswith('star'):await g.ev(E("CH.fac='star';return 1"))
    if dg.startswith('arena'):
        print(await arena(g));await asyncio.sleep(.6);await freeze(g);await g.ev(SIM);await g.shot(TAG+'_1')
        await g.ev("setAuto(true)");await g.ev("__fr(300)");await g.shot(TAG+'_2');await g.ev("__fr(420)");await g.shot(TAG+'_3')
        # 贴着石沿站：看脚点和场边对不对得上
        for i,(x,y) in enumerate([(0,-330),(330,0),(0,330),(-330,0)]):
            await g.ev(E("const P=G.player;setAuto(false);P.x=P.px=%f;P.y=P.py=%f;P.alive=true;P.hp=P.hpMax;const o=G.arena.b;o.x=o.px=0;o.y=o.py=0;o.stun=99;return 1"%(x,y)));await g.ev("__fr(40)");await g.shot(TAG+'_edge%d'%i,q=78);print('边',x,y,await g.ev("[G.player.x,G.player.y]"))
    else:
        print(await bg(g));await asyncio.sleep(.8);await freeze(g);await g.ev(SIM);await g.ev("__fr(30)");await g.shot(TAG+'_1');await g.ev("setAuto(true)");await g.ev("__fr(700)");await g.shot(TAG+'_2')
        m=await g.ev("BGUI.map");await tap(g,m['x']+m['w']/2,m['y']+m['h']/2);await g.shot(TAG+'_map',q=88);await g.ev("HUD.mapBig=false");await g.ev("setAuto(false)")
        for n,x,y in [('que',-700,-300),('xing',0,140),('feng',700,-300),('sealcamp',-1400,0),('starcamp',1400,0),('tent',-1550,-168),('tree',-1000,-800),('beacon',700,-448),('north',300,-845),('south',300,845)]:
            await g.ev(E("const P=G.player;P.alive=true;P.hp=P.hpMax;P.stun=0;P.x=P.px=%f;P.y=P.py=%f;return 1"%(x,y)));await g.ev("__fr(45)");await g.ev(E("const P=G.player;P.alive=true;P.hp=P.hpMax;return 1"));await g.shot(TAG+'_'+n,q=78);print(n,await g.ev("[G.player.x,G.player.y,CAM.x,CAM.y]"))
    await faults(g)
async def main():
    t0=time.time();g=await boot(cls=os.environ.get('KHCLS','mage'),tree=0,gear='T3',w=W0,h=H0)
    try:await {'ui':ui,'units':units,'boss':boss,'five':fivewalk,'pvp':pvp}[mode](g)
    finally:
        print('用时',round(time.time()-t0,1));await bye(g)
asyncio.run(main())
