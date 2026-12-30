# 真浏览器：乱点每一页、快速切场景、数监听器和定时器、删掉新接口模拟旧系统。每段都收报错（含游戏自己吞掉的）和执行过的函数。
from kh import *
import base64,collections
MODE=sys.argv[1];ARG=json.loads(sys.argv[2]) if len(sys.argv)>2 else {}
HASH=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'fnhash.json'))) if os.path.exists(os.path.join(os.path.dirname(os.path.abspath(__file__)),'fnhash.json')) else None
class Cov:
    async def on(self,g):
        if g.engine=='webkit' or not HASH:self.c=None;return
        self.c=await g.ctx.new_cdp_session(g.pg);await self.c.send('Profiler.enable');await self.c.send('Profiler.startPreciseCoverage',{'callCount':False,'detailed':False})
    async def out(self,tag):
        if not self.c:return
        r=(await self.c.send('Profiler.takePreciseCoverage'))['result'];ix={(s,s+n):i for i,(s,n) in enumerate(zip(HASH['s'],HASH['n']))};bits=bytearray((len(HASH['s'])+7)//8);hit=0;miss=0
        for sc in r:
            if len(sc['functions'])<3000:continue
            for f in sc['functions']:
                q=f['ranges'][0]
                if not q['count']:continue
                i=ix.get((q['startOffset'],q['endOffset']))
                if i is None:miss+=1
                else:bits[i>>3]|=1<<(i&7);hit+=1
        print('##COV '+J({'code':0,'tag':tag,'hit':hit,'miss':miss})+' '+base64.b64encode(bytes(bits)).decode(),flush=True)
FAULTS="khFaults().map(r=>[r.where,r.n,r.scr,r.at,r.boss,r.text.slice(0,420)])"
WATCH=r"""(()=>{const L=window.__L={add:{},rm:{},iv:0,ivOn:new Set(),to:0};const a=EventTarget.prototype.addEventListener,r=EventTarget.prototype.removeEventListener;const nm=t=>t===window?'window':t===document?'document':t.id?'#'+t.id:(t.tagName||t.constructor&&t.constructor.name||'?');
EventTarget.prototype.addEventListener=function(k,f,o){const q=nm(this)+' '+k;if(!(o&&o.once))L.add[q]=(L.add[q]||0)+1;return a.call(this,k,f,o)};EventTarget.prototype.removeEventListener=function(k,f,o){const q=nm(this)+' '+k;L.rm[q]=(L.rm[q]||0)+1;return r.call(this,k,f,o)};
const si=window.setInterval,ci=window.clearInterval;window.setInterval=function(f,ms,...x){const i=si.call(window,f,ms,...x);L.ivOn.add(i);L.iv++;return i};window.clearInterval=function(i){L.ivOn.delete(i);return ci.call(window,i)}})()"""
async def start(cls='mage',tree=0,gear='T3',lv=40,fac='seal',sex='male',char=True,init=None,**kw):
    g=Game(init=init,**kw);await g.__aenter__();g.cov=Cov();await g.cov.on(g);await g.open()
    if not ARG.get('loud'):await g.ev(QUIET)
    await g.ev(TOUCH)
    if char:
        r=await g.char(cls,tree,gear,lv,fac,sex)
        if isinstance(r,dict):print('造角色出错',r)
        await g.ev(E("CH.qd.q11=1;CH.gold=500000;saveGame();return 1"))
    return g
async def fin(g,tag):
    f=await g.ev(FAULTS);print('游戏内吞掉的报错',tag,J(f));print('页面报错',tag,J([e[:600] for e in g.errors[:12]]),len(g.errors));await g.cov.out(tag);await bye(g)
LIST=r"""()=>{const out=[],scr=[...document.querySelectorAll('.scr.on,#soc-card.on,#khDiskIssue:not([hidden]),#s-city.capital')];const seen=new Set();for(const s of scr)for(const e of s.querySelectorAll('button,.tab,[data-k],.slot,.it,[data-id],input[type=range],.spot,.card,a,select,summary,[role=button]')){if(seen.has(e))continue;seen.add(e);const r=e.getBoundingClientRect(),cs=getComputedStyle(e);if(r.width<6||r.height<6||r.bottom<0||r.top>innerHeight||r.right<0||r.left>innerWidth||cs.visibility==='hidden'||cs.pointerEvents==='none'||e.disabled||e.hidden)continue;const x=r.left+r.width/2,y=r.top+r.height/2,h=document.elementFromPoint(x,y);if(!h||!(h===e||e.contains(h)||h.contains(e)))continue;out.push([Math.round(x),Math.round(y),(e.textContent||e.getAttribute('aria-label')||e.dataset.k||e.dataset.id||'').trim().slice(0,18),e.id||e.className.toString().slice(0,20)])}return out}"""
async def crawl():
    rnd=random.Random(ARG['seed']);g=await start(ARG.get('cls','mage'),ARG.get('tree',0),ARG.get('gear','T3'),ARG.get('lv',40),ARG.get('fac','seal'),ARG.get('sex','male'),dpr=1)
    await city(g);t0=time.time();cnt=collections.Counter();scr=collections.Counter();n=0;stuck=0;log=[]
    while time.time()-t0<ARG.get('sec',150):
        n+=1;s=await g.ev('SCREEN');scr[s]+=1
        if s=='play':
            st=await g.ev("[G&&G.kind,G&&G.pine?G.pine.zone:G&&G.ql?'marsh':G&&G.ridge?G.zone.id:G&&G.dgId,PAUSED,G&&G.player.alive]")
            if isinstance(st,list) and st[2]:log.append(['可操作画面却停着',st]);await g.ev(E("PAUSED=false;return 1"))
            k=rnd.random()
            if k<.22:await g.ev(E("openMenu(%s);return 1"%J(rnd.choice(['char','bag','skill','tal','quest','set']))))
            elif k<.5 and await g.ev("typeof Capital!=='undefined'&&Capital.active()"):await g.ev(E("Capital.service(%s);return 1"%J(rnd.choice(['market','mount','collection','stone','dungeon','arena','battle','chat','guild','friends']))))
            elif k<.62:
                await g.ev(E("const x=%d,y=%d;__pt('down',9,x,y);__pt('up',9,x,y);return 1"%(rnd.randint(8,850),rnd.randint(8,390))))
            elif k<.70:await g.ev(E("WorldAtlas.open();return 1"))
            elif k<.76:await g.ev(E("RegionAtlas.open();return 1"))
            elif k<.84:await g.ev(E("if(HUD.ctxOn)HUD.ctxOn.fn();return 1"))
            elif k<.93:
                a=rnd.random()*6.28;await g.ev(E("__pt('down',7,120,300);__pt('move',7,%f,%f);return 1"%(120+50*math.cos(a),300+50*math.sin(a))));await asyncio.sleep(rnd.random()*1.6);await g.ev(E("__pt('up',7,120,300);return 1"))
            elif k<.96:await g.ev(E("for(let i=0;i<7;i++)press(i);khPressBurst();return 1"))
            else:
                if (st or [0])[0]!='field':await g.ev(E("enterCity();return 1"))
            await asyncio.sleep(.25);continue
        L=await g.pg.evaluate(LIST)
        if not L:
            stuck+=1
            if stuck>8:log.append(['没有可点的东西',s]);await g.ev(E("PAUSED=false;if(!G){buildCity();uiShow('city')}else uiShow('');return 1"));stuck=0
            await asyncio.sleep(.3);continue
        stuck=0;W=[1/(1+cnt[(s,b[2],b[3])])**1.6*(.25 if re.search('删除|退出|下载全部',b[2]) else 1) for b in L];b=rnd.choices(L,W)[0];cnt[(s,b[2],b[3])]+=1
        try:await g.tap(b[0],b[1])
        except Exception as e:log.append(['点击失败',str(e)[:80]])
        await asyncio.sleep(.22)
        if s in('home','title','create','transfer') and rnd.random()<.3:await g.ev(E("if(SAVE.chars.length){pickChar(0);enterCity()}return 1"))
    print('乱点',ARG,'步',n,'不同按钮',len(cnt),'各页',dict(scr),'\n异常',J(log[:20]),len(log));await fin(g,'crawl%s'%ARG['seed'])
PLACES=["Journey.warp('pine')","Journey.warp('peach')","Journey.warp('waste')","Journey.warp('marsh')","Journey.warp('youshan')","Journey.warp('zhuolu')","Journey.home()","enterCity()","enterDungeon('ruins')","enterDungeon('youdu',false)","enterArena()","enterBg()","ksLaunch('xiong',8,{aff:[],own:true,pre:true},null)","ksLaunch('tiangui',8,{aff:[],own:true,pre:true},null)","Journey.warp('resume')","WorldAtlas.open()","RegionAtlas.open()","openMenu('bag')"]
async def race():      # 不等加载完就接着切
    rnd=random.Random(ARG['seed']);g=await start('hunter',1,'T3',40,dpr=1,net=tuple(ARG.get('net',(700,90))));await city(g);bad=[]
    for r in range(ARG.get('rounds',12)):
        seq=[]
        for k in range(rnd.randint(2,5)):
            p=rnd.choice(PLACES);seq.append(p);await g.ev(E("PAUSED=false;try{const r=%s;if(r&&r.catch)r.catch(e=>window.__rj=String(e))}catch(e){return String(e)}return 1"%p));await asyncio.sleep(rnd.choice([.03,.12,.4,1.1]))
        ok=None
        for w in range(60):
            await asyncio.sleep(.5);ok=await g.ev("[SCREEN,!!G,PAUSED,!!document.querySelector('#qloading.on'),!!(khAtlas(G)&&khAtlas(G).loading),G&&(G.pine?G.pine.zone:G.ql?'marsh':G.ridge?G.zone.id:G.dgId||G.kind)]")
            if isinstance(ok,list) and not ok[3] and not ok[4] and (ok[0]!='play' or ok[1]):break
        t0=await g.ev("G?G.t:0");await asyncio.sleep(1.2);t1=await g.ev("G?G.t:0");go=t1!=t0
        if ok[3] or ok[4] or (ok[0]=='play' and not go):bad.append([seq,ok,go])
        s=await g.ev('SCREEN')
        if s!='play':await g.ev(E("PAUSED=false;ACC=0;if(G)uiShow('');else{enterCity()}return 1"));await wait(g,"SCREEN==='play'&&!!G",20)
    print('快速切场景',ARG,'卡住',len(bad),J(bad[:6]));await fin(g,'race%s'%ARG['seed'])
async def leak():      # 来回切场景，数还活着的监听器、定时器、节点、画布
    g=await start('mage',0,'T3',40,dpr=1,init=WATCH);await city(g)
    M=E("const L=window.__L;let cv=0,px=0;for(const c of document.querySelectorAll('canvas')){cv++;px+=c.width*c.height}const n={};for(const k in L.add){const v=L.add[k]-(L.rm[k]||0);if(v>1)n[k]=v}return {iv:L.ivOn.size,ivAll:L.iv,nodes:document.getElementsByTagName('*').length,cv,px,many:n,heap:performance.memory?Math.round(performance.memory.usedJSHeapSize/1048576):0}")
    rows=[await g.ev(M)]
    for r in range(ARG.get('rounds',6)):
        for tab in ('char','bag','skill','tal','quest','set'):await g.ev(E("openMenu('%s');return 1"%tab));await asyncio.sleep(.1)
        await g.ev(E("closeMenu();return 1"))
        for k in ('mount','collection','market','dungeon','arena','battle','chat','guild','friends','stone'):
            await g.ev(E("PAUSED=false;Capital.service('%s');return 1"%k));await asyncio.sleep(.25);await g.ev(E("PAUSED=false;if(!G)enterCity();else uiShow('');return 1"));await wait(g,"SCREEN==='play'&&!!G",15)
        await south(g,'waste');await marsh(g,'reed');await ridge(g,'youshan','s05');await city(g);await five(g,'ruins');await asyncio.sleep(1);await city(g);await keystone(g,'xiong',8,[]);await asyncio.sleep(1);await city(g)
        await g.ev(E("RegionAtlas.open();return 1"));await asyncio.sleep(.3);await g.ev(E("RegionAtlas.close();WorldAtlas.open();return 1"));await asyncio.sleep(.3);await g.ev(E("WorldAtlas.close();return 1"));await asyncio.sleep(.5)
        rows.append(await g.ev(M));print('第',r+1,'轮',J({k:v for k,v in rows[-1].items() if k!='many'}),flush=True)
    a,b=rows[1],rows[-1];print('首轮→末轮 增加的监听器',J({k:[a['many'].get(k,1),v] for k,v in b['many'].items() if v>a['many'].get(k,1)}));print('末轮数量大于 4 的',J({k:v for k,v in b['many'].items() if v>4}));await fin(g,'leak')
DROP={'15.0':['Array.prototype.at','String.prototype.at','Object.hasOwn','Array.prototype.findLast','Array.prototype.findLastIndex','window.structuredClone','CanvasRenderingContext2D.prototype.roundRect','Path2D.prototype.roundRect','CanvasRenderingContext2D.prototype.reset','CanvasRenderingContext2D.prototype.createConicGradient','window.OffscreenCanvas','window.CompressionStream','window.DecompressionStream','window.BroadcastChannel','window.requestIdleCallback','Array.prototype.toSorted','Array.prototype.toSpliced','Array.prototype.toReversed','Array.prototype.with','Object.groupBy','Promise.withResolvers','navigator.wakeLock','navigator.storage'],
 '15.4':['CanvasRenderingContext2D.prototype.roundRect','Path2D.prototype.roundRect','CanvasRenderingContext2D.prototype.reset','CanvasRenderingContext2D.prototype.createConicGradient','window.OffscreenCanvas','window.CompressionStream','window.DecompressionStream','window.requestIdleCallback','Array.prototype.toSorted','Array.prototype.toSpliced','Array.prototype.toReversed','Array.prototype.with','Object.groupBy','Promise.withResolvers','navigator.wakeLock'],
 '16.0':['CanvasRenderingContext2D.prototype.reset','window.OffscreenCanvas','window.CompressionStream','window.DecompressionStream','window.requestIdleCallback','Array.prototype.toSorted','Object.groupBy','Promise.withResolvers','navigator.wakeLock']}
async def compat():      # 把某个 iOS 版本还没有的接口删掉再玩
    v=ARG['ios'];init='(()=>{for(const k of '+J(DROP[v])+'){const p=k.split("."),n=p.pop();let o=window;for(const q of p){if(q!=="window"&&q!=="navigator")o=o&&o[q];if(q==="navigator")o=Navigator.prototype}try{if(o){delete o[n];if(o[n]!==undefined)Object.defineProperty(o,n,{value:undefined,configurable:true})}}catch(e){}}})()'
    try:g=await start('mage',0,'T3',40,dpr=1,init=init,w=667,h=375)
    except Exception as e:print('iOS',v,'打不开',str(e)[:300]);return
    print('iOS',v,'首页',await g.ev('SCREEN'),'缺的接口',await g.ev("[typeof Object.hasOwn,typeof [].at,typeof CanvasRenderingContext2D.prototype.roundRect,typeof CompressionStream]"))
    async def look(name,co):
        n0=len(await g.ev(FAULTS) or []);r=None
        try:r=await asyncio.wait_for(co,70)
        except Exception as e:r='超时或报错 '+str(e)[:80]
        await asyncio.sleep(2.5);f=await g.ev(FAULTS) or [];print(name,'→',J(r)[:80],'画面',await g.ev('SCREEN'),'新报错',J([x[:2]+[x[5][:160]] for x in f[:len(f)-n0]]),flush=True);await g.shot('ios%s_%s'%(v.replace('.','_'),name))
        await g.ev(E("KH_FAULT.open=false;KH_FAULT.n=0;PAUSED=false;return 1"))
    await look('city',city(g));await look('waste',south(g,'waste'));await look('marsh',marsh(g,'reed'));await look('youshan',ridge(g,'youshan','s05'));await look('youshan_s11',ridge(g,'youshan','s11'));await look('zhuolu',ridge(g,'zhuolu','g08'))
    for d in ('ruins','xiong','xuangong','liubo','tiangui'):await look('ks_'+d,keystone(g,d,8,[]))
    await look('five',five(g,'ruins'));await look('arena',arena(g));await look('bg',bg(g))
    for d in ('youdu','tianqing','night'):await look('raid_'+d,raid(g,d))
    await g.ev(E("G=null;enterCity();return 1"));await asyncio.sleep(2)
    for t in ('char','bag','skill','tal','quest','set'):await g.ev(E("openMenu('%s');return 1"%t));await asyncio.sleep(.5)
    await fin(g,'ios'+v)
async def scenes():      # 每张图、每个本都进一下，画一会儿
    g=await start(ARG.get('cls','warrior'),ARG.get('tree',0),'T3',40,ARG.get('fac','star'),ARG.get('sex','female'),dpr=1);await city(g)
    P=ARG['part']
    if P==0:
        for z in ('pine','peach','waste','hollow','bell','sun'):await south(g,z);await asyncio.sleep(1.5);await g.ev(E("khSetMode(2);G.pine.track&&G.pine.track();return 1"));await asyncio.sleep(12)
    if P==1:
        for z in ('bridge','reed','snake','deer','shoal','bamboo','bay','fog','gate','pass','pool','altar','star','seal','east'):
            await marsh(g,z);await asyncio.sleep(.6);await g.ev(E("khSetMode(2);QL.guide&&QL.guide();return 1"));await asyncio.sleep(3)
        for i in range(6):await marsh(g,'sub',i);await asyncio.sleep(3)
    if P==2 or P==3:
        z='youshan' if P==2 else 'zhuolu'
        for i in range(1,19):await ridge(g,z,('s' if P==2 else 'g')+'%02d'%i);await g.ev(E("khSetMode(2);return 1"));await asyncio.sleep(3.2)
        if P==2:
            for i in ('s05','s11','s14'):await ridge(g,z,i);await g.ev(E("Ridge.QL.launch(G.ridge.id);return 1"));await asyncio.sleep(6);await g.ev(E("Ridge.Flight.active&&Ridge.Flight.touchDown();return 1"));await asyncio.sleep(2)
        else:
            for f in ('xiqu','tiger','zhuyan'):await g.ev(E("const j=CH.ridgeV1;const fs=Ridge.Journey.forms();Ridge.Beast.enter(fs.includes('%s')?'%s':(fs[0]||'%s'));return 1"%(f,f,f)));await asyncio.sleep(1);await g.ev(E("for(const a of [0,1,3])Ridge.QL.beastAction(a);return 1"));await asyncio.sleep(3)
    await fin(g,'scenes%d'%P)
async def fault():      # 故意让战斗、画面、界面报错，看玩家看到什么、能不能接着玩
    g=await start('warrior',1,'T3',40,dpr=2)
    async def crash(name,fn,frames=16,where='tick'):
        # fn 是要临时弄坏的函数名；坏 frames 次以后恢复
        await g.ev(E("KH_FAULT.open=false;KH_FAULT.n=0;window.__n=0;window.__old=%s;%s=function(){if(window.__n++<%d)throw Error('故意弄坏的 %s');return window.__old.apply(this,arguments)};return 1"%(fn,fn,frames,name)))
        await asyncio.sleep(2.6);st=await g.ev("[SCREEN,!!G,G&&G.state,PAUSED,window.__n,KH_FAULT.open,document.querySelector('#ptitle')&&document.querySelector('#ptitle').textContent,[...document.querySelectorAll('#pbtns button')].map(b=>b.textContent)]")
        print(name,'坏了以后',J(st),flush=True);await g.shot('fault_'+name)
        return st
    async def after(name,btn):
        r=await g.ev(E("const b=[...document.querySelectorAll('#pbtns button')].find(b=>b.textContent.includes('%s'));if(b)b.click();return !!b"%btn));await asyncio.sleep(3.5)
        t0=await g.ev("G?G.t:0");await asyncio.sleep(1.2);print(name,'点「%s」'%btn,r,'以后',J(await g.ev("[SCREEN,!!G,G&&G.kind,G&&G.state,PAUSED,G&&G.player.alive]")),'还在走',(await g.ev("G?G.t:0"))!=t0,flush=True)
    await five(g,'ruins');await asyncio.sleep(1.5);await g.ev(E("khSetMode(2);return 1"));await asyncio.sleep(3)
    await crash('五人本战斗','tickG',14);await after('五人本战斗','重整')
    await crash('五人本少量报错','tickG',3);await after('五人本少量报错','重整')
    await five(g,'ruins');await asyncio.sleep(1);await crash('五人本画面','render',99999);await g.ev(E("render=window.__old;return 1"));await after('五人本画面','回主城')
    await south(g,'waste');await crash('野外战斗','tickG',14);await after('野外战斗','回主城')
    await city(g);await crash('主城画面','render',14);await after('主城画面','回主城')
    await raid(g,'youdu');await asyncio.sleep(1);await crash('团本结算事件','drainEvents',14);await after('团本结算事件','重整')
    await arena(g);await g.ev(E("const b=document.querySelector('#avgo');if(b)b.click();return 1"));await asyncio.sleep(3);await crash('竞技场','tickG',14);await after('竞技场','回主城')
    print('存档还在',await g.ev("[SAVE.chars.length,CH&&CH.lv,JSON.parse(localStorage.getItem(SAVE_KEY)).chars.length]"))
    await fin(g,'fault')
async def rr():
    kill=ARG.get('kill',1);init="(()=>{%s})()"%("delete CanvasRenderingContext2D.prototype.roundRect;delete Path2D.prototype.roundRect" if kill else "")
    g=await start('mage',0,'T3',40,dpr=1,init=init,w=667,h=375);print('有没有 roundRect',await g.ev("typeof CanvasRenderingContext2D.prototype.roundRect"))
    tag='无' if kill else '有'
    async def look(name,sec=6):
        n0=await g.ev("khFaults().reduce((a,r)=>a+r.n,0)");await asyncio.sleep(sec);n1=await g.ev("khFaults().reduce((a,r)=>a+r.n,0)");f=await g.ev("khFaults().slice(0,2).map(r=>[r.where,r.n,r.text.slice(0,170)])")
        print(tag,name,'报错次数',n1-n0,'画面',await g.ev("[SCREEN,document.querySelector('#ptitle')&&document.querySelector('#ptitle').textContent]"),J(f if n1>n0 else ''),flush=True);await g.shot('rr_%d_%s'%(kill,name))
        await g.ev(E("KH_FAULT.open=false;KH_FAULT.n=0;PAUSED=false;ACC=0;uiShow('');return 1"))
    r=await raid(g,'night');print('进王庭',r)
    # 直接把队伍挪到骑士那一区
    print(await g.ev(E("const b=G.bossU.find(u=>u.mob==='nt_rider');const order=raidBosses('night');for(const id of order.slice(0,order.indexOf('nt_rider'))){const u=G.bossU.find(x=>x.mob===id);if(u){u.alive=false;u.hp=0}}G.party.forEach((u,i)=>{u.x=u.px=b.x-260+(i%5)*24;u.y=u.py=b.y+40+(i/5|0)*26});const reg=G.map.regions.find(r=>r.id===b.arena.reg);if(reg)G.region=reg;return [b.x|0,b.y|0,rqHere(G),!!G.crown,!!G.rideDemo]")))
    await look('rider',7)
    print(await g.ev(E("G.player.target=G.bossU.find(u=>u.mob==='nt_rider').id;G.input.pull=1;khSetMode(1);return 1")));await look('rider_fight',12)
    # 渡船过场
    r=await raid(g,'night');print(await g.ev(E("const order=raidBosses('night');for(const i of [0,1,2,3]){const u=G.bossU.find(x=>x.mob===order[i]);if(u){u.alive=false;u.hp=0}if(!G.raidDone)0}raidWeek(CH,false).done=order.slice(0,4);return 1")))
    r=await raid(g,'night');print('过场',await g.ev(E("const reg=G.map.regions[1];ntMoveParty(G,reg,reg.mid);ntDistrictTick(G,0,true);G.ev.length=0;const d=ntShortcut(G);return [!!d,d&&d.id,d?ntTravel(G,d):0,!!G.crownTransfer]")))
    await look('ferry',7)
    await fin(g,'rr%d'%kill)

asyncio.run({'crawl':crawl,'race':race,'leak':leak,'compat':compat,'scenes':scenes,'rr':rr,'fault':fault}[MODE]())
