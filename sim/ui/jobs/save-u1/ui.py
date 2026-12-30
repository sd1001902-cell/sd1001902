# 存档相关的每一页在各种屏幕上什么样：python3 ui.py 宽 高 部分
from fk import *
W,H,PART=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]
S=[];TAG='%dx%d-%s'%(W,H,PART)
async def snap(g,n,root=None):
    p=await g.shot(n);S.append((p,n))
    if root:
        r=await lay(g,root);print('[%s] %s：%s'%(TAG,n,'；'.join(r[:14]) if r else '没有出屏、重叠、切字'))
async def main():
    C=Cloud();T=Relay();g=await sboot(char=False,cloud=C,relay=T,w=W,h=H,dpr=1.5,throttle=0)
    try:
        ver=await g.ev('khVer()')
        if PART=='a':
            print('首页 屏',await g.ev('SCREEN'),'角标',await g.text('#kcBadge'),'存档状态',await g.ev('KC.notice'))
            await snap(g,'01首页没角色','#s-home')
            await g.click('#khMigrate',1);await snap(g,'02存档页没角色','#s-transfer');print('没角色时按钮',{k:await g.click(k,.1) for k in ['#khSend','#khExport','#kcReveal','#kcNow']})
            await g.click('#khExit')
            for i,(f,c,s,l) in enumerate([('seal','warrior','male',40),('star','paladin','female',38),('seal','priest','female',27),('star','mage','female',40),('seal','hunter','male',12),('star','rogue','male',9),('seal','mage','male',1)]):await g.char(c,0,'T0' if l<40 else 'T2',l,f,s,['山海豪杰一','阿沅','白鹿','桃夭夭夭夭夭','麦','😀😀😀','W'*6][i])
            await g.ev(E("saveGame();CH=null;khPortalHome();return 1"));await asyncio.sleep(2.5);await snap(g,'03首页有角色','#s-home')
            await g.click('#khSelect',1.2);await snap(g,'04选角七人','#s-title')
            await g.char('hunter',1,'T3',40,'star','female','第八位');await g.ev(E("saveGame();toTitle();return 1"));await asyncio.sleep(1.2);await snap(g,'05选角满员','#s-title')
            await g.click('#tdel',.8);await snap(g,'06删除弹窗','#s-pop')
            b=await g.pg.evaluate("(()=>{const r=document.querySelector('#pbtns').lastElementChild.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()")
            js="(k,x,y)=>{const e=document.querySelector('#pbtns').lastElementChild;e.dispatchEvent(new PointerEvent(k,{pointerId:5,isPrimary:true,button:0,clientX:x,clientY:y,bubbles:true}))}"
            await g.pg.evaluate("([k,x,y])=>(%s)(k,x,y)"%js,['pointerdown',*b]);await asyncio.sleep(.7);await g.pg.evaluate("([k,x,y])=>(%s)(k,x,y)"%js,['pointerup',*b]);await asyncio.sleep(1.2);print('按 0.7 秒松手 人数',await g.ev('SAVE.chars.length'),'按钮字',await g.pg.evaluate("document.querySelector('#pbtns').lastElementChild.textContent"))
            await g.pg.evaluate("([k,x,y])=>(%s)(k,x,y)"%js,['pointerdown',*b]);await asyncio.sleep(1);await snap(g,'07按住删除中');await asyncio.sleep(1.6);print('按满 人数',await g.ev('SAVE.chars.length'),'提示',await g.text('#khToast'));await snap(g,'08删掉以后','#s-title')
            await g.click('#khRecoverChar',.8);await snap(g,'09找回弹窗','#s-pop');await g.pg.evaluate("document.querySelector('#pbtns').lastElementChild.click()");await asyncio.sleep(1.2);print('找回后 人数',await g.ev('SAVE.chars.length'),await g.ev('SAVE.chars.map(c=>c.name)'),await g.text('#khToast'))
            await g.click('#khMain',.8);await g.click('#khMigrate',1);await snap(g,'10存档页','#s-transfer');await g.click('#kcReveal',.4);await snap(g,'11看云存档码','#s-transfer');print('码长',len(await g.pg.evaluate("document.querySelector('#kcCode').value")),'码显示宽度够不够',await g.pg.evaluate("(()=>{const e=document.querySelector('#kcCode');return [e.scrollWidth,e.clientWidth]})()"),'复制',await g.click('#kcCopy',.4),await g.text('#khStatus'))
            await g.click('#kcTempTab',.4);await snap(g,'12临时换机','#s-transfer')
            g.pg.on('dialog',lambda d:asyncio.ensure_future(d.accept()));await g.click('#khSend',2);await snap(g,'13换机码','#s-transfer');print('换机码页',await g.text('#khUntil'),'码长',len(await g.pg.evaluate("document.querySelector('#khOutput').value")),await g.text('#khStatus'))
            await g.click('#khDone',.5);await g.pg.evaluate("document.querySelector('.kh-vault').scrollTop=9999");await asyncio.sleep(.3);await snap(g,'14存档页拉到底')
        if PART=='b':
            await g.char('mage',0,'T3',40,'seal','female','检查员');await g.ev(E("saveGame();CH=null;khPortalHome();return 1"));await asyncio.sleep(2)
            V=J(ver)
            for n,js in [('准备中',"KH_SW.s=null;KH_SW.err=''"),('刚打开过一次',"KH_SW.err='';KH_SW.s={v:%s,pv:%s,page:true};KH_PACK.all=398116684;KH_PACK.have=0"%(V,V)),('存了一部分',"KH_PACK.have=121e6"),('正在下',"KH_PACK.have=151e6;KH_PACK.on=true;localStorage.setItem('kh_party05_pack','1')"),('暂停',"KH_PACK.on=false;KH_PACK.note='已暂停';localStorage.setItem('kh_party05_pack','3')"),('网断了',"KH_PACK.note='网断了，停在这里';localStorage.setItem('kh_party05_pack','1')"),('空间不够',"KH_PACK.note='手机空间不够，先腾出 247 MB'"),('全下好',"KH_PACK.note='';KH_PACK.have=KH_PACK.all;localStorage.setItem('kh_party05_pack','2')"),('有更新',"KH_PACK.have=KH_PACK.all-12e6"),('有新版',"KH_SW.s={v:'ffffffffffff',pv:'ffffffffffff',page:true}"),('不支持',"KH_SW.s=null;KH_SW.err='这个浏览器不支持离线缓存，断网时请别关页面'")]:
                await g.ev(E("khPackLook=()=>{};"+js+";khOfflineRender();return 1"))
                await g.ev(E("khPortalHome();khOfflineRender();return 1"));await asyncio.sleep(.3)
                if n in('正在下','网断了','有更新','有新版'):await snap(g,'21首页-'+n,'#s-home')
                await g.ev(E("khPortalOpen();khOfflineRender();return 1"));await asyncio.sleep(.4);print('  ',n,'｜',await g.text('#khOffline'),'｜按钮',await g.text('#khPackAll'),'｜首页小字',await g.text('#khPackTip'),'｜新版按钮',await g.text('#khUpdate'))
                await g.pg.evaluate("document.querySelector('.kh-offline').scrollIntoView({block:'end'})");await asyncio.sleep(.2);await snap(g,'22离线-'+n,'#s-transfer' if n in('正在下','空间不够','有新版','不支持') else None)
            await g.ev(E("KH_SW.err='';khPortalHome();return 1"))
        if PART=='c':
            await g.char('mage',0,'T3',40,'seal','female','检查员');await city2(g)
            await g.ev(E("openMenu('set');return 1"));await asyncio.sleep(.8);await snap(g,'31设置页主城','#s-menu')
            print('设置页按钮',await g.pg.evaluate("[...document.querySelectorAll('#mbody button')].map(b=>b.textContent)"));print('小字',await g.pg.evaluate("[...document.querySelectorAll('#mbody .dim')].map(b=>b.textContent)"))
            await g.click('#khmix',.7);await snap(g,'32配乐与音效','#s-pop');await g.pg.evaluate("document.getElementById('试听').click()");await asyncio.sleep(.7);await snap(g,'33山海乐谱','#s-pop');await g.pg.evaluate("document.querySelector('#pbtns').lastElementChild.click()");await asyncio.sleep(.5);await g.pg.evaluate("document.querySelector('#pbtns').lastElementChild.click()");await asyncio.sleep(.6)
            await g.click('#khGiftMenu',1.2);await snap(g,'34兑换码','#s-pop');print('兑换码页 屏',await g.ev('SCREEN'),'G',await g.ev('G?G.kind:null'));await g.pg.evaluate("document.querySelector('#pbtns').lastElementChild.click()");await asyncio.sleep(.8);print('返回到',await g.ev("SCREEN+'/'+(G?G.kind:'旧城')"));await snap(g,'35从兑换码返回')
            await g.ev(E("closeMenu();return 1"));await asyncio.sleep(1);print('关掉设置后',await g.ev("SCREEN+'/'+(G?G.kind:'旧城')"));await snap(g,'36关掉设置后')
            await g.ev(E("openMenu('set');return 1"));await asyncio.sleep(.5);await g.click('#khSaveMenu',1.5);print('点存档与换机到',await g.ev('SCREEN'));await snap(g,'37从主城进存档页','#s-transfer')
            await city2(g)
            for n,js in [('冲突',"KC.block=true;KC.prompt=true;KC.meta=KC.meta||{code:'A',base:1};kcPrompt()"),('旧版页',"KC.block=false;KC.upgrade=true;KC.prompt=true;kcPrompt()"),('核对中',"kcCover('kh-cloud-check','正在看另一台有没有新进度…')"),('另一页',"khLostFocus=true;khOtherSave()")]:
                await g.ev(E("document.querySelectorAll('.kc-cover').forEach(e=>e.remove());"+js+";return 1"));await asyncio.sleep(.4);await snap(g,'41弹窗-'+n)
            await g.ev(E("document.querySelectorAll('.kc-cover,#kh-tab-conflict').forEach(e=>e.remove());khLostFocus=false;KC.block=KC.upgrade=false;PAUSED=false;return 1"))
            await g.ev(E("khDiskFailed=false;khDiskStatus(true);return 1"));await asyncio.sleep(.4);await snap(g,'42存满提示条主城');r=await lay(g,'#khDiskIssue');print('提示条',r)
            await g.ev(E("G=null;enterDungeon('ruins');return 1"));await wait(g,"SCREEN==='play'&&G&&G.dgId==='ruins'?1:0",25);await asyncio.sleep(1.5);await snap(g,'43存满提示条副本')
            await g.ev(E("khDiskStatus(false);khDiskFailed=false;openMenu('set');return 1"));await asyncio.sleep(.6);await snap(g,'44设置页副本','#s-menu')
            await g.click('#khGiftMenu',.8);await snap(g,'45副本里兑换码','#s-pop');print('副本里兑换码',await g.text('#pbody'))
            await g.ev(E("PAUSED=true;khFault('测',new Error('x'));KH_FAULT.n=99;khFaultStop();return 1"));await asyncio.sleep(.6);await snap(g,'46出错弹窗','#s-pop')
        print('报错',g.errors[:5],'内部记录',await g.ev("khFaults().map(r=>[r.where,r.n,r.text.slice(0,200)]).filter(r=>r[0]!=='测')"),'外站',[x for x in g.reqs if str(x[0]).startswith('外站')][:4],'出去的请求',len(g.out))
    finally:await bye(g)
    cols=2 if W>H else 4
    for i in range(0,len(S),8):sheet([p for p,_ in S[i:i+8]],'%s-%d'%(TAG,i//8+1),cols,760 if W>H else 380,q=78)
    for p,_ in S:
        try:os.remove(p)
        except OSError:pass
async def city2(g):
    await g.ev(E("G=null;enterCity();return 1"));await wait(g,"SCREEN==='play'&&!!G&&khTownField(G)?1:0",30);await asyncio.sleep(2)
asyncio.run(main())
