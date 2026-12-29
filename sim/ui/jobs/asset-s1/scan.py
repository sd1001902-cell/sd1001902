# 走遍一个场景：记配乐选曲和环境声、要了哪些图、每张图实际放大几倍，并拍缩略图
# 参数：场景类 场景名 机型(ph|pad)
from kh import *
import traceback
HERE=os.path.dirname(os.path.abspath(__file__));HOOK=open(HERE+'/hook.js',encoding='utf8').read()
kind,mid=sys.argv[1],sys.argv[2];dev=sys.argv[3] if len(sys.argv)>3 else 'ph'
DEV={'ph':dict(w=844,h=390,dpr=2),'pad':dict(w=1180,h=820,dpr=2)}[dev]
A="[khSceneKey(),!!KH_TRACKS[khSceneKey()],KHS.desired,KHS.key,!!KHS.voice,KHS.ambKey,!!KH_BEDS[KHS.ambKey],AC.state,KHS.err,!!KHS.sprite,G&&G.kind,G&&G.zone&&G.zone.id,G&&G.dgId,SCREEN]"
TAG='%s_%s_%s'%(kind,mid,dev);shots=[];t0=time.time()
async def mark(g,label,sec=3.2):
    await asyncio.sleep(sec);a=await g.ev(A);print('声 '+J([label]+(a if isinstance(a,list) else [a])),flush=True)
async def snap(g,label,at=None):
    if at:await g.ev(E("CAM.x=G.player.x;CAM.y=G.player.y-20;return 1"))
    await asyncio.sleep(.5);n='s%03d'%len(shots);await g.shot(n,q=80);shots.append((n,label))
async def world(g,x,y,label):
    await put(g,x,y);await snap(g,label,1)
DOM=E("""const o=[];const d=window.devicePixelRatio;for(const e of document.querySelectorAll('*')){const b=e.getBoundingClientRect();if(b.width<40||b.height<30)continue;const st=getComputedStyle(e);if(st.visibility==='hidden'||st.display==='none')continue;if(e.tagName==='IMG'&&e.naturalWidth)o.push(['img',(e.src||'').slice(-40),e.naturalWidth,e.naturalHeight,Math.round(b.width),Math.round(b.height),+(b.width*d/e.naturalWidth).toFixed(2)]);const m=/url\\("?(data:image[^"]{0,30}|[^")]+)/.exec(st.backgroundImage);if(m)o.push(['bg',e.id||e.className,m[1].slice(0,60),Math.round(b.width),Math.round(b.height),st.backgroundSize])}return o.slice(0,40)""")
async def uipages(g):
    n=0
    async def page(label,js,sec=1.2):
        await g.ev(E(js+";return 1"));await asyncio.sleep(sec);k='s%03d'%len(shots);await g.shot(k,q=86);shots.append((k,label));print('页 '+J([label,await g.ev('SCREEN'),await g.ev(DOM)])[:1500])
    k='s%03d'%len(shots);await g.shot(k,q=86);shots.append((k,'刚打开'));print('页 '+J(['刚打开',await g.ev('SCREEN'),await g.ev(DOM)])[:1500])
    await page('首页',"uiShow('home')");await page('选角色',"buildTitle();uiShow('title')");await page('新建角色',"openCreate()")
    await page('存档页',"uiShow('transfer')");await g.ev(E("uiShow('title');return 1"))
async def bigmap(g,label):
    """打开大地图或区域地图拍一张再关"""
    await g.ev(E("try{if(G.kind==='field')Journey.localMap();else HUD.mapBig=true}catch(e){return String(e)}return 1"));await asyncio.sleep(2.2);k='s%03d'%len(shots);await g.shot(k,q=86);shots.append((k,label+' 地图'));print('页 '+J([label+'地图',await g.ev('SCREEN'),await g.ev(DOM)])[:700])
    await g.ev(E("HUD.mapBig=false;if(SCREEN==='region')RegionAtlas.close();if(SCREEN!=='play')uiShow('');PAUSED=false;return 1"));await asyncio.sleep(.6)
async def main():
    g=await boot('mage',0,'T3',init=HOOK,quiet=False,args=['--autoplay-policy=no-user-gesture-required'],**DEV)
    try:
        if kind=='ui':await uipages(g)
        await g.ev(E("for(const [k,v] of [['raid','3'],['night',NT_HERO_GUIDE],['dg','1'],['field','1']])localStorage.setItem('kh_party05_tut_'+k,v);SAVE.set.snd=1;SND_ON=true;SAVE.set.quality=1;khApplyQuality();sndInit();return 1"))
        r0=len(g.reqs)
        if kind=='south':
            print('进场',await south(g,mid));await mark(g,mid);W,H=await g.ev("[DT.maps['%s'].w,DT.maps['%s'].h]"%(mid,mid));print('图',W,H)
            await snap(g,'带界面');await bigmap(g,mid);await hud(g,False)
            for y in range(95,int(H),190):
                for x in range(210,int(W),420):
                    q=await south(g,mid,x,y);await snap(g,'%d,%d'%(x,y),1)
        elif kind=='marsh':
            ids=[p for p in await g.ev("Object.keys(QPts)") if p!='sub']
            if mid=='sub':
                for i in range(6):
                    print('进场',await marsh(g,'sub',i))
                    if i==0:await mark(g,'水下');await hud(g,False)
                    await snap(g,'水下%d'%i,1)
                for k in range(26):
                    q=await g.ev(E("const a=%f,b=%f,p=QDeep.point(%d);const x=p.x+Math.cos(a)*b,y=p.y+Math.sin(a)*b;const s=QGeo.snap(x,y,true);return [s.x,s.y]"%(k*1.7,300+k*25,k%6)))
                    if isinstance(q,list):await world(g,q[0],q[1],'水下 %d'%k)
            else:
                for i,p in enumerate(ids):
                    ok=await marsh(g,p)
                    if i==0:await mark(g,p);await snap(g,'带界面');await bigmap(g,mid);await hud(g,False)
                    await snap(g,p,1)
                for y in range(-3700,3800,700):
                    for x in range(-3300,3400,820):
                        q=await g.ev(E("const s=QGeo.snap(%d,%d);return [s.x,s.y]"%(x,y)))
                        if isinstance(q,list):await world(g,q[0],q[1],'%d,%d'%(x,y))
        elif kind=='ridge':
            zone,part=(mid.split('-')+['a'])[:2];pre='s' if zone=='youshan' else 'g'
            rv={'main':20,'mode':0,'id':pre+'01','journey':{'map':pre,'maps':{'s':{'main':20,'track':''},'g':{'main':20,'track':''}},'parts':{},'paths':{}},'sides':{('s%02d'%i):True for i in range(10)},'visits':{}}
            await g.ev(E("CH.ridgeV1=%s;return 1"%J(rv)))
            print('进场',await ridge(g,zone));await mark(g,zone)
            if part=='cloud':
                print('救援线',await g.ev("Summit.Journey.has('m11')"));await ridge(g,zone,'s10');await g.ev(E("window.__c=0;Ridge.cross().then(r=>window.__c=r?1:2);return 1"));print('上山',await wait(g,'window.__c',45));await mark(g,'云上');await snap(g,'带界面');await bigmap(g,mid);await hud(g,False)
                pts=await g.ev("Object.values(Ridge.QPts).map(p=>[p.id,p.n,p.x,p.y])");print('点',J(pts)[:900])
                for p in pts or []:
                    ok=await g.ev(E("window.__q=0;Promise.resolve(Ridge.QLand.prepare('%s')).then(()=>{Ridge.QL.setup('%s');window.__q=1},e=>window.__q=2);return 1"%(p[0],p[0])));w=await wait(g,'window.__q',25);await snap(g,p[1],1)
                    for dx,dy in [(-330,-160),(330,160),(-330,160),(330,-160)]:
                        q=await g.ev(E("const s=Ridge.QGeo.snap(%f,%f);return [s.x,s.y]"%(p[2]+dx,p[3]+dy)))
                        if isinstance(q,list):await world(g,q[0],q[1],p[1])
            else:
                await snap(g,'带界面');await bigmap(g,mid);await hud(g,False)
                for i in range(1,19):
                    await ridge(g,zone,'%s%02d'%(pre,i));await snap(g,'%s%02d'%(pre,i),1)
                for y in range(-3600,3700,720):
                    for x in range(-3900,4000,870):
                        q=await g.ev(E("const s=Ridge.QGeo.snap(%d,%d);return [s.x,s.y]"%(x,y)))
                        if isinstance(q,list):await world(g,q[0],q[1],'%d,%d'%(x,y))
        elif kind in('five','ks'):
            print('进场',await (five(g,mid) if kind=='five' else keystone(g,mid,8,['taotie'])))
            if kind=='ks':print('载入',await wait(g,"khAtlas(G)&&!khAtlas(G).loading?1:0",45))
            else:print('载入',await wait(g,"twArtId===G.dgId?1:0",45))
            await mark(g,'路上');await snap(g,'带界面');await bigmap(g,mid);await hud(g,False)
            await g.ev(E("G.units=G.units.filter(u=>u.team===0);if(!G.ks){G.tw.front=rooms.length-1;G.tw.last=footprints.length-1}return 1"))
            L=await g.ev(E("return rooms.flatMap(r=>[[r.name,r.at[0]-SX,(r.at[1]-SY)/KY],[r.name+'心',r.center[0]-SX,(r.center[1]-SY)/KY]]).concat(groups.map((s,i)=>['怪群'+i,s[1]-SX,(s[2]-SY)/KY]))"))
            print('点',len(L) if isinstance(L,list) else L)
            for n,x,y in L:await world(g,x,y,n)
        elif kind=='ui':
            print('主城',await city(g));await asyncio.sleep(1.5);await g.ev(E("WorldAtlas.open();return 1"));await asyncio.sleep(2.5);await g.shot('world_full',q=88);print('页 '+J(['世界地图',await g.ev(DOM)])[:900]);k='s%03d'%len(shots);await g.shot(k,q=86);shots.append((k,'世界地图'));await g.ev(E("WorldAtlas.close();return 1"))
            for z in ['bell','sun','pine','peach','waste']:
                await south(g,z);await bigmap(g,z)
        elif kind=='raid':
            await g.ev(E("CH.qd.q11=1;return 1"));print('进场',await raid(g,mid,True));await mark(g,'路上');await snap(g,'带界面');await bigmap(g,mid);await hud(g,False)
            await g.ev(E("for(const u of G.units)if(u.team===1&&u.kind!=='boss')u.alive=false;for(const k of [1,2,3])G.gates[k]=true;for(const u of G.party)u.hpMax=u.hp=9e6;return 1"))
            Z=await g.ev("(G.map.zones||ydRooms).map((z,i)=>[z.id||i+1,z.n,z.x,z.y,typeof z.w==='number'?z.w:z.box?z.box[2]-z.box[0]:600,typeof z.h==='number'?z.h:z.box?z.box[3]-z.box[1]:500])");print('区',len(Z) if isinstance(Z,list) else Z)
            for z in Z:
                w,h=(z[4] or 600)*.27,(z[5] or 500)*.27
                for dx,dy in [(0,0),(-w,-h),(w,-h),(-w,h),(w,h)]:await world(g,z[2]+dx,z[3]+dy,'%s'%z[1])
        elif kind=='pvp':
            await g.ev(E("CH.fac='%s';return 1"%('star' if 'star' in mid else 'seal')))
            f=arena if mid.startswith('arena') else bg;print('进场',await f(g));await mark(g,mid);await snap(g,'带界面');await bigmap(g,mid);await hud(g,False)
            lim=await g.ev("[G.bounds&&G.bounds.w,G.bounds&&G.bounds.h,SCENE.lim]");print('界',J(lim));l=lim[2] if isinstance(lim,list) and lim[2] else {'x0':-900,'x1':900,'y0':-600,'y1':600}
            nx=max(2,int((l['x1']-l['x0'])/850)+1);ny=max(2,int((l['y1']-l['y0'])/600)+1)
            for j in range(ny):
                for i in range(nx):await world(g,l['x0']+(l['x1']-l['x0'])*(i+.5)/nx,l['y0']+(l['y1']-l['y0'])*(j+.5)/ny,'%d,%d'%(i,j))
    except Exception:traceback.print_exc()
    try:
        m=await g.ev('__magDump()');json.dump({'tag':TAG,'mag':m,'reqs':[[r[0].split('?')[0],r[1],r[2]] for r in g.reqs],'PXS':await g.ev('PXS'),'Z':await g.ev('VIEW.z'),'cv':await g.ev('[CV.width,CV.height]')},open(os.path.join(OUT,TAG+'.json'),'w'),ensure_ascii=False)
        bad=[r[:3] for r in g.reqs if r[2] not in(200,)];print('没拿到的',J(bad[:20]));print('报错',J(g.errors[:8]),'内部',J(await g.ev("typeof khFaults==='function'?khFaults().map(r=>[r.where,r.n,r.text.slice(0,260)]):0")))
        im=[r for r in g.reqs if re.search(r'\.(webp|png)$',r[0])];print('图请求',len(im),'不同',len({r[0] for r in im}),'MB',round(sum(r[1] for r in im)/1e6,1))
    except Exception:traceback.print_exc()
    per=20
    for k in range(0,len(shots),per):
        part=shots[k:k+per];sheet([a for a,_ in part],'%s_%02d'%(TAG,k//per),4,480,[b for _,b in part],q=72)
    for a,_ in shots:
        try:os.remove(os.path.join(OUT,a+'.jpg'))
        except OSError:pass
    print('用时',round(time.time()-t0));await bye(g)
asyncio.run(main())
