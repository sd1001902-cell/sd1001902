# 操作测试二：设置、技能页拖动、天赋、背包、竖屏、滚动
from u import *
SEG=sys.argv[1];W=int(sys.argv[2]) if len(sys.argv)>2 else 844;H=int(sys.argv[3]) if len(sys.argv)>3 else 390;ENG=sys.argv[4] if len(sys.argv)>4 else 'chrome'
def ck(name,ok,info=''):print(('对  ' if ok else '错  ')+name+('　'+(info if isinstance(info,str) else J(info)) if info!='' else ''))
async def pop(g):return await g.pg.evaluate("()=>{const e=document.querySelector('#s-pop.on');return e?[(document.querySelector('#ptitle')||{}).innerText,(document.querySelector('#pbody')||{}).innerText.slice(0,160),[...document.querySelectorAll('#pbtns button')].map(b=>b.innerText)]:null}")
async def rect(g,sel,i=0):return await g.pg.evaluate("([s,i])=>{const e=[...document.querySelectorAll(s)].filter(e=>e.getBoundingClientRect().width>1)[i];if(!e)return null;const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,r.width,r.height]}",[sel,i])
async def toastt(g):return await g.pg.evaluate("()=>{const e=document.querySelector('#khToast');return e.classList.contains('visible')?e.textContent:''}")
async def txt(g,sel,i=0):return await g.pg.evaluate("([s,i])=>{const e=document.querySelectorAll(s)[i];return e?e.innerText.trim():null}",[sel,i])
async def o_set(g):
    await city(g);await g.ev("openMenu('set')");await asyncio.sleep(.4)
    for sel,ex in (('#ssnd','[SND_ON,SAVE.set.snd,!!AC,KHS.err]'),('#slow','[SAVE.set.quality,SAVE.set.low,FX.low]'),('#khAimSet','[SAVE.set.khAim,khAimOn()]')):
        for k in range(4 if sel=='#slow' else 3):
            a=await txt(g,sel);await click(g,sel,wait=.3);b=await txt(g,sel);v=await g.ev(ex);d=await g.ev(E("const s=JSON.parse(localStorage.getItem(SAVE_KEY));return [s.set.snd,s.set.quality,s.set.low,s.set.khAim]"));print('  ',sel,a,'→',b,'值',v,'盘上',d)
    for k in ['standard','close','wide']:
        await click(g,'[data-kh-view=%s]'%k,wait=.3);print('   视角',k,await g.ev("[khSampleChoice(G),localStorage.getItem('kh05.raidView')]"),await g.pg.evaluate("()=>[...document.querySelectorAll('[data-kh-view]')].map(e=>e.getAttribute('aria-pressed'))"))
    b=[x for x in await g.pg.evaluate("()=>[...document.querySelectorAll('#mbody button')].map(e=>e.innerText.trim())")];print('   设置页全部键',b)
    r=await click(g,'#mbody button','新手指引',wait=.3,quiet=True);print('   新手指引',r,await g.pg.evaluate("()=>[...document.querySelectorAll('#mbody button')].map(e=>e.innerText.trim()).filter(t=>/指引/.test(t))"))
    await click(g,'#khFaultCopy',wait=.3);print('   复制错误记录 →',await toastt(g))
    # 配乐面板：滑块真触摸拖
    await click(g,'#khmix',wait=.4)
    for k in ['music','wind','fx','cue']:
        r=await g.pg.evaluate("k=>{const e=document.querySelector('#mix-'+k),r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height,e.value,getComputedStyle(e).touchAction]}",k)
        x0=r[0]+8+(r[2]-16)*float(r[4])/100;y=r[1]+r[3]/2
        if ENG=='chrome':await drag(g,(x0,y),(r[0]+r[2]*.2,y),10)
        else:await g.tap(r[0]+r[2]*.2,y)
        await asyncio.sleep(.25);v=await g.pg.evaluate("k=>[document.querySelector('#mix-'+k).value,document.querySelector('#out-'+k).innerText]",k);sv=await g.ev("[SAVE.set.%s,JSON.parse(localStorage.getItem(SAVE_KEY)).set.%s]"%(k,k));print('   滑块',k,'拖到两成：',v,'存档',sv,'高',round(r[3],1),'touch-action',r[5])
        if ENG=='chrome':
            await g.tap(r[0]+r[2]*.9,y);await asyncio.sleep(.2);v=await g.pg.evaluate("k=>document.querySelector('#mix-'+k).value",k);print('     点到九成：',v)
    await click(g,'#impact5',wait=.3);print('   打击反馈',await txt(g,'#impact5'),await g.ev("[SAVE.set.impact,khImpactOn()]"));await click(g,'#impact5',wait=.3)
    await click(g,'#master5',wait=.3);print('   声音键',await txt(g,'#master5'),await g.ev('[SND_ON,SAVE.set.snd]'),await txt(g,'#khState'))
    # 乐谱：逐首点
    await click(g,'.khTools button','试听',wait=.5);n=await g.pg.evaluate("()=>document.querySelectorAll('#pbody [data-cue]').length");bad=[]
    groups=await g.pg.evaluate("()=>[...document.querySelectorAll('.khLibrary')].map(d=>[d.firstElementChild.innerText,[...d.querySelectorAll('[data-cue]')].map(b=>b.dataset.cue+':'+b.innerText)])");print('   乐谱分组',J(groups))
    ids=await g.pg.evaluate("()=>[...document.querySelectorAll('#pbody [data-cue]')].map(e=>e.dataset.cue)");trk=await g.ev("Object.keys(KH_TRACKS)");print('   少列的曲目',[t for t in trk if t not in ids],'重复列的',[k for k,v in collections.Counter(ids).items() if v>1],'共',len(ids),len(trk))
    for i in range(0,n):
        await g.pg.evaluate("i=>{const e=document.querySelectorAll('#pbody [data-cue]')[i];e.scrollIntoView({block:'center'});e.click()}",i);await asyncio.sleep(.12)
        t=await g.pg.evaluate("i=>[document.querySelector('#khListen').innerText,document.querySelectorAll('#pbody .khOn').length]",i)
        if t[1]!=1:bad.append([i,t])
    await asyncio.sleep(.8);print('   点了',n,'首，异常',bad,'最后',await txt(g,'#khListen'),await g.ev("[KHS.err,KHS.demo]"));miss=[r[0] for r in g.reqs if r[2]!=200 and 'audio' in r[0]];print('   音乐请求失败',miss[:6],'共请求',len([r for r in g.reqs if 'audio' in r[0]]))
    await click(g,'#pbtns button',wait=.4);print('   结束试听 →',await pop(g) and (await pop(g))[0]);await click(g,'#pbtns button',wait=.4);print('   返回设置 →',await scr(g),await g.ev('MENU_TAB'))
async def o_skill(g):
    res=[]
    for c in ['mage','warrior','hunter','rogue','paladin','priest']:
        for t in range(3):
            await g.char(c,t,'T2',40);await city(g);await g.ev("openMenu('skill')");await asyncio.sleep(.35)
            a=await g.ev("[CH.bar,skpLists()]");L=a[1]
            print(' ',c,t,'栏',a[0],'没带',L['spare'],'没学',L['no'],'空位',a[0].count(''))
            if L['spare'] and ENG=='chrome':
                s=await rect(g,'.skt.spare',0);d=await rect(g,'.whc[data-slot="3"]');old=a[0][3]
                await drag(g,(s[0],s[1]),(d[0],d[1]),10,.02,.05);await asyncio.sleep(.3);b=await g.ev("CH.bar")
                ck('拖技能进第 4 格',b[3]==L['spare'][0],[old,'→',b[3]])
                s=await rect(g,'.whc[data-slot="3"]');d=await rect(g,'.whc[data-slot="0"]');b0=await g.ev("CH.bar");await drag(g,(s[0],s[1]),(d[0],d[1]),10,.02,.05);await asyncio.sleep(.3);b1=await g.ev("CH.bar");ck('两格对调',b1[0]==b0[3] and b1[3]==b0[0],[b0[0],b0[3],'→',b1[0],b1[3]])
                s=await rect(g,'.whc[data-slot="1"]');b0=await g.ev("CH.bar");await drag(g,(s[0],s[1]),(W-60,40),10,.02,.05);await asyncio.sleep(.3);b1=await g.ev("CH.bar");ck('拖到外面松手不变',b0==b1,[await g.pg.evaluate("()=>document.querySelectorAll('.skghost').length")])
            # 两套方案互不影响
            b0=await g.ev("CH.bar");await click(g,'[data-preset="1"]',wait=.25);p1=await g.ev("CH.bar");await click(g,'[data-preset="0"]',wait=.25);b2=await g.ev("CH.bar");ck('日常副本来回切',b2==b0,['副本那套',p1])
            r=await click(g,'[data-sortbar]',wait=.3,quiet=True)
            if r:
                s1=await g.ev("CH.bar");u=await click(g,'[data-unsort]',wait=.3,quiet=True);s2=await g.ev("CH.bar");ck('按常用排能撤回',s2==b0,[s1])
            if c=='mage' and t==0 and ENG=='chrome':
                # 点格子再点技能
                await click(g,'.whc[data-slot="5"]',wait=.25);id0=await g.pg.evaluate("()=>document.querySelector('.skt[data-drag]').dataset.id");await click(g,'.skt[data-drag]',wait=.3);b=await g.ev("CH.bar");ck('先点格子再点技能',b[5]==id0,b)
                s=await rect(g,'.whc[data-slot="2"]');b0=await g.ev("CH.bar");await touch(g,'touchStart',[(s[0],s[1])]);await touch(g,'touchMove',[(s[0]+40,s[1]-10)]);await touch(g,'touchMove',[(s[0]+90,s[1]-20)]);await asyncio.sleep(.2);await g.shot('skill_drag');await touch(g,'touchCancel',[]);await asyncio.sleep(.3);print('   拖一半被系统打断：残影',await g.pg.evaluate("()=>document.querySelectorAll('.skghost').length"),await g.ev("CH.bar")==b0)
async def o_tal(g):
    for c in ['mage','warrior','hunter','rogue','paladin','priest']:
        await g.char(c,0,'T0',40);await g.ev("(()=>{CH.gold=99999;return 1})()");await city(g);await g.ev("openMenu('tal')");await asyncio.sleep(.35)
        await click(g,'#treset',wait=.3);p=await pop(g);await click(g,'#pbtns button','洗点',wait=.4);a=await g.ev("[talSpent(CH),talLeft(CH),CH.gold,CH.bar]");print(' ',c,'洗点',(p or ['',''])[1],'→',a)
        for t in range(3):
            await click(g,'.tcard',i=t,wait=.2);r=await click(g,'#tfill',wait=.35,quiet=True);b=await g.ev("[[0,1,2].map(i=>talSpent(CH,i)),talLeft(CH),khSpec(CH)&&khSpec(CH).ti,CH.gold,CH.bar]");print('    一键点满',t,r and r[2],b);
            if t==0:await g.shot('fill_%s'%c)
            u=await click(g,'#tback',wait=.35,quiet=True);d=await g.ev("[[0,1,2].map(i=>talSpent(CH,i)),talLeft(CH),CH.gold]");print('    撤回',d)
        # 手点：先点第一层两点，看规则
        await click(g,'.tcard',i=1,wait=.2);n=0
        for k in range(45):
            id_=await g.ev("(()=>{const ti=talTreeNow();const t=TREE[CH.cls][ti].t.find(t=>talCan(CH,t.id));return t?t.id:null})()")
            if not id_:break
            await click(g,'.tn[data-id="%s"]'%id_,wait=.05);await click(g,'#tadd',wait=.08);n+=1
        e=await g.ev("[[0,1,2].map(i=>talSpent(CH,i)),talLeft(CH),khSpec(CH)&&khSpec(CH).ti]");print('    手点第二系',n,'下',e);await g.shot('hand_%s'%c)
    await g.char('mage',0,'T0',40);await city(g);await g.ev("openMenu('tal')");await g.ev("(()=>{CH.gold=0;buildMenu();return 1})()");await asyncio.sleep(.2);print('   没钱时洗点键',await g.pg.evaluate("()=>[document.querySelector('#treset').disabled,document.querySelector('#treset').innerText,(document.querySelector('#tfill')||{}).innerText]"));await g.shot('tal_poor')
    # 点一下灰的天赋和锁的层：有没有说明
    await five(g,'ruins');await g.ev("openMenu('tal')");await asyncio.sleep(.3);await g.shot('tal_in_dg');print('   副本里天赋页',await g.pg.evaluate("()=>[document.querySelector('#treset').innerText,document.querySelector('#treset').disabled]"));await g.ev("(()=>{MENU_TAB='skill';buildMenu();return 1})()");await asyncio.sleep(.2);await g.shot('skill_in_dg')
async def o_bag(g):
    for c in ['mage','rogue']:
        await g.char(c,1,'T2',40);await g.ev(E("const ch=CH;"+RICH+"return 1"));await city(g);await g.ev("openMenu('bag')");await asyncio.sleep(.4)
        cap=await g.ev("[khBagCap(CH),CH.bag.length]");print(' ',c,'格子',cap)
        # 每件都点一下，看说明不报错、不溢出
        n=await g.ev("CH.bag.length");over=[]
        for i in range(n):
            await g.pg.evaluate("i=>{const e=document.querySelector('[data-khbag=\"'+i+'\"]');e.scrollIntoView({block:'nearest'});e.click()}",i);await asyncio.sleep(.05)
            r=await g.pg.evaluate("()=>{const s=document.querySelector('.khFSide .scroll'),a=document.querySelector('.khFSide .khFActions');if(!s)return null;return [s.scrollHeight-s.clientHeight,s.clientHeight,a?a.innerText.replace(/\\s+/g,' '):'']}")
            if r and r[0]>4:over.append([i,r[0],r[1]])
        print('   说明要滚动才看全的件数',len(over),'/',n,over[:6])
        # 穿脱
        il0=await g.ev("charStats(CH).il");await click(g,'[data-khf=best]',wait=.4,quiet=True);il1=await g.ev("[charStats(CH).il,CH.bag.length,SCREEN]");print('   换上更好的',il0,'→',il1)
        await click(g,'[data-khf=junk]',wait=.4,quiet=True);print('   卖掉杂物 →',await g.ev("[CH.bag.length,CH.gold,SCREEN]"),await pop(g),await toastt(g))
        # 脱一件
        await g.ev("(()=>{MENU_TAB='char';ITEM_SEL=null;buildMenu();return 1})()")
        for s in ['neck','head']:
            await click(g,'[data-khslot=%s]'%s,wait=.25);r=await click(g,'[data-khf=off]',wait=.35,quiet=True);p=await pop(g);print('   卸下',s,p)
            if p:await click(g,'#pbtns button','确认',wait=.3)
            print('     现在',await g.ev("[CH.eq.%s||'空',CH.bag.length]"%s));await g.shot('off_%s_%s'%(c,s))
        await click(g,'[data-khslot=head]',wait=.3);await g.shot('slot_empty_%s'%c);print('   空位面板',(await txt(g,'.khFSide') or '')[:80].replace('\n',' '))
        r=await click(g,'[data-khf=toBag]',wait=.3,quiet=True);print('   去背包',r and r[2],await g.ev("[MENU_TAB,ITEM_SEL]"))
        # 换装方案：存、换、改名超长
        await g.ev("(()=>{MENU_TAB='char';ITEM_SEL=null;buildMenu();return 1})()");await click(g,'[data-khf=fits]',wait=.3)
        await click(g,'[data-khedit]',i=0,wait=.3);await g.pg.evaluate("()=>{const e=document.querySelector('#khFitName');if(e)e.value='<img src=x onerror=alert(1)>'}");await click(g,'#pbtns button','保存',wait=.3,quiet=True);print('   方案名塞代码 →',(await pop(g) or ['',''])[1][:60].replace('\n',' '),await g.pg.evaluate("()=>document.querySelectorAll('#pbody img').length"))
        await click(g,'#pbtns button','返回',wait=.3)
async def o_scroll(g):
    """每个有滚动条的页面，真的用手指拖一下，看滚不滚得动（从中间的按钮上起手）"""
    async def tryp(name):
        L=await g.pg.evaluate(r"""()=>{const r=document.querySelector('.scr.on')||document.querySelector('.pineAtlas:not([hidden])');if(!r)return [];return [...r.querySelectorAll('*')].filter(e=>{const c=getComputedStyle(e),b=e.getBoundingClientRect();return b.width>20&&b.height>20&&(/auto|scroll/.test(c.overflowY)&&e.scrollHeight>e.clientHeight+4||/auto|scroll/.test(c.overflowX)&&e.scrollWidth>e.clientWidth+4)}).map((e,i)=>{e.dataset.zz=i;const b=e.getBoundingClientRect(),c=getComputedStyle(e);return [i,e.id||(e.className||'').toString().slice(0,28),Math.round(b.x),Math.round(b.y),Math.round(b.width),Math.round(b.height),e.scrollHeight-e.clientHeight,e.scrollWidth-e.clientWidth]})}""")
        for i,n,x,y,w,h,dv,dh in L:
            got=[]
            for fx in (.25,.5,.8):
                await g.pg.evaluate("i=>{const e=document.querySelector('[data-zz=\"'+i+'\"]');if(e){e.scrollTop=0;e.scrollLeft=0}}",i)
                cx=min(W-4,max(4,x+w*fx));cy=min(H-6,max(6,y+h*.6))
                if dv>4:await drag(g,(cx,cy),(cx,cy-min(h*.5,90)),8,.016)
                else:await drag(g,(cx,cy),(cx-min(w*.4,140),cy),8,.016)
                await asyncio.sleep(.25);s=await g.pg.evaluate("i=>{const e=document.querySelector('[data-zz=\"'+i+'\"]');return e?[Math.round(e.scrollTop),Math.round(e.scrollLeft),SCREEN0()]:null}".replace('SCREEN0()','(document.querySelector(".scr.on")||{}).id'),i);got.append(s)
            ok=[bool(s and (s[0]>5 or s[1]>5)) for s in got];ck('%s 里的 %s（%s 超出 %d）'%(name,n,'竖' if dv>4 else '横',dv if dv>4 else dh),all(ok),got if not all(ok) else '')
    await g.ev(E("const ch=CH;"+RICH+"return 1"));await city(g)
    for t in ['bag','char','skill','tal','quest','set']:
        await g.ev("openMenu('%s')"%t);await asyncio.sleep(.4);await tryp(t)
    for c in ['warrior','paladin']:
        await g.char(c,0,'T0',40);await city(g);await g.ev("openMenu('skill')");await asyncio.sleep(.4);await tryp('技能 '+c)
        await g.ev("(()=>{MENU_TAB='tal';KH_PATH_UI.read=true;buildMenu();return 1})()");await asyncio.sleep(.3);await tryp('主修 '+c);await g.ev("(()=>{KH_PATH_UI.read=false;return 1})()")
    await g.char('mage',0,'T3',40);await city(g);await g.ev("openMenu('char')");await asyncio.sleep(.3);await click(g,'[data-khslot=head]',wait=.3);await tryp('角色·头')
    await g.ev("popup('详细属性',khStatSheet(CH),[{t:'返回',fn:khFitBack}])");await asyncio.sleep(.3);await tryp('详细属性')
    await g.ev("khFitChooser()");await asyncio.sleep(.3);await tryp('换装方案')
    await g.ev("khLibrary(()=>uiShow(''))");await asyncio.sleep(.3);await tryp('乐谱')
    await g.ev("showTut('field',()=>uiShow(''))");await asyncio.sleep(.3);await tryp('操作说明')
    await g.ev("(()=>{uiShow('');PAUSED=false;Journey.localMap();return 1})()");await asyncio.sleep(1);await tryp('区域地图')
    await g.ev("(()=>{RegionAtlas.close();openCreate();return 1})()");await asyncio.sleep(.4);await tryp('新建角色')
async def o_portrait(g):
    """竖着拿：画面整块转 90 度"""
    await city(g);await asyncio.sleep(1);await g.shot('pt_city')
    print('  转向',await g.ev("[ROT,LW,LH,SAFE]"))
    for t in ['char','bag','skill','tal','set']:
        await g.ev("openMenu('%s')"%t);await asyncio.sleep(.4);await g.shot('pt_'+t)
        if t=='set':
            r=await click(g,'#khAimSet',wait=.3);print('  点到',r,await g.ev("khAimOn()"))
        if t=='skill' and ENG=='chrome':
            s=await rect(g,'.skt[data-drag]',0);d=await rect(g,'.whc[data-slot="6"]');id_=await g.pg.evaluate("()=>document.querySelector('.skt[data-drag]').dataset.id");await touch(g,'touchStart',[(s[0],s[1])])
            for i in range(1,9):await touch(g,'touchMove',[(s[0]+(d[0]-s[0])*i/8,s[1]+(d[1]-s[1])*i/8)]);await asyncio.sleep(.02)
            await asyncio.sleep(.1);await g.shot('pt_drag');await touch(g,'touchEnd',[]);await asyncio.sleep(.3);b=await g.ev("CH.bar");ck('竖屏拖技能',b[6]==id_,[id_,b])
    # 转回横的：开着菜单转
    for tab in ['char','skill']:
        await g.ev("openMenu('%s')"%tab);await asyncio.sleep(.2);await g.pg.set_viewport_size({'width':H,'height':W});await asyncio.sleep(.5);await g.shot('pt_back_%s'%tab);print('  转横屏',tab,await g.ev("[ROT,LW,LH,SCREEN,MENU_TAB]"));await g.pg.set_viewport_size({'width':W,'height':H});await asyncio.sleep(.5);print('  又竖',await g.ev("[ROT,SCREEN,MENU_TAB]"))
    await g.ev("(()=>{G=null;CH=null;khPortalHome();return 1})()");await asyncio.sleep(.4);await g.shot('pt_home');await g.ev("(()=>{openCreate();return 1})()");await asyncio.sleep(.4);await g.shot('pt_create')
async def o_keyboard(g):
    """键盘弹出：安卓会把页面压矮，苹果不压矮但会盖住下半"""
    await g.ev("(()=>{CH=null;G=null;SEL=99;openCreate();return 1})()");await asyncio.sleep(.4)
    r=await rect(g,'#cname');print('  新建角色的名字框在',[round(x) for x in r],'屏高',H,'键盘通常占下面 %d 像素'%round(H*.55))
    await g.pg.focus('#cname');await g.pg.set_viewport_size({'width':W,'height':int(H*.5)});await asyncio.sleep(.5);await g.shot('kb_create');print('  压矮后',await g.ev("[ROT,LW,LH]"),await rect(g,'#cname'));await g.pg.set_viewport_size({'width':W,'height':H});await asyncio.sleep(.5);print('  收起后',await g.ev("[ROT,LW,LH,SCREEN]"),await g.pg.evaluate("()=>document.querySelector('#cname').value"));await g.shot('kb_create_after')
    for nm,op,sel in (('兑换码',"(()=>{return 1})()",'#khGiftCode'),('方案名','','#khFitName'),('云存档码','','#kcInput')):
        await g.char('mage',0,'T1',40);await city(g)
        if nm=='兑换码':await g.ev("openMenu('set')");await asyncio.sleep(.2);await g.ev("(()=>{Capital.service;G=null;khGiftDialog();return 1})()")
        elif nm=='方案名':await g.ev("openMenu('char')");await asyncio.sleep(.2);await g.ev("khFitEdit(0)")
        else:await g.ev("(()=>{G=null;khPortalOpen();return 1})()")
        await asyncio.sleep(.4);r=await rect(g,sel);print('  ',nm,'输入框',r and [round(x) for x in r]);await g.shot('kb_'+sel[1:])
async def main():
    g=await boot('mage',0,'T3',40,w=W,h=H,dpr=1.5,safe=W in (844,932,390),engine=ENG)
    try:await globals()['o_'+SEG](g)
    except Exception:
        import traceback;traceback.print_exc();await g.shot('zz_err')
    await errs(g,SEG);await bye(g)
asyncio.run(main())
