# 真浏览器：第三、四章的边角情况，分段跑。edge.py 段名
from l2 import *
sec=sys.argv[1];W=int(os.environ.get('VW','844'));H=int(os.environ.get('VH','390'));ROW=[]
def rec(**k):ROW.append(k);print('行',J(k),flush=True)
async def zone(g,z,id_=None,main=None,resume=False):
    await g.ev(E("window.__r=0;Ridge.QL.enter('%s',%s).then(x=>window.__r=x?1:2);return 1"%(z,'true' if resume else 'false')));await wait(g,"window.__r",90)
    if id_:await g.ev(E("Ridge.QL.setup('%s');return 1"%id_))
    await ff(g,30);await asyncio.sleep(.5)
HV="for(const k of ['m01','s01','s02','m05','m07','s04','m11','m13','m16','m17','g00','g01','m22','m23','g02','g03','m28','m30','m33','g07','g08','m38'])s.hunts[k]=99;"
async def setm(g,n,part=0,at=None):
    """把主线调到第 n 步，at=地名编号；最后一步站到目标旁"""
    await g.ev(E("const s=Ridge.QL.state;Ridge.Journey.track('');s.main=%d;if(s.journey?.maps)s.journey.maps[s.journey.map].main=%d;s.journey??={};s.journey.parts=%s;s.hunts??={};%s;%s;return 1"%(n,n,J({'m%02d'%n:part} if part else {}),HV,"Ridge.QL.setup('%s')"%at if at else '')));await ff(g,12)
async def near(g,dx=-50,dy=10):
    await g.ev(E("const t=Ridge.Journey.target(),q=Ridge.QGeo.snap(t.x+%d,t.y+%d),p=G.player;p.x=p.px=q.x;p.y=p.py=q.y;CAM.x=p.x;CAM.y=p.y-16;return 1"%(dx,dy)));await ff(g,18)
async def hide(g,on):await g.ev(E("Object.defineProperty(document,'hidden',{configurable:true,get:()=>%s});document.dispatchEvent(new Event('visibilitychange'));return 1"%('true' if on else 'false')))
async def m():
    cls={'beast':'warrior','cap':'mage','capw':'warrior'}.get(sec,'hunter');lv={'npc':30,'air':24,'land':24,'beast':38,'pages':34,'cap':39,'capw':39,'event':33,'elite':33,'herd':40}.get(sec,30)
    g=await start(cls,'seal',lv,0 if cls!='warrior' else 1,w=W,h=H)
    if sec=='npc':
        await zone(g,'youshan','s01');await pic(g,'s01','松雪驿：名字写着「流萤 · AI」')
        for id_,n in (('s08','风炉镇：岩松 · AI'),('s17','山顶雪驿：南星 · AI'),('s02','黑水滩：石锤也在'),('s03','试风崖：石锤还在'),('s13','云梯村'),('s18','东天口：阿岚')):await g.ev(E("Ridge.QL.setup('%s');return 1"%id_));await ff(g,20);await asyncio.sleep(.4);await pic(g,id_,n)
        await zone(g,'zhuolu','g01');await setm(g,20,1,'g01');await near(g);b=await bt(g);await g.tap(*b['ctx']);await asyncio.sleep(.1);await dom(g,'#answer');await ff(g,10);await pic(g,'alan1','刚说「去逐水营找阿岚」，阿岚就站在旁边');rec(tag='阿岚',track=(await st(g))['track'],npc=await g.ev("G.npcs.filter(n=>n.n.includes('阿岚')).map(n=>[Ridge.QPts[n.home].n,Math.round(Math.hypot(n.x-G.player.x,n.y-G.player.y))])"))
        for id_ in ('g02','g03','g18'):await g.ev(E("Ridge.QL.setup('%s');return 1"%id_));await ff(g,20);await asyncio.sleep(.5);await pic(g,id_,'阿岚在'+id_)
    if sec=='air':
        await zone(g,'youshan','s03');await setm(g,2,0,'s03');await near(g,0,0);await pic(g,'pad','试风崖木台');await tapk(g,'ctx');
        for i in range(6):await ff(g,9);await pic(g,'up%d'%i,'起飞第 %d 帧'%((i+1)*9))
        a=await g.ev("[Math.round(G.player.x),Math.round(G.player.y)]");await hide(g,True);await asyncio.sleep(1.2);await hide(g,False);await asyncio.sleep(.3);s=await st(g);await pic(g,'bg1','飞行中切后台再回来',n=0);rec(tag='飞行中切后台',scr=s['scr'],fly=s['fly'],pop=s['pop'],before=a)
        for k in range(8):
            await ff(g,30);await asyncio.sleep(.6)
            if (await st(g))['scr']=='play':break
            if not await dom(g,'#s-pop button'):break
        await ff(g,30);s=await st(g);await pic(g,'bg2','回来以后');rec(tag='回来以后',scr=s['scr'],fly=s['fly'],at=[s['x'],s['y']])
        # 飞行中刷新网页
        await g.ev('saveGame()');await g.pg.reload();await g.pg.wait_for_function('!!window.__ev',timeout=120000);await asyncio.sleep(1.2);await g.ev(QUIET);await g.ev(CLOCK);await g.ev(JS);await g.ev(E("loadGame();return 1"));await g.ev(E("enterCity();return 1"));await asyncio.sleep(2);await ff(g,60);s=await st(g);rec(tag='刷新后',z=s['z'],track=s['track'],prev=await g.ev('Journey.previous()'));await pic(g,'reload','飞行中刷新后先回主城')
        await g.ev(E("window.__r=0;Promise.resolve(Journey.warp('resume')).then(()=>window.__r=1);return 1"));await wait(g,'window.__r',60);await asyncio.sleep(1);await ff(g,30);s=await st(g);rec(tag='续行',z=s['z'],at=[s['x'],s['y']],fly=s['fly'],track=s['track']);await pic(g,'reload2','续行后')
        # 四角
        await g.ev(E("Ridge.QL.setup('s14');return 1"));await ff(g,10);await tapk(g,'fly');await ff(g,40)
        for n,(x,y) in {'东北':(4540,-4040),'西北':(-4540,-4040),'东南':(4540,4040),'西南':(-4540,4040),'正北':(0,-4040),'正东':(4540,0)}.items():
            await g.ev(E("const p=G.player;p.x=p.px=%d;p.y=p.py=%d;CAM.x=p.x;CAM.y=p.y;const f=Ridge.Flight.data;f.auto=false;f.vx=f.vy=0;return 1"%(x,y)));await ff(g,40);await asyncio.sleep(.6);await pic(g,'edge_'+n,'飞到%s角'%n);rec(tag='角落'+n,can=await g.ev('Ridge.QGeo.free(G.player.x,G.player.y,false,4)&&Ridge.QGeo.landing(G.player.x,G.player.y)'))
        # 障碍上点降落
        await g.ev(E("const p=G.player,q=Ridge.QXY('s01',120,60);p.x=p.px=q.x;p.y=p.py=q.y;CAM.x=p.x;CAM.y=p.y;return 1"));await ff(g,40);lb=await g.ev("(()=>{const s=CSSH/LH;return [(LW-SAFE.r-71)*s,(LH-Math.max(0,SAFE.b-8)-65)*s]})()");await g.tap(*lb);await ff(g,6);await pic(g,'block','障碍上点降落');rec(tag='障碍上点降落',fly=(await st(g))['fly'])
        # 点地图飞
        await tapk(g,'map');await asyncio.sleep(.4);await pic(g,'mapfly','飞行中开地图',n=0);rec(tag='飞行地图',text=(await text(g,'#s-region'))[:1])
        await dom(g,'#s-region .ra-close, #s-region button');await ff(g,10);await pic(g,'mapfly2','关掉地图')
    if sec=='land':
        # 水面、冰沟、石头：把能落脚的点画成绿、不能的画成红，和画面对照
        await zone(g,'youshan','s02');await hud(g,False)
        for id_ in ('s02','s03','s06','s09','s10','s15','s07','s11'):
            await g.ev(E("Ridge.QL.setup('%s');const q=Ridge.QXY('%s',432,200);const p=G.player;p.x=p.px=q.x;p.y=p.py=q.y;CAM.x=q.x;CAM.y=q.y;return 1"%(id_,id_)));await g.ev(E("L2.ff(3);const q=Ridge.QXY('%s',432,200);CAM.x=q.x;CAM.y=q.y;return 1"%id_));await asyncio.sleep(.5);await g.ev(E("VIEW.z=.62;const q=Ridge.QXY('%s',432,200);CAM.x=q.x;CAM.y=q.y-16;render(G,1);const c=CX;let n=0,b=0;for(let y=6;y<LH;y+=13)for(let x=6;x<LW;x+=13){const X=CAM.x+(x-LW/2)/VIEW.z,Y=CAM.y+(y-LH/2)/VIEW.z/KY,v=Ridge.QGeo.free(X,Y,false,4)&&Ridge.QGeo.landing(X,Y);v?n++:b++;c.fillStyle=v?'rgba(40,255,90,.75)':'rgba(255,50,40,.6)';c.beginPath();c.arc(x,y,2.1,0,7);c.fill()}return [n,b]"%id_));await pic(g,'g_'+id_,'%s 绿=能落脚 红=不能'%id_,n=0)
    if sec=='event':
        await zone(g,'youshan','s12');await setm(g,13,0,'s12');await near(g);b=await bt(g);await g.tap(*b['ctx']);await asyncio.sleep(.1);await dom(g,'#answer');h0=await g.ev('G.player.hp/G.player.hpMax')
        for i in range(5):await ff(g,12);await pic(g,'bee%d'%i,'蜂群螫雨 %.1f 秒'%((i+1)*.2))
        await ff(g,60);rec(tag='站着不躲螫雨',hp=[h0,await g.ev('G.player.hp/G.player.hpMax')])
        await zone(g,'zhuolu','g07');await setm(g,26,0,'g07');await near(g);b=await bt(g);await g.tap(*b['ctx']);await asyncio.sleep(.1);await dom(g,'#answer');h0=await g.ev('G.player.hp/G.player.hpMax')
        for i in range(8):await ff(g,10);await pic(g,'wolf%d'%i,'风蚀林扑击 %.1f 秒'%((i+1)/6))
        await ff(g,60);rec(tag='站着不躲狼扑',hp=[h0,await g.ev('G.player.hp/G.player.hpMax')])
        await g.ev('CH.lv=39,1');await setm(g,37,0,'g17');await near(g);b=await bt(g);await g.tap(*b['ctx']);await asyncio.sleep(.1);await dom(g,'#answer');h0=await g.ev('G.player.hp/G.player.hpMax')
        for i in range(8):await ff(g,10);await pic(g,'rhino%d'%i,'伏雷原冲锋 %.1f 秒'%((i+1)/6))
        await ff(g,60);rec(tag='站着不躲冲锋',hp=[h0,await g.ev('G.player.hp/G.player.hpMax')])
        # 裂石、支流前后
        for n,id_,nm in ((23,'g04','长角原裂石'),(35,'g15','万蹄渡裂石')):
            await setm(g,n,0,id_);await near(g,-60,40);await pic(g,'rock%d'%n,nm+' 撞开前');await setm(g,n+1,0,id_);await g.ev(E("const q=Ridge.QXY('%s',%d,%d),s=Ridge.QGeo.snap(q.x-60,q.y+40),p=G.player;p.x=p.px=s.x;p.y=p.py=s.y;CAM.x=p.x;CAM.y=p.y-16;return 1"%(id_,448 if n==23 else 449,201 if n==23 else 216)));await ff(g,20);await pic(g,'rock%db'%n,nm+' 撞开后')
    if sec=='herd':
        await zone(g,'zhuolu','g18');await setm(g,40,0,'g18')
        for id_,nm in (('g18','归牧谷'),('g01','南风坡（做完主线后）'),('g15','万蹄渡'),('g17','伏雷原'),('g16','断戟门'),('g11','独木丘'),('g09','虎踞岩'),('g14','猿栖涧'),('g12','望海崖'),('g05','饮马滩'),('g02','逐水营')):
            await g.ev(E("Ridge.QL.setup('%s');return 1"%id_));await ff(g,60);await asyncio.sleep(.6)
            for i in range(2):await ff(g,120);await pic(g,'%s_%d'%(id_,i),nm)
        await zone(g,'youshan','s01');await g.ev(E("Ridge.QL.state.main=20;return 1"));await g.ev(E("const s=Ridge.QL.state;s.sides={};Ridge.Journey.track('s09');return 1"));await ff(g,12);await near(g);b=await bt(g);await g.tap(*b['ctx']);await asyncio.sleep(.1);await dom(g,'#answer')
        for i in range(4):await ff(g,60);await pic(g,'dog%d'%i,'橇犬带路 %d 秒'%((i+1)*1))
    if sec=='beast':
        await zone(g,'zhuolu','g10');await setm(g,36,0,'g10');n=await g.ev("({r:'巨犀'},Ridge.Journey.forms())");rec(tag='会的兽形',v=n)
        for f in ('rhino','tiger','ape'):
            await g.ev(E("Ridge.QL.setup('g10');return 1"));await ff(g,20);await g.ev("Ridge.Beast.enter('%s')"%f);await ff(g,10);await pic(g,f+'_idle',f+' 站着');await g.ev(E("G.input.mx=.9;JOY.on=true;L2.ff(20);return 1"));await pic(g,f+'_run',f+' 跑');await g.ev(E("G.input.mx=0;JOY.on=false;return 1"))
            e=await g.ev(E("const e=G.units.filter(u=>u.team===1&&u.alive&&u.wildPoint&&!u.elite).sort((a,b)=>Math.hypot(a.x-G.player.x,a.y-G.player.y)-Math.hypot(b.x-G.player.x,b.y-G.player.y))[0],q=Ridge.QGeo.snap(e.x-130,e.y);G.player.x=G.player.px=q.x;G.player.y=G.player.py=q.y;G.player.target=e.id;CAM.x=q.x;CAM.y=q.y;return e.name"));await ff(g,6);b=await bt(g);await g.tap(*b['btn'][1])
            for i in range(4):await ff(g,6);await pic(g,'%s_mv%d'%(f,i),'%s 招牌技 %d'%(f,i))
            await g.tap(*b['btn'][0]);await ff(g,8);await pic(g,f+'_atk',f+' 普攻')
        # 长按选兽形、短按变身
        await g.ev('Ridge.Beast.leave()');await ff(g,10);b=await bt(g);await g.tap(*b['fly']);await ff(g,12);rec(tag='短按化身',form=(await st(g))['form']);await pic(g,'short','短按化身')
        await tapk(g,'fly');await ff(g,5);await asyncio.sleep(.2);await pic(g,'forms','化身页',n=0);rec(tag='变身时再按',scr=(await st(g))['scr']);await dom(g,'#s-ql [data-op="close"]');await ff(g,6)
        # 骑马变身
        await g.ev('Ridge.Beast.leave()');await tapk(g,'mount');await ff(g,30);await pic(g,'horse0','骑着马');await tapk(g,'fly');await ff(g,12);await pic(g,'horse1','骑着马变身');await g.ev('Ridge.Beast.leave()');await ff(g,12);await pic(g,'horse2','还原后')
        # 变身时死了再活
        await g.ev("Ridge.Beast.enter('tiger')");await ff(g,6);await g.ev(E("const e=G.units.find(u=>u.team===1&&u.alive);G.player.hp=1;G.player.flags={};dealDmg(G,e,G.player,1e7,{phys:1});return G.player.alive"));await ff(g,20);await pic(g,'die','变身时倒下');s=await until(g,'s.alive',600);await ff(g,10);s=await st(g);await pic(g,'revive','复活后 form=%s'%s['form']);rec(tag='变身时死再活',form=s['form'],hp=s['hp'],z=s['z'])
        # 变身进副本
        await g.ev(E("Ridge.QL.setup('g12');return 1"));await ff(g,20);await g.ev("Ridge.Beast.enter('rhino')");await ff(g,10);s=await st(g);await pic(g,'gate','变身站在副本门口 按钮「%s」'%s['ctx']);await tapk(g,'ctx');await asyncio.sleep(1);await ff(g,30);await asyncio.sleep(.6);s=await st(g);await pic(g,'gate2','变身进流波海墟');rec(tag='变身进本',z=s['z'],form=await g.ev("Ridge.Beast.form"))
    if sec=='pages':
        await zone(g,'zhuolu','g05');await setm(g,25,0,'g05');await g.ev(E("const s=Ridge.QL.state;s.sides.g00=true;s.sides.g01=true;return 1"))
        for t,n in (('journal','行记'),('tasks','支线'),('hero','角色'),('forms','化身')):
            await tapk(g,'log');await asyncio.sleep(.15);await dom(g,'#s-ql [data-op="tab"][data-val="%s"]'%t);await asyncio.sleep(.2);await pic(g,'p_'+t,'草原行记 · '+n,n=0);await dom(g,'#s-ql [data-op="close"]');await ff(g,3)
        await tapk(g,'log');await asyncio.sleep(.1);await dom(g,'#s-ql [data-op="tab"][data-val="tasks"]');await asyncio.sleep(.1);await dom(g,'#s-ql [data-op="sidepage"]');await asyncio.sleep(.2);await pic(g,'p_hunt','可选围猎',n=0);await dom(g,'#s-ql [data-op="close"]');await ff(g,3)
        await tapk(g,'map');await asyncio.sleep(.8);await pic(g,'p_region','区域地图',n=0);rec(tag='区域图',t=(await text(g,'#s-region'))[:1]);wb=await g.pg.query_selector('#s-region .ra-world');
        if wb:await wb.click();await asyncio.sleep(.8);await pic(g,'p_world','世界地图',n=0);rec(tag='世界图',t=(await text(g,'#s-world'))[:1]);await dom(g,'#s-world .wa-close')
        await ff(g,5);await tapk(g,'menu');await asyncio.sleep(.5);tb=await g.pg.query_selector_all('#mtabs .tab');rec(tag='菜单页签',t=await text(g,'#mtabs .tab'))
        for q in tb:
            if '任务' in (await q.inner_text()):await q.click();await asyncio.sleep(.4);await pic(g,'p_menuq','菜单 · 任务',n=0);break
        await g.ev(E("closeMenu();return 1"));await ff(g,3)
        await zone(g,'youshan','s08');await setm(g,9,0,'s08')
        for t,n in (('journal','行记'),('tasks','支线'),('hero','角色')):
            await tapk(g,'log');await asyncio.sleep(.15);await dom(g,'#s-ql [data-op="tab"][data-val="%s"]'%t);await asyncio.sleep(.2);await pic(g,'q_'+t,'雪山行记 · '+n,n=0);await dom(g,'#s-ql [data-op="close"]');await ff(g,3)
        await near(g);await tapk(g,'ctx');await asyncio.sleep(.1);await pic(g,'q_talk','对话框',n=0);await dom(g,'#answer');await ff(g,4);await pic(g,'q_hud','野外主画面')
    if sec in('cap','capw'):
        await g.ev(E("CH.ridgeV1={main:38,journey:{map:'g',maps:{s:{main:20,track:''},g:{main:38,track:''}}},sides:{},visits:{s18:true},rewards:{},hunts:{}};CH.xp=xpNeed(39)-40;CH.qd=%s;saveGame();return 1"%('{q11:1}' if sec=='cap' else '{}')));await zone(g,'zhuolu','g17');await setm(g,38,0,'g17');await took(g)
        await g.ev(E("const e=G.units.find(u=>u.team===1&&u.alive&&u.wildPoint&&!u.elite);const q=Ridge.QGeo.snap(e.x-90,e.y);G.player.x=G.player.px=q.x;G.player.y=G.player.py=q.y;CAM.x=q.x;CAM.y=q.y;dealDmg(G,G.player,e,1e7,{phys:1});return 1"));await ff(g,9);await pic(g,'up40','升到 40 级那一刻');await ff(g,60);await pic(g,'up40b','两秒后');rec(tag='升到 40',msg=await took(g),track=(await st(g))['track'])
        await g.ev(E("const s=Ridge.QL.state;s.main=40;for(let i=0;i<10;i++)s.sides['g0'+i]=true;return 1"));await ff(g,60);s=await st(g);await pic(g,'done40','全部做完的任务栏');rec(tag='全做完任务栏',track=s['track']);await tapk(g,'track');await asyncio.sleep(.3);await pic(g,'done40tap','点任务栏打开的页',n=0);rec(tag='点任务栏',t=(await text(g,'#s-ql'))[:1]);await dom(g,'#s-ql [data-op="home"]');await asyncio.sleep(2);await ff(g,60);await asyncio.sleep(1.5);s=await st(g);await pic(g,'city40','满级回主城第一眼');rec(tag='主城',z=s['z'],track=s['track'],ctx=s['ctx'],msg=say(await took(g)))
        await tapk(g,'track');await asyncio.sleep(2.5);await ff(g,30);s=await st(g);await pic(g,'city40tap','在主城点任务栏');rec(tag='主城点任务栏',z=s['z'],scr=s['scr'],track=s['track'])
        await g.ev(E("enterCity();return 1"));await asyncio.sleep(1.5);await ff(g,30)
        for dgid in ('youdu','ks'):
            await g.ev(E("openDgPick?.(false);return 1"));await asyncio.sleep(.5);await pic(g,'pick','选副本页',n=0);rec(tag='选副本',t=(await text(g,'.scr.on'))[:1]);break
    f=await g.ev("khFaults().map(r=>[r.where,r.n,r.text.slice(0,300)])");print('报错',g.errors[:8],f,'缺图',[r for r in g.reqs if r[2]!=200][:10]);flush(g,'e_'+sec+('_%d'%W if W!=844 else ''),cols=3,w=640,per=12)
    json.dump(ROW,open(os.path.join(REALOUT,'rows.json'),'w'),ensure_ascii=False);await bye(g)
asyncio.run(m())
