# 场景和战斗：scene.py 宽 高 段 [dpr] [k/c/kc]
from pcom import *
SEED="(()=>{let a=20261230;Math.random=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};return 1})()"
# 操作键各在哪、多大（毫米），画面能看到多大一块地，人有多高
GEO=E(r"""const k=CSSH/LH,f=v=>+v.toFixed(1),c=b=>b&&[f(b.x),f(b.y),f(b.r)],R=b=>b&&[f(b.x),f(b.y),f(b.w),f(b.h)];const z=VIEW.z;
const inV=u=>{const [X,Y]=W2S(u.x,u.y);return X>-10&&X<LW+10&&Y>-10&&Y<LH+30};
return {LW:f(LW),LH:f(LH),k:+k.toFixed(3),z:+z.toFixed(3),see:[Math.round(LW/z),Math.round(LH/z/KY)],btn:HUD.btn.map(c),buff:c(HUD.buff),cyc:c(HUD.cyc),pot:c(HUD.pot),menu:c(HUD.menu),map:R(HUD.map),joy:c(HUD.joy),pad:f(HUD.joyPad),mount:c(HUD.mount),ctx:HUD.ctxOn?R(HUD.ctx):null,ctxs:HUD.ctxOn&&HUD.ctxOn.s,basic:R(HUD.basic),retreat:R(HUD.retreat),vitals:HUD.vitals&&[f(HUD.vitals.x),f(HUD.vitals.y),f(HUD.vitals.w)],frames:HUD.frames.slice(0,G?G.party.length:1).map(R),meter:R(HUD.meterToggle),
 foes:G?G.units.filter(u=>u.team===1&&u.alive&&u.combat).length:0,foeSeen:G?G.units.filter(u=>u.team===1&&u.alive&&u.combat&&inV(u)).length:0,mates:G?G.party.filter(u=>u.alive).length:0,mateSeen:G?G.party.filter(u=>u.alive&&inV(u)).length:0,boss:G&&G.boss&&G.boss.alive?[G.boss.mob,inV(G.boss)]:null,cv:[CV.width,CV.height],low:FX.low,q:khSamplePerf.step}""")
async def S(g,name):
    try:
        await g.shot(g.eng+'_'+name,90);a=dict(sig=dict(scr=await g.ev("SCREEN"),title=''),btn=0,chars=0,btns=[],texts=[],name=name);a['geo']=await g.ev(GEO)
        if a['sig']['scr'] not in('play',''):
            b=await g.pg.evaluate(U.AUD,{'safe':[L,R,B] if (L or B) else None});b['sig']=await g.pg.evaluate(U.SIG);b['img']=await g.pg.evaluate(IMGS);b['fill']=await g.pg.evaluate(FILL);b['geo']=a['geo'];a=b
    except Exception as e:print('截图失败',g.eng,name,str(e)[:200]);return
    RES.setdefault(name,{})[g.eng]=a
    if g.eng=='k' or ENGS=='c':print('==',name,round(time.time()-T0),J({x:a['geo'][x] for x in('z','see','foes','foeSeen','mates','mateSeen','boss','cv','low','q')} if isinstance(a['geo'],dict) and 'z' in a['geo'] else a['geo'])[:330],flush=True)
async def settle(g,sec=14):      # 图到齐
    n=-1;t=time.time();q=0
    while time.time()-t<sec:
        await asyncio.sleep(.5);m=len(g.reqs)
        q=q+1 if m==n else 0;n=m
        if q>=3:break
async def fz(g,n=4):      # 停住自己的循环，手动画 n 帧
    await g.ev(T_LIB);await g.ev("__T.on(false)");await g.ev(SEED);r=await g.ev("__T.frames(%d)"%n)
    if isinstance(r,dict):print(g.eng,'画帧出错',J(r)[:400])
async def un(g):await g.ev("__T.on(true)")
async def look(g,name,n=5):
    await settle(g);await fz(g,n);await S(g,name);await un(g)
async def seg_city(g):
    await city(g);await asyncio.sleep(5);await look(g,'钟塔城')
    await g.ev("__pt('down',5,HUD.joy.x,HUD.joy.y)");await g.ev("__pt('move',5,HUD.joy.x+30,HUD.joy.y)");await asyncio.sleep(1.2);await look(g,'钟塔城_推摇杆');await g.ev("__pt('up',5,HUD.joy.x+30,HUD.joy.y)")
    await g.char('mage',0,'T3',40,'star');await city(g);await asyncio.sleep(5);await look(g,'扶桑营')
    for w in ('bell',):
        await g.ev("WorldAtlas.open()");await asyncio.sleep(1);await S(g,'世界地图');await g.ev("WorldAtlas.close()");await g.ev("Journey.localMap()");await asyncio.sleep(1);await S(g,'扶桑营区域地图');await g.ev("RegionAtlas.close()")
async def seg_f1(g):
    for z,x,y in (('pine',None,None),('pine',683,470),('peach',None,None),('peach',1000,600),('waste',None,None),('waste',1150,760),('waste',1900,500),('hollow',1000,600)):
        await south(g,z,x,y);await asyncio.sleep(1.2);await look(g,'%s_%s'%(z,x or 0))
    await south(g,'waste',1150,760);await g.ev("RegionAtlas.open()");await asyncio.sleep(1);await S(g,'waste_区域地图');await g.ev("RegionAtlas.close()")
    await g.ev("khSetMode(2)");await asyncio.sleep(6);await fz(g,3);await S(g,'waste_打怪');await un(g)
async def seg_f2(g):
    for i,k in (('bridge',None),('village',None),('reed',None),('gate',None),('sub',0),('sub',2),('sub',4)):
        r=await marsh(g,i,k);await asyncio.sleep(1.2);await look(g,'青岚泽_%s%s'%(i,'' if k is None else k))
    await marsh(g,'reed');await g.ev("RegionAtlas.open()");await asyncio.sleep(1);await S(g,'青岚泽_区域地图');await g.ev("RegionAtlas.close()");await g.ev("khSetMode(2)");await asyncio.sleep(6);await fz(g,3);await S(g,'青岚泽_打怪');await un(g)
async def seg_f3(g):
    for i in ('s01','s05','s12'):
        await ridge(g,'youshan',i);await asyncio.sleep(1.2);await look(g,'幽都山_'+i)
    print(g.eng,'起飞',await g.ev("Ridge.QL.launch('')"));await asyncio.sleep(2.5);await look(g,'幽都山_飞行',8);await g.ev("Ridge.Flight.cancel()")
    await g.ev("RegionAtlas.open()");await asyncio.sleep(1);await S(g,'幽都山_区域地图');await g.ev("RegionAtlas.close()")
async def seg_f4(g):
    for i in ('g01','g08','g13'):
        await ridge(g,'zhuolu',i);await asyncio.sleep(1.2);await look(g,'涿鹿_'+i)
    print(g.eng,'化身',await g.ev("Ridge.Beast.enter(Object.keys(Ridge.Beast.forms||{})[0])"));await asyncio.sleep(1);await fz(g,6);await S(g,'涿鹿_化身');await un(g)
    await ridge(g,'zhuolu','g08');await g.ev("khSetMode(2)");await asyncio.sleep(7);await fz(g,3);await S(g,'涿鹿_打怪');await un(g)
async def ff(g,sec,opt='{god:1}'):
    r=await g.ev("__T.ff(%s,%s)"%(sec,opt))
    if isinstance(r,dict):print(g.eng,'快进出错',J(r)[:400])
    return r
async def toboss(g):      # 五人本：一路快进到首领开打
    await g.ev("__T.on(false)");await g.ev("(()=>{setAuto(true);return 1})()")
    for k in range(14):
        r=await ff(g,30,"{god:1,kill:1,stop:g=>!!(g.boss&&g.boss.alive&&g.boss.combat)}")
        if await g.ev("!!(G&&G.boss&&G.boss.alive&&G.boss.combat)"):break
        if await g.ev("SCREEN")!='play':await g.pg.evaluate("()=>{const b=[...document.querySelectorAll('#s-pop.on #pbtns button')].filter(e=>e.offsetParent&&!e.disabled);if(b[0])b[0].click()}");await g.ev("(()=>{if(G&&!G.auto&&!PEND)setAuto(true);return 1})()")
    return r
async def seg_five(g):
    await g.ev("(()=>{CH.qd=CH.qd||{};CH.qd.q11=1;return 1})()")
    print(g.eng,'进本',await five(g,'ruins'));await asyncio.sleep(2);await g.ev(T_LIB);await g.ev("__T.quiet()");await look(g,'星陨_进门')
    m=await g.ev("[HUD.map.x+HUD.map.w/2,HUD.map.y+HUD.map.h/2]");await ltap(g,*m,.6);await asyncio.sleep(.5);await S(g,'星陨_全图')
    await g.ev("khMapGuideOpen(G,DUNGEON[G.dgId].stages.filter(s=>s.boss)[0].boss)");await asyncio.sleep(.5);await S(g,'星陨_攻略')
    for t in (1,2):await U.click(g,'.kmg-page [data-tab="%d"]'%t,wait=.4);await S(g,'星陨_攻略%d'%t)
    await g.ev("(()=>{HUD.mapBig=false;__T.quiet();return 1})()")
    print(g.eng,'到首领',await toboss(g));await ff(g,5);await g.ev(SEED);await g.ev("__T.frames(4)");await S(g,'星陨_首领战')
    # 拖技能键选怪
    await g.ev("(()=>{const b=HUD.btn[0];__pt('down',7,b.x,b.y);return 1})()");
    for dx,dy in ((-20,-14),(-45,-30),(-70,-46)):await g.ev("(()=>{const b=HUD.btn[0];__pt('move',7,b.x+%d,b.y+%d);__T.frames(2);return 1})()"%(dx,dy))
    await S(g,'星陨_拖键选怪');await g.ev("(()=>{const b=HUD.btn[0];__pt('up',7,b.x-70,b.y-46);return 1})()")
    # 统计
    b=await g.ev("HUD.meterToggle&&[HUD.meterToggle.x+HUD.meterToggle.w/2,HUD.meterToggle.y+HUD.meterToggle.h/2]")
    if b:
        await g.ev("__T.on(true)");await ltap(g,*b,.3);await g.ev("__T.on(false)");await g.ev("__T.frames(3)");await S(g,'星陨_统计')
        await g.ev("__T.on(true)");await ltap(g,*b,.3);await g.ev("__T.on(false)")
    f=await g.ev("HUD.frames.map(f=>[f.x+f.w/2,f.y+f.h/2])");i=await g.ev("G.party.findIndex(u=>u.kind==='bot')");await g.ev("__T.on(true)");await ltap(g,f[i][0],f[i][1],.6);await S(g,'星陨_队友卡');await g.ev("__T.quiet()")
    await g.ev("showWipe()");await asyncio.sleep(.5);await S(g,'星陨_团灭');await g.ev("__T.quiet()")
    await g.ev("__T.on(false)")
    for k in range(20):
        r=await ff(g,60,"{god:1,kill:1}");t=await pop(g)
        if t and '打通' in t:break
        if t:
            if k<9:await S(g,'星陨_掷点%d'%k)
            await g.pg.evaluate("()=>{const b=[...document.querySelectorAll('#s-pop.on #pbtns button')].filter(e=>e.offsetParent&&!e.disabled);if(b[0])b[0].click()}");await g.ev("(()=>{if(G&&!G.auto&&!PEND)setAuto(true);return 1})()")
    await g.ev("__T.on(true)");await asyncio.sleep(.6);await S(g,'星陨_结算');await U.click(g,'#pbody summary',i=0,quiet=True);await S(g,'星陨_结算明细')
async def seg_five2(g):
    for d,n in (('xiong','凶水泽'),('xuangong','黑水玄宫'),('liubo','流波海墟'),('tiangui','北极天柜')):
        await g.ev("(()=>{try{__T.on(true)}catch(e){}return 1})()");print(g.eng,n,await five(g,d));await asyncio.sleep(2);await g.ev(T_LIB);await g.ev("__T.quiet()");await settle(g);await toboss(g);await ff(g,6);await g.ev(SEED);await g.ev("__T.frames(4)");await S(g,n+'_首领战')
async def ks(g,d,n,aff):
    await g.ev("(()=>{try{__T.on(true)}catch(e){}return 1})()");print(g.eng,n,await keystone(g,d,12,aff));await wait(g,"!khAtlas(G)?.loading?1:0",40);await asyncio.sleep(1.5);await g.ev(T_LIB);await g.ev("__T.quiet()");await look(g,'秘境_%s_进门'%n)
    m=await g.ev("[HUD.map.x+HUD.map.w/2,HUD.map.y+HUD.map.h/2]");await ltap(g,*m,.6);await asyncio.sleep(.6);await S(g,'秘境_%s_全图'%n);await g.ev("(()=>{HUD.mapBig=false;__T.quiet();return 1})()")
    await g.ev("__T.on(false)");await g.ev("(()=>{setAuto(true);return 1})()");r=await ff(g,60,"{god:1,stop:g=>g.units.some(u=>u.team===1&&u.combat)}");await ff(g,5);await g.ev(SEED);await g.ev("__T.frames(4)");await S(g,'秘境_%s_打怪'%n)
    for k in range(8):
        r=await ff(g,40,"{god:1,kill:1,stop:g=>!!(g.boss&&g.boss.alive&&g.boss.combat)}")
        if await g.ev("!!(G&&G.boss&&G.boss.alive&&G.boss.combat)"):break
    await ff(g,6);await g.ev("__T.frames(4)");await S(g,'秘境_%s_首领'%n)
async def seg_ks1(g):
    await ks(g,'xiong','凶水泽',['taotie']);await ks(g,'tiangui','北极天柜',['taotie','lei'] if False else ['taotie'])
async def seg_ks2(g):
    await ks(g,'ruins','星陨遗迹',['taotie']);await ks(g,'liubo','流波海墟',['taotie'])
async def seg_ks3(g):
    await ks(g,'xuangong','黑水玄宫',['taotie'])
    await g.ev("__T.on(false)")
    for k in range(25):
        await ff(g,60,"{god:1,kill:1}");t=await pop(g)
        if t and '打通' in t:break
        if t:await g.pg.evaluate("()=>{const b=[...document.querySelectorAll('#s-pop.on #pbtns button')].filter(e=>e.offsetParent&&!e.disabled);if(b[0])b[0].click()}");await g.ev("(()=>{if(G&&!G.auto&&G.state==='play')setAuto(true);return 1})()")
    await g.ev("__T.on(true)");await asyncio.sleep(.6);await S(g,'秘境_结算')
RAID=r"""const d='%s',h=%s,O=raidBosses(d);const w=raidWeek(CH,h);w.done=O.slice(0,%d);PEND=null;uiShow('');G=null;enterDungeon(d,h);if(!G)return 'no G';const b=G.bossU.find(u=>u.mob===O[%d])||G.bossU.find(u=>u.alive);
for(const u of G.units)if(u.team===1&&u.kind!=='boss')u.alive=false;G.party.forEach((u,i)=>{u.x=u.px=b.x+(i%%5-2)*60;u.y=u.py=b.y+120+Math.floor(i/5)*45});G.region=G.map.regions.find(r=>r.id===b.arena.reg)||G.region;try{ntDistrictTick(G,0,true)}catch(e){}
CAM.x=G.player.x;CAM.y=G.player.y;return [b.mob,G.party.length]"""
async def rd(g,d,n,ks,h='false'):
    print(g.eng,'进团',await raid(g,d,h=='true'));await asyncio.sleep(2.5);await g.ev(T_LIB);await g.ev("__T.quiet()");await look(g,n+'_进门')
    m=await g.ev("[HUD.map.x+HUD.map.w/2,HUD.map.y+HUD.map.h/2]");await ltap(g,*m,.6);await asyncio.sleep(.6);await S(g,n+'_全图');await g.ev("(()=>{HUD.mapBig=false;__T.quiet();return 1})()")
    for k in ks:
        r=await g.ev(E(RAID%(d,h,k,k)));print(g.eng,'跳到',r);await asyncio.sleep(1);await settle(g);await g.ev(T_LIB);await g.ev("__T.quiet()");await g.ev("__T.on(false)");await g.ev(E("const b=G.bossU.find(u=>u.alive);G.player.target=b.id;G.input.pull=1;window.__pullid=b.id;return 1"))
        for i in range(20):
            r=await g.ev(E("__T.ff(.3,{god:1});const b=G.byId[window.__pullid];if(!b)return 'none';if(!b.combat){G.player.target=b.id;G.input.pull=1}return !!b.combat"))
            if r is True:break
        await g.ev("(()=>{setAuto(true);return 1})()");await ff(g,14);await g.ev(SEED);await g.ev("__T.frames(5)");await S(g,'%s_首领%d'%(n,k+1));await ff(g,12);await g.ev("__T.frames(5)");await S(g,'%s_首领%d_后'%(n,k+1))
        await g.ev("__T.on(true)")
async def seg_yd(g):await rd(g,'youdu','幽都狱',[0,3])
async def seg_tq(g):await rd(g,'tianqing','天倾墟',[0,7])
async def seg_nt(g):await rd(g,'night','永夜王庭',[2,7])
async def seg_pvp(g):
    await g.ev("(()=>{CH.qd=CH.qd||{};CH.qd.q11=1;return 1})()");await arena(g);await asyncio.sleep(1);await g.ev(T_LIB);await S(g,'竞技场_倒数');await g.ev("__T.on(false)");await g.ev("(()=>{try{setAuto(true)}catch(e){}return 1})()");await ff(g,9,"{}");await g.ev(SEED);await g.ev("__T.frames(4)");await S(g,'竞技场_对战');await g.ev(E("kill(G,G.arena.b,G.player);return 1"));await ff(g,8,"{}");await g.ev("__T.on(true)");await asyncio.sleep(.6);await S(g,'竞技场_结算')
    await bg(g);await asyncio.sleep(2);await g.ev(T_LIB);await g.ev("__T.quiet()");await look(g,'战场_出生');await g.ev("__T.on(false)");await g.ev("(()=>{setAuto(true);return 1})()");await ff(g,40,"{}");await g.ev(SEED);await g.ev("__T.frames(4)");await S(g,'战场_打着')
    for k in range(20):
        r=await ff(g,60,"{}")
        if r and not isinstance(r,dict) and r[0]!='play':break
    await g.ev("__T.on(true)");await asyncio.sleep(.6);await S(g,'战场_结算')
async def main2():
    pass
go(globals())
