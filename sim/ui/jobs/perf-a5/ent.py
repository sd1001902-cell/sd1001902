# 全部加载入口：名字、所需角色、准备动作、触发、什么算「能动」
from pf import *
def field(z):return "(!!G&&!!G.pine&&G.pine.zone==='%s'&&SCREEN==='play'&&!PAUSED)"%z
RIDGE="(!!G&&!!G.ridge&&G.zone.id==='%s'&&SCREEN==='play'&&!PAUSED&&!document.querySelector('#qloading').classList.contains('on'))"
MARSH="(!!G&&!!G.ql&&!G.ridge&&%s&&SCREEN==='play'&&!PAUSED&&!document.querySelector('#qloading').classList.contains('on'))"
DG="(!!G&&G.dgId==='%s'&&SCREEN==='play'&&!PAUSED&&G.units.length>1&&!(khAtlas(G)?.loading))"
async def prep_city(g):await city(g);await asyncio.sleep(1.5)
# 倒悬星河要主线走到第 12 步才下得去，星陨遗迹五人本要点亮遗迹路标：给临时角色补上这两样
OPENALL="(()=>{CH.qd=CH.qd||{};CH.qd.q11=1;for(const s of [G&&G.pine&&G.pine.state,CH.southV1]){if(!s)continue;s.story=s.story||{};s.story.i=13;s.hollow={bridge:1,mirror:1,basket:1,boat:1,seen:1,arrived:1}}G&&G.pine&&G.pine.save&&G.pine.save();saveGame();return [CH.southV1&&CH.southV1.story.i,dgOpen()]})()"
async def prep_open(g):
    await prep_city(g);r=await g.ev(OPENALL)
    if not isinstance(r,list) or r[0]!=13:print('没开通',r)
def raidprep(dg,h):
    async def f(g):
        await prep_city(g)
        await g.ev(E("G=null;CH.qd.q11=1;MEET.open('%s',()=>enterCity(),null,%s,'');return SCREEN"%(dg,'true' if h else 'false')));await asyncio.sleep(.5)
        for k in range(5):
            r=await g.ev(MEETGO)
            if isinstance(r,list) and r[1]==0:break
    return f
# 名字: (说明, 角色参数, 准备, 动作, 能动条件)
ENT={}
def ent(k,n,char,prep,act,ok):ENT[k]=dict(n=n,char=char,prep=prep,act=act,ok=ok)
S=dict(cls='mage',gear='T3',lv=40,fac='seal');SS=dict(S,fac='star')
ent('bell','回主城 钟塔城（封星）',S,None,E("G=null;enterCity();return 1"),field('bell'))
ent('sun','回主城 扶桑营（逐星）',SS,None,E("G=null;enterCity();return 1"),field('sun'))
for z,n in [('pine','松风村'),('peach','桃溪村'),('waste','陨星荒原'),('hollow','倒悬星河（井下）')]:
    ent(z,'野外 '+n,S,prep_open if z=='hollow' else prep_city,E("South.enter('%s');return 1"%z),field(z))
ent('marsh','第二章 青岚泽（长桥）',S,prep_city,E("QL.enter('bridge');return 1"),MARSH%'!G.ql.sub')
async def in_marsh(g):await prep_city(g);await marsh(g,'bridge');await asyncio.sleep(1)
ent('sub','青岚泽 下潜到水下',S,in_marsh,E("QL.jump('sub',QDeep.point(2));return 1"),MARSH%'G.ql.sub')
ent('youshan','第三章 幽都山',S,prep_city,E("Ridge.QL.enter('youshan');return 1"),RIDGE%'youshan')
ent('zhuolu','第四章 涿鹿之野',S,prep_city,E("Ridge.QL.enter('zhuolu');return 1"),RIDGE%'zhuolu')
for d,n in [('ruins','星陨遗迹'),('xiong','凶水泽'),('xuangong','黑水玄宫'),('liubo','流波海墟'),('tiangui','北极天柜')]:
    ent('five_'+d,'五人本 '+n,S,prep_open if d=='ruins' else prep_city,E("G=null;uiShow('');enterDungeon('%s');return 1"%d),DG%d)
    ent('ks_'+d,'秘境 '+n,S,prep_city,E("G=null;uiShow('');ksLaunch('%s',12,{aff:['taotie'],own:true,pre:true},null);return 1"%d),DG%d)
for d,n in [('youdu','幽都狱'),('tianqing','天倾墟'),('night','永夜王庭')]:
    ent('raid_'+d,'十人本 '+n,S,raidprep(d,False),E("return __hit('go')"),DG%d)
ent('arena','竞技场',S,prep_city,E("G=null;uiShow('');enterArena();return 1"),"(!!G&&G.kind==='arena'&&SCREEN==='play'&&!PAUSED)")
ent('bg','战场',S,prep_city,E("G=null;uiShow('');enterBg();return 1"),"(!!G&&G.kind==='bg'&&SCREEN==='play'&&!PAUSED)")
NET={'4g':(1250,50),'slow':(200,150),'wifi':(5000,20),'full':(0,0)}
async def entry(k,net='4g',shots=(),flap=None,miss=None,bad='err',cap=120,h=390,w=844,snd=True,**kw):
    """单独开一个干净浏览器，全速准备好，再把网调慢，触发入口计时"""
    e=ENT[k];g=await pboot(**e['char'],w=w,h=h,**kw)
    try:
        if e['prep']:await e['prep'](g)
        if snd:await g.ev("SAVE.set.snd=1;SND_ON=true;sndInit();1");await asyncio.sleep(1)
        for i in range(60):
            if g.srv.active==0:break
            await asyncio.sleep(.25)
        await asyncio.sleep(.5);s=g.srv;s.kb,s.lat=NET[net][0],NET[net][1]/1000;s.vt=0;s.flap=flap;s.t0=time.time();s.miss=miss or [];s.bad=bad;n=len(g.errors)
        r=await timeit(g,e['act'],e['ok'],cap,shots,'%s_%s'%(k,net));r['errors']=g.errors[n:];r['ext']=g.ext[:3];return r,g
    except BaseException:await bye(g);raise
