# 导入导出：真的选文件、真的下载；一堆坏文件；塞代码；备份列表
from fk import *
import base64,gzip,hashlib
S=[]
def b64(b):return base64.urlsafe_b64encode(b).decode().rstrip('=')
def pack(js,kind='G'):
    raw=js if isinstance(js,bytes) else js.encode();return '.'.join(['KH05','1',kind,b64(hashlib.sha256(raw).digest()),b64(gzip.compress(raw) if kind=='G' else raw)])
async def portal(g):
    await g.ev(E("if(G||CH){if(CH)saveGame();G=null;CH=null}khPortalHome();khPortalOpen();return SCREEN"));await asyncio.sleep(.4)
async def feed(g,data,shot=None,accept=False,name='a.kh05'):
    await portal(g);rev=await g.ev('localStorage.getItem(SAVE_KEY)');b=data if isinstance(data,bytes) else data.encode()
    await g.pg.set_input_files('#khFile',files=[{'name':name,'mimeType':'application/octet-stream','buffer':b}]);
    for k in range(40):
        await asyncio.sleep(.25)
        if not await g.ev('khWorking'):break
    st=await g.text('#khStatus');rv=not (await g.pg.evaluate("document.querySelector('#khReview').hidden"))
    r=('进到确认页「'+(await g.text('#khReviewTitle') or '')+'」'+(await g.text('#khWarnings') or '') if rv else '没进')+' ｜ '+(st or '')
    if shot:S.append(await g.shot(shot))
    if rv and accept:
        await g.click('#khAccept',.2)
        for k in range(30):
            await asyncio.sleep(.4)
            try:
                if await g.pg.evaluate('!!window.__ev') and await g.ev("SCREEN==='home'&&!KC.leaving"):break
            except Exception:pass
        r+=' ｜ 导入后：'+str(await g.ev("[SAVE.chars.map(c=>c.name+c.lv+'/'+c.gold).join(),$('#khWho').textContent]"))
    same=rev==await g.ev('localStorage.getItem(SAVE_KEY)');return r+(' ｜ 本机没动' if same else ' ｜ 本机已换')
async def main():
    P=sys.argv[1];g=await sboot(cls='mage',tree=0,gear='T2',cloud=Cloud(),name='甲')
    try:
        base=await g.ev("JSON.parse(khSerialize(SAVE))");good=await g.eva('khPackSave(SAVE)');print('好文件长',len(good),'字')
        if P=='bad':
            await portal(g)
            async with g.pg.expect_download() as d:await g.click('#khExport',.2)
            dl=await d.value;p=await dl.path();txt=open(p,encoding='utf8').read();print('导出：文件名',dl.suggested_filename,'长',len(txt),'提示',await g.text('#khStatus'),'开头',txt[:10])
            print('导入自己刚导出的 →',await feed(g,txt,'i-好文件'))
            def m(f):s=json.loads(json.dumps(base));f(s);return pack(json.dumps(s,ensure_ascii=False))
            c0=lambda s:s['chars'][0]
            L=[('空文件',''),('只有空格','   \n'),('随便一句话','你好'),('图片',b'\x89PNG\r\n\x1a\n'+bytes(range(256))*40),('少了后一半',good[:len(good)//2]),('最后少一个字',good[:-1]),('中间改一个字',good[:len(good)//2]+('A' if good[len(good)//2]!='A' else 'B')+good[len(good)//2+1:]),('头是 KH04',good.replace('KH05','KH04',1)),('头尾有空行','\n\n '+good+' \r\n'),('13 MB 的文件','A'*13000000),('空对象 {}','{}'),('战士名片格式错','{"type":"warrior","x":1}'),('解压炸弹 40MB',pack(b'{"v":1,"a":"'+b'0'*40000000+b'"}')),
             ('没有角色',m(lambda s:s.update(chars=[]))),('10 个角色',m(lambda s:s.update(chars=[{**c0(s),'id':'x%d'%i} for i in range(10)]))),('两个同编号角色',m(lambda s:s.update(chars=[c0(s),c0(s)]))),('版本号 v:2',m(lambda s:s.update(v=2))),('当前角色指到 5',m(lambda s:s.update(cur=5))),
             ('等级 99',m(lambda s:c0(s).update(lv=99))),('等级 -1',m(lambda s:c0(s).update(lv=-1))),('金币 -5',m(lambda s:c0(s).update(gold=-5))),('金币 1.5',m(lambda s:c0(s).update(gold=1.5))),('金币 9 千万亿',m(lambda s:c0(s).update(gold=9007199254740991))),('金币是文字',m(lambda s:c0(s).update(gold='999'))),
             ('不认识的装备穿在身上',m(lambda s:c0(s)['eq'].update(head='no_such_item'))),('别的职业的装备',m(lambda s:c0(s)['eq'].update(head='set1_warrior_head'))),('背包 500 件',m(lambda s:c0(s).update(bag=['w_leather_feet']*500))),('天赋点超了',m(lambda s:c0(s).update(tal={k:v for k,v in {}.items()} or {**c0(s)['tal'],**{'__x':3}}))),
             ('时间是 1970 年',m(lambda s:s.update(t=1))),('时间在 2099 年',m(lambda s:(s.update(t=4070908800000),c0(s).update(last=4070908800000)))),('字段叫 __proto__',pack(json.dumps(base,ensure_ascii=False).replace('"v": 1','"v": 1, "__proto__": {"a":1}',1))),('套 60 层',m(lambda s:s.update(zz=json.loads('['*60+']'*60)))),('名字 100 个字',m(lambda s:c0(s).update(name='长'*100))),('名字空的',m(lambda s:c0(s).update(name=''))),
             ('名字里是 <img onerror>',m(lambda s:c0(s).update(name='<img src=x onerror=window.__xss=1>'))),('名字里没闭合的标签',m(lambda s:c0(s).update(name='<video src=x onerror=window.__xss=2 '))),('名字里引号加事件',m(lambda s:c0(s).update(name='" onclick="window.__xss=3')))]
            for i,(n,d) in enumerate(L):print('  ',n,'→',await feed(g,d,'i-'+n if n in('少了后一半','等级 99','空文件') else None))
            print('被塞的代码执行了吗',await g.pg.evaluate('window.__xss||0'))
        if P=='ok':
            old=json.loads(json.dumps(base));old['t']-=864e5*3;old['chars'][0]['name']='三天前';old['chars'][0]['gold']=77
            print('较旧的备份 →',await feed(g,pack(json.dumps(old,ensure_ascii=False)),'i-较旧',True));await portal(g);await g.click('#khArchives',.5);S.append(await g.shot('i-备份列表'));print('备份列表',await g.pg.evaluate("[...document.querySelectorAll('#khArchivesList button')].map(b=>b.textContent)"),'云存档',await g.ev('[KC.notice,KC.meta&&KC.meta.base]'))
            await g.pg.evaluate("document.querySelector('#khArchivesList button').click()");await asyncio.sleep(1.2);S.append(await g.shot('i-找回预览'));print('点备份 →',await g.text('#khReviewTitle'),await g.text('#khIncoming'),await g.text('#khWarnings'));await g.click('#khAccept',2.5);print('找回后',await g.ev("SAVE.chars.map(c=>c.name+'/'+c.gold)"))
            for i in range(4):
                o=json.loads(json.dumps(base));o['chars'][0]['name']='第%d份'%i;await feed(g,pack(json.dumps(o,ensure_ascii=False)),None,True)
            await portal(g);print('连着导入 4 次后备份',await g.pg.evaluate("[...document.querySelectorAll('#khArchivesList button')].map(b=>b.textContent)"),await g.eva('khArchiveList()'))
            # 7 天后
            await g.eva("khArchiveTx(s=>{const q=s.openCursor();q.onsuccess=()=>{const c=q.result;if(!c)return;const r=c.value;r.t-=8*864e5;c.update(r);c.continue()}},true)");print('全部改成 8 天前',[x['k'].split(':')[0] for x in await g.eva('khArchiveList()')])
            # 删角色备份过期
            await g.ev(E("pickChar(0);return 1"));await g.eva("khArchivePut('deleted:zz',CH)");await g.eva("khArchiveTx(s=>{const q=s.get('deleted:zz');q.onsuccess=()=>{const r=q.result;r.t-=7*864e5+1;s.put(r)}},true)");print('删掉 7 天的角色',[x['k'] for x in await g.eva('khArchiveList("deleted:")')])
            # 备份库坏掉
            await g.ev(E("khArchiveOpen=()=>Promise.reject(Error('备份库暂不可用，请关闭其他游戏页面后重试'));return 1"));await portal(g);await asyncio.sleep(.5);print('备份库打不开时 页面',await g.text('#khStatus'),'｜导入 →',await feed(g,good,'i-备份库坏'))
            await g.click('#khAccept',1.5);print('   硬要导入',await g.text('#khStatus'));S.append(await g.shot('i-备份库坏2'))
        if P=='xss':      # 每个文字字段都塞一遍，能过校验的全部留下，再把所有页面开一遍
            await g.ev(E("guildNew(CH,'会',1,1);const W=socWorld();let n=0;for(const p of W.P)if(p.f===CH.fac&&n<15){p.L=40;CH.guild.mem.push({i:p.i,j:W.d,t:socNow()});n++}khAutoState(CH.guild);for(const d of ['ruins','xiong'])CH.dg.badger=1;const wk=weekKey(Date.now());CH.raid={wk,done:raidBosses('youdu').slice(0,3)};khFitSave(CH,0,'方案');saveGame();return 1"))
            await g.ev(E("for(let i=0;i<6;i++)try{socSend('w','你好');socTick&&0}catch(e){}return 1"))
            r=await g.eva(r"""(async()=>{const base=JSON.parse(khSerialize(SAVE)),out=[],kept=[];const PAY=['<img src=x onerror=window.__xss=1>','<video src=x onerror=window.__xss=2 ','"><b onmouseover=window.__xss=3 ','\' onclick=window.__xss=4 '];
              const paths=[];(function w(v,p){if(typeof v==='string'){paths.push(p)}else if(v&&typeof v==='object')for(const k in v)w(v[k],[...p,k])})(base,[]);
              const uniq=new Map();for(const p of paths){const k=p.map(x=>/^\d+$/.test(x)?'#':x).join('.');if(!uniq.has(k))uniq.set(k,p)}
              const set=(o,p,v)=>{let q=o;for(const k of p.slice(0,-1))q=q[k];q[p.at(-1)]=v};const get=(o,p)=>p.reduce((a,k)=>a?.[k],o);
              const all=JSON.parse(JSON.stringify(base));let rej=0,wash=0;
              for(const [k,p] of uniq){let ok='';for(const pay of PAY){const s=JSON.parse(JSON.stringify(base));set(s,p,pay);try{const r=khCheckImport(s,true);const got=get(r,p);if(typeof got==='string'&&/[<"']/.test(got)){ok=pay;break}else wash++}catch(e){rej++}}if(ok){kept.push(k+' ⇐ '+ok.slice(0,12));set(all,p,ok)}}
              let msg='';try{khCheckImport(all,true);await khInstallSave(all);msg='装进去了'}catch(e){msg='合在一起被拒：'+e.message}
              return {字段种类:uniq.size,拒掉:rej,洗干净:wash,留下:kept,msg}})()""")
            print('塞代码：',J({k:v for k,v in r.items() if k!='留下'}) if '留下' in r else r);print('能留下引号或尖括号的字段',len(r.get('留下',[])),r.get('留下',[])[:80])
            await g.open();pages=["khPortalHome()","khPortalOpen()","khPortalHome();SEL=0;buildTitle();uiShow('title')","SEL=0;$('#tgo').onclick()"]+["openMenu('%s')"%t for t in ('char','bag','skill','tal','quest','set')]+["closeMenu();Capital.service('%s')"%k for k in ('market','mount','collection','stone','dungeon','chat','guild','friends','arena','battle')]
            for js in pages:
                e=await g.ev(E("try{"+js+";return ''}catch(e){return e.message}"));await asyncio.sleep(1);x=await g.pg.evaluate("[window.__xss||0,document.querySelectorAll('img[src=\"x\"],video[src=\"x\"],[onmouseover],b[onclick]').length]")
                for b in await g.pg.evaluate("[...document.querySelectorAll('.scr.on button, #s-soc button, .tab')].slice(0,0).map(b=>b.id)"):pass
                print('   页面',js[-42:],e or '','执行/插进来的标签',x)
            print('最后 执行了吗',await g.pg.evaluate('window.__xss||0'))
        print('报错',g.errors[:5],'内部记录',await g.ev("khFaults().map(r=>[r.where,r.n,r.text.slice(0,200)])"))
    finally:await bye(g)
    if S:sheet(S,'imp-'+P,2,760,q=78)
    for p in S:
        try:os.remove(p)
        except OSError:pass
asyncio.run(main())
