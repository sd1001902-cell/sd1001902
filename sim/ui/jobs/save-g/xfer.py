# 临时换机码：假中转站
from fk import *
S=[]
async def main():
    T=Relay();C=Cloud();g=await sboot(cls='mage',tree=0,gear='T2',cloud=C,relay=T,name='甲');h=await sboot(char=False,cloud=C,relay=T)
    say=[];dm={'v':True}
    async def dlg(d):
        say.append(d.message);await (d.accept() if dm['v'] else d.dismiss())
    g.pg.on('dialog',lambda d:asyncio.ensure_future(dlg(d)));h.pg.on('dialog',lambda d:asyncio.ensure_future(d.accept()))
    async def tab(x):
        await x.ev(E("if(CH)saveGame();G=null;CH=null;khPortalHome();khPortalOpen();return 1"));await asyncio.sleep(.4);await x.click('#kcTempTab',.4)
    async def busy(x):
        for k in range(60):
            await asyncio.sleep(.25)
            if not await x.ev('khWorking'):return
    try:
        await tab(g);dm['v']=False;await g.click('#khSend',.3);await busy(g);print('确认框写的',say[-1:],'｜点取消后',await g.text('#khStatus'),'中转站收到',T.calls)
        dm['v']=True;await g.click('#khSend',.3);await busy(g);code=await g.pg.evaluate("document.querySelector('#khOutput').value");print('生成：',len(code),'字，格式',re.sub('[0-9A-Z]','x',code),await g.text('#khUntil'),await g.text('#khStatus'),'中转站里存的是密文吗',not any('甲' in b[0] for b in T.box.values()),'大小',[len(b[0]) for b in T.box.values()])
        await g.click('#khDone',.4);print('点完成后还能再看码吗',await g.pg.evaluate("document.querySelector('#khOutput').value")=='',await g.text('#khStatus'))
        async def fetch(x,v):
            await tab(x);await x.pg.evaluate("v=>{document.querySelector('#khInput').value=v}",v);await x.click('#khFetch',.2);await busy(x);return ('进确认页 '+(await x.text('#khIncoming') or '')+' '+(await x.text('#khWarnings') or '')) if not await x.pg.evaluate("document.querySelector('#khReview').hidden") else (await x.text('#khStatus'))
        for n,v in [('空',''),('少几位',code[:-3]),('多几位',code+'AB'),('换一位',('0' if code[0]!='0' else '1')+code[1:]),('云存档码','KH05-ABCD-EFGH-JKLM-NPQR'),('表情','😀'*16),('小写没横线',code.lower().replace('-','')),('O 和 I 写错',code.replace('0','O').replace('1','I')),('全角空格',' '+code.replace('-','　')+' ')]:print('  输入',n,'→',await fetch(h,v))
        S.append(await h.shot('x-预览'));await h.click('#khAccept',.3);await asyncio.sleep(3);print('新设备确认后',await h.ev("[SAVE.chars.map(c=>c.name+c.lv),$('#khWho').textContent,SCREEN]"),'中转站还剩',len(T.box),T.calls[-3:]);print('同一个码再用一次 →',await fetch(h,code))
        await tab(g);await g.click('#khSend',.3);await busy(g);c2=await g.pg.evaluate("document.querySelector('#khOutput').value");await g.click('#khCancelCode',.3);await busy(g);print('撤销',await g.text('#khStatus'),'剩',len(T.box),'撤销后再取 →',await fetch(h,c2))
        await tab(g);await g.click('#khSend',.3);await busy(g);c3=await g.pg.evaluate("document.querySelector('#khOutput').value");T.box.clear();print('过期（中转站已删）→',await fetch(h,c3))
        await g.click('#khDone',.3);h.offline=True;print('断网取 →',await fetch(h,c3));h.offline=False;T.mode='500';print('中转站坏了取 →',await fetch(h,c3));await tab(g);await g.click('#khSend',.3);await busy(g);print('中转站坏了生成 →',await g.text('#khStatus'));S.append(await g.shot('x-中转站坏'));T.mode=''
        await tab(g);g.offline=True;await g.click('#khSend',.3);await busy(g);print('断网生成 →',await g.text('#khStatus'));await g.click('#khPing',.3);await busy(g);print('断网检测 →',await g.text('#khStatus'));g.offline=False;await g.click('#khPing',.3);await busy(g);print('检测中转站 →',await g.text('#khStatus'),'留下的测试数据',len(T.box))
        print('本机还好',await g.ev('SAVE.chars.length'),'报错',g.errors[:3],h.errors[:3]);print('发到哪、带了什么',[x for x in g.out if 'transfer' in x[1]][:2],[x for x in g.out if 'rpc' in x[1]][:2])
    finally:await bye(g);await bye(h)
    sheet(S,'换机码',2,760)
asyncio.run(main())
