# 网页页面：pair.py 宽 高 段 [dpr] [k/c/kc]
from pcom import *
# —— 各段 ——
async def seg_home(g):
    # iPad 上的 Safari 自称 Macintosh，看它给不给「添加到主屏幕」的提示
    print(g.eng,'UA',await g.ev("[navigator.userAgent,navigator.maxTouchPoints,navigator.standalone,devicePixelRatio,!!window.wakeLock,!!navigator.wakeLock,!!navigator.serviceWorker,typeof CompressionStream,!!navigator.storage]"),'提示藏着',await g.ev("$('#khAddHome').hidden"))
    await S1.seg_home(g)
async def seg_title(g):await S1.seg_title(g)
async def seg_menu(g):
    await g.ev(E("const ch=CH;"+U.RICH+"saveGame();return ch.bag.length"));await city(g);await asyncio.sleep(1);await P(g,'city')
    for t in ['char','bag','skill','tal','quest','set']:
        await g.ev("openMenu('%s')"%t);await asyncio.sleep(.4);await P(g,'m_'+t)
    await g.ev("openMenu('char')");await U.click(g,'[data-khslot=weapon]');await P(g,'char_weapon');await U.click(g,'[data-khf=stats]');await P(g,'pop_stats');await U.click(g,'#pbtns button')
    await g.ev("openMenu('bag')");await U.click(g,'[data-khbag="3"]');await P(g,'bag_i3');await U.click(g,'[data-khf=try]');await P(g,'pop_try')
    await g.ev("openMenu('tal')");await U.click(g,'[data-khread="1"]');await P(g,'talread');await U.click(g,'[data-khread="0"]');await U.click(g,'.tcard',i=1);await P(g,'tal_other');await U.click(g,'.tn',i=2);await P(g,'tal_node')
    await g.ev("openMenu('skill')");await U.click(g,'.whc[data-slot="2"]');await P(g,'skill_slot')
    await g.ev("openMenu('set')");await U.click(g,'#khmix');await P(g,'pop_mix');await U.click(g,'.khTools button','试听',wait=.6);await P(g,'pop_library')
    await g.ev("openMenu('set')");await U.click(g,'#stut');await P(g,'tut');await g.ev("openMenu('set')");await U.click(g,'#khGiftMenu');await P(g,'pop_gift')
    await g.ev("(()=>{closeMenu();toast('背包满了，先腾一格再换上核心橙装「示例」');return 1})()");await P(g,'toast')
    await g.ev("showIdle({h:9.4,added:12345,total:23456,cap:23456},()=>uiShow(''))");await P(g,'pop_idle')
async def seg_gear(g):
    r=await rich(g,2);print(g.eng,'造号',J(r)[:160])
    for k in ('sets','coll','dress','vanity','mount','shop','kun','stash','diary','honor','chest'):
        try:await root(g,k,mx=7 if k in('coll','diary') else 5,wait=1)
        except Exception as e:print(g.eng,k,'出错',repr(e)[:200])
    await city(g);await g.ev("openMenu('char')");await g.ev("khLegendBook(khFitBack)");await asyncio.sleep(.8);await P(g,'legend')
async def seg_soc(g):
    r=await rich(g,4);print(g.eng,'造号',J(r)[:160])
    for k in ('chatw','guild','pals','arena','bg'):
        try:await root(g,k,mx=9)
        except Exception as e:print(g.eng,k,'出错',repr(e)[:200])
    await city(g);await g.ev("khBondsOpen(null,'saga')");await asyncio.sleep(.8);await P(g,'saga')
async def seg_stone(g):
    r=await rich(g,1)
    for k in ('five','raid','night','kskey','ksfind','dgpick'):
        try:await root(g,k,mx=5)
        except Exception as e:print(g.eng,k,'出错',repr(e)[:200])
    await g.ev(E("G=null;eval(%s);return 1"%J(ROOTS['raid'])));await asyncio.sleep(.5);await g.ev("document.querySelector('#s-meet .ms-free')&&document.querySelector('#s-meet .ms-free').click()");await P(g,'stone_pick');await g.ev("__hit&&1");await g.pg.evaluate("()=>{const r=document.querySelector('#s-meet .ms-list .ms-row');r&&r.click()}");await P(g,'stone_pick2')
async def seg_npc(g):await S2.seg_npc(g)
async def seg_world(g):await S2.seg_world(g)
async def seg_legend(g):await S2.seg_legend(g)
async def seg_five(g):await S2.seg_five(g)
async def seg_pops(g):await S1.seg_pops(g)
async def seg_new(g):await S1.seg_new(g)
async def seg_sheets(g):await S2.seg_sheets(g)
async def seg_dgset(g):await S1.seg_dgset(g)

async def fan(g,op,name,sel,mx=12,skip='发送|×|返回|大家好|谢谢|晒一下'):      # 页面上的键逐个点开看
    await g.ev(E("G=null;UI_T=-1e9;eval(%s);return 1"%J(op)));await asyncio.sleep(.5)
    L=await g.pg.evaluate("s=>[...document.querySelectorAll(s)].filter(e=>{const r=e.getBoundingClientRect();return r.width>1&&r.height>1&&!e.disabled}).map(e=>(e.innerText||e.getAttribute('aria-label')||'').replace(/\\s+/g,'').slice(0,10))",sel);print(g.eng,name,L[:40])
    k=0
    for i,t in enumerate(L):
        if re.search(skip,t or '') or k>=mx:continue
        await g.ev(E("G=null;document.querySelector('#kh-invite')?.remove();document.querySelector('#soc-card')?.classList.remove('on');UI_T=-1e9;eval(%s);UI_T=-1e9;return 1"%J(op)));await asyncio.sleep(.25)
        await g.pg.evaluate("([s,i])=>{const L=[...document.querySelectorAll(s)].filter(e=>{const r=e.getBoundingClientRect();return r.width>1&&r.height>1&&!e.disabled});L[i]&&L[i].click()}",[sel,i]);k+=1;await asyncio.sleep(.35);await P(g,'%s_%d%s'%(name,i,re.sub(r'[^0-9A-Za-z\u4e00-\u9fff]','',t or '')[:6]))
async def seg_guild2(g):
    r=await rich(g,6);print(g.eng,J(r)[:200])
    await fan(g,"openSoc('g')",'公会','#s-soc button:not(.gmr)',4,skip='发送|×|大家好|谢谢|晒一下|来人|世界|好友|聊天')
    await g.ev(E("G=null;openSoc('g');return 1"));await U.click(g,'#s-soc button','公会日报');await P(g,'日报');n=await tabs(g,'日报页',6,sel='.scr.on .ao-bar .tab');print(n)
    await g.ev(E("G=null;SOCU.gv='';openSoc('g');return 1"));await U.click(g,'#s-soc button','公会日报');await tabs(g,'日报栏',6,sel='.scr.on .ao-nav button')
    await fan(g,"openSoc('g')",'成员','#s-soc .gmr',2)
    await fan(g,"khBondsOpen()",'好友','#s-bonds button',8,skip='×|在吗|哈哈|一起打本？')
    await fan(g,"openMeetStone('youdu')",'集合石','#s-meet button:not(.ms-free):not(.ms-row)',14,skip='返回|出发')
    await fan(g,"openMeetKs()",'秘境石','#s-meet button:not(.ms-free):not(.ms-row)',12,skip='返回|开始')
go(globals())
