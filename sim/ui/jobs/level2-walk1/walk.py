# 真浏览器：第三章(s)或第四章(g)从头到尾按提示玩一遍。参数：图 职业 阵营 天赋系 先救哪边(l/r) 岔路(beast/foot) 支线(1/0) 起始级 性别
from l2 import *
z,cls,fac,ti,side0,way,dosides,lv0,sex=sys.argv[1],sys.argv[2],sys.argv[3],int(sys.argv[4]),sys.argv[5],sys.argv[6],int(sys.argv[7]),int(sys.argv[8]),sys.argv[9]
W=int(os.environ.get('VW','844'));H=int(os.environ.get('VH','390'))
ROUTE={'s':['m00','m01','s00','s01','m02','m03','s02','m04','m05','s03','m06','m07','m08','s04','m09','m10','s05','m11','m12','m13','s06','m14','m15','s07','m16','m17','m18','m19','s08','s09'],
 'g':['m20','g00','m21','g01','m22','m23','m24','g02','m25','m26','g03','m27','m28','g04','m29','m30','m31','g05','m32','g06','m33','m34','g07','m35','m36','g08','m37','m38','g09','m39']}[z]
ROW=[];TAG='%s-%s'%(z,cls)
def rec(**k):ROW.append(k);print('行',J(k),flush=True)
async def tracker(g):
    await tapk(g,'track');return await ff(g,3)
async def walk_there(g,key,part,maxn=36000):
    """点任务栏，走到能动手为止。返回 状态、点了几次、路上打了几架"""
    taps=0;fights=0;used=0
    while used<maxn:
        s=await st(g)
        if not s['alive']:return s,taps,fights,'死了'
        if s['key']!=key or s['part']!=part:return s,taps,fights,'走到就算完成'
        if s['locked']:
            fights+=1;s=await fight(g,9000);used+=s.get('used',0);continue
        if s['reach']:
            if s['road']:s=await until(g,'!s.road||s.locked||s.key!=%s||s.part!=%s'%(J(key),J(part)),2400);used+=s.get('used',0);continue
            await ff(g,12);return await st(g),taps,fights,'到了'
        if not s['road']:
            taps+=1
            if taps>9:return s,taps,fights,'点了九次任务栏还没到'
            await tracker(g);s=await st(g)
            if not s['road'] and not s['reach'] and not s['locked'] and s['key']==key and s['part']==part:used+=60;await ff(g,60)
            continue
        s=await until(g,'!s.road||s.locked||s.key!=%s||s.part!=%s||!s.alive'%(J(key),J(part)),4800);used+=s.get('used',0)
    return s,taps,fights,'走了十分钟没到'
async def revive(g):
    s=await until(g,'s.alive',3600);return s
async def one(g):
    s=await st(g);key,part,kind=s['key'],s['part'],s['kind'];t0=s['now'];k0=s['kills'];x0=s['xp'];l0=s['lv'];await took(g)
    base=dict(key=key,part=part,kind=kind,title=s['title'],where=s['tid'],lv=s['lv'],trackA=s['track'],desc=s['desc'])
    if kind in('hunt','train'):
        await pic(g,'%s_%d_%s'%(key,part or 0,kind),'%s %s %s'%(key,kind,s['desc'][:18]))
        s,taps,fi,why=await walk_there(g,key,part)
        if s['key']==key and s['kind']==kind:
            await g.ev('khSetMode(2)');last=s['kills'];idle=0;worst=0;helped=0;n=0;t1=s['now']
            while n<90000:
                s=await until(g,'s.key!=%s||s.kind!=%s||!s.alive'%(J(key),J(kind)),300);n+=300
                if not s['alive']:rec(key=key,note='练级时死了',lv=s['lv'],z=s['z']);await revive(g);await g.ev('khSetMode(2)');continue
                if s['key']!=key or s['kind']!=kind:break
                if s['kills']==last:idle+=5
                else:idle=0;last=s['kills']
                worst=max(worst,idle)
                if n%6000==0:await g.ev('L2.gear()')
                if idle>=45:
                    helped+=1;await pic(g,'idle_%s'%key,'%s 全自动 45 秒没打到怪 @%s'%(key,s['z']));idle=0
                    if helped>12:break
                    await walk_there(g,key,part);await g.ev('khSetMode(2)')
            await g.ev('khSetMode(1)');await g.ev('L2.gear()')
            s=await st(g);rec(**base,sec=round(s['now']-t0),kills=s['kills']-k0,worst=worst,helped=helped,lv1=s['lv'],taps=taps,after=s['track'],msg=say(await took(g)))
            await pic(g,'%s_%d_done'%(key,part or 0),'%s 打够了 → %s'%(key,(s['track'][1:] or [''])[0][:20]))
        else:rec(**base,why=why,sec=round(s['now']-t0),after=s['track'])
        return s
    s,taps,fi,why=await walk_there(g,key,part)
    base.update(taps=taps,fights=fi,why=why,walk=round(s['now']-t0),ctx=s['ctx'],trackB=s['track'])
    if not s['alive']:
        rec(**base,dead=1);await revive(g);return await st(g)
    if s['key']!=key or s['part']!=part:
        await pic(g,'%s_%d_go'%(key,part or 0),'%s·%d 走到就完成'%(key,part or 0));m=await took(g);rec(**base,sec=round(s['now']-t0),after=s['track'],msg=say(m),kills=s['kills']-k0);return s
    await pic(g,'%s_%d_at'%(key,part or 0),'%s·%d 到了 按钮「%s」'%(key,part or 0,s['ctx']))
    if why!='到了':rec(**base,sec=round(s['now']-t0),stuck=1,at=[s['x'],s['y'],s['z']]);return None
    if s['form'] and kind not in('power',):
        await g.ev('Ridge.Beast.leave()');await ff(g,3)
    talk=None
    if kind=='talk':
        await tapk(g,'ctx');await asyncio.sleep(.06);a=await st(g);talk=await text(g,'#s-ql .storyTalk p');nm=await text(g,'#s-ql .storyTalk b');btn=await text(g,'#s-ql button')
        if a['scr']!='ql':
            # 点不出对话，再试一次
            await ff(g,6);await tapk(g,'ctx');await asyncio.sleep(.06);a=await st(g);talk=await text(g,'#s-ql .storyTalk p');base['retap']=1
        await pic(g,'%s_%d_talk'%(key,part or 0),'%s·%d 对话'%(key,part or 0),n=0);base.update(who=nm,talk=talk,btn=btn);await dom(g,'#answer');s=await ff(g,12)
    elif kind=='flight':
        await tapk(g,'ctx');s=await ff(g,30);base['flying']=s['fly'];await pic(g,'%s_%d_fly1'%(key,part or 0),'%s 刚起飞'%key)
        if key=='m04' and side0=='r':
            # 先救鹿蹄溪：用摇杆往上偏
            await g.ev("(()=>{const a=Ridge.Flight.data;const b=a.aims[1];a.aim=b;a.auto=true;return 1})()")
        s=await until(g,"!s.fly",150);f=await g.ev("(()=>{const f=Ridge.Flight.data;return f?[f.aim?.label,f.auto,f.aims.length]:null})()");base['aim']=f
        n=0
        while n<1500:
            s=await ff(g,30);n+=30
            d=await g.ev("(()=>{const f=Ridge.Flight.data,p=G.player;return f&&f.aim?Math.hypot(p.x-f.aim.x,p.y-f.aim.y):-1})()")
            if d is not None and d<16:break
        base['flysec']=round((n+180)/60,1);await pic(g,'%s_%d_fly2'%(key,part or 0),'%s 到落点上空'%key)
        lb=await g.ev("(()=>{const s=CSSH/LH;return [(LW-SAFE.r-71)*s,(LH-Math.max(0,SAFE.b-8)-65)*s]})()");await tapk(g,lb);s=await until(g,'!s.fly',240);base['landed']=not s['fly']
        await ff(g,20);s=await st(g)
    elif kind=='power':
        if way=='foot' and '绕行'==await g.ev("Ridge.Journey.target().verb"):
            b=await g.ev("(()=>{const b=Ridge.QL.detourBtn(),s=CSSH/LH;return b?[(b.x+b.w/2)*s,(b.y+b.h/2)*s]:null})()");base['detour']=b
            if b:await tapk(g,b);s=await ff(g,12)
        else:
            for k in range(6):
                s=await st(g)
                if s['key']!=key or s['part']!=part:break
                base.setdefault('ctxs',[]).append(s['ctx']);await tapk(g,'ctx');s=await ff(g,50)
                if k==0:await pic(g,'%s_%d_beast'%(key,part or 0),'%s 变身后 按钮「%s」'%(key,s['ctx']))
    elif kind=='battle':
        await tapk(g,'ctx');s=await ff(g,20);await pic(g,'%s_%d_fight'%(key,part or 0),'%s 开打'%key);t1=s['now'];hp=1
        for k in range(40):
            s=await st(g)
            if s['key']!=key or s['part']!=part or not s['alive']:break
            if s['locked']:s=await fight(g,2400)
            else:
                s2,_,_,_=await walk_there(g,key,part);await tapk(g,'ctx');s=await ff(g,20)
        s=await st(g);base['fightsec']=round(s['now']-t1)
        if not s['alive']:rec(**base,dead=1);await revive(g);return await st(g)
    s=await st(g);m=await took(g);await pic(g,'%s_%d_after'%(key,part or 0),'%s·%d 之后'%(key,part or 0))
    rec(**base,sec=round(s['now']-t0),after=s['track'],msg=say(m),kills=s['kills']-k0,ok=(s['key']!=key or s['part']!=part),at=[s['x'],s['y'],s['z']],bag=s['bag'],gold=s['gold'],lv1=s['lv'])
    return s
async def side(g,key):
    """从行记的支线页真点「追踪」"""
    await tapk(g,'log');await asyncio.sleep(.15);await dom(g,'#s-ql [data-op="tab"][data-val="tasks"]');await asyncio.sleep(.12)
    b=await g.pg.query_selector('#s-ql [data-op="track"][data-val="%s"]'%key);ok=False
    if b:
        await b.scroll_into_view_if_needed();dis=await b.get_attribute('disabled');ok=dis is None
    await asyncio.sleep(.1);await pic(g,'side_%s'%key,'行记·支线 %s'%key,n=0)
    if ok:await dom(g,'#s-ql [data-op="track"][data-val="%s"]'%key)
    else:
        rec(key=key,note='支线点不了',html=(await text(g,'#s-ql .rg-why'))[:3]);await dom(g,'#s-ql [data-op="close"]')
    return ok
async def m():
    g=await start(cls,fac,lv0,ti,sex,w=W,h=H)
    if z=='g':
        await g.ev(E("CH.ridgeV1={main:20,journey:{},sides:{},visits:{s18:true},rewards:{}};for(let i=0;i<20;i++)CH.ridgeV1.rewards['m'+String(i).padStart(2,'0')]=1;saveGame();return 1"))
    name='youshan' if z=='s' else 'zhuolu'
    await g.ev(E("window.__r=0;Ridge.QL.enter('%s').then(x=>window.__r=x?1:2);return 1"%name));print('进图',await wait(g,"window.__r",90));await ff(g,30)
    await tapk(g,'mount');s=await ff(g,30);print('上马',s['mount'] if 'mount' in s else await g.ev('CH.khMounted'));await pic(g,'enter','刚进图');t0=time.time();stuck=0
    for key in ROUTE:
        if key[0]!='m':
            if not dosides:continue
            if not await side(g,key):continue
        for n in range(30):
            s=await st(g)
            if s['key']!=key:break
            r=await one(g)
            if r is None:stuck+=1;break
            if time.time()-t0>1150:print('时间到');break
        s=await st(g)
        if key[0]!='m' and s['key']==key:await g.ev("Ridge.Journey.track('')")
        if s['key']==key or time.time()-t0>1150:rec(key=key,note='没做完',state=s);break
        if not await g.ev('CH.khMounted') and not s['locked']:await tapk(g,'mount');await ff(g,90)
        if len(g.shots)>=60:flush(g,TAG+'_%s'%key)
    s=await st(g);print('结束',J(s));await pic(g,'end','全部做完');await tapk(g,'log');await asyncio.sleep(.2);await pic(g,'end_log','行记',n=0);await dom(g,'#s-ql [data-op="close"]')
    flush(g,TAG+'_zz');print('报错',g.errors[:8],'缺图',[r for r in g.reqs if r[2]!=200][:10]);json.dump(ROW,open(os.path.join(REALOUT,'rows.json'),'w'),ensure_ascii=False);await bye(g)
asyncio.run(m())
