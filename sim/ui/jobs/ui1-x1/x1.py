# 补测一：x1.py 段 [宽 高 内核]
from u import *
SEG=sys.argv[1];W=int(sys.argv[2]) if len(sys.argv)>2 else 844;H=int(sys.argv[3]) if len(sys.argv)>3 else 390;ENG=sys.argv[4] if len(sys.argv)>4 else 'chrome'
RES=[];T0=time.time()
async def pop(g):return await g.pg.evaluate("()=>{const e=document.querySelector('#s-pop.on');return e?[(document.querySelector('#ptitle')||{}).innerText,(document.querySelector('#pbody')||{}).innerText.replace(/\\s+/g,' ').slice(0,150),[...document.querySelectorAll('#pbtns button')].map(b=>b.innerText+(b.className=='big'?'★':''))]:null}")
async def P(g,name):
    await asyncio.sleep(.25);A=await aud(g,name);pa(A);RES.append(A)
Q11="(()=>{CH.qd=CH.qd||{};CH.qd.q11=1;saveGame();return 1})()"
async def x_title(g):      # 选角色页名字露出多少
    for i,(c,l,f,s,n) in enumerate([('warrior',1,'star','female','阿烈'),('priest',12,'seal','male','长名字六个')]):await g.char(c,0,'T0',l,f,s,n)
    await g.ev("CH=null;SEL=0;toTitle()");await asyncio.sleep(1);await g.shot('title_%s_%d'%(ENG,W))
    print(ENG,W,H,'名字行 [可见高,应有高]',await g.pg.evaluate("()=>[...document.querySelectorAll('#slots .cn')].map(e=>[e.textContent,e.clientHeight,e.scrollHeight,getComputedStyle(e).fontFamily.slice(0,30)])"),'卡片',await g.pg.evaluate("()=>{const r=document.querySelector('#slots .card').getBoundingClientRect();return [r.width|0,r.height|0]}"))
    # 试一下改法：不许压扁
    await g.pg.add_style_tag(content='#slots .cn{flex-shrink:0}');await asyncio.sleep(.3);await g.shot('title_%s_%d_fix'%(ENG,W));print('  加 flex-shrink:0 后',await g.pg.evaluate("()=>[...document.querySelectorAll('#slots .cn')].map(e=>[e.clientHeight,e.scrollHeight])"))
async def x_field(g):
    await south(g,'waste');await asyncio.sleep(1)
    await g.ev("openMenu('set')");await P(g,'field_set')
    for k in ['standard','close','wide']:
        await click(g,'[data-kh-view=%s]'%k,wait=.2);await click(g,'#mx',wait=1.2);await g.shot('view_'+k);print('视角',k,await g.ev("[+VIEW.z.toFixed(3),khSampleChoice(G)]"));await g.ev("openMenu('set')");await asyncio.sleep(.2)
    for k in range(3):
        await click(g,'#slow',wait=.2);t=await g.pg.evaluate("()=>document.querySelector('#slow').innerText");await click(g,'#mx',wait=.8);await g.shot('q_%d'%k);print('画质',t);await g.ev("openMenu('set')");await asyncio.sleep(.2)
    # 刷新以后还在不在
    await click(g,'[data-kh-view=wide]',wait=.2);await click(g,'#khAimSet',wait=.2);await click(g,'#ssnd',wait=.2);a=await g.pg.evaluate("()=>[...document.querySelectorAll('#mbody button')].map(e=>e.innerText+(e.getAttribute('aria-pressed')=='true'?'✓':''))")
    await g.ev("(()=>{saveGame();return 1})()");await g.pg.reload();await g.pg.wait_for_function('!!window.__ev',timeout=60000);await asyncio.sleep(1.5);await click(g,'#khGo',wait=3);await wait(g,"SCREEN==='play'||SCREEN==='pop'?1:0",20);print('刷新后续玩',await scr(g),await pop(g),await g.ev("G&&(G.pine?G.pine.zone:G.zone&&G.zone.id)"))
    await g.ev("openMenu('set')");await asyncio.sleep(.3);b=await g.pg.evaluate("()=>[...document.querySelectorAll('#mbody button')].map(e=>e.innerText+(e.getAttribute('aria-pressed')=='true'?'✓':''))");print('刷新前',a);print('刷新后',b)
async def x_gal(g):      # 弹窗大全：按钮左右、点外面、返回键
    async def outside(n):
        s0=[await scr(g),(await pop(g) or [''])[0]];await g.tap(6,H/2);await asyncio.sleep(.35);s1=[await scr(g),(await pop(g) or [''])[0]];print('   点外面',n,'没关' if s0==s1 else '变成 '+J(s1))
    await g.ev(Q11);await five(g,'ruins');await asyncio.sleep(1);p=await pop(g);print('进本先弹',p)
    if p:await click(g,'#pbtns button',i=0);await asyncio.sleep(.4)
    # 拉一组怪再点退出
    await g.ev("(()=>{G.pull=1;G.cleared=0;khRetreatPrompt(false);return SCREEN})()");await asyncio.sleep(.3);print('撤退',await pop(g));await P(g,'g_retreat');await outside('撤退');await click(g,'#pbtns button',i=0)
    await g.ev("(()=>{PAUSED=false;uiShow('');khRetreatPrompt(true);return SCREEN})()");await asyncio.sleep(.3);print('撤退重来',await pop(g));await P(g,'g_retreat2');await g.ev("(()=>{PAUSED=false;uiShow('');return 1})()")
    await g.ev("(()=>{khAskExit();return 1})()");await asyncio.sleep(.3);print('离开副本',await pop(g));await P(g,'g_exit');await outside('离开副本');await g.ev("(()=>{PAUSED=false;uiShow('');return 1})()")
    await arena(g);await asyncio.sleep(.8);await g.ev("(()=>{khAskExit();return 1})()");await asyncio.sleep(.3);print('竞技场退出',await pop(g));await P(g,'g_arena')
    await bg(g);await asyncio.sleep(.8);await g.ev("(()=>{khAskExit();return 1})()");await asyncio.sleep(.3);print('战场退出',await pop(g));await P(g,'g_bg')
    await g.char('mage',0,'T3',40);await g.ev(Q11);await city(g);await asyncio.sleep(.6)
    for n,op in (('菜单',"openMenu('char')"),('配乐',"(()=>{openMenu('set');khMixPanel();return 1})()"),('详细属性',"(()=>{openMenu('char');popup('详细属性',khStatSheet(CH),[{t:'返回',fn:khFitBack}]);return 1})()"),('换装方案',"khFitChooser()"),('区域地图',"Journey.localMap()"),('世界地图',"WorldAtlas.open()"),('军需官',"Capital.service('market')"),('副本',"Capital.service('dungeon')"),('集合石',"openMeetStone(null,()=>enterCity())"),('兑换码',"(()=>{openMenu('set');khGiftDialog();return 1})()")):
        await g.ev("(()=>{if(SCREEN==='region')RegionAtlas.close();if(SCREEN==='world')WorldAtlas.close();uiShow('');PAUSED=false;return 1})()");await g.ev(op);await asyncio.sleep(.7);await outside(n);await g.shot('o_'+n)
        c=await g.pg.evaluate("()=>{const r=[...document.querySelectorAll('.scr.on')].pop();if(!r)return null;return [...r.querySelectorAll('button')].filter(e=>e.getBoundingClientRect().width>1&&(/^(×|✕|返回|关闭|离开|‹|知道了|取消)/.test((e.innerText||'').trim())||/关闭|返回/.test(e.getAttribute('aria-label')||''))).map(e=>{const b=e.getBoundingClientRect();return [(e.innerText||e.getAttribute('aria-label')).trim().slice(0,8),Math.round(b.x),Math.round(b.y),Math.round(b.width),Math.round(b.height)]})}");print('      关闭键',c)
    print('重置团本进度',await g.ev("typeof khGiftReset"))
async def x_num(g):      # 大数字、长名字
    await g.char('paladin',0,'T3',39,'star','female','威武霸气将军');await g.ev(Q11);await g.ev("(()=>{CH.gold=123456789;CH.pot=20;CH.xp=xpNeed(39)-1;CH.khRest=99999999;return 1})()");await city(g);await asyncio.sleep(2.5);await P(g,'num_city')
    for t in ('char','bag','quest'):await g.ev("openMenu('%s')"%t);await P(g,'num_'+t)
    await g.ev("closeMenu()");await g.ev("(()=>{CH=null;G=null;SEL=1;toTitle();return 1})()");await asyncio.sleep(.6);await g.ev("khPortalHome()");await P(g,'num_home')
async def x_perf(g):
    await g.ev(E("const ch=CH;"+RICH+"return 1"));await city(g);await asyncio.sleep(1)
    for t in ('char','bag','skill','tal','quest','set'):
        r=[]
        for k in range(6):
            r.append(await g.ev("(()=>{const t=performance.now();openMenu('%s');document.body.offsetHeight;return +(performance.now()-t).toFixed(1)})()"%t));await asyncio.sleep(.05);await g.ev("closeMenu()");await asyncio.sleep(.03)
        print('打开',t,'毫秒',r)
    n0=await g.pg.evaluate("()=>[document.querySelectorAll('*').length,performance.memory?Math.round(performance.memory.usedJSHeapSize/1e6):0]")
    for k in range(120):
        await g.ev("(()=>{openMenu('%s');closeMenu();return 1})()"%random.choice(['char','bag','skill','tal','quest','set']))
    await asyncio.sleep(1);n1=await g.pg.evaluate("()=>[document.querySelectorAll('*').length,performance.memory?Math.round(performance.memory.usedJSHeapSize/1e6):0]");print('开关 120 次 节点/内存',n0,'→',n1)
async def x_flow(g):
    # 首页→继续→城；连点；选角色→返回；切阵营
    await g.char('warrior',1,'T1',33,'star','female','阿烈');await g.ev("(()=>{G=null;CH=null;khPortalHome();return 1})()");await asyncio.sleep(.5)
    print('首页',await g.pg.evaluate("()=>[...document.querySelectorAll('#s-home button')].filter(e=>e.getBoundingClientRect().width>1).map(e=>e.innerText)"),await g.pg.evaluate("()=>document.querySelector('#khWho').innerText"))
    b=await g.pg.evaluate("()=>{const r=document.querySelector('#khGo').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}")
    for k in range(3):await g.tap(*b);await asyncio.sleep(.06)
    t=time.time();r=await wait(g,"SCREEN==='play'||SCREEN==='pop'?SCREEN:0",20,.1);print('连点继续游戏三下 →',r,'%.1f 秒'%(time.time()-t),await g.ev("[CH&&CH.name,G&&G.pine&&G.pine.zone]"),await pop(g));await asyncio.sleep(1);await g.shot('flow_go')
    await g.ev("openMenu('set')");await click(g,'#sswitch',wait=.8);print('换角色 →',await scr(g),await g.ev("[SEL,SAVE.cur]"));await click(g,'#slots .card',i=0,wait=.4);print('点第一张',await g.ev("[SEL,SAVE.chars[SEL].name]"));await click(g,'#tgo',wait=2.5);print('进入 →',await scr(g),await g.ev("[CH&&CH.name,G&&G.pine&&G.pine.zone]"),await pop(g))
    await g.ev("openMenu('set')");await click(g,'#khSaveMenu',wait=.8);print('存档与换机 →',await scr(g));await click(g,'#khExit',wait=.6);print('  返回 →',await scr(g),'（从游戏里进来的，返回到了哪）')
    await click(g,'#khGo',wait=2.5);print('再继续 →',await scr(g),await g.ev("[CH&&CH.name,G&&G.pine&&G.pine.zone]"))
    # 同一张卡再点一次会不会直接进
    await g.ev("(()=>{saveGame();toTitle();return 1})()");await asyncio.sleep(.6);await click(g,'#slots .card',i=1,wait=.3);await click(g,'#slots .card',i=1,wait=.6);print('同一张卡点两下 →',await scr(g));await click(g,'#khMain',wait=.5);print('返回首页 →',await scr(g));await click(g,'#khSelect',wait=.6);print('选择角色 →',await scr(g));await click(g,'#khVaultTab',wait=.6);print('存档与换机 →',await scr(g));await click(g,'#khExit',wait=.6);print('  返回首页键 →',await scr(g))
    # 建角色页改名字后换职业，名字还在不在
    await g.ev("(()=>{SEL=99;openCreate();return 1})()");await asyncio.sleep(.3);await g.pg.fill('#cname','我的名字');await click(g,'#ccls .opt',i=2,wait=.3);print('改名后换职业，名字',await g.pg.evaluate("()=>document.querySelector('#cname').value"));await click(g,'#cback',wait=.5);await g.ev("openCreate()");await asyncio.sleep(.3);print('返回再进，名字',await g.pg.evaluate("()=>document.querySelector('#cname').value"),await g.ev('JSON.stringify(NEW)'))
    nm=set()
    for k in range(40):
        await g.pg.evaluate("()=>document.querySelector('#crand').click()");nm.add(await g.pg.evaluate("()=>document.querySelector('#cname').value"))
    print('换一个 40 次出现',len(nm),'种')
async def main():
    g=await boot('mage',0,'T3',40,w=W,h=H,engine=ENG,safe=W in (844,932));print('开好',round(time.time()-T0,1),'秒',W,H,ENG,SEG)
    try:await globals()['x_'+SEG](g)
    except Exception:
        import traceback;traceback.print_exc();await g.shot('zz_err')
    await errs(g,SEG);json.dump(RES,open(os.path.join(OUT,'res_%s_%d_%s.json'%(SEG,W,ENG)),'w'),ensure_ascii=False);print('用时',round(time.time()-T0));await bye(g)
asyncio.run(main())
