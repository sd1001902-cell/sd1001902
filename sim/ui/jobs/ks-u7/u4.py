from kh import *
S=sys.argv[1];ARG=sys.argv[2:]
def P(*a):print(J(list(a)),flush=True)
SET="const w=weekKey(Date.now());CH.keystone={dg:'%s',lv:%d,wk:w};CH.qd.q11=1;saveGame();"
FA="khFaults().map(r=>[r.where,r.n,r.at,r.boss,r.text.slice(0,300)])"
PG="[SCREEN,[...document.querySelectorAll('.on')].map(e=>e.id).join(','),(()=>{const e=[...document.querySelectorAll('#s-pop.on,#s-menu.on,#s-meet.on,#s-dg.on,.scr.on')][0];return e?e.innerText.replace(/\\s+/g,' ').slice(0,600):''})()]"
async def txtbtn(g,t,w=.8):
    r=await g.pg.evaluate("t=>{const a=[...document.querySelectorAll('button,[role=button],.cb,.spot,.tab')].filter(e=>e.offsetWidth&&!e.disabled&&e.innerText.includes(t));const e=a[a.length-1];if(!e)return null;const b=e.getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2,e.innerText.replace(/\\s+/g,' ').slice(0,50),a.length]}",t)
    if r:await g.tap(r[0],r[1]);await asyncio.sleep(w)
    return r
async def lt(g,x,y,w=.8):
    s=await g.ev("CSSH/LH");await g.tap(x*s,y*s);await asyncio.sleep(w)
async def words(g):      # 这一帧画布上写了哪些字、在哪
    await g.ev(E("if(!window.__o){window.__o=txt;txt=function(c,s,x,y,...a){if(window.__T){const m=c.getTransform();window.__T.push([String(s),x*1,y*1,a[2]||''])}return window.__o(c,s,x,y,...a)}}window.__T=[];return 1"));await asyncio.sleep(.6)
    return await g.ev("(()=>{const t=window.__T||[];window.__T=null;const m=new Map();for(const r of t)m.set(r[0]+'|'+Math.round(r[1])+'|'+Math.round(r[2]),r);return [...m.values()]})()") or []
async def main():
    g=await boot(ARG[2] if len(ARG)>2 else 'mage',0,'T3')
    try:
        if S=='npc':
            await g.ev(E(SET%('liubo',7)+"G=null;enterCity();return 1"));await wait(g,"SCREEN==='play'&&!!G&&khTownField(G)",25);await asyncio.sleep(1.2);W=await words(g);t=[w for w in W if w[0]=='副本'];P('副本字样',t[:3])
            for w in t[:1]:
                await lt(g,w[1],w[2]+28,3);P('点人',await g.ev(PG));await g.shot('n_npc1')
                if await g.ev("SCREEN")=='play':await asyncio.sleep(2);P('再等 2 秒',await g.ev(PG));await g.shot('n_npc1')
            P('点秘境',await txtbtn(g,'秘境'),await g.ev("[SCREEN,!!document.querySelector('.ks-frame')]"));await g.shot('n_npc2')
        if S=='leave':
            await g.ev(E(SET%(ARG[0],9)+"G=null;ksStart(null);return 1"));await wait(g,"!!G&&!!G.ks&&!khAtlas(G)?.loading?1:0",50);await asyncio.sleep(1)
            m=await g.ev("HUD.menu");P('没开打时有没有放弃键',await g.ev("[khCanRetreat(G),HUD.retreat]"));await lt(g,m['x']+m.get('w',30)/2 if 'w' in m else m['x'],m['y']+m.get('h',30)/2 if 'h' in m else m['y'],1);P('菜单',await g.ev(PG));await g.shot('l_%s_menu'%ARG[0])
            for t in ['回主城','回城','离开','退出']:
                r=await txtbtn(g,t,1)
                if r:break
            P('点',r,await g.ev(PG));await g.shot('l_%s_ask'%ARG[0]);r=None
            for t in ['放弃回城','确认','离开','回城','确定']:
                r=await txtbtn(g,t,4)
                if r:break
            P('确认',r,await g.ev("[SCREEN,!!(G&&khTownField(G)),CH.keystone,localStorage.getItem(KS_RUN)]"));await g.shot('l_%s_done'%ARG[0])
        if S=='early':
            for dg in KS5:
                await g.ev(E("G=null;uiShow('');ksLaunch('%s',10,{aff:['taotie','jiuying'],own:true,pre:true},null);return 1"%dg));await wait(g,"SCREEN==='play'&&!!G&&!!G.player&&G.units.length>1&&!khAtlas(G)?.loading?1:0",50);await asyncio.sleep(.6)
                await g.ev(E("const b=G.tw.packs[G.tw.bossGroups[15]].find(e=>e.kind==='boss');const a=khAtlas(G);G.party.forEach((u,i)=>{const [x,y]=twNear(G,...((p)=>[p[0]+i*20,p[1]+150])(plane(b)));const w=unproj(x,y);u.x=u.px=w.x;u.y=u.py=w.y});return 1"));await asyncio.sleep(1.2);await g.shot('y_%s_a'%dg)
                p=await g.ev(E("const e=G.tw.packs[G.tw.bossGroups[15]].find(e=>e.kind==='boss');const [x,y]=W2S(e.x,e.y);return [x,y-30,e.name,G.boss?.name,e.combat]"));await lt(g,p[0],p[1],.5);W=await words(g);P(dg,'点尾王',p,[w[0] for w in W if re.search('先|击败|无法|解|锁',w[0])],await g.ev("[...document.querySelectorAll('#toast,.toast,#toasts')].map(e=>e.innerText).join('|')"),await g.ev("G.pull"));await g.shot('y_%s_b'%dg)
        if S=='guide':
            for dg,z in [('xiong',7),('ruins',12)]:
                await g.ev(E("G=null;uiShow('');ksLaunch('%s',20,{aff:['bifang','kunhua'],own:true,pre:true},null);return 1"%dg));await wait(g,"SCREEN==='play'&&!!G&&!!G.player&&G.units.length>1&&!khAtlas(G)?.loading?1:0",50);await asyncio.sleep(.6)
                await g.ev(E("const b=G.tw.packs[G.tw.bossGroups[%d]].find(e=>e.kind==='boss');G.party.forEach((u,i)=>{const [x,y]=twNear(G,...((p)=>[p[0]+i*20,p[1]+190])(plane(b)));const w=unproj(x,y);u.x=u.px=w.x;u.y=u.py=w.y});return 1"%z));await asyncio.sleep(1.2)
                await g.ev(E("const b=G.tw.packs[G.tw.bossGroups[%d]].find(e=>e.kind==='boss');G.player.target=b.id;return 1"%z));await asyncio.sleep(.5);W=await words(g);t=[w for w in W if '攻略' in w[0] or '说明' in w[0]];P('屏幕上的攻略键',t[:4]);b=await g.ev("Object.keys(HUD).filter(k=>/guide|tac|tip|book/i.test(k))");P(b);P('攻略内容',await g.ev("khMapFiveGuide(G,'%s').extra"%{'xiong':'bifang','ruins':'tusk'}[dg]));await g.shot('g_%s'%dg)
        P('err',g.errors[:5],await g.ev(FA))
    finally:await bye(g)
KS5=['ruins','xiong','xuangong','liubo','tiangui']
asyncio.run(main())
