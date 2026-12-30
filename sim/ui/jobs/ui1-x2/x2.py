# 补测二：x2.py 段 [宽 高 内核]
from u import *
SEG=sys.argv[1];W=int(sys.argv[2]) if len(sys.argv)>2 else 844;H=int(sys.argv[3]) if len(sys.argv)>3 else 390;ENG=sys.argv[4] if len(sys.argv)>4 else 'chrome'
RES=[];T0=time.time()
def ck(name,ok,info=''):print(('对  ' if ok else '错  ')+name+('　'+(info if isinstance(info,str) else J(info)) if info!='' else ''))
async def pop(g):return await g.pg.evaluate("()=>{const e=document.querySelector('#s-pop.on');return e?[(document.querySelector('#ptitle')||{}).innerText,(document.querySelector('#pbody')||{}).innerText.replace(/\\s+/g,' ').slice(0,150),[...document.querySelectorAll('#pbtns button')].map(b=>b.innerText+(b.className=='big'?'★':''))]:null}")
async def P(g,name):
    await asyncio.sleep(.25);A=await aud(g,name);pa(A);RES.append(A)
Q11="(()=>{CH.qd=CH.qd||{};CH.qd.q11=1;saveGame();return 1})()"
SEE="()=>{const q=document.querySelector('#qloading'),t=document.querySelector('#khToast');return [q&&q.classList.contains('on')?q.innerText.replace(/\\s+/g,' '):'',t&&t.classList.contains('visible')?t.textContent:'']}"
async def watch(g,name,op,sec,step=.4,shots=()):
    last=None;t=time.time();await g.ev(op);k=0
    while time.time()-t<sec:
        s=await g.pg.evaluate(SEE)+[await g.ev("FX.toast?FX.toast.s:''"),await scr(g),await g.ev("G?(G.ridge?G.zone.id:G.ql?'marsh':G.pine?G.pine.zone:G.kind):''")]
        if s!=last:print('   %s %.1f 秒'%(name,time.time()-t),s);last=s;k+=1;await g.shot('%s_%d'%(name,k),72)
        await asyncio.sleep(step)
async def y_load(g):
    await city(g);await asyncio.sleep(1)
    g.missing=['art/.*youshan','ridge','s01','s0','zhuolu'];await watch(g,'缺图去幽都山',"(()=>{Journey.warp('youshan');return 1})()",16)
    g.missing=[];await city(g);await asyncio.sleep(1);g.offline=True;await watch(g,'断网去青岚泽',"(()=>{Journey.warp('marsh');return 1})()",16);g.offline=False
    await city(g);await asyncio.sleep(1);g.net=(60,400);await watch(g,'慢网去涿鹿',"(()=>{Journey.warp('zhuolu');return 1})()",30);g.net=None
    await asyncio.sleep(1);await city(g);await asyncio.sleep(1);g.missing=['.*'];await watch(g,'缺图进五人本',"(()=>{CH.qd={q11:1};G=null;enterDungeon('xiong');return 1})()",8);g.missing=[]
async def y_fits(g):
    await city(g);await g.ev("(()=>{CH.gold=50000;return 1})()");await g.ev("openMenu('char')");await asyncio.sleep(.4);await click(g,'[data-khf=fits]',wait=.5)
    await click(g,'[data-khedit]',i=0,wait=.5);await click(g,'#pbtns button','保存',wait=.5);print('  存第一套',(await pop(g))[1][:60])
    await g.ev(E("const t=CH;for(const s of ['head','neck']){khUnequip(t,s)}return 1"));await g.ev("khFitChooser()");await asyncio.sleep(.4);await click(g,'[data-khedit]',i=1,wait=.5);await click(g,'#pbtns button','保存',wait=.5);print('  存两套',(await pop(g))[1][:90]);await P(g,'fits_two')
    a=await g.ev("Object.values(CH.eq).filter(Boolean).length");await click(g,'[data-khapply="0"]',wait=.7);b=await g.ev("[Object.values(CH.eq).filter(Boolean).length,SCREEN]");ck('换上第一套',b[0]==14,[a,b,await pop(g),await g.pg.evaluate(SEE)]);await g.shot('fits_applied')
    # 把其中一件卖了再换
    await g.ev("khFitChooser()");await asyncio.sleep(.4);await click(g,'[data-khapply="1"]',wait=.7);print('  换到第二套',await g.ev("Object.values(CH.eq).filter(Boolean).length"));i=await g.ev("CH.bag.findIndex(x=>ITEM[x].slot==='neck')");await g.ev("(()=>{CH.bag.splice(%d,1);return 1})()"%i);await g.ev("khFitChooser()");await asyncio.sleep(.4);await g.shot('fits_missing');print('  少了一件以后方案页',(await pop(g))[1][:120]);await click(g,'[data-khapply="0"]',wait=.7);print('  再换第一套',await g.ev("Object.values(CH.eq).filter(Boolean).length"),await pop(g),await g.pg.evaluate(SEE));await g.shot('fits_missing2')
    # 没点主修钱时
    await g.ev(E("CH.gold=0;return 1"))
async def y_bag(g):
    await g.ev(E("const ch=CH;"+RICH+"return ch.bag.length"));await city(g);await asyncio.sleep(3.5);await g.ev("openMenu('bag')");await asyncio.sleep(.4)
    for nm,sel in (('换上更好的','[data-khf=best]'),('卖掉杂物','[data-khf=junk]')):
        a=await g.ev("[CH.gold,CH.bag.length,charStats(CH).il]");await click(g,sel,wait=.3);print(nm,a,'→',await g.ev("[CH.gold,CH.bag.length,charStats(CH).il]"),'提示',await g.pg.evaluate(SEE),await pop(g));await g.shot('fb_'+nm)
    i=await g.ev("CH.bag.findIndex(x=>ITEM[x].q<3)")
    await g.ev(E("CH.bag=Object.keys(ITEM).filter(k=>ITEM[k].q===2&&mayEquip(CH,ITEM[k])).slice(0,6);buildMenu();return 1"));await click(g,'[data-khbag="0"]',wait=.3);a=await g.ev("[CH.gold,CH.bag.length]");await click(g,'[data-khf=sell]',wait=.3);print('卖一件蓝装',a,'→',await g.ev("[CH.gold,CH.bag.length]"),'提示',await g.pg.evaluate(SEE),await pop(g))
    # 满包时副本掉装备：提示
    r=await g.ev("addItem2({...CH,bag:Array(khBagCap(CH)).fill(CH.bag[0])},CH.bag[0],{})");print('满包再得一件蓝装 →',r)
    # 拖出一条长说明的装备卡：滚到底
    ids=await g.ev("Object.keys(ITEM).filter(k=>mayEquip(CH,ITEM[k])).sort((a,b)=>khGearInfo(CH,ITEM[b]).length-khGearInfo(CH,ITEM[a]).length).slice(0,4)");await g.ev("(()=>{CH.bag=%s;ITEM_SEL='b:0';buildMenu();return 1})()"%J(ids));await asyncio.sleep(.3);print('说明最长的',await g.ev("CH.bag.map(x=>ITEM[x].n)"));await P(g,'bag_long')
    await g.pg.evaluate("()=>{const s=document.querySelector('.khFSide .scroll');s.scrollTop=9999}");await g.shot('bag_long2')
async def y_xp(g):
    for lv,gold in ((35,48213),(28,9120),(12,860)):
        await g.char('paladin',0,'T0',lv,'star','female','星野');await g.ev("(()=>{CH.gold=%d;CH.xp=Math.floor(xpNeed(%d)*.63);return 1})()"%(gold,lv));await city(g);await asyncio.sleep(1.5);await g.shot('xp_%d'%lv,clip={'x':0,'y':0,'width':W,'height':H*.2});print(W,lv,'级',await g.pg.evaluate("()=>{const x=document.querySelector('#ctop .xp'),e=x.querySelector('em')||x.lastChild,n=document.querySelector('#cname2');const R=document.createRange();R.selectNodeContents(e);const a=R.getBoundingClientRect(),b=x.getBoundingClientRect();return ['经验条宽',+b.width.toFixed(0),'数字宽',+a.width.toFixed(0),e.innerText,'城名',n.clientWidth,n.scrollWidth,n.innerText]}"))
async def y_code(g):
    await g.ev("(()=>{G=null;CH=null;khPortalHome();return 1})()");await asyncio.sleep(.4);await click(g,'#khMigrate',wait=.7);await click(g,'#kcTempTab',wait=.5);ST="()=>document.querySelector('#khStatus').innerText"
    for t in ('','ABC','ABCD-EFGH-JKLM-NPQR','中文换机码测试一下十六位数'):
        await g.pg.fill('#khInput',t);await click(g,'#khFetch',wait=.8);print('换机码',J(t),'→',await g.pg.evaluate(ST));await asyncio.sleep(.6);print('    再等',await g.pg.evaluate(ST))
    await click(g,'#khSend',wait=2);print('生成换机码（连不上）→',await g.pg.evaluate(ST));await click(g,'#khPing',wait=2);print('检测中转站 →',await g.pg.evaluate(ST));await P(g,'v_err');await click(g,'#khExport',wait=1.2);print('导出 →',await g.pg.evaluate(ST))
    # 兑换码：乱填
    await g.char('mage',0,'T0',20);await city(g);await g.ev("openMenu('set')");await asyncio.sleep(.4);await click(g,'#khGiftMenu',wait=.6)
    for t in ('','ZZZZ-9999','  空格 '):
        await g.pg.fill('#khGiftCode',t);await click(g,'#pbtns button','立即兑换',wait=.8);print('兑换码',J(t),'→',await pop(g),await g.pg.evaluate(SEE))
    await g.shot('gift_bad')
async def y_week(g):
    for f in ('seal','star'):
        await g.char('mage',0,'T3',40,f);await g.ev(Q11);await g.ev("(()=>{CH.khShards=3;return 1})()")
        for i in range(3):
            await city(g);await asyncio.sleep(4.5);r=await click(g,'#khWeek button',i=i,wait=1.2,quiet=True);print(f,r and r[2],'→',await scr(g))
    # 城里来回点五个入口 20 次，看会不会卡住
    bad=[]
    for k in range(12):
        await city(g);await asyncio.sleep(.4);n=k%6;t=['好友','公会','聊天','收藏','坐骑','集合石'][n];await click(g,'#cbar .btn',t,wait=.4);s=await scr(g)
        if s=='play':bad.append(t)
    print('快进快出没反应的',bad)
async def main():
    g=await boot('mage',0,'T3',40,w=W,h=H,engine=ENG,safe=W in (844,932));print('开好',round(time.time()-T0,1),'秒',W,H,ENG,SEG)
    try:await globals()['y_'+SEG](g)
    except Exception:
        import traceback;traceback.print_exc();await g.shot('zz_err')
    await errs(g,SEG);json.dump(RES,open(os.path.join(OUT,'res_%s_%d_%s.json'%(SEG,W,ENG)),'w'),ensure_ascii=False);print('用时',round(time.time()-T0));await bye(g)
asyncio.run(main())
