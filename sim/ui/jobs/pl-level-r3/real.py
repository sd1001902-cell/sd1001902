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
                b=await N.g.ev("(()=>{const b=HUD.trackBox&&HUD.trackBox[HUD.trackBox.length>1?1:0];if(!b)return null;const r=Array.isArray(b)?b:[b.x??b.x0,b.y??b.y0,b.w??(b.x1-b.x0),b.h??(b.y1-b.y0)];return [r[0]+r[2]/2,r[1]+r[3]/2,CSSH/LH]})()")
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
async def main():
    m,cls=sys.argv[1:3];sec=int(sys.argv[3]);real=int(sys.argv[4])
    if m=='new':
        g,N=await start();await newchar(N,cls,sys.argv[5] if len(sys.argv)>5 else 'seal')
        ps=await auto(N,sec,'new_'+cls,real=real)
    else:
        sv=loadsave(sys.argv[5]);g,N=await start()
        key=await g.ev("SAVE_KEY");await g.pg.evaluate("([k,v])=>localStorage.setItem(k,v)",[key,sv]);await g.open();await g.ev(TOUCH);N=NB(g);await N.init();await eyes(N);await N.go(1.5)
        await choose(N,'继续游戏',1.5)
        for i in range(8):
            st=(await N.st())[1]
            if st['scr']=='play' and st['kind']:break
            p=await pop(N);print('进门',st['scr'],p['text'][:160],[x[0] for x in p['btn']][:8])
            w=next((w for w in('选男性','继续','知道了','进入','收下') if any(w in x[0] for x in p['btn'])),None)
            if w:await choose(N,w,1)
            await asyncio.sleep(1);await N.go(1.5)
        for a,t in await newtexts(N):print('  ',a,t)
        ps=[await N.look(m+'_city',w=874)]
        print(await N.st());ps+=await auto(N,sec,m+'_'+cls,real=real)
    sheet(ps,'sheet_%s_%s'%(m,cls),3,640,q=76)
    for p in ps:
        try:os.remove(p)
        except OSError:pass
    for p in glob.glob(OUT+'/*.jsonl'):os.remove(p)
    await g.__aexit__(None,None,None)
asyncio.run(main())
