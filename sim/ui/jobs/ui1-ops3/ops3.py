# 操作测试三：装备格、换装方案、主修、弹窗、存档页状态、加载失败、断网
from u import *
SEG=sys.argv[1];W=int(sys.argv[2]) if len(sys.argv)>2 else 844;H=int(sys.argv[3]) if len(sys.argv)>3 else 390;ENG=sys.argv[4] if len(sys.argv)>4 else 'chrome'
RES=[]
def ck(name,ok,info=''):print(('对  ' if ok else '错  ')+name+('　'+(info if isinstance(info,str) else J(info)) if info!='' else ''))
async def pop(g):return await g.pg.evaluate("()=>{const e=document.querySelector('#s-pop.on');return e?[(document.querySelector('#ptitle')||{}).innerText,(document.querySelector('#pbody')||{}).innerText.slice(0,170),[...document.querySelectorAll('#pbtns button')].map(b=>b.innerText+(b.className=='big'?'★':''))]:null}")
async def rect(g,sel,i=0):return await g.pg.evaluate("([s,i])=>{const e=[...document.querySelectorAll(s)].filter(e=>e.getBoundingClientRect().width>1)[i];if(!e)return null;const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,r.width,r.height]}",[sel,i])
async def toastt(g):return await g.pg.evaluate("()=>{const e=document.querySelector('#khToast');return e.classList.contains('visible')?e.textContent:''}") or await g.ev("FX.toast?FX.toast.s:''")
async def P(g,name):
    await asyncio.sleep(.25);A=await aud(g,name);pa(A);RES.append(A)
Q11="(()=>{CH.qd=CH.qd||{};CH.qd.q11=1;saveGame();return 1})()"
SL=['head','shoulder','chest','wrist','hands','legs','feet','neck','back','ring','ring2','trinket','trinket2','weapon']
async def o_slots(g):
    await city(g);await g.ev("openMenu('char')");await asyncio.sleep(.4)
    for s in SL:
        await g.ev("(()=>{ITEM_SEL=null;buildMenu();return 1})()");await click(g,'[data-khslot=%s]'%s,wait=.25)
        t=await g.pg.evaluate("()=>[(document.querySelector('.khFSide .khFHeading')||{}).innerText,[...document.querySelectorAll('.khFSide .khFActions button')].map(b=>b.innerText+(b.disabled?'(灰)':'')),(e=>e?e.scrollHeight-e.clientHeight:0)(document.querySelector('.khFSide .scroll'))]")
        eq=await g.ev("[ITEM[CH.eq['%s']].n,ITEM[CH.eq['%s']].il,charStats(CH).il,CH.bag.length]"%(s,s))
        await click(g,'[data-khf=off]',wait=.3);p=await pop(g)
        if p:await click(g,'#pbtns button','确认',wait=.3)
        off=await g.ev("[CH.eq['%s']||'',charStats(CH).il,CH.bag.length]"%s)
        # 从背包穿回来
        await g.ev("(()=>{MENU_TAB='bag';ITEM_SEL='b:'+(CH.bag.length-1);buildMenu();return 1})()");await asyncio.sleep(.1)
        if s in('ring2','trinket2'):await click(g,'[data-khpair=%s]'%s,wait=.2,quiet=True)
        await click(g,'[data-khf=wear]',wait=.3,quiet=True);q=await pop(g)
        if q:await click(g,'#pbtns button','确认',wait=.3)
        on=await g.ev("[CH.eq['%s']?ITEM[CH.eq['%s']].n:'',charStats(CH).il,CH.bag.length]"%(s,s));await g.ev("(()=>{MENU_TAB='char';ITEM_SEL=null;buildMenu();uiShow('menu');return 1})()")
        ck('%s 脱下再穿回'%s,off[0]=='' and on[0]==eq[0] and on[2]==eq[3],[eq,'脱弹窗',bool(p),off,on,'面板',t])
    # 背包满时卸下
    await g.ev(E("const pool=Object.keys(ITEM).filter(k=>!ITEM[k].khOrange&&!ITEM[k].legend);CH.bag=[];for(let i=0;CH.bag.length<khBagCap(CH);i+=7)CH.bag.push(pool[i%pool.length]);buildMenu();return CH.bag.length"));await click(g,'[data-khslot=neck]',wait=.3);print('  背包满时卸下键',await g.pg.evaluate("()=>[...document.querySelectorAll('.khFSide .khFActions button')].map(b=>b.innerText+(b.disabled?'(灰)':''))"));await P(g,'bagfull_off');await g.ev("(()=>{MENU_TAB='bag';ITEM_SEL=null;buildMenu();return 1})()");await P(g,'bag_48')
async def o_fits(g):
    await city(g);await g.ev("(()=>{CH.gold=50000;return 1})()");await g.ev("openMenu('char')");await click(g,'[data-khf=fits]',wait=.3)
    await click(g,'[data-khedit]',i=0,wait=.3);await click(g,'#pbtns button','保存',wait=.3)
    # 换一套衣服存第二套
    await g.ev(E("const t=CH;for(const s of ['head','neck']){khUnequip(t,s)}return 1"));await g.ev("khFitChooser()");await asyncio.sleep(.2);await click(g,'[data-khedit]',i=1,wait=.3);await click(g,'#pbtns button','保存',wait=.3);print('  存两套',await pop(g));await P(g,'fits_two')
    a=await g.ev("Object.values(CH.eq).filter(Boolean).length");await click(g,'[data-khapply="0"]',wait=.5);b=await g.ev("[Object.values(CH.eq).filter(Boolean).length,SCREEN,khFitBadge(CH)]");ck('换上第一套',b[0]==14,[a,b])
    await g.ev("khFitChooser()");await asyncio.sleep(.2);await click(g,'[data-khedit="1"]',wait=.3);await g.pg.evaluate("()=>{document.querySelector('#khFitName').value='打团用的一套好装备'}");await click(g,'#pbtns button','改名',wait=.3);print('  改名超长 →',(await pop(g))[1][:80].replace('\n',' '));await P(g,'fits_named')
    await click(g,'[data-khedit="1"]',wait=.3);await click(g,'#pbtns button','移除',wait=.3);print('  ',await pop(g));await click(g,'#pbtns button','确认',wait=.3);print('  移除后',(await pop(g))[1][:80].replace('\n',' '))
async def o_path(g):
    # 设主修：低级没锁的时候
    for c in ('mage','warrior'):
        await g.char(c,0,'T0',9);await g.ev("(()=>{CH.tal={};KH_TAL_BACK=null;CH.gold=9999;return 1})()");await city(g);await g.ev("openMenu('tal')");await asyncio.sleep(.3);print(c,'9 级余点',await g.ev("[talLeft(CH),talSpent(CH),khSpec(CH)]"));await P(g,'path_%s_0'%c)
        for t in (0,1):
            await click(g,'.tcard',i=t,wait=.2)
            for k in range(4 if t==0 else 5):
                id_=await g.ev("(()=>{const ti=talTreeNow();const t=TREE[CH.cls][ti].t.find(t=>talCan(CH,t.id));return t?t.id:null})()")
                if not id_:break
                await click(g,'.tn[data-id="%s"]'%id_,wait=.05);await click(g,'#tadd',wait=.08)
        print('   点完',await g.ev("[[0,1,2].map(i=>talSpent(CH,i)),talLeft(CH),khSpec(CH)&&khSpec(CH).ti]"));await click(g,'[data-khread="1"]',wait=.2);await P(g,'path_%s_1'%c)
        for t in (0,1):
            await click(g,'.tcard',i=t,wait=.2);r=await click(g,'[data-khmain]',wait=.3,quiet=True);print('   主修键',t,r and r[2],await g.ev("khSpec(CH)&&[khSpec(CH).ti,khSpec(CH).manual]"))
        r=await click(g,'.khPathLink',i=0,wait=.3,quiet=True);print('   关键技能链接',r and r[2],'→',await g.ev('[MENU_TAB,SKP.sel,TAL_SEL]'))
    await g.char('mage',0,'T0',40);await city(g);await g.ev("(()=>{CH.talBack=12;saveGame();G=null;enterCity();return 1})()");await asyncio.sleep(1);print('天赋点退回',await pop(g));await P(g,'pop_talback');await click(g,'#pbtns button','去天赋',wait=.6);print(' →',await scr(g),await g.ev('MENU_TAB'))
    # 橙装跟随主修提示、补主修键
    await g.char('mage',0,'T3',40);await g.ev("(()=>{CH.bar=['m_bolt','m_ice','m_ring','m_blink','m_counter','m_meteor',''];return 1})()");await city(g);await g.ev("openMenu('skill')");await asyncio.sleep(.4);await P(g,'skill_fillmain');r=await click(g,'[data-fillmain]',wait=.4,quiet=True);print('补主修',r and r[2],await g.ev('CH.bar'));await P(g,'skill_filled')
async def o_vault(g):
    await g.ev("(()=>{G=null;CH=null;khPortalHome();return 1})()");await click(g,'#khMigrate',wait=.6);await P(g,'v_cloud')
    # 预览导入页、换机码页、对比进度页：直接把页面调出来看排版
    await g.ev(E("khDraft={save:SAVE};$('#khReviewTitle').textContent='换机存档 · '+SAVE.chars.length+' 个角色';$('#khLocalDetail').textContent=khProfile(SAVE);$('#khIncoming').textContent=khProfile(SAVE);$('#khWarnings').textContent='注意，导入的存档较旧。将替换全部角色和公会，自动保留当前存档供恢复。 导入后将使用新的云存档码，原云档仍可用旧码取回。';$('#khAccept').textContent='确认替换';khVaultPage('Review','确认后会请求删除中转存档。取消可保留换机码。');return 1"));await P(g,'v_review');await click(g,'#khDecline',wait=.3);print('取消后',await g.pg.evaluate("()=>[document.querySelector('#khActions').hidden,document.querySelector('#khStatus').innerText]"))
    await g.ev(E("$('#khOutput').value='ABCD-EFGH-JKLM-NPQR';$('#khUntil').textContent='有效至 2026/12/30 05:30　·　共 1 个角色';khVaultPage('Offer','请先记下换机码。离开此页后不再显示。');return 1"));await P(g,'v_offer');await click(g,'#khDone',wait=.3)
    await g.ev(E("KC.review={code:'x',keys:{},list:{heads:[1,2]},row:{id:1},save:SAVE,i:0,same:true,raw:''};$('#kcGrid').hidden=true;$('#kcReview').hidden=false;$('#kcHere').textContent=kcProfile(SAVE,Date.now());$('#kcThere').textContent=kcProfile(SAVE,Date.now()-9e6);$('#kcWhich').textContent='云端进度 1 / 2 · 推荐';$('#kcWarning').textContent='云端有多份进度，请逐份核对。选择后各设备沿用所选进度。使用云端会替换本机全部角色，先自动保留本机备份。';$('#kcNext').hidden=false;$('#kcLocal').hidden=false;$('#kcUse').textContent='使用云端';kcRender();return 1"));await P(g,'v_compare');await click(g,'#kcCancel',wait=.3)
    await g.ev(E("for(const id of ['khUndo','kcReturn','kcOrigin','khArchives'])$('#'+id).hidden=false;KH_SW.s={v:'abcdef123456',pv:'abcdef123456',page:1};KH_SW.err='';KH_PACK.all=398e6;KH_PACK.have=120e6;khOfflineRender();return 1"));await P(g,'v_local')
    await g.ev(E("KH_PACK.on=true;khOfflineRender();return 1"));await P(g,'v_pack');await g.ev("(()=>{KH_PACK.on=false;khPortalHome();return 1})()")
    # 输错换机码、云存档码
    await g.ev("(()=>{khPortalOpen();return 1})()");await click(g,'#kcTempTab',wait=.3);await g.pg.fill('#khInput','ABC');await click(g,'#khFetch',wait=.6);print('乱填换机码 →',await g.pg.evaluate("()=>document.querySelector('#khStatus').innerText"));await g.pg.fill('#khInput','ABCD-EFGH-JKLM-NPQR');await click(g,'#khFetch',wait=1.2);print('断网取换机码 →',await g.pg.evaluate("()=>document.querySelector('#khStatus').innerText"));await P(g,'v_err')
    await click(g,'#khPing',wait=1.2);print('检测中转站（连不上）→',await g.pg.evaluate("()=>document.querySelector('#khStatus').innerText"))
    await click(g,'#khExport',wait=1);print('导出 →',await g.pg.evaluate("()=>document.querySelector('#khStatus').innerText"))
async def o_load(g):
    """图下不来、断网、慢网时过图的样子"""
    await city(g);await asyncio.sleep(1)
    g.missing=['art/youshan','art/ridge','art/zhuolu']
    await g.ev("(()=>{window.__r=0;Journey.warp('youshan');return 1})()")
    for k in range(5):
        await asyncio.sleep(3);print('  缺图去幽都山 %d 秒'%((k+1)*3),await scr(g),await g.pg.evaluate("()=>{const e=document.querySelector('#qloading');return [e.classList.contains('on'),e.innerText]}"),await toastt(g))
    await g.shot('load_ridge');await click(g,'#qloading button',wait=1,quiet=True);print('  返回原地 →',await scr(g),await g.ev("G&&(G.pine?G.pine.zone:G.zone&&G.zone.id)"))
    g.missing=[];g.offline=True;await g.ev("(()=>{Journey.warp('marsh');return 1})()");await asyncio.sleep(4);print('  断网去青岚泽 4 秒',await g.pg.evaluate("()=>{const e=document.querySelector('#qloading');return [e.classList.contains('on'),e.innerText]}"),await toastt(g));await g.shot('load_offline');await asyncio.sleep(12);print('  16 秒后',await g.pg.evaluate("()=>{const e=document.querySelector('#qloading');return [e.classList.contains('on'),e.innerText]}"),await toastt(g),await scr(g));await g.shot('load_offline2')
    g.offline=False;await asyncio.sleep(1);await g.ev("(()=>{Journey.warp('marsh');return 1})()");r=await wait(g,"G&&G.ql?1:0",30);print('  联网后再去',r,await scr(g))
    # 断网时设置、角色等页能不能用
    g.offline=True;await city(g);await asyncio.sleep(1.5);await g.shot('offline_city');await g.ev("openMenu('char')");await asyncio.sleep(.4);await g.shot('offline_char');print('  断网开角色页',await scr(g))
async def o_music(g):
    """图没下来时角色立绘、任务图"""
    pass
async def o_questpic(g):
    """任务配图：在主城开任务页，等 1、5、15 秒看会不会变清楚"""
    await g.char('mage',0,'T0',6,fac='seal');await city(g);await g.ev("openMenu('quest')")
    for s in (1,5,12):
        await asyncio.sleep(s if s<5 else 5);await g.shot('qp_%d'%s)
        print('  %d 秒'%s,await g.pg.evaluate("()=>[...document.querySelectorAll('.pinePlace')].length"),await g.ev("(()=>{const i=DArt.preload('pine');return [i.naturalWidth,i.src.slice(0,30)]})()"))
    await g.ev("(()=>{buildMenu();return 1})()");await asyncio.sleep(.4);await g.shot('qp_reopen')
    # 主城缩略图在别处：区域地图底图
    await g.ev("closeMenu()");await g.ev("Journey.localMap()");await asyncio.sleep(.8);await g.shot('qp_region')
async def main():
    g=await boot('mage',0,'T3',40,w=W,h=H,safe=W in (844,932),engine=ENG)
    try:await globals()['o_'+SEG](g)
    except Exception:
        import traceback;traceback.print_exc();await g.shot('zz_err')
    await errs(g,SEG);json.dump(RES,open(os.path.join(OUT,'res_%s_%d_%s.json'%(SEG,W,ENG)),'w'),ensure_ascii=False);await bye(g)
asyncio.run(main())
