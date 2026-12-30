# 第二批边角：没药水、点人物、商人、同伴画面、打精英、回城、选副本、任务里的小鹿在不在、世界图、五人本门口
from l2 import *
sec=sys.argv[1];W=int(os.environ.get('VW','844'));H=int(os.environ.get('VH','390'));ROW=[]
def rec(**k):ROW.append(k);print('行',J(k),flush=True)
async def zone(g,z,id_=None,resume=False):
    await g.ev(E("window.__r=0;Ridge.QL.enter('%s',%s).then(x=>window.__r=x?1:2);return 1"%(z,'true' if resume else 'false')));await wait(g,"window.__r",90)
    if id_:await g.ev(E("Ridge.QL.setup('%s');return 1"%id_))
    await ff(g,30);await asyncio.sleep(.5)
HV="for(const k of ['m01','s01','s02','m05','m07','s04','m11','m13','m16','m17','g00','g01','m22','m23','g02','g03','m28','m30','m33','g07','g08','m38'])s.hunts[k]=99;"
async def setm(g,n,part=0,at=None):
    await g.ev(E("const s=Ridge.QL.state;Ridge.Journey.track('');s.main=%d;if(s.journey?.maps)s.journey.maps[s.journey.map].main=%d;s.journey??={};s.journey.parts=%s;s.hunts??={};%s;%s;return 1"%(n,n,J({'m%02d'%n:part} if part else {}),HV,"Ridge.QL.setup('%s')"%at if at else '')));await ff(g,12)
async def near(g,dx=-50,dy=10):
    await g.ev(E("const t=Ridge.Journey.target(),q=Ridge.QGeo.snap(t.x+%d,t.y+%d),p=G.player;p.x=p.px=q.x;p.y=p.py=q.y;CAM.x=p.x;CAM.y=p.y-16;return 1"%(dx,dy)));await ff(g,18)
async def xy(g,x,y):return await g.ev("(()=>{const [X,Y]=W2S(%f,%f),s=CSSH/LH;return [X*s,Y*s]})()"%(x,y))
async def m():
    g=await start('hunter','seal',{'deer':39,'elite':33}.get(sec,30),0,w=W,h=H)
    if sec=='people':
        await zone(g,'youshan','s08')
        await g.ev(E("G.player.pot=0;CH.pot=0;return 1"));await took(g);await tapk(g,'pot');await ff(g,6);await pic(g,'nopot','药水用完再点');rec(tag='没药水',msg=say(await took(g)))
        for id_ in ('s08','s13','s17','s18','s09','s01'):
            await g.ev(E("Ridge.QL.state.main=20;Ridge.Journey.track('');Ridge.QL.setup('%s');return 1"%id_));await ff(g,15);await asyncio.sleep(.4)
            for n in await g.ev("G.npcs.filter(n=>n.home==='%s'&&(!Ridge.life||Ridge.life.visible(n,G))).map(n=>[n.n,n.x,n.y])"%id_):
                await g.ev(E("const q=Ridge.QGeo.snap(%f-60,%f+16),p=G.player;Ridge.QL.cancel();p.x=p.px=q.x;p.y=p.py=q.y;CAM.x=p.x;CAM.y=p.y-16;return 1"%(n[1],n[2])));await ff(g,12);await took(g);a=await st(g);c=await xy(g,n[1],n[2]-24);await g.tap(*c);await ff(g,20);s=await st(g);rec(tag='点人物',id=id_,name=n[0],ctx=a['ctx'],scr=s['scr'],msg=say(await took(g)),moved=[s['x']-a['x'],s['y']-a['y']]);await pic(g,'np_'+n[0],'点「%s」：按钮「%s」'%(n[0],a['ctx']))
        await zone(g,'zhuolu','g02')
        for id_ in ('g02','g12','g16','g18'):
            await g.ev(E("Ridge.QL.state.main=40;Ridge.Journey.track('');Ridge.QL.setup('%s');return 1"%id_));await ff(g,15);await asyncio.sleep(.4)
            for n in await g.ev("G.npcs.filter(n=>n.home==='%s').map(n=>[n.n,n.x,n.y])"%id_):
                await g.ev(E("const q=Ridge.QGeo.snap(%f-60,%f+16),p=G.player;Ridge.QL.cancel();p.x=p.px=q.x;p.y=p.py=q.y;CAM.x=p.x;CAM.y=p.y-16;return 1"%(n[1],n[2])));await ff(g,12);await took(g);a=await st(g);c=await xy(g,n[1],n[2]-24);await g.tap(*c);await ff(g,20);s=await st(g);rec(tag='点人物',id=id_,name=n[0],ctx=a['ctx'],scr=s['scr'],msg=say(await took(g)));await pic(g,'np_'+n[0],'点「%s」：按钮「%s」'%(n[0],a['ctx']))
    if sec=='deer':
        # 剧情说小鹿跟着走，画面里有没有小鹿：每一步站到任务点拍一张，并量最近的鹿多远
        await zone(g,'zhuolu','g01')
        for n,part,id_ in ((21,1,'g02'),(22,0,'g03'),(23,0,'g04'),(25,0,'g06'),(25,1,'g06'),(26,0,'g07'),(26,1,'g07'),(27,0,'g07'),(27,1,'g08'),(28,0,'g08'),(30,0,'g10'),(31,0,'g11'),(31,1,'g11'),(36,0,'g16'),(37,0,'g17'),(38,0,'g17'),(38,1,'g17'),(38,2,'g17'),(39,0,'g18'),(39,1,'g18')):
            await setm(g,n,part,id_);t=await g.ev("(()=>{const t=Ridge.Journey.target();return t&&[t.key,t.part,t.desc,t.x,t.y]})()")
            if not t:continue
            await g.ev(E("const q=Ridge.QGeo.snap(%f-86,%f+26),p=G.player;p.x=p.px=q.x;p.y=p.py=q.y;CAM.x=p.x;CAM.y=p.y-16;return 1"%(t[3],t[4])));await ff(g,45);await asyncio.sleep(.45)
            d=await g.ev(E("const out=[];const list=[];Ridge.Beast.animals(G,list,()=>true);for(const [,,a] of list)if(a.art==='fuzhu'||a.art==='lushu')out.push([a.size,Math.round(Math.hypot(a.x-G.player.x,a.y-G.player.y))]);return out.sort((a,b)=>a[1]-b[1]).slice(0,4)"))
            rec(tag='小鹿',key=t[0],part=t[1],desc=t[2],near=d);await pic(g,'%s_%d'%(t[0],t[1]),'%s·%d %s（最近的鹿 %s）'%(t[0],t[1],t[2][:16],d[0] if d else '没有'))
    if sec=='elite':
        for z,id_,typ,key,lv in (('youshan','s04','baishou','s02',22),('youshan','s07','wulie','s04',24),('youshan','s12','fengjun','s06',27),('zhuolu','g07','huier','g03',33),('zhuolu','g11','e_heyu','',35),('zhuolu','g17','leisi','g09',39)):
            await g.ev(E("CH.lv=%d;return 1"%lv)) if False else None
            await zone(g,z,id_);await g.ev(E("const s=Ridge.QL.state;s.eliteNext={};if('%s')s.sides['%s']=true;Ridge.QL.setup('%s');return 1"%(key,key,id_)));await ff(g,10)
            r=await g.ev(E("const e=G.units.find(u=>u.mob==='%s'&&u.alive);if(!e)return null;const q=Ridge.QGeo.snap(e.x-120,e.y+20),p=G.player;p.x=p.px=q.x;p.y=p.py=q.y;CAM.x=p.x;CAM.y=p.y-16;return [e.name,e.lv,Math.round(e.hpMax)]"%typ));await ff(g,10);await asyncio.sleep(.5);await pic(g,typ+'_0','%s 开打前'%(r and r[0]))
            await g.ev(E("const e=G.units.find(u=>u.mob==='%s'&&u.alive);G.input.target=e.id;engage(G,e,G.player);khSetMode(2);return 1"%typ));
            for i in range(3):await ff(g,75);await pic(g,'%s_%d'%(typ,i+1),'%s %d 秒'%(r[0],round((i+1)*1.25)))
            t0=(await st(g))['t'];s=await until(g,'!s.locked||!s.alive',5400);rec(tag='精英',name=r,sec=round(s['t']-t0+3.8),alive=s['alive'],hp=s['hp'],msg=say(await took(g)))
            await pic(g,typ+'_end','打完');await g.ev('khSetMode(1)')
    if sec=='gate':
        for z,id_,main in (('youshan','s09',20),('zhuolu','g12',40),('zhuolu','g16',40)):
            await zone(g,z,id_);await g.ev(E("Ridge.QL.state.main=%d;Ridge.QL.setup('%s');return 1"%(main,id_)));await ff(g,20);await asyncio.sleep(.5);s=await st(g);await pic(g,'gate_'+id_,'%s 门口 按钮「%s」'%(id_,s['ctx']));rec(tag='门口',id=id_,ctx=s['ctx'])
            if '进入' in s['ctx']:
                t=time.time();await tapk(g,'ctx');await asyncio.sleep(.6);r=await wait(g,"G&&G.kind==='dungeon'",30);await ff(g,30);await asyncio.sleep(.6);s=await st(g);await pic(g,'in_'+id_,'进本');rec(tag='进本',z=s['z'],sec=round(time.time()-t,1),track=s['track'],ctx=s['ctx'])
                # 中途退出
                await tapk(g,'menu');await asyncio.sleep(.4);await pic(g,'menu_'+id_,'本里开菜单',n=0);await g.ev(E("closeMenu?.();khAskExit();return 1"));await asyncio.sleep(.3);tx=(await text(g,'#s-pop .pop'))[:1];bs=await text(g,'#pbtns button');await pic(g,'ask_'+id_,'离开副本？',n=0);rec(tag='离开提示',text=tx,btn=bs);await dom(g,'#pbtns button',1);await asyncio.sleep(1.5);await ff(g,40);s=await st(g);await pic(g,'out_'+id_,'离开后');rec(tag='离开后',z=s['z'],track=s['track'],prev=await g.ev('Journey.previous()'))
        # 主城选副本页
        await g.ev(E("enterCity();return 1"));await asyncio.sleep(1.5);await ff(g,30);await g.ev(E("CH.qd={q11:1};openDgPick(false);return 1"));await asyncio.sleep(.6);await pic(g,'pick','主城选副本',n=0);rec(tag='选副本',t=await g.pg.evaluate("()=>[...document.querySelectorAll('.scr.on')].map(e=>e.innerText.slice(0,900))"))
    f=await g.ev("khFaults().map(r=>[r.where,r.n,r.text.slice(0,300)])");print('报错',g.errors[:8],f,'缺图',[r for r in g.reqs if r[2]!=200][:10]);flush(g,'f_'+sec+('_%d'%W if W!=844 else ''),cols=3,w=640,per=12)
    json.dump(ROW,open(os.path.join(REALOUT,'rows.json'),'w'),ensure_ascii=False);await bye(g)
asyncio.run(m())
