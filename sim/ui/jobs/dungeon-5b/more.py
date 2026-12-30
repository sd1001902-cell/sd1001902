# 补测：zones 每个地标实景 / map 大小地图标点核对 / thru 穿树 / wall 裂墙前后 / dead 旧画法有没有被调用 / slow 慢网进新区 / look 指定点原图
from kh import *
import base64
mode,dg=sys.argv[1],sys.argv[2];WK='wk' in sys.argv;A=[a for a in sys.argv[3:] if a!='wk'];TAG=('wk_' if WK else '')+'%s_%s'%(mode,dg)+(('_'+'_'.join(re.sub(r'[^0-9a-z]','',a) for a in A)) if A else '')
JS=E(r"""window.__mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;window.__M=c;window.__mc=c.getContext('2d');__mc.fillStyle='#222';__mc.fillRect(0,0,w,h);return 1};
window.__txt=(s,x,y)=>{__mc.font='bold 17px sans-serif';__mc.fillStyle='#000c';__mc.fillRect(x,y,__mc.measureText(s).width+8,22);__mc.fillStyle='#ffe08a';__mc.fillText(s,x+4,y+17);return 1};
window.__at=(X,Y,z)=>{FDT=0;VIEW.z=z||.9;const L=SCENE.lim,hw=LW/2/VIEW.z,hh=LH/2/(VIEW.z*KY);CAM.x=clamp(X,L.x0+hw,L.x1-hw);CAM.y=clamp(Y-16,L.y0+hh,L.y1-hh);CAM.sx=CAM.sy=0;FX.shake=0;FX.banner=null;render(G,1);return [CAM.x,CAM.y,VIEW.z]};
window.__put=(x,y,w,h)=>{__mc.drawImage(CV,0,0,CV.width,CV.height,x,y,w,h);return 1};
window.__seat=(X,Y)=>{if(!G.ks)G.tw.last=footprints.length-1;const [x,y]=twNear(G,X,Y);G.party.forEach((u,k)=>{const [a,c]=twNear(G,x+[0,-46,46,-84,84][k],y+[0,16,16,36,36][k]);u.alive=true;u.hp=u.hpMax;u.x=u.px=a-SX;u.y=u.py=(c-SY)/KY;u.dash=u.chase=null;u.mvx=u.mvy=0});G.player.target=0;return [x,y]};return 1""")
async def savem(g,name,q=.84):
    d=await g.pg.evaluate("q=>window.__M.toDataURL('image/jpeg',q)",q);open(os.path.join(OUT,name+'.jpg'),'wb').write(base64.b64decode(d.split(',')[1]))
async def freeze(g):
    await g.ev(CLOCK)
    for k in range(60):
        await asyncio.sleep(.1);a=await g.ev("G.t");await g.ev("__fr(2)")
        if (await g.ev("G.t"))!=a or await g.ev("PAUSED"):return True
    return False
async def faults(g):print('报错',await g.ev("khFaults().map(r=>[r.where,r.n,r.text.slice(0,300)])"),g.errors[:4]);print('缺图',[r for r in g.reqs if r[2]!=200][:6])
async def enter(g,lv=12):
    r=await keystone(g,dg,lv,['taotie','xiangliu']);print('进场',r,await wait(g,"khAtlas(G)&&!khAtlas(G).loading?1:0",90));await asyncio.sleep(.8);print('冻结',await freeze(g));await g.ev(JS)
async def tap(g,x,y,id=5):await g.ev("__pt('down',%d,%f,%f)"%(id,x,y));await g.ev("__fr(1)");await g.ev("__pt('up',%d,%f,%f)"%(id,x,y));await g.ev("__fr(1)")
async def zones(g):
    if dg.startswith('five'):
        await g.ev(E("CH.qd.q11=1;return 1"));print(await five(g,dg[4:]),await wait(g,"twArtId===G.dgId?1:0",60));await asyncio.sleep(1);await freeze(g);await g.ev(JS);await g.ev(E("G.tw.front=rooms.length-1;G.tw.last=footprints.length-1;return 1"))
    else:await enter(g)
    if A and re.match(r'[\d.]+$',A[0]):await g.ev("G.t=%f"%float(A[0]))
    if 'low' in A:await g.ev(E("SAVE.set.quality=2;khApplyQuality();return 1"));await asyncio.sleep(.5)
    await hud(g,False);R=await g.ev("rooms.map(r=>[r.name,r.center||r.at,r.at])");W,H=await g.ev("[LW,LH]");w=660;h=round(w*H/W);per=15
    for k in range(0,len(R),per):
        S=R[k:k+per];await g.ev("__mk(%d,%d)"%(w*3+8,(h+4)*-(-len(S)//3)))
        for j,(n,c,a) in enumerate(S):
            p=await g.ev("__seat(%f,%f)"%(c[0],c[1]+(60 if not dg.startswith('five') else 0)))
            if isinstance(p,dict):print('站位出错',n,p);p=c
            for z in range(3):r=await g.ev("__at(%f-SX,(%f-SY)/KY)"%(p[0],p[1]));await asyncio.sleep(.35)
            if isinstance(r,dict):print('画错',n,r)
            r=await g.ev("__at(%f-SX,(%f-SY)/KY)"%(p[0],p[1]));x,y=(j%3)*(w+4),(j//3)*(h+4);await g.ev("__put(%d,%d,%d,%d)"%(x,y,w,h));await g.ev("__txt(%s,%d,%d)"%(J(n),x,y))
        await savem(g,TAG+'_%d'%(k//per))
    print('地标',len(R));await faults(g)
async def mapp(g):
    await enter(g);W,H=await g.ev("[LW,LH]");R=await g.ev("rooms.map(r=>[r.name,r.zone,r.center])");await g.ev(E("G.units=G.units.filter(u=>u.team===0);G.party.length=1;return 1"));pts=[]
    await g.ev("HUD.mapBig=true");await g.ev("__fr(2)");await g.shot(TAG+'_big',q=90)
    for i in range(40):
        x=W*(.12+.6*((i*.618)%1));y=H*(.22+.66*((i*.381)%1));await g.ev(E("HUD.mapBig=true;G.tw.destination=null;return 1"));await g.ev("__fr(1)");await tap(g,x,y);d=await g.ev("G.tw.destination?[G.tw.destination.x,G.tw.destination.y]:null")
        if d:pts.append((x,y,d[0],d[1]))
    print('点地图成功',len(pts),'/40')
    def fit(a,b):      # 稳健直线：两两斜率取中位数
        s=sorted((b[j]-b[i])/(a[j]-a[i]) for i in range(len(a)) for j in range(i) if abs(a[j]-a[i])>25);k=s[len(s)//2];c=sorted(q-k*p for p,q in zip(a,b));return k,c[len(c)//2]
    if len(pts)>5:
        kx,cx=fit([p[0] for p in pts],[p[2] for p in pts]);ky,cy=fit([p[1] for p in pts],[p[3] for p in pts]);print('每逻辑像素多少图上单位',round(kx,2),round(ky,2))
        print('点地图和走去的点差多少（落在不可走处会挪到最近的路）',sorted(round(math.hypot(kx*p[0]+cx-p[2],ky*p[1]+cy-p[3])) for p in pts))
        bad=[]
        for n,z,c in R:
            q=await g.ev("__seat(%f,%f)"%(c[0],c[1]));await g.ev(E("G.tw.destination=null;HUD.mapBig=true;return 1"));await g.ev("__fr(2)")
            m=await g.ev(E("""const s=CV.width/LW,w=CV.width,h=CV.height,d=CX.getImageData(0,0,w,h).data;let sx=0,sy=0,n=0;for(let y=0;y<h;y+=1)for(let x=0;x<w*.8;x+=1){const i=(y*w+x)*4,r=d[i],g=d[i+1],b=d[i+2];if(g>220&&b>205&&r>40&&r<110&&g-r>130){sx+=x;sy+=y;n++}}return n?[sx/n/s,sy/n/s,n]:null"""))
            where=await g.ev("rooms[G.tw.where].name")
            if not m:bad.append([n,'没找到自己的点']);continue
            e=[round(kx*m[0]+cx-q[0]),round(ky*m[1]+cy-q[1]),m[2]];bad.append([n,'地名'+('对' if where==n else '成了'+where),e])
        print('把人放到每个地标，图上的点和真实位置差（图上单位，人宽约 40）',J(bad))
    # 小地图：在三处各看一眼
    ims=[]
    for n,z,c in R[::5]:
        await g.ev(E("HUD.mapBig=false;return 1"));await g.ev("__seat(%f,%f)"%(c[0],c[1]));await g.ev("__fr(40)");await g.shot(TAG+'_mini_%d'%z,q=80);ims.append(TAG+'_mini_%d'%z)
    sheet(ims,TAG+'_mini',3,660);[os.remove(os.path.join(OUT,i+'.jpg')) for i in ims];await faults(g)
async def look(g):
    # look <副本> x,y,名字[,缩放] …  图上坐标
    five_=dg.startswith('five')
    if five_:
        await g.ev(E("CH.qd.q11=1;return 1"));print(await five(g,dg[4:]),await wait(g,"twArtId===G.dgId?1:0",60));await asyncio.sleep(1);await freeze(g);await g.ev(JS);await g.ev(E("G.tw.front=rooms.length-1;G.tw.last=footprints.length-1;return 1"))
    else:await enter(g)
    await hud(g,False)
    for a in A:
        b=a.split(',');X,Y=float(b[0]),float(b[1]);z=float(b[3]) if len(b)>3 else .9
        if len(b)>4:await g.ev("__seat(%f,%f)"%(X,Y))
        for k in range(3):await g.ev("__at(%f-SX,(%f-SY)/KY,%f)"%(X,Y,z));await asyncio.sleep(.35)
        await g.ev("__at(%f-SX,(%f-SY)/KY,%f)"%(X,Y,z));d=await g.ev("CV.toDataURL('image/jpeg',.88)");open(os.path.join(OUT,'look_%s_%s.jpg'%(dg,b[2])),'wb').write(base64.b64decode(d.split(',')[1]))
    await faults(g)
async def thru(g):
    # thru <副本> x,y,名字 …：从左往右推摇杆穿过树根，记下走到哪；再站树后、树前各拍一张
    await enter(g);await g.ev(E("G.units=G.units.filter(u=>u.team===0);return 1"));await hud(g,False)
    for a in A:
        b=a.split(',');X,Y=float(b[0]),float(b[1])
        q=await g.ev("__seat(%f,%f)"%(X-150,Y));P=[[round(v) for v in q]];j=await g.ev("[HUD.joy.x,HUD.joy.y]")
        await g.ev("__pt('down',7,%f,%f)"%tuple(j));await g.ev("__fr(1)");await g.ev("__pt('move',7,%f,%f)"%(j[0]+60,j[1]))
        for k in range(12):await g.ev("__fr(10)");P.append(await g.ev("[Math.round(G.player.x+SX),Math.round(G.player.y*KY+SY)]"))
        await g.ev("__pt('up',7,0,0)");await g.ev("__fr(3)");print(b[2],'树根在',round(X),round(Y),'一路走过',J(P))
        W,H=await g.ev("[LW,LH]");await g.ev("__mk(1500,%d)"%round(H/W*750*2+4))
        for i,(dx,dy,n) in enumerate([(-34,-26,'站树后左'),(0,-20,'站树后'),(0,0,'站树根上'),(0,26,'站树前')]):
            await g.ev(E("const u=G.player;u.x=u.px=%f-SX;u.y=u.py=(%f-SY)/KY;G.party.forEach((v,k)=>{if(v!==u){v.x=v.px=u.x+900;v.y=v.py=u.y}});return 1"%(X+dx,Y+dy)))
            for k in range(2):await g.ev("__at(%f-SX,(%f-SY)/KY,1.2)"%(X,Y));await asyncio.sleep(.3)
            await g.ev("__at(%f-SX,(%f-SY)/KY,1.2)"%(X,Y));x,y=(i%2)*754,(i//2)*(round(H/W*750)+4);await g.ev("__put(%d,%d,750,%d)"%(x,y,round(H/W*750)));await g.ev("__txt(%s,%d,%d)"%(J(b[2]+' '+n),x,y))
        await savem(g,'thru_%s_%s'%(dg,b[2]))
    await faults(g)
async def wall(g):
    await enter(g);await hud(g,False);w=await g.ev("(()=>{const w=G.tw.wall;return w?Object.fromEntries(Object.entries(w).filter(([k,v])=>typeof v!=='object')):null})()");print('墙',w)
    c=await g.ev("(()=>{const u=G.units.find(u=>u.twWall)||G.tw.wall;return [u.x+SX,u.y*KY+SY]})()");print(c)
    await g.ev("__mk(1328,%d)"%(2*310))
    for i in range(2):
        await g.ev("__seat(%f,%f)"%(c[0]-110,c[1]+40))
        if i:await g.ev(E("twBreakWall(G,G.tw.wall,'charge');return 1"));await g.ev("__fr(90)");await g.ev("__seat(%f,%f)"%(c[0]-110,c[1]+40))
        for k in range(3):await g.ev("__at(%f-SX,(%f-SY)/KY)"%(c[0],c[1]));await asyncio.sleep(.3)
        await g.ev("__at(%f-SX,(%f-SY)/KY)"%(c[0],c[1]));await g.ev("__put(%d,0,660,305)"%(i*664));await g.ev("__txt(%s,%d,0)"%(J(['裂墙 破之前','裂墙 破之后'][i]),i*664))
        for k in range(3):await g.ev("__at(%f-SX,(%f-SY)/KY,1.5)"%(c[0],c[1]));await asyncio.sleep(.2)
        await g.ev("__at(%f-SX,(%f-SY)/KY,1.5)"%(c[0],c[1]));await g.ev("__put(%d,310,660,305)"%(i*664))
    await savem(g,TAG);await faults(g)
async def dead(g):
    # 在每种副本里真画两百多帧，数旧房间画法被叫到几次
    F='bakeStage bakeHall sceneHall sceneSeal sceneStage fiveFloor fiveTrim fiveBarrier bakeFiveBridge fiveScenery drawFiveMap drawFiveGround ksDistrictFloor ksStarFloor ksStarProps ksStarOverlay ksStarMap sceneField sceneMarsh bakeBgGround bakeArenaGround twGround twOverview twRealmGround'.split()
    print('包上',await g.ev(E("window.__n={};const L=[];"+';'.join("try{const o=%s;%s=function(){window.__n['%s']=(window.__n['%s']||0)+1;return o.apply(this,arguments)};L.push('%s')}catch(e){L.push('-%s')}"%(f,f,f,f,f,f) for f in F)+";return L")))
    async def seg(n,f):
        await g.ev("window.__n={}")
        try:r=await f
        except Exception as e:r=repr(e)[:80]
        await asyncio.sleep(1.5);m=await g.ev("HUD.map");await g.ev("HUD.mapBig=true");await asyncio.sleep(.5);await g.ev("HUD.mapBig=false");await asyncio.sleep(.3);print(n,r if not isinstance(r,list) else 'ok',J(await g.ev("window.__n")))
    await g.ev(E("CH.qd.q11=1;return 1"))
    for d in ['ruins','xiong','xuangong','liubo','tiangui']:await seg('五人本 '+d,five(g,d))
    for d in ['ruins','xiong','xuangong','liubo','tiangui']:await seg('秘境 '+d,keystone(g,d,8,['taotie']))
    await seg('竞技场',arena(g));await seg('战场',bg(g))
    for d in ['youdu','tianqing','night']:await seg('团本 '+d,raid(g,d))
    await seg('主城',city(g));await faults(g)
async def slow(g):
    g.net=(300,150);t=time.time();await g.ev(E("G=null;uiShow('');ksLaunch('%s',8,{aff:['taotie'],own:true,pre:true},null);return 1"%dg));await asyncio.sleep(2);await g.shot(TAG+'_load')
    print('慢网进场秒数',await wait(g,"khAtlas(G)&&!khAtlas(G).loading?1:0",120),round(time.time()-t,1));await asyncio.sleep(.5);await g.ev(JS);await hud(g,False);await g.shot(TAG+'_in');ims=[TAG+'_load',TAG+'_in']
    R=await g.ev("rooms.map(r=>[r.name,r.at])");n,a=R[len(R)*2//3];await g.ev("__seat(%f,%f)"%tuple(a));await g.ev(E("CAM.x=G.player.x;CAM.y=G.player.y;return 1"));t=time.time()
    for s in (.4,2,6):
        await asyncio.sleep(max(0,s-(time.time()-t)));await g.shot(TAG+'_%d'%(s*10));ims.append(TAG+'_%d'%(s*10))
    sheet(ims,TAG,2,800,['正在载入','刚进场','跳到远处 0.4 秒','2 秒','6 秒']);[os.remove(os.path.join(OUT,i+'.jpg')) for i in ims];print('跳到',n);await faults(g)
async def rim(g):
    # rim arena / rim bg：往场边一直推，看停在哪；战场再穿石塔、帐篷、栅栏、树
    if dg=='arena':print(await arena(g))
    else:print(await bg(g))
    await asyncio.sleep(.8);await freeze(g);await g.ev(JS);W,H=await g.ev("[LW,LH]");w=660;h=round(w*H/W);shots=[]
    if dg=='arena':
        for k in range(30):await g.ev("__fr(10)")
        for i,n in enumerate(['右','右下','下','左下','左','左上','上','右上']):
            a=i*math.pi/4;await g.ev(E("const A=G.arena,o=A.b,P=A.a;o.hp=o.hpMax;o.stun=99;o.x=o.px=0;o.y=o.py=-20;P.hp=P.hpMax;P.stun=0;P.x=P.px=0;P.y=P.py=60;P.mvx=P.mvy=0;A.t=5;return 1"));j=await g.ev("[HUD.joy.x,HUD.joy.y]")
            await g.ev("__pt('down',7,%f,%f)"%tuple(j));await g.ev("__fr(1)");await g.ev("__pt('move',7,%f,%f)"%(j[0]+60*math.cos(a),j[1]+60*math.sin(a)));await g.ev("__fr(170)");p=await g.ev("[Math.round(G.player.x),Math.round(G.player.y),G.state]");shots.append(('往'+n+'推到底 '+str(p[:2]),None));await g.shot('rim_%d'%i,q=82);await g.ev("__pt('up',7,0,0)");await g.ev("__fr(2)");print(n,p,'离中心',round(math.hypot(p[0],p[1])))
    else:
        L=[('西墙',-1500,0,-1,0),('东墙',1500,0,1,0),('北边',0,-700,0,-1),('南边',0,700,0,1),('穿石塔',700,-360,0,-1),('穿石阙',-792,-330,0,-1),('穿帐篷',-1480,-170,-1,0),('穿树',-900,700,0,1)]
        for i,(n,x,y,dx,dy) in enumerate(L):
            await g.ev(E("const P=G.player;P.alive=true;P.hp=P.hpMax;P.stun=0;P.x=P.px=%f;P.y=P.py=%f;P.mvx=P.mvy=0;for(const u of G.units)if(u!==P){u.stun=9;}G.bg.cd=0;return 1"%(x,y)));j=await g.ev("[HUD.joy.x,HUD.joy.y]")
            await g.ev("__pt('down',7,%f,%f)"%tuple(j));await g.ev("__fr(1)");await g.ev("__pt('move',7,%f,%f)"%(j[0]+60*dx,j[1]+60*dy));k=(34 if i>3 else 110);await g.ev("__fr(%d)"%k);p=await g.ev("[Math.round(G.player.x),Math.round(G.player.y)]");await g.shot('rim_%d'%i,q=82);await g.ev("__fr(40)");p2=await g.ev("[Math.round(G.player.x),Math.round(G.player.y)]");await g.ev("__pt('up',7,0,0)");await g.ev("__fr(2)");shots.append((n+' '+str(p)+'→'+str(p2),None));print(n,(x,y),p,p2)
    sheet(['rim_%d'%i for i in range(8)],TAG,3,660,[s[0] for s in shots]);[os.remove(os.path.join(OUT,'rim_%d.jpg'%i)) for i in range(8)];await faults(g)
async def main():
    t0=time.time();g=await boot(cls='mage',tree=0,gear='T3',engine='webkit' if WK else 'chrome')
    try:await {'zones':zones,'map':mapp,'look':look,'thru':thru,'wall':wall,'dead':dead,'slow':slow,'rim':rim}[mode](g)
    finally:print('用时',round(time.time()-t0,1));await bye(g)
asyncio.run(main())
