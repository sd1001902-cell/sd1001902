# 操作测试：ops.py 段 [宽 高]。每条打印 对/错
from u import *
SEG=sys.argv[1];W=int(sys.argv[2]) if len(sys.argv)>2 else 844;H=int(sys.argv[3]) if len(sys.argv)>3 else 390
def ck(name,ok,info=''):print(('对  ' if ok else '错  ')+name+('　'+(info if isinstance(info,str) else J(info)) if info!='' else ''))
async def pop(g):return await g.pg.evaluate("()=>{const e=document.querySelector('#s-pop.on');return e?[(document.querySelector('#ptitle')||{}).innerText,(document.querySelector('#pbody')||{}).innerText.slice(0,160),[...document.querySelectorAll('#pbtns button')].map(b=>b.innerText)]:null}")
async def rect(g,sel,i=0):return await g.pg.evaluate("([s,i])=>{const e=[...document.querySelectorAll(s)].filter(e=>e.getBoundingClientRect().width>1)[i];if(!e)return null;const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,r.width,r.height]}",[sel,i])
async def toastt(g):return await g.pg.evaluate("()=>{const e=document.querySelector('#khToast');return e.classList.contains('visible')?e.textContent:''}")
async def o_create(g):
    # 每个阵营×性别×职业都建一次，看建出来的对不对
    bad=[];n=0
    for fi,f in enumerate(['seal','star']):
        for si,s in enumerate(['male','female']):
            for ci,c in enumerate(['warrior','paladin','hunter','rogue','priest','mage']):
                await g.ev("(()=>{SAVE.chars=[];CH=null;G=null;SEL=0;openCreate();return 1})()");await asyncio.sleep(.2)
                L=await g.pg.evaluate("()=>[[...document.querySelectorAll('#cfac .opt')].map(e=>e.dataset.k),[...document.querySelectorAll('#csex .opt')].map(e=>e.dataset.k),[...document.querySelectorAll('#ccls .opt')].map(e=>e.dataset.k)]")
                await click(g,'#cfac .opt',i=L[0].index(f),wait=.06);await click(g,'#csex .opt',i=L[1].index(s),wait=.06);await click(g,'#ccls .opt',i=L[2].index(c),wait=.06)
                on=await g.pg.evaluate("()=>[...document.querySelectorAll('#s-create .opt.on')].map(e=>e.dataset.k)")
                r=await g.ev(E("const nm=$('#cname').value;const e0=enterCity,j0=Journey.south;let went='';const ch=newChar(NEW.fac,khBodyRace(NEW.fac),NEW.cls,nm);ch.sex=NEW.sex;return [NEW.fac,NEW.sex,NEW.cls,nm,ch.lv,ch.fac,ch.sex,ch.cls,Object.values(ch.eq).filter(Boolean).length,ch.bag.length,ch.gold,charStats(ch).il,$('#cinfo').innerText.replace(/\\s+/g,' ').slice(0,60)]"))
                n+=1
                if on!=[f,s,c] or r[:3]!=[f,s,c] or r[5:8]!=[f,s,c]:bad.append([on,r])
                if fi==0 and si==0:print('   ',c,r)
    ck('24 种组合选中的和建出来的一致',not bad,bad[:3] or '%d 种'%n)
    # 名字边界
    async def mk(name):
        await g.ev("(()=>{SAVE.chars=[];CH=null;G=null;SEL=0;openCreate();return 1})()");await asyncio.sleep(.2)
        await g.pg.evaluate("n=>{const e=document.querySelector('#cname');e.value=n;e.dispatchEvent(new Event('input'))}",name)
        await g.ev(E("window.__j=Journey.south;return 1"));await click(g,'#cok',wait=.5);r=await g.ev("SAVE.chars.map(c=>c.name)");return r
    for nm in ['','   ','<b>x</b>','😀😀😀','一二三四五六七八','a"\'&','‮反向','\u200b\u200b','阿烈']:
        r=await mk(nm);print('   名字',J(nm),'→',J(r));await asyncio.sleep(.3)
    ml=await g.pg.evaluate("()=>[document.querySelector('#cname').maxLength,getComputedStyle(document.querySelector('#cname')).fontSize]");print('   输入框',ml)
    # 重名
    await g.ev("(()=>{SAVE.chars=[];CH=null;G=null;return 1})()")
    r=[]
    for k in range(2):
        await g.ev("(()=>{CH=null;G=null;SEL=9;openCreate();$('#cname').value='阿烈';return 1})()");await asyncio.sleep(.2);await click(g,'#cok',wait=.6);r=await g.ev("SAVE.chars.map(c=>c.name)")
    print('   两个都叫阿烈 →',r,await toastt(g),await pop(g))
    # 连点创建：会不会建出两个
    await g.ev("(()=>{SAVE.chars=[];CH=null;G=null;SEL=0;openCreate();return 1})()");await asyncio.sleep(.3);b=await rect(g,'#cok')
    for k in range(4):await g.tap(b[0],b[1]);await asyncio.sleep(.05)
    await asyncio.sleep(1);r=await g.ev("SAVE.chars.length");ck('连点四下「创建」只建一个',r==1,r)
    # 角色栏满
    await g.ev(E("CH=null;G=null;SAVE.chars=[];for(let i=0;i<8;i++){const c=newChar('seal','human','mage','号'+i);c.sex='male';SAVE.chars.push(c)}toTitle();return 1"));await asyncio.sleep(.6)
    print('   满 8 人：空栏',await g.pg.evaluate("()=>[document.querySelectorAll('.card').length,document.querySelectorAll('.card.empty').length,document.querySelector('#tnote').innerText,document.querySelector('#tgo').innerText]"))
    await g.ev("(()=>{SEL=99;openCreate();return 1})()");await asyncio.sleep(.2);await click(g,'#cok',wait=.5);print('   满员硬建 →',await g.ev("SAVE.chars.length"),await toastt(g),await scr(g))
async def o_delete(g):
    for i,c in enumerate(['mage','warrior','priest']):
        if i:await g.char(c,0,'T0',20,name='号%d'%i)
    await g.ev("(()=>{CH=null;G=null;SEL=1;toTitle();return 1})()");await asyncio.sleep(.6);nm=await g.ev("SAVE.chars.map(c=>c.name)");print('  ',nm)
    await click(g,'#tdel',wait=.4);print('  ',await pop(g));b=await rect(g,'#pbtns button',1)
    await touch(g,'touchStart',[(b[0],b[1])]);await asyncio.sleep(.7);await touch(g,'touchEnd',[]);await asyncio.sleep(1.2);ck('按 0.7 秒松手不删',await g.ev("SAVE.chars.length")==3)
    await touch(g,'touchStart',[(b[0],b[1])]);await asyncio.sleep(.5);await touch(g,'touchMove',[(b[0]-200,b[1]-60)]);await asyncio.sleep(1.5);await touch(g,'touchEnd',[]);ck('按住滑开不删',await g.ev("SAVE.chars.length")==3)
    s=await g.pg.evaluate("()=>document.querySelectorAll('#pbtns button')[1].innerText")
    await touch(g,'touchStart',[(b[0],b[1])]);await asyncio.sleep(.6);await g.shot('del_hold');await asyncio.sleep(1.6);await touch(g,'touchEnd',[]);await asyncio.sleep(.8)
    r=await g.ev("SAVE.chars.map(c=>c.name)");ck('按满 1.5 秒删掉的是选中的那个',r==[nm[0],nm[2]],[r,await toastt(g),await scr(g)]);await g.shot('del_after')
    await asyncio.sleep(.6);t=await g.pg.evaluate("()=>{const b=document.querySelector('#khRecoverChar');return [b.hidden,b.innerText]}");print('  找回键',t)
    if not t[0]:
        await click(g,'#khRecoverChar',wait=.4);print('  ',await pop(g));await g.shot('recover');await click(g,'#pbtns button','找回',wait=1.2);r=await g.ev("SAVE.chars.map(c=>c.name)");ck('找回后人回来了',len(r)==3,[r,await toastt(g)])
    # 点弹窗外面会不会关
    await click(g,'#tdel',wait=.4);await g.tap(20,H/2);await asyncio.sleep(.3);print('  点弹窗外：',await scr(g))
async def o_menu(g):
    await city(g);await asyncio.sleep(1)
    T=['集合石','角色','背包','技能','天赋','任务','设置','坐骑','收藏','聊天','公会','好友']
    names=await g.pg.evaluate("()=>[...document.querySelectorAll('#cbar .btn')].map(e=>e.innerText.trim())");print('  底栏顺序',names)
    for t in names:
        if not await city(g):print('回城失败')
        await asyncio.sleep(.25);b=await rect(g,'#cbar .btn',names.index(t));t0=time.time();await g.tap(b[0],b[1])
        for k in range(40):
            s=await scr(g)
            if s!='play':break
            await asyncio.sleep(.03)
        dt=time.time()-t0;ttl=await g.pg.evaluate("()=>{const r=[...document.querySelectorAll('.scr.on')].pop();return r?[r.id,((r.querySelector('.tab.on')||r.querySelector('h2,h3,header strong,header b')||{}).innerText||'').trim()]:null}")
        await asyncio.sleep(.5);await g.shot('bar_'+str(names.index(t)))
        # 关掉
        back=await g.pg.evaluate("()=>{const r=[...document.querySelectorAll('.scr.on')].pop();if(!r)return null;const L=[...r.querySelectorAll('button')].filter(e=>e.getBoundingClientRect().width>1);const e=L.find(e=>/^(×|✕|返回|关闭|离开|‹)/.test((e.innerText||'').trim())||/关闭|返回/.test(e.getAttribute('aria-label')||''));if(!e)return null;const b=e.getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2,(e.innerText||e.getAttribute('aria-label')).trim().slice(0,8),Math.round(b.width),Math.round(b.height),Math.round(b.x),Math.round(b.y)]}")
        if back:await g.tap(back[0],back[1]);await asyncio.sleep(.9)
        s2=await scr(g);ck('底栏「%s」'%t,s2=='play' and await g.ev('khTownField(G)?1:0')==1,[ '%.2f 秒'%dt,s,ttl,'关闭键',back,'关后',s2])
    # 快速切页
    await g.ev("openMenu('char')");R=random.Random(5);t0=time.time()
    for k in range(60):
        b=await rect(g,'#mtabs .tab',R.randrange(6));await g.tap(b[0],b[1])
    ck('60 次快切页签没报错',not await errs(g),'%.1f 秒'%(time.time()-t0));print('  停在',await g.pg.evaluate("()=>[document.querySelector('#mtabs .on').innerText,document.querySelector('#mbody').children.length]"))
    # 点面板外空白
    await g.ev("openMenu('char')");await asyncio.sleep(.3);r=await g.pg.evaluate("()=>{const r=document.querySelector('#s-menu .pop').getBoundingClientRect();return [r.x,r.y,r.right,r.bottom]}");print('  面板范围',[round(x) for x in r])
    await g.tap(max(2,r[0]/2),H/2);await asyncio.sleep(.3);print('  点面板左边空白 →',await scr(g))
    # 键盘
    for k in ['Escape']:
        await g.ev("openMenu('char')");await g.pg.keyboard.press(k);await asyncio.sleep(.3);print('  按',k,'→',await scr(g))
    # 切后台再回来，面板还在不在
    for tab in ['char','bag','skill','tal','set']:
        await g.ev("openMenu('%s')"%tab);await asyncio.sleep(.2);await g.ev("(()=>{khSuspendGame();return 1})()");await asyncio.sleep(.3);await g.ev("(()=>{khResumeGame();return 1})()");await asyncio.sleep(.3);print('  切后台回来',tab,'→',await scr(g),await g.ev("MENU_TAB"))
    await g.ev("closeMenu()");await asyncio.sleep(.3);await g.ev("(()=>{khSuspendGame();return 1})()");await asyncio.sleep(.2);await g.ev("(()=>{khResumeGame();return 1})()");await asyncio.sleep(.4);print('  城里切后台回来 →',await scr(g),await pop(g),await g.ev('PAUSED'))
async def o_double(g):
    """连点：同一处快点两下，第二下会不会落到新页面的键上"""
    cases=[('背包·卖','bag','[data-khf=sell]'),('背包·装备','bag','[data-khf=wear]'),('背包·卖杂物','bag','[data-khf=junk]'),('背包·换上更好的','bag','[data-khf=best]'),('背包·试穿','bag','[data-khf=try]'),('背包·整理','bag','[data-khf=tidy]'),('角色·方案','char','[data-khf=fits]'),('角色·详细属性','char','[data-khf=stats]'),('角色·套装','char','[data-khf=sets]'),('角色·图鉴','char','[data-khf=book]'),('角色·橙装','char','[data-khf=orange]'),('角色·坐骑','char','[data-khf=mount]'),('角色·时装','char','[data-khf=dress]'),('角色·幻化','char','[data-khf=vanity]'),('设置·配乐','set','#khmix'),('设置·说明','set','#stut'),('设置·兑换码','set','#khGiftMenu'),('设置·开荒册','set','#khrec'),('设置·换角色','set','#sswitch'),('设置·存档','set','#khSaveMenu'),('天赋·洗点','tal','#treset')]
    for nm,tab,sel in cases:
        for gap in (.08,.2):
            await g.char('mage',0,'T3',40);await g.ev(E("const ch=CH;"+RICH+"ch.gold=9999;return 1"));await city(g);await g.ev("openMenu('%s')"%tab);await asyncio.sleep(.35)
            if sel in('[data-khf=sell]','[data-khf=wear]','[data-khf=try]'):
                i=await g.ev("CH.bag.findIndex(x=>ITEM[x].q<3&&mayEquip(CH,ITEM[x])&&!khSetLoss(CH,ITEM[x]))");i=max(0,i);await click(g,'[data-khbag="%d"]'%i,wait=.25)
            b=await rect(g,sel)
            if not b:print('  没有',nm);break
            a0=await g.ev("[SCREEN,CH.gold,CH.bag.length,talSpent(CH)]");await g.tap(b[0],b[1]);await asyncio.sleep(.03);s1=[await scr(g),await pop(g)];await asyncio.sleep(max(0,gap-.05));await g.tap(b[0],b[1]);await asyncio.sleep(.5)
            a1=await g.ev("[SCREEN,CH&&CH.gold,CH&&CH.bag.length,CH&&talSpent(CH),MENU_TAB]");p2=await pop(g)
            print('  ',nm,'隔 %d 毫秒'%(gap*1000),a0,'→ 第一下',s1[0],(s1[1] or [''])[0],'→ 第二下后',a1,(p2 or [''])[0])
async def o_rot(g):
    pass
async def main():
    g=await boot('mage',0,'T3',40,w=W,h=H,dpr=1.5,safe=W in (844,932),char=SEG!='create')
    try:await globals()['o_'+SEG](g)
    except Exception:
        import traceback;traceback.print_exc();await g.shot('zz_err')
    await errs(g,SEG);await bye(g)
asyncio.run(main())
