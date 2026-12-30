# 每个设置开关：点一下、关掉网页重开，还在不在；换设备带不带走
from fk import *
S=[]
async def city2(g):
    await g.ev(E("G=null;enterCity();return 1"));await wait(g,"SCREEN==='play'&&!!G&&khTownField(G)?1:0",30);await asyncio.sleep(1)
async def lab(g):
    if await g.ev('SCREEN')!='menu':await g.ev(E("openMenu('set');return 1"));await asyncio.sleep(.4)
    return await g.pg.evaluate("({声音:document.querySelector('#ssnd')?.textContent,画质:document.querySelector('#slow')?.textContent,拖:document.querySelector('#khAimSet')?.textContent,视角:[...document.querySelectorAll('[data-kh-view]')].find(b=>b.getAttribute('aria-pressed')==='true')?.textContent,指引:[...document.querySelectorAll('#mbody button')].find(b=>/新手指引/.test(b.textContent))?.textContent})")
async def reopen(g):
    await g.ev(E("saveGame();return 1"));await g.open();await g.ev(E("SEL=0;$('#tgo').onclick();return 1"));await wait(g,"SCREEN==='play'&&!!G?1:0",30);await asyncio.sleep(1)
async def main():
    C=Cloud();g=await sboot(char=True,cloud=C,gear='T2',lv=40,quiet=False)
    try:
        await g.ev(E("for(const [k,v] of [['raid','3'],['night',NT_HERO_GUIDE],['dg','1'],['field','1']])localStorage.setItem('kh_party05_tut_'+k,v);return 1"));await city2(g)
        print('一开始',await lab(g))
        for sel,n in [('#ssnd','声音'),('#slow','画质'),('#khAimSet','拖')]:
            for t in range(3 if sel=='#slow' else 2):
                await lab(g);a=(await lab(g))[n];await g.click(sel,.4);b=(await lab(g))[n];await reopen(g);c=(await lab(g))[n];print('  ',n,'｜点之前',a,'→ 点一下',b,'→ 关掉重开',c,'' if b==c else '★没记住')
        for v in ['close','wide','standard']:
            await lab(g);await g.click('[data-kh-view="%s"]'%v,.4);b=(await lab(g))['视角'];await reopen(g);c=(await lab(g))['视角'];print('   视角 点',v,'→',b,'→ 重开',c,'' if b==c else '★')
        await lab(g);await g.pg.evaluate("[...document.querySelectorAll('#mbody button')].find(b=>/新手指引/.test(b.textContent))?.click()");await asyncio.sleep(.4);b=(await lab(g))['指引'];await reopen(g);print('   指引 点一下 →',b,'→ 重开',(await lab(g))['指引'])
        for k,v in [('music',12),('wind',0),('fx',100),('cue',37)]:
            await lab(g);await g.click('#khmix',.6);await g.pg.evaluate("([k,v])=>{const e=document.querySelector('#mix-'+k);e.value=v;e.dispatchEvent(new Event('input'));e.dispatchEvent(new Event('change'))}",[k,v]);await asyncio.sleep(.3);await g.pg.evaluate("document.querySelector('#pbtns').lastElementChild.click()");await asyncio.sleep(.3)
        await lab(g);await g.click('#khmix',.6);await g.click('#impact5',.4);imp=await g.text('#impact5');await g.pg.evaluate("document.querySelector('#pbtns').lastElementChild.click()");await asyncio.sleep(.3);await reopen(g);await lab(g);await g.click('#khmix',.6);print('   四个音量设成 12/0/100/37，重开后',await g.pg.evaluate("['music','wind','fx','cue'].map(k=>document.querySelector('#mix-'+k).value+'/'+document.querySelector('#out-'+k).textContent)"),'打击反馈',imp,'→',await g.text('#impact5'));S.append(await g.shot('音量'))
        await g.pg.evaluate("document.querySelector('#pbtns').lastElementChild.click()");await g.ev(E("closeMenu();return 1"))
        # 手动/基础自动
        await g.ev(E("G=null;enterDungeon('ruins');return 1"));await wait(g,"SCREEN==='play'&&G&&G.dgId==='ruins'?1:0",25);a=await g.ev('khMode(G)');b=await g.ev("HUD.basic&&[HUD.basic.x+HUD.basic.w/2,HUD.basic.y+HUD.basic.h/2]");seq=[a]
        for k in range(3):await g.ev(E("__pt('down',9,%f,%f);__pt('up',9,%f,%f);return 1"%(b[0],b[1],b[0],b[1])));await asyncio.sleep(.4);seq.append(await g.ev('khMode(G)'))
        await g.ev(E("khSetMode(0);return 1"));await reopen(g);await g.ev(E("G=null;enterDungeon('ruins');return 1"));await asyncio.sleep(2);print('   战斗模式 点三下',seq,'（0 手动 1 基础自动 2 全自动）；设成手动重开再进本',await g.ev('khMode(G)'));await g.ev(E("khSetMode(2);return 1"));await reopen(g);await g.ev(E("G=null;enterDungeon('ruins');return 1"));await asyncio.sleep(2);print('   设成全自动重开再进本',await g.ev('khMode(G)'),'（规定：回到基础自动）')
        await city2(g);await g.ev(E("SAVE.set.muteRiders=1;saveGame();return 1"));await reopen(g);print('   隐藏队友坐骑 重开',await g.ev('SAVE.set.muteRiders'))
        print('   存在存档里的设置',await g.ev('SAVE.set'),'｜只在本机的键',await g.pg.evaluate("Object.keys(localStorage).filter(k=>!/save_v2/.test(k))"))
        f=await g.eva('khPackSave(SAVE)');h=await sboot(char=False,cloud=C)
        try:
            await h.eva("khUnpackSave(%s).then(s=>khInstallSave(s)).then(()=>1)"%J(f));await h.open();await h.ev(E("SEL=0;$('#tgo').onclick();return 1"));await wait(h,"SCREEN==='play'&&!!G?1:0",30);await asyncio.sleep(1);print('   导入到新设备后',await lab(h),await h.ev('SAVE.set'))
        finally:await bye(h)
        await lab(g);await g.click('#stut',.8);S.append(await g.shot('操作说明'));print('   操作说明',(await g.text('#pbody') or '')[:200])
        print('报错',g.errors[:5],'内部记录',await g.ev("khFaults().map(r=>[r.where,r.n,r.text.slice(0,200)])"))
    finally:await bye(g)
    sheet(S,'设置',2,760)
asyncio.run(main())
