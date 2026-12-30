# 第二批证据和补测：长按化身、围猎页、飞行点地图、区域图前往/传送、世界图跨章、行记换章、名字对不上、升级提示、行记方向写反、猿跳逐帧
from l2 import *
sec=sys.argv[1];W=int(os.environ.get('VW','844'));H=int(os.environ.get('VH','390'));ROW=[]
def rec(**k):ROW.append(k);print('行',J(k),flush=True)
HV="for(const k of ['m01','s01','s02','m05','m07','s04','m11','m13','m16','m17','g00','g01','m22','m23','g02','g03','m28','m30','m33','g07','g08','m38'])s.hunts[k]=99;"
async def zone(g,z,id_=None):
    await g.ev(E("window.__r=0;Ridge.QL.enter('%s').then(x=>window.__r=x?1:2);return 1"%z));await wait(g,"window.__r",90)
    if id_:await g.ev(E("Ridge.QL.setup('%s');return 1"%id_))
    await ff(g,30);await asyncio.sleep(.6)
async def setm(g,n,part=0,at=None):
    await g.ev(E("const s=Ridge.QL.state;Ridge.Journey.track('');s.main=%d;if(s.journey?.maps)s.journey.maps[s.journey.map].main=%d;s.journey??={};s.journey.parts=%s;s.hunts??={};%s;%s;return 1"%(n,n,J({'m%02d'%n:part} if part else {}),HV,"Ridge.QL.setup('%s')"%at if at else '')));await ff(g,12)
async def full(g,name,label=None,wait_=.45,n=2):
    if n:await g.ev('__fr(%d)'%n)
    await asyncio.sleep(wait_)
    if n:await g.ev('__fr(1)')
    p=os.path.join(REALOUT,name+'.jpg');await g.pg.screenshot(path=p,type='jpeg',quality=80);g.shots.append((p,label or name));return p
async def scr(g):return await g.pg.evaluate("()=>[...document.querySelectorAll('.scr.on')].map(e=>e.id+':'+e.innerText.slice(0,260))")
async def clean(g,r=520):await g.ev(E("for(const u of G.units.slice())if(u.team===1&&!u.elite&&Math.hypot(u.x-G.player.x,u.y-G.player.y)<%d){G.units.splice(G.units.indexOf(u),1);delete G.byId[u.id]}return 1"%r))
async def m():
    g=await start('hunter','seal',{'lvup':23,'fly':26}.get(sec,38),0,w=W,h=H)
    if sec=='beast':
        await zone(g,'zhuolu','g10');await setm(g,36,0,'g10');b=await bt(g);x,y=b['fly'];s=b['s']
        # 真长按 0.6 秒
        await g.ev("__pt('down',7,%f,%f)"%(x/s,y/s));await asyncio.sleep(.65);await g.ev("__pt('up',7,%f,%f)"%(x/s,y/s));await asyncio.sleep(.2);t=await scr(g);rec(tag='长按化身 0.65 秒',scr=t);await full(g,'long','长按「化身」弹出三种兽形',.2,0)
        await domt(g,'#s-ql button','化身巨猿');await ff(g,10);await clean(g);rec(tag='点化身巨猿',form=(await st(g))['form']);await tapk(g,(await bt(g))['btn'][1])
        for i in range(6):await ff(g,5);await full(g,'ape%d'%i,'巨猿跳砸第 %d 帧'%((i+1)*5),.08)
        # 自动寻路时的样子、招呼任务
        await tapk(g,'track');await ff(g,40);s2=await st(g);rec(tag='变身时点任务栏',form=s2['form'],road=s2['road'],track=s2['track']);await full(g,'aperun','变身后自动寻路')
    if sec=='pages':
        await zone(g,'zhuolu','g05');await setm(g,30,0,'g05');await g.ev(E("const s=Ridge.QL.state;s.sides.g00=s.sides.g01=s.sides.g02=true;return 1"))
        await tapk(g,'log');await asyncio.sleep(.2);await domt(g,'#s-ql .rg-bar button','支线');await asyncio.sleep(.2);await domt(g,'#s-ql button','可选围猎');await asyncio.sleep(.25);rec(tag='围猎页',scr=await scr(g));await full(g,'hunt','可选围猎',.1,0)
        await domt(g,'#s-ql .rg-scroll button','围猎');await ff(g,20);s=await st(g);rec(tag='点围猎',track=s['track'],key=s['key'],road=s['road'])
        # 区域图：任务行、前往、传送
        await tapk(g,'map');await asyncio.sleep(.7);await full(g,'region','区域地图',.1,0);h=await g.pg.evaluate("()=>[...document.querySelectorAll('#s-region button, #s-region [data-i], #s-region li, #s-region .ra-row')].map(e=>e.className+'|'+(e.dataset.fast??e.dataset.go??'')+'|'+e.innerText.slice(0,16)).slice(0,40)");rec(tag='区域图按钮',html=h)
        ok=await dom(g,'#s-region [data-fast]');await ff(g,30);await asyncio.sleep(.5);s=await st(g);rec(tag='点传送',ok=ok,z=s['z'],scr=s['scr'],at=[s['x'],s['y']])
        await tapk(g,'map');await asyncio.sleep(.6);r=await g.pg.query_selector_all('#s-region .ra-row, #s-region [data-go]');rec(tag='行数',n=len(r))
        for q in r[:1]:
            bb=await q.bounding_box();await g.tap(bb['x']+30,bb['y']+bb['height']/2)
        await ff(g,20);s=await st(g);rec(tag='点第一行（任务）',track=s['track'],road=s['road'],scr=s['scr'])
        # 世界图跨到幽都山，再行记换回来
        if s['scr']!='play':await dom(g,'#s-region .ra-close')
        await tapk(g,'map');await asyncio.sleep(.5);await domt(g,'#s-region button','世界地图');await asyncio.sleep(.6);await full(g,'world','世界地图',.1,0);await domt(g,'#s-world button','幽都山');await asyncio.sleep(.6);t=await scr(g);await full(g,'world2','点幽都山以后',.1,0);rec(tag='世界图点幽都山',scr=t,z=(await st(g))['z'])
        for w in ('前往','传送','确定','出发'):
            if await domt(g,'.scr.on button',w):rec(tag='再点',w=w);break
        for i in range(60):
            await asyncio.sleep(.3)
            if (await g.ev("G&&G.zone&&G.zone.id==='youshan'?1:0")):break
        await ff(g,30);await asyncio.sleep(.6);s=await st(g);await full(g,'warp','跨章传送后');rec(tag='跨章传送后',z=s['z'],track=s['track'])
        await tapk(g,'log');await asyncio.sleep(.3);await domt(g,'#s-ql .rg-bar button','角色');await asyncio.sleep(.2);await domt(g,'#s-ql button','前往涿鹿');
        for i in range(60):
            await asyncio.sleep(.3)
            if (await g.ev("G&&G.zone&&G.zone.id==='zhuolu'?1:0")):break
        await ff(g,20);s=await st(g);rec(tag='行记里前往涿鹿',z=s['z'],track=s['track'])
        await g.ev(E("Ridge.Journey.track('');return 1"));await ff(g,3)
    if sec=='fly':
        await zone(g,'youshan','s04');await setm(g,4,0,'s04')
        # 行记方向写反：追着支线时看主线说明
        await g.ev(E("Ridge.Journey.track('s02');return 1"));await ff(g,3);await tapk(g,'log');await asyncio.sleep(.3);await full(g,'book','行记：往左找药橇，往右救人',.2,0);rec(tag='行记文字',t=await text(g,'#s-ql .rg-goal'));await domt(g,'#s-ql .rg-bar button','返回');await g.ev(E("Ridge.Journey.track('');return 1"));await ff(g,6);s=await st(g);rec(tag='任务栏文字',track=s['track'],desc=s['desc']);await full(g,'bookhud','任务栏：向左飞，鹿蹄溪在上，翻车坳在下')
        p=await g.ev("(()=>{const a=Ridge.QPts.s04,b=Ridge.QPts.s05,c=Ridge.QPts.s06;return {药橇在:[Math.round(b.x-a.x),Math.round(b.y-a.y)],救人在:[Math.round(c.x-a.x),Math.round(c.y-a.y)]}})()");rec(tag='方位（右为正、下为正）',v=p)
        # 飞行中点地图
        await tapk(g,'fly');await ff(g,60);await tapk(g,'map');await asyncio.sleep(.6);await full(g,'flymap','飞行中打开地图',.1,0);r=await g.pg.query_selector_all('#s-region .ra-row, #s-region [data-go]');n=0
        for q in r:
            if '云梯村' in (await q.inner_text()):bb=await q.bounding_box();await q.scroll_into_view_if_needed();bb=await q.bounding_box();await g.tap(bb['x']+30,bb['y']+bb['height']/2);n=1;break
        await ff(g,20);a=await g.ev("(()=>{const f=Ridge.Flight.data;return f&&[f.aim?.label,f.auto,Math.round(Math.hypot(f.aim.x-G.player.x,f.aim.y-G.player.y))]})()");rec(tag='飞行中点云梯村',clicked=n,aim=a,scr=(await st(g))['scr']);await ff(g,600);a=await g.ev("(()=>{const f=Ridge.Flight.data;return f&&[f.aim?.label,f.auto,Math.round(Math.hypot(f.aim.x-G.player.x,f.aim.y-G.player.y))]})()");rec(tag='十秒后',aim=a);await full(g,'flymap2','飞到云梯村上空')
        # 停住 / 跟风
        lb=await g.ev("(()=>{const s=CSSH/LH;return [(LW-SAFE.r-71-95)*s,(LH-Math.max(0,SAFE.b-8)-65)*s]})()");await g.ev(E("Ridge.Flight.data.aim={...Ridge.QL.spawn?.('s01')||Ridge.QPts.s01,label:'松雪驿',r:55};Ridge.Flight.data.auto=true;return 1"));await ff(g,30);a0=await g.ev("Ridge.Flight.data.auto");await g.tap(*lb);await ff(g,60);p1=await g.ev("[G.player.x,G.player.y]");await ff(g,60);p2=await g.ev("[G.player.x,G.player.y]");a1=await g.ev("Ridge.Flight.data.auto");await g.tap(*lb);await ff(g,30);a2=await g.ev("Ridge.Flight.data.auto");rec(tag='停住再跟风',auto=[a0,a1,a2],drift=round(math.hypot(p2[0]-p1[0],p2[1]-p1[1]),1))
    if sec=='lvup':
        await zone(g,'youshan','s05');await setm(g,8,0,'s05');await took(g)
        await g.ev(E("CH.xp=xpNeed(23)-1;const e=G.units.find(u=>u.team===1&&u.alive&&!u.elite&&u.zoneId==='s05');const q=Ridge.QGeo.snap(e.x-90,e.y);G.player.x=G.player.px=q.x;G.player.y=G.player.py=q.y;CAM.x=q.x;CAM.y=q.y;dealDmg(G,G.player,e,1e7,{phys:1});return 1"));await g.ev('__fr(24)');await full(g,'lv24','升到 24 级：没说黑水玄宫能进了',.3,1);rec(tag='升到 24',msg=await took(g));await g.ev('__fr(70)');await full(g,'lv24b','两秒后')
        await zone(g,'zhuolu') if False else None
    if sec=='names':
        await zone(g,'zhuolu','g01');await setm(g,20,0,'g01')
        await g.ev(E("const e=G.units.filter(u=>u.team===1&&u.alive&&u.mtype==='wolf'&&u.zoneId==='g01')[0];const q=Ridge.QGeo.snap(e.x-110,e.y);G.player.x=G.player.px=q.x;G.player.y=G.player.py=q.y;CAM.x=q.x;CAM.y=q.y-10;G.input.target=e.id;window.__e=e.id;return 1"));await ff(g,6);await full(g,'name0','头顶写「草狼」');nm=await g.ev("[G.byId[__e].name,MOB[G.byId[__e].mob].n]");await g.ev(E("dealDmg(G,G.player,G.byId[__e],1e7,{phys:1});return 1"));await g.ev('__fr(12)');await full(g,'name1','打死后记录写「猲狙」',.3,1);rec(tag='名字',v=nm,msg=[r for r in await took(g) if r[0]=='流水'])
    f=await g.ev("khFaults().map(r=>[r.where,r.n,r.text.slice(0,300)])");print('报错',g.errors[:8],f,'缺图',[r for r in g.reqs if r[2]!=200][:10])
    if g.shots:sheet([p for p,_ in g.shots],os.path.join(REALOUT,'all_'+sec+'.jpg'),3,640,[l for _,l in g.shots],72)
    json.dump(ROW,open(os.path.join(REALOUT,'rows.json'),'w'),ensure_ascii=False);await bye(g)
asyncio.run(m())
