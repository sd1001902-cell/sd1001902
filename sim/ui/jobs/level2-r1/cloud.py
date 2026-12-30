# 云上回信：两条走法（亲手送 / 空手上去再托人），把每个人每种话都点出来，再试存档、刷新、骑马、飞行越界
from l2 import *
mode=sys.argv[1];ROW=[]
def rec(**k):ROW.append(k);print('行',J(k),flush=True)
INS="(()=>{const a=Ridge.QL.inspect?Ridge.QL.inspect():null;return a&&{zone:a.zone,fly:a.flying,up:a.up,auto:a.auto,canLand:a.canLand,offer:a.offer,step:a.step,letter:a.letter,herbs:a.herbs,oiled:a.oiled,reported:a.reported,pass:a.passing,route:a.route,air:a.airZone,bound:a.boundary,ride:a.ride,ctx:HUD.ctxOn?.s||'',track:HUD.track.map(t=>t.txt),scr:SCREEN}})()"
async def ins(g):
    return await g.ev(INS)
async def settle(g,n=30):
    for i in range(40):
        await ff(g,n);a=await ins(g)
        if a and not a['pass']:return a
        await asyncio.sleep(.15)
    return a
async def walk(g,who,n=2400):
    """走到某个人或路口旁边"""
    await g.ev("(()=>{const a=[...G.npcs,...Ridge.QL.gates()].find(o=>o.id===%s);Ridge.QL.walkTo(a);return !!a})()"%J(who))
    for i in range(n//30):
        await ff(g,30);a=await ins(g)
        if not a['route']:break
    await ff(g,6);return await ins(g)
async def talk(g,who,tag,pick=0):
    a=await walk(g,who)
    if a['offer']!=who:rec(who=who,tag=tag,note='走到了但按钮不是这个人',offer=a['offer'],ctx=a['ctx'])
    await pic(g,tag+'_at','%s 到了 按钮「%s」'%(tag,a['ctx']))
    if a['offer']!=who:
        await g.ev("(()=>{const o=G.npcs.find(o=>o.id===%s);Object.assign(G.player,{x:o.x-50,px:o.x-50,y:o.y+20,py:o.y+20});return 1})()"%J(who));await ff(g,6)
    b=await bt(g);await g.tap(*b['ctx']);await asyncio.sleep(.08)
    nm=await text(g,'#s-ql .storyTalk b');tx=await text(g,'#s-ql .storyTalk p');bs=await text(g,'#s-ql button')
    await pic(g,tag,tag,n=0);ok=await dom(g,'#s-ql button',pick);await ff(g,9);a=await ins(g);m=await took(g)
    rec(who=who,tag=tag,name=nm,talk=tx,btn=bs,ok=ok,after=a['track'],msg=say(m),letter=a['letter'],herbs=a['herbs']);return a
async def gate(g,who,tag):
    a=await walk(g,who);await pic(g,tag+'_gate','%s 路口 按钮「%s」'%(tag,a['ctx']));b=await bt(g);t=time.time();await g.tap(*b['ctx']);await asyncio.sleep(.3);a=await settle(g);await asyncio.sleep(.35);await ff(g,20);await pic(g,tag,'%s 过去后'%tag);m=await took(g)
    rec(gate=who,tag=tag,zone=a['zone'],track=a['track'],sec=round(time.time()-t,1),msg=say(m));return a
async def fly(g,tag,start=True):
    b=await bt(g);
    if start:await g.tap(*b['fly'])
    await ff(g,45);a=await ins(g);await pic(g,tag+'_1','%s 起飞'%tag);seen=[];k=0;t0=await g.ev('NOW')
    while k<120*30:
        await ff(g,30);k+=30;a=await ins(g)
        if not seen or seen[-1][0]!=(a['step'],a['up'],a['air']):seen.append(((a['step'],a['up'],a['air']),round(await g.ev('NOW')-t0)));await pic(g,'%s_%d'%(tag,len(seen)),'%s %s 上云 %s'%(tag,a['step'],a['up']))
        if not a['fly']:break
        if not a['auto'] and a['canLand']:break
    lb=await g.ev("(()=>{const s=CSSH/LH;return [(LW-SAFE.r-71)*s,(LH-Math.max(0,SAFE.b-8)-65)*s]})()");await pic(g,tag+'_land','%s 到落点'%tag);await g.tap(*lb);await ff(g,60);a=await ins(g);m=await took(g);await pic(g,tag+'_done','%s 落地'%tag)
    rec(fly=tag,path=[(x[0],x[1]) for x in seen],sec=round(await g.ev('NOW')-t0),landed=not a['fly'],zone=a['zone'],track=a['track'],msg=say(m));return a
async def m():
    g=await start('mage' if mode=='a' else 'hunter','seal' if mode=='a' else 'star',26,0,'female' if mode=='a' else 'male')
    await g.ev(E("CH.ridgeV1={main:11,journey:{},sides:{},visits:{},rewards:{},hunts:{}};saveGame();return 1"))
    await g.ev(E("window.__r=0;Ridge.QL.enter('youshan').then(x=>window.__r=x?1:2);return 1"));await wait(g,"window.__r",90);await g.ev(E("Ridge.QL.setup('s10');return 1"));await ff(g,30)
    # 没救老五时有没有入口
    s=await st(g);await pic(g,'locked','没救老五：没有云上回信键');r=await g.ev("(()=>{Ridge.cross?.();return 1})()");await ff(g,5);rec(tag='没解锁',msg=say(await took(g)),cloud=await g.ev('!!G.ridge.cloud'))
    await g.ev(E("Ridge.QL.state.main=12;Ridge.QL.state.journey.parts={};Ridge.QL.setup('s10');return 1"));await ff(g,30);await pic(g,'unlock','救了老五：左上出现云上回信');s=await st(g);rec(tag='解锁后',track=s['track'],ctx=s['ctx'])
    # 走到上行信篮
    await g.ev("(()=>{const q=Ridge.QL.smooth('s10',678,259);Ridge.QL.nav(q,'上行信篮',38);return 1})()");await until(g,'!s.road',1800);await ff(g,9);s=await st(g);await pic(g,'basket','上行信篮 按钮「%s」'%s['ctx']);rec(tag='信篮',ctx=s['ctx'])
    t=time.time();b=await bt(g);await g.tap(*(b['ctx'] if '信篮' in s['ctx'] else b['cloud']))
    for i in range(120):
        await asyncio.sleep(.25)
        if await g.ev('!!G?.ridge?.cloud'):break
    await ff(g,30);await asyncio.sleep(.5);a=await ins(g);await pic(g,'in','云上：第一眼');rec(tag='进云上',sec=round(time.time()-t,1),zone=a['zone'],track=a['track'],msg=say(await took(g)))
    await tapk(g,'log');await asyncio.sleep(.2);rec(tag='山街行记',text=(await text(g,'#s-pop'))[:1]);await pic(g,'panel','山街行记',n=0);await domt(g,'#pbtns button, #s-pop button','继续');await ff(g,5);rec(tag='关行记后',scr=(await st(g))['scr'])
    if mode=='a':
        await talk(g,'five','老五_先不捎',1);await talk(g,'fish','渔夫_捎信前');await talk(g,'five','老五_收信',0);await talk(g,'five','老五_带着信再问')
        await tapk(g,'track');await until(g,'!s.road',3000);await ff(g,9);a=await ins(g);await pic(g,'pass','走到山口');rec(tag='山口',zone=a['zone'],track=a['track'],ctx=a['ctx'])
        await fly(g,'上行');await talk(g,'cable','缆工_带信');await talk(g,'wright','木匠_帮工');await talk(g,'wright','木匠_帮过');
        # 在台上刷新：能不能回到云上
        await g.ev('saveGame()');await g.ev(E("window.__r=0;toTitle();loadGame();enterCity();return 1"));await asyncio.sleep(2);await ff(g,60);rec(tag='刷新后主城',track=(await st(g))['track'],prev=await g.ev('Journey.previous()'))
        await g.ev(E("window.__r=0;Promise.resolve(Journey.warp('resume')).then(()=>window.__r=1);return 1"));await wait(g,'window.__r',60);await asyncio.sleep(1);await ff(g,60);a=await ins(g);rec(tag='续行',cloud=await g.ev('!!G?.ridge?.cloud'),zone=a and a['zone'],letter=a and a['letter'],oiled=a and a['oiled']);await pic(g,'resume','刷新后续行')
        await gate(g,'gateStreet','接信街')
        for w,t0 in (('runner','递信人_前'),('tea','茶摊_前'),('guest','赶路人'),('mother','娘_递信'),('mother','娘_之后'),('runner','递信人_后'),('tea','茶摊_后')):await talk(g,w,t0)
        await gate(g,'gateSlope','晒衣坡');await talk(g,'aunt','许婶_收药');await talk(g,'aunt','许婶_带着药');await talk(g,'post','戚叔_寄药');await talk(g,'post','戚叔_后');await talk(g,'aunt','许婶_后')
        await gate(g,'shortDeck','回接篮台');await talk(g,'cable','缆工_后');await talk(g,'sort','分信人_后')
        await fly(g,'下山');await talk(g,'fish','渔夫_后');await gate(g,'gateForge','风炉镇')
        for w,t0 in (('five','老五_手套'),('five','老五_手套后'),('smith','铁匠_后'),('vendor','货娘_后')):await talk(g,w,t0)
        a=await ins(g);rec(tag='全做完任务栏',track=a['track']);await gate(g,'gateLake','回冰镜湖');a=await ins(g);rec(tag='全做完冰镜湖任务栏',track=a['track'])
    else:
        # 空手上去
        await tapk(g,'track');await until(g,'!s.road',3000);await ff(g,9);await fly(g,'空手上行');await talk(g,'sort','分信人_空手');await gate(g,'gateStreet','接信街');await talk(g,'mother','娘_空手');a=await ins(g);rec(tag='见过娘任务栏',track=a['track'])
        await gate(g,'gateSlope','晒衣坡');await talk(g,'post','戚叔_先来');await tapk(g,'track');await ff(g,60);await gate(g,'backStreet','回接信街');await gate(g,'gateDeck','回接篮台')
        # 骑马
        await tapk(g,'mount');await ff(g,20);rec(tag='台上骑马',ride=(await ins(g))['ride']);await gate(g,'gateStreet','骑马进街');rec(tag='进街后',ride=(await ins(g))['ride']);await gate(g,'gateDeck','再回台')
        # 飞行越界：往四个方向推到头
        b=await bt(g);await g.tap(*b['fly']);await ff(g,60)
        for d,(x,y) in {'北':(0,-1),'西':(-1,0),'南':(0,1),'东':(1,0)}.items():
            for i in range(12):
                await g.ev(E("G.input.mx=%f;G.input.my=%f;JOY.on=true;L2.ff(30);return 1"%(x,y)))
            a=await ins(g);await pic(g,'edge_'+d,'往%s飞到头：%s'%(d,a['air']));rec(tag='越界'+d,at=await g.ev('[Math.round(G.player.x),Math.round(G.player.y)]'),land=a['canLand'],air=a['air'])
            lb=await g.ev("(()=>{const s=CSSH/LH;return [(LW-SAFE.r-71)*s,(LH-Math.max(0,SAFE.b-8)-65)*s]})()")
            if not a['canLand']:await g.ev(E("G.input.mx=G.input.my=0;JOY.on=false;L2.ff(6);return 1"));await g.tap(*lb);await ff(g,6);rec(tag='不能落时点降落',fly=(await ins(g))['fly']);await pic(g,'nol_'+d,'不能落时点降落')
        await g.ev(E("G.input.mx=G.input.my=0;JOY.on=false;return 1"));gb=await g.ev("(()=>{const s=CSSH/LH;return [(LW-SAFE.r-71-95)*s,(LH-Math.max(0,SAFE.b-8)-65)*s]})()")
        if not (await ins(g))['auto']:await g.tap(*gb)
        await ff(g,30);await fly(g,'跟风回湖',False);await talk(g,'five','老五_收信',0)
        await tapk(g,'track');await until(g,'!s.road',3000);await ff(g,9);await fly(g,'带信上行');await talk(g,'sort','分信人_收信');await gate(g,'gateStreet','街');await talk(g,'mother','娘_看信');await gate(g,'gateDeck','台');await fly(g,'下山报平安')
        a=await ins(g);rec(tag='老五还在冰镜湖吗',track=a['track'],npcs=await g.ev('G.npcs.map(n=>n.id+n.n)'))
        # 返回雪山
        b=await bt(g);await g.tap(*b['cloud']);await asyncio.sleep(1);await ff(g,30);s=await st(g);await pic(g,'back','返回雪山');rec(tag='返回雪山',z=s['z'],cloud=s['cloud'],track=s['track'],msg=say(await took(g)))
    f=await g.ev("khFaults().map(r=>[r.where,r.n,r.text.slice(0,300)])");print('报错',g.errors[:8],f,'缺图',[r for r in g.reqs if r[2]!=200][:10]);flush(g,'cloud_'+mode,cols=4,w=560,per=16)
    json.dump(ROW,open(os.path.join(REALOUT,'rows.json'),'w'),ensure_ascii=False);await bye(g)
asyncio.run(m())
