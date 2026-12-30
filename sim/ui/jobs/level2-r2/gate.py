# 五个五人本：从各自野外大门真点进去，看按钮、提示、第一眼、引路、中途离开回到哪、再进是不是接着打；主城进一次对照
from l2 import *
W=int(os.environ.get('VW','844'));H=int(os.environ.get('VH','390'));ROW=[]
def rec(**k):ROW.append(k);print('行',J(k),flush=True)
dg=sys.argv[1]
async def scr(g):return await g.pg.evaluate("()=>[...document.querySelectorAll('.scr.on')].map(e=>e.innerText.slice(0,500))")
async def info(g):return await g.ev("(()=>{const g=G;return {dg:g?.dgId||'',kind:g?.kind,stage:g?.stageI,n:g?.stage?.n,done:g?.five?.done,pine:g?.pine?.zone||'',ql:!!g?.ql,ridge:g?.ridge?.id||'',ctx:HUD.ctxOn?.s||'',track:HUD.track.map(a=>a.txt),scr:SCREEN,t:g&&+g.t.toFixed(1)}})()")
async def leave(g,tag):
    """右上菜单键 → 离开"""
    await tapk(g,'menu');await asyncio.sleep(.35);await pic(g,tag+'_menu',tag+' 点右上角',n=0);t=await scr(g);rec(tag=tag+'·点右上角',text=t);ok=False
    for w in ('离开副本','回城','离开','放弃','退出','回青岚泽'):
        for sel in ('#s-pop button','.scr.on button'):
            if await domt(g,sel,w):ok=w;break
        if ok:break
    await asyncio.sleep(.4);t=await scr(g);await pic(g,tag+'_ask',tag+' 离开提示',n=0);rec(tag=tag+'·离开提示',clicked=ok,text=t)
    if (await info(g))['kind']=='dungeon':
        for w in ('离开','回青岚泽','放弃','回城'):
            if await domt(g,'#pbtns button',w):break
    await asyncio.sleep(1.6);await ff(g,40);await asyncio.sleep(.6);i=await info(g);await pic(g,tag+'_out',tag+' 离开后');rec(tag=tag+'·离开后',**i,prev=await g.ev('Journey.previous()'),msg=say(await took(g)))
async def m():
    lv={'ruins':10,'xiong':19,'xuangong':25,'liubo':33,'tiangui':39}[dg];g=await start('hunter','seal',lv,0,w=W,h=H)
    async def togate():
        if dg=='ruins':
            await g.ev("(()=>{CH.qd={...(CH.qd||{}),q11:1};CH.qd.q11=1;return 1})()");await south(g,'waste',798,300);await ff(g,30)
        elif dg=='xiong':
            await marsh(g,'altar');await ff(g,30);await g.ev(E("const q=QL.smooth('altar',410,190);G.player.x=G.player.px=q.x;G.player.y=G.player.py=q.y;return 1"));await ff(g,30)
        else:
            z,id_={'xuangong':('youshan','s09'),'liubo':('zhuolu','g12'),'tiangui':('zhuolu','g16')}[dg]
            if z=='zhuolu':await g.ev(E("CH.ridgeV1={main:33,journey:{map:'g',maps:{s:{main:20,track:''},g:{main:33,track:''}}},sides:{},visits:{},rewards:{},hunts:{}};saveGame();return 1"))
            await g.ev(E("window.__r=0;Ridge.QL.enter('%s').then(x=>window.__r=x?1:2);return 1"%z));await wait(g,"window.__r",90);await g.ev(E("Ridge.QL.setup('%s');return 1"%id_));await ff(g,30)
    await togate();await asyncio.sleep(.6);i=await info(g);await pic(g,'gate','大门 按钮「%s」'%i['ctx']);rec(tag='大门',**i)
    async def enter(tag):
        t=time.time();await tapk(g,'ctx');await asyncio.sleep(.4)
        for k in range(4):
            i=await info(g)
            if i['kind']=='dungeon' and i['scr']=='play':break
            tx=await scr(g);await pic(g,'%s_d%d'%(tag,k),tag+' 对话 %d'%k,n=0);rec(tag=tag+'·对话',text=tx)
            if not (await domt(g,'.scr.on button','进入') or await domt(g,'.scr.on button','组队') or await domt(g,'.scr.on button','进')):
                await dom(g,'.scr.on button.big, .scr.on button')
            await asyncio.sleep(.8)
        await wait(g,"G&&G.kind==='dungeon'",25);await ff(g,40);await asyncio.sleep(.8);i=await info(g);await pic(g,tag+'_in',tag+' 第一眼');rec(tag=tag+'·进本',sec=round(time.time()-t,1),**i,msg=say(await took(g)));return i['kind']=='dungeon'
    if await enter('第一次'):
        # 打掉第一关，再离开，再进
        await g.ev('khSetMode(2)');n=0
        while n<9000:
            i=await info(g)
            if i['scr']!='play':await pic(g,'pop%d'%n,'弹窗',n=0);rec(tag='弹窗',text=await scr(g));await dom(g,'#pbtns button');await asyncio.sleep(.3)
            if (i['done'] or 0)>=2:break
            await ff(g,60);n+=60
        i=await info(g);await pic(g,'mid','打掉两关');rec(tag='打掉两关',**i);n=0
        while n<1200 and await g.ev("G.units.some(u=>u.team===1&&u.alive&&u.combat)"):await ff(g,30);n+=30
        await leave(g,'中途');
        if not (await info(g))['kind']=='field' or (await info(g))['pine'] in('bell','sun'):
            await togate()
        await asyncio.sleep(.4);await ff(g,20)
        if await enter('再进'):i=await info(g);rec(tag='再进从第几关',stage=i['stage'],n=i['n'],done=i['done']);await leave(g,'再离开')
    f=await g.ev("khFaults().map(r=>[r.where,r.n,r.text.slice(0,300)])");print('报错',g.errors[:8],f,'缺图',[r for r in g.reqs if r[2]!=200][:10]);flush(g,'g_'+dg,cols=3,w=640,per=12)
    json.dump(ROW,open(os.path.join(REALOUT,'rows.json'),'w'),ensure_ascii=False);await bye(g)
asyncio.run(m())
