# 真浏览器里当新玩家：全自动 + 该点的地方用手点。记下屏幕上每句新字、每个弹窗、每次升级的画面
import sys,os,json,time,asyncio,re
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from kh import *
import nb
from nb import *
nb.ND=OUT;os.makedirs(OUT+'/save',exist_ok=True)
SEEN=set()
def _n(t):return re.sub(r'[\d,.]+','#',t)
async def newtexts(N):
    r=await texts(N);out=[]
    for a,d,t in r[0]+r[1]:
        k=_n(t)
        if k in SEEN or ('：' in t and len(t)>8) or '· AI' in t:continue
        SEEN.add(k);out.append((a,t))
    return out
BIG=['接下','交任务','出发','继续','知道了','进入','全部收下','再打一趟','领取','确定','好']
async def auto(N,sec,tag='au',picks=(),real=1000,shots=40,stuck=10,pe=45,bag=True):
    t0=await N.t();lv=None;T=time.time();n=0;k=0;px=None;still=0;ps=[];seen=set()
    async def cap(nm):
        nonlocal k
        if k<shots:
            k+=1;ps.append(await N.look('%s_%02d_%s'%(tag,k,nm),w=874,q=78))
    while await N.t()-t0<sec and time.time()-T<real:
        s=(await N.st())[1]
        if s['scr']!='play':
            p=await pop(N);b=[x[0] for x in p['btn']];key=_n(p['text'][:24])
            if key not in seen:
                seen.add(key);print(round(await N.t()),'弹窗['+str(s['scr'])+']',p['text'][:330],b[:14],flush=True);await cap('pop')
            w=next((w for w in list(picks)+BIG if any(w in x for x in b)),b[-1] if b else None)
            if w:await choose(N,w,.5);n+=1
            else:await N.go(1);n+=1
            if n>40:print('卡在弹窗',p['text'][:200],b);await N.g.ev("uiShow(''),PAUSED=false,1");n=0
            continue
        n=0
        if s['lv']!=lv:
            lv=s['lv'];print(round(await N.t()),'== 等级',lv,'金',s['gold'],s['zone'],'报错',s['f'],flush=True);await N.go(.7);await cap('lv%s'%lv)
            if bag:await N.g.ev("(()=>{let n=0;for(const j of botTrees(CH.cls,CH.cls==='warrior'?1:0))for(const t of TREE[CH.cls][j].t)for(let i=0;i<t.max;i++)if(talAdd(CH,t.id))n++;else break;if(CH.lv>=6&&!khSpec(CH))khMainSet(CH,CH.cls==='warrior'?1:0);equipBest(CH);eachSkillBar(CH,lvLearn);syncHero();G.pine?.fight?.stats?.();return n})()")
        await N.go(2,pe)
        for a,t in await newtexts(N):print('  ',a,t,flush=True)
        q=await N.g.ev("[G&&G.player.x,G&&G.player.y,G?khMode(G):-1,G&&G.units.some(e=>e.team===1&&e.alive&&e.combat)?1:0,(KhPosts.here()?KhPosts.view(KhPosts.here().chap,CH).phase:'')]")
        if isinstance(q,list):
            if px and abs(q[0]-px[0])+abs(q[1]-px[1])<12 and not q[3]:still+=2
            else:still=0
            px=q
            if q[2]!=2 and s['kind'] in('field','dungeon'):await N.g.ev("khSetMode(2),1")
            if still>=stuck:
                print('   --',round(await N.t()),'站住不动',still,'秒，点右上角任务',q[4],flush=True);still=0
                b=await N.g.ev("(()=>{const L=HUD.trackBox;if(!L||!L.length)return null;const b=L[L.length>1?1:0];return [Math.min(LW-SAFE.r-6,b.x+26),(b.y0+b.y1)/2,CSSH/LH]})()")
                if isinstance(b,list) and all(isinstance(v,(int,float)) for v in b):await N.tap(b[0]*b[2],b[1]*b[2],after=.5)
                else:await N.g.ev("KhPosts.here()?.go(),1")
    print(await N.st(),'真实用时',round(time.time()-T));print('报错',N.g.errors[:3],await N.g.pg.evaluate("__vc.err.slice(0,3)"));return ps
async def start(w=874,h=402,ls=None,safe=True):
    g=Game(w=w,h=h,dpr=1.25,safe=safe,init=VC);await g.__aenter__();await g.open();await g.ev(TOUCH)
    if ls:
        await g.pg.evaluate("d=>{for(const k in d)localStorage.setItem(k,d[k])}",ls);await g.open();await g.ev(TOUCH)
    N=NB(g);await N.init();await eyes(N);await N.go(1.5);return g,N
async def newchar(N,cls,fac='seal'):
    X={'warrior':95,'paladin':168,'hunter':240,'rogue':312,'priest':385,'mage':457,'warlock':530}
    await choose(N,'开始游戏',1.2);await N.tap(185 if fac=='seal' else 440,72);await N.tap(X[cls],314);await N.go(.3);await N.tap(731,364);await asyncio.sleep(1.5);await N.go(3)
def loadsave(name):
    d=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),name)));return d['save']

async def load(name):
    sv=loadsave(name);g,N=await start()
    key=await g.ev("SAVE_KEY");await g.pg.evaluate("([k,v])=>localStorage.setItem(k,v)",[key,sv]);await g.open();await g.ev(TOUCH);N=NB(g);await N.init();await eyes(N);await N.go(1.5)
    await choose(N,'继续游戏',1.5)
    for i in range(8):
        st=(await N.st())[1]
        if st['scr']=='play' and st['kind']:break
        p=await pop(N);w=next((w for w in('选男性','继续','知道了','收下') if any(w in x[0] for x in p['btn'])),None)
        if w:await choose(N,w,1)
        await asyncio.sleep(1);await N.go(1.5)
    await newtexts(N);return g,N
async def main():
    sc,src=sys.argv[1:3];g,N=await load(src);ps=[];ix=0
    async def cap(nm,note=''):
        nonlocal ix
        ix+=1;ps.append(await N.look('%s_%02d_%s'%(sc,ix,nm),w=874,q=80));print('【%02d %s】'%(ix,nm),note,[t for a,t in await newtexts(N)][:40],flush=True)
    async def track():return await g.ev("HUD.track&&HUD.track.map(r=>r.txt)")
    async def taptrack():
        b=await g.ev("(()=>{const L=HUD.trackBox;if(!L||!L.length)return null;const b=L[L.length>1?1:0];return [Math.min(LW-SAFE.r-6,b.x+26),(b.y0+b.y1)/2,CSSH/LH]})()")
        if isinstance(b,list):await N.tap(b[0]*b[2],b[1]*b[2],after=.6)
        return b
    async def but(k):
        b=await g.ev("(()=>{const b=HUD.%s;return b?[b.x,b.y,CSSH/LH]:null})()"%k)
        if isinstance(b,list) and b[0] is not None:await N.tap(b[0]*b[2],b[1]*b[2],after=.6);return True
        print('没有按键',k);return False
    async def warp(z):
        r=await g.ev(E("window.__w=0;Promise.resolve(Journey.warp('%s')).then(x=>window.__w=x?1:2);return 1"%z))
        for i in range(60):
            await asyncio.sleep(.3);await N.go(.3)
            if await g.ev("window.__w"):break
        await asyncio.sleep(1);await N.go(2);print('到',z,await g.ev("window.__w"),await track())
    if sc=='city40':
        await cap('city');print(await track())
        await but('menu');await cap('menu');await choose(N,'任务',.6);p=await pop(N);print('任务页',p['text'][:500]);await cap('quest')
        await choose(N,'×',.6);await taptrack();await N.go(1);p=await pop(N);print('点任务栏后',(await N.st())[1]['scr'],p['text'][:400],[b[0] for b in p['btn']][:30]);await cap('track')
        for z in('waste','marsh','youshan','zhuolu'):
            await g.ev("uiShow(''),PAUSED=false,1");await warp(z);await cap(z);await taptrack();await N.go(1.5);p=await pop(N);print(z,'点任务栏后',(await N.st())[1],p['text'][:200]);await cap(z+'_tap')
            await g.ev("uiShow(''),PAUSED=false,1");await but('map');await N.go(1);p=await pop(N);print(z,'地图',p['text'][:700]);await cap(z+'_map')
    if sc=='ride20':
        await warp('youshan');await cap('arrive')
        await N.tap(300,120,after=.3);await N.go(1.5);await cap('tapwalk',await g.ev("[G.player.x|0,G.player.y|0]"))
        await but('mount');await N.go(1.5);p=await pop(N);print('坐骑',(await N.st())[1]['scr'],p['text'][:300],[b[0] for b in p['btn']][:12]);await cap('mount')
        w=next((w for w in('领取','骑乘','×') if any(w in x[0] for x in p['btn'])),None)
        if w:await choose(N,w,1);await cap('mount2')
        await g.ev("uiShow(''),PAUSED=false,1")
        await but('menu');await choose(N,'任务',.6);p=await pop(N);print('任务页',p['text'][:600],[b[0] for b in p['btn']]);await cap('quest')
        await choose(N,'滑翔',1);p=await pop(N);print('滑翔页',p['text'][:600],[b[0] for b in p['btn']]);await cap('flypage')
        await choose(N,'去起飞台',1)
        for i in range(25):
            await N.go(3)
            if await g.ev("HUD.ctxOn?HUD.ctxOn.s:''"):break
        await cap('pad',[await N.t(),await g.ev("HUD.ctxOn?HUD.ctxOn.s:''")])
        await g.ev("HUD.ctxOn&&HUD.ctxOn.fn(),1");await N.go(3);await cap('fly');await N.walk(90,3);await cap('fly2');await N.go(1)
        p=await g.ev("HUD.ctxOn?HUD.ctxOn.s:''");print('空中按键',p)
    if sc=='gather10':
        await warp('marsh');await cap('arrive',await track())
        r=await g.ev("(()=>{const m=khEco.get('gather');return Object.keys(m).slice(0,60)})()");print(r)
        await but('map');await N.go(1);p=await pop(N);print('地图',p['text'][:900],[b[0] for b in p['btn']][:40]);await cap('map')
        await g.ev("uiShow(''),PAUSED=false,1")
        await taptrack();await N.go(6);await cap('walk')
        ps+=await auto(N,420,'g10',real=150,shots=10)
    if sc=='fight20':
        # 手动打法：走近怪、骑着马开打、脱战自动上马
        await warp('youshan');await g.ev("khMountGrant(CH,'horse',{source:'驿站'}),khSaveRide(G,'horse'),1");await N.go(2);await cap('riding',await g.ev("[G.khRide,CH.khMounted]"))
        await taptrack();await N.go(2);await cap('accept');p=await pop(N)
        if any('接下' in b[0] for b in p['btn']):await choose(N,'接下',1)
        for i in range(14):
            await N.go(2);q=await g.ev("[G.khRide,G.player.combat?1:0,G.units.filter(e=>e.team===1&&e.alive&&e.combat).length,G.player.hp/G.player.hpMax,khMode(G)]")
            if i%3==0:await cap('go%d'%i,q)
            if (await N.st())[1]['scr']!='play':break
    print(await N.st(),'报错',g.errors[:3],await g.pg.evaluate("__vc.err.slice(0,3)"))
    sheet(ps,'sheet_'+sc,3,640,q=78)
    for p in ps:
        try:os.remove(p)
        except OSError:pass
    for p in glob.glob(OUT+'/*.jsonl'):os.remove(p)
    await g.__aexit__(None,None,None)
asyncio.run(main())
