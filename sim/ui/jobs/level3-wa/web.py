# 真浏览器：从首页真点建号，加速玩到满级再进第一个团本。每升一级、每换一张图、每个里程碑都真画、截图。
# 参数一：剧本 JSON（cls fac sex tree side dgs goal …）；参数二（可省）：接着玩的角色文件
import sys
from kh import *
HERE=os.path.dirname(os.path.abspath(__file__));BR=open(HERE+'/brain.js',encoding='utf8').read()
async def newchar(g,fac,sex,cls,name,P):
    async def tap(sel):
        await asyncio.sleep(.2);r=await g.ev(E("const b=document.querySelector(%s);if(!b)return null;const r=b.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]"%J(sel)))
        if not r or isinstance(r,dict):print('没找到',sel,r);return
        await g.tap(r[0],r[1]);await asyncio.sleep(.25)
    await P('00_首页');await tap('#khGo');await P('01_开始游戏')
    if await g.ev("SCREEN")=='title':await tap('#tgo')
    await tap('#cfac [data-k="%s"]'%fac);await tap('#csex [data-k="%s"]'%sex);await tap('#ccls [data-k="%s"]'%cls)
    await g.ev(E("document.querySelector('#cname').value=%s;return 1"%J(name)));await P('02_建角色');await tap('#cok')
async def main():
    a=json.loads(sys.argv[1]);t0=time.time();shots=[];a.setdefault('shots',1)
    kw={k:a.pop(k) for k in ('w','h','engine') if k in a}
    g=await boot(char=False,quiet=False,**kw)
    async def P(n,q=78):
        shots.append(n);await g.shot(n,q=q)
    try:
        await g.ev("(SND_ON=false,SAVE.set.snd=0,SAVE.set.quality=1,1)")
        ch=None
        if len(sys.argv)>2:
            ch=json.load(open(HERE+'/'+sys.argv[2],encoding='utf8'));ch=ch.get('ch',ch)
            await g.ev(E("const c=%s;addChar(c);CH=c;saveGame();enterCity();uiShow('');return 1"%J(ch)))
        else:
            await newchar(g,a['fac'],a.get('sex','male'),a['cls'],'阿远',P)
        r=await wait(g,"!!G&&!!G.pine",60);await asyncio.sleep(1.5);print('进图',r,await g.ev("[SCREEN,CH&&CH.name,G&&G.pine&&G.pine.zone]"));await P('03_进图第一眼')
        await g.ev(CLOCK);await g.ev(TOUCH)
        print('装上',await g.ev(BR+';1'))
        await g.ev("(window.__done=null,window.__want=null,BR.play(%s,1).then(r=>{window.__done=r},e=>{window.__done={fail:String(e&&e.stack||e)}}),1)"%J(a))
        last=time.time();seen=0
        while True:
            w=await g.pg.evaluate("()=>window.__want||''")
            if w:
                seen+=1
                try:
                    if w.startswith('ui:'):      # 顺便看菜单页
                        for tab in w[3:].split(','):
                            await g.ev("(openMenu('%s'),1)"%tab);await asyncio.sleep(.35);await P('%03d_菜单_%s'%(seen,tab));await g.ev("(closeMenu(),1)")
                    else:
                        s=await g.ev("BR.paint(24)");await P('%03d_%s'%(seen,w))
                        lv=re.match(r'lv(\d+)',w)
                        if lv and int(lv[1]) in (2,6,10,20,30,40):
                            for tab in ('char','tal','quest'):
                                await g.ev("(openMenu('%s'),1)"%tab);await asyncio.sleep(.4);await P('%03d_%s_%s'%(seen,w,tab));await g.ev("(closeMenu(),1)")
                except Exception as e:print('截图出错',w,repr(e)[:200])
                await g.pg.evaluate("()=>{window.__want=null}");last=time.time()
            if await g.pg.evaluate("()=>!!window.__done"):break
            if time.time()-t0>a.get('wall',1380):print('时间到');await g.ev("BR.stop()");await asyncio.sleep(3);break
            await asyncio.sleep(.03 if w else .12)
        R=await g.pg.evaluate("()=>JSON.stringify(window.__done||window.BR.R)");R=json.loads(R)
        json.dump(R,open(OUT+'/r.json','w'),ensure_ascii=False)
        print('结果',R.get('fail'),'游戏秒',R.get('sec'),'等级',(R.get('end') or {}).get('lv'),'真实秒',round(time.time()-t0))
        await g.ev("(uiShow(SCREEN==='play'?'':SCREEN),1)");await g.ev("BR.paint(10)");await P('999_最后')
        if (R.get('end') or {}).get('lv',0)>=40:await endgame(g,P)
        if a.get('raid') and (R.get('end') or {}).get('lv',0)>=40:await firstraid(g,P)
        print('报错',len(g.errors));[print(e[:600]) for e in g.errors[:20]]
        bad=[r for r in g.reqs if r[2] in(404,-1)];print('没下到的文件',len(bad),bad[:10]);print('外站',[r[0] for r in g.reqs if r[0].startswith('外站')][:5])
    finally:await bye(g)
    # 拼图：六张一排
    for i in range(0,len(shots),12):sheet(shots[i:i+12],'拼_%02d'%(i//12),3,620,q=74)
async def endgame(g,P):
    """刚满级回主城，看玩家能不能看懂接下来干什么"""
    try:
        await g.ev("BR.lights(true)");await g.ev("(uiShow(''),Journey.home(),1)");await asyncio.sleep(1);await g.ev("BR.paint(30)");await P('E1_满级回主城')
        await g.ev("(openMenu('quest'),1)");await asyncio.sleep(.5);await P('E2_满级任务页');await g.ev("(closeMenu(),1)")
        await g.ev("(openMenu('char'),1)");await asyncio.sleep(.5);await P('E3_满级角色页');await g.ev("(closeMenu(),1)")
        for nm,cmd in (('E4_副本页',"Capital.service('dungeon')"),('E5_集合石',"document.querySelector('#cbar [data-k=\"stone\"]').onclick()")):
            r=await g.ev("("+cmd+",SCREEN)");await asyncio.sleep(1);await P(nm);print(nm,r)
            await g.ev("(G=null,enterCity(),1)");await asyncio.sleep(1.2);await g.ev("BR.paint(5)")
        r=await g.ev("(ksPanel(()=>{enterCity()}),SCREEN)");await asyncio.sleep(1);await P('E6_秘境碑');print('秘境碑',r);await g.ev("(G=null,enterCity(),1)");await asyncio.sleep(1)
    except Exception as e:print('满级界面出错',repr(e)[:400])
RAID=r"""(()=>{window.RD={n:0,ev:[],say:[],pops:[]};const D=(g)=>{const p=g.player,b=g.boss;if(!p.alive)return;
 if(b&&b.combat&&b.alive){if(typeof dutyHold==='function'&&['wolf','stone'].includes(g.night?.cast?.kind))dutyHold(p);botAI(g,p,TICK);if(!(p.cds[p.sk[SK_SLOTS]]>0))g.input.press.push(SK_SLOTS);g.input.mx=p.mx;g.input.my=p.my}else if(g.units.some(e=>e.team===1&&e.alive&&e.combat)){botAI(g,p,TICK);g.input.mx=p.mx;g.input.my=p.my}else{g.input.mx=g.input.my=0}};
 RD.run=(sec,until)=>{const lim=sec*10;for(let i=0;i<lim;i++){if(!G||SCREEN!=='play')return SCREEN;D(G);BR.fr();if(until&&until(G))return 'ok'}return 'time'};return 1})()"""
async def firstraid(g,P):
    """第一个团本：主城副本接待 → 集合石一个个挑人 → 幽都狱，走到第一个王，打一次"""
    try:
        await g.ev("BR.lights(true)");await g.ev(RAID)
        r=await raid(g,'youdu',False);print('进团本',r,await g.ev("[SCREEN,G&&G.dgId,G&&G.party.map(u=>u.cls+(u.il||''))]"));await g.ev("BR.paint(30)");await P('R0_幽都狱门口')
        for k in range(4):
            s=await g.ev("SCREEN")
            if s=='play':break
            await P('R0b_弹窗%d'%k);await g.ev("BR.popAnswer?.()")
        await g.ev("(BR.lights(false),1)")
        # 直接挪到首王门前开打（路上的小怪由 raid 那一路测）
        await g.ev(E("const b=G.bossU[0];for(const u of G.units)if(u.team===1&&u.kind!=='boss'&&len2(u.x-b.x,u.y-b.y)>0)u.alive=false;G.party.forEach((u,i)=>{u.x=u.px=b.x+(i%5-2)*60;u.y=u.py=b.y+260+Math.floor(i/5)*45});G.region=G.map.regions.find(r=>r.id===b.arena.reg)||G.region;G.player.target=b.id;G.input.pull=1;khSetMode(1);return 1"))
        print('开打',await g.ev("RD.run(12)"));await g.ev("BR.paint(20)");await P('R1_首王开打')
        r=await g.ev("RD.run(420,g=>!g.boss?.alive||g.state!=='play')");await g.ev("BR.paint(20)");await P('R2_首王结束');print('首王',r,await g.ev("[SCREEN,G&&G.state,G&&G.boss&&G.boss.mob,G&&G.boss&&Math.round(G.boss.hp/G.boss.hpMax*100)]"))
        await g.ev("RD.run(6)");await g.ev("BR.paint(8)");await P('R3_掷点')
    except Exception as e:print('团本出错',repr(e)[:500])
asyncio.run(main())
