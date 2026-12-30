# 核对小项。参数：段 阵营 宽 高 [wk]
import sys,time as T
from kh import *
SEC=sys.argv[1];FACX=sys.argv[2] if len(sys.argv)>2 else 'seal';W=int(sys.argv[3]) if len(sys.argv)>3 else 844;H=int(sys.argv[4]) if len(sys.argv)>4 else 390
ENG='webkit' if 'wk' in sys.argv[5:] else 'chrome'
def P(*a):print(*[x if isinstance(x,str) else J(x) for x in a],flush=True)
g=None
async def ev(s):
    r=await g.ev(s)
    if isinstance(r,dict) and '__err' in r:P('!!报错',s[:140],r['__err'][:500])
    return r
async def shot(n):await asyncio.sleep(.3);return await g.shot(SEC+'_'+FACX+'_'+n,q=82)
async def txt(sel,n=900):return await ev("(document.querySelector(%s)?.innerText||'').replace(/\\n+/g,' | ').slice(0,%d)"%(J(sel),n))
PRE=E(r"""window.V={};V.vis=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0};
V.click=(sel,n=0)=>{const e=[...document.querySelectorAll(sel)].filter(V.vis)[n];if(!e)return '没有 '+sel;e.click();return (e.innerText||'ok').replace(/\n/g,' ').slice(0,40)};
V.text=(root,t)=>{const e=[...document.querySelectorAll(root+' button')].filter(V.vis).find(b=>b.innerText.includes(t));if(!e)return '没有按钮 '+t;e.click();return 'ok'};
V.btn=(root)=>[...document.querySelectorAll(root+' button')].filter(V.vis).map(b=>b.innerText.replace(/\n/g,' ').slice(0,24));
V.adv=n=>{for(let i=0;i<n;i++){SOC.shift+=1000;socTick()}if(SCREEN==='soc'&&$('#slog')){socLogFill(false);socRefreshParty()}return 1};
V.at=h=>{const d=new Date(socNow());d.setHours(Math.floor(h),Math.round(h%1*60),0,0);SOC.shift+=d-socNow();return 1};
V.guild=(n,min)=>{guildNew(CH,'同舟',2,1);for(const p of SAVE.soc.P.filter(p=>p.f===CH.fac&&p.L>=min&&!socInMyGuilds(p.i)).slice(0,n))guildDo(CH.guild,{k:'join',i:p.i,t:socNow()});SOC.q=[];return CH.guild.mem.length};
return 1""")
async def start(cls='mage',gear='T1',lv=40,**kw):
    global g
    g=await boot(cls=cls,tree=0,gear=gear,lv=lv,fac=FACX,sex='male',w=W,h=H,engine=ENG,dpr=2,**kw);await ev(PRE)
    await ev(E("const d=new Date();d.setHours(20,30,0,0);SOC.shift=d-Date.now();CH.qd=CH.qd||{};CH.qd.q11=1;return 1"));P('进城',await city(g));await asyncio.sleep(2)
async def flag():
    await start()
    P('装探针',await ev(E("window.__bn=0;const o=socBanner;socBanner=(...a)=>{window.__bn++;return o(...a)};window.__cf=0;const c=cityFolk;cityFolk=(...a)=>{window.__cf++;return c(...a)};window.__pd=0;const pd=khPlaza.draw;khPlaza.draw=(...a)=>{window.__pd++;return pd(...a)};return 1")))
    P('建会',await ev("V.guild(12,30)"),await ev(E("CH.guild.pts=170;CH.guild.lvS=2;V.adv(6);return [guildLv(CH.guild),CH.guild.log.slice(-3).map(m=>m.x)]")))
    await asyncio.sleep(3);await shot('01城里');P('画旗、旧主城画人、旧广场 次数',await ev("[window.__bn,window.__cf,window.__pd]"))
    for lv,pts in ((5,1200),(6,2000)):
        await ev(E("CH.guild.pts=%d;V.adv(3);return 1"%pts));await asyncio.sleep(2);P('等级',lv,await ev("[guildLv(CH.guild),window.__bn]"))
    for i,(dx,dy) in enumerate([(0,0),(-260,0),(260,0),(0,-190)]):
        await ev(E("const p=dFocus(G.pine.zone,'plaza'),q=DT.snap(G.pine.zone,p.x+(%d),p.y+(%d)),d=G.pine;G.player.x=G.player.px=q.x*d.K;G.player.y=G.player.py=q.y*d.KY;d.p.x=q.x;d.p.y=q.y;return 1"%(dx,dy)));await asyncio.sleep(1);await shot('02走一圈%d'%i)
    P('再数一次',await ev("window.__bn"));sheet([SEC+'_'+FACX+'_02走一圈%d'%i for i in range(4)],SEC+'_'+FACX+'_03走一圈',2,900)
    await ev(E("Capital.service('guild');return 1"));await asyncio.sleep(1);await ev("(()=>{const L=$('#slog');L.scrollTop=L.scrollHeight;return 1})()");await shot('04频道说挂旗')
async def street():
    await start();P('驻点',await ev("Capital.locals().map(n=>[n.name,n.cls,n.race])"))
    await ev(E("G.pine.friends.menu();return 1"));await asyncio.sleep(.6);await shot('01名单');b=await ev("[...document.querySelectorAll('button')].filter(V.vis).map(b=>b.innerText.replace(/\\n/g,' ').slice(0,20))");P('按钮',b);P('字',await ev("document.body.innerText.replace(/\\n+/g,' | ').slice(-900)"))
    names=[x for x in (['短锤','冬青','灰帆','罗文'] if FACX=='seal' else ['长夏','鹿鸣','青崖','照夜'])]
    for n in names:
        await ev(E("G.pine.friends.menu();return 1"));await asyncio.sleep(.3);P('点',n,await ev("(()=>{const e=[...document.querySelectorAll('button')].filter(V.vis).find(b=>b.innerText.trim()===%s);if(!e)return '没有';e.click();return 'ok'})()"%J(n)));await asyncio.sleep(.4);await shot('02资料_'+n);P('  ',await ev("[...document.querySelectorAll('button')].filter(V.vis).map(b=>b.innerText.replace(/\\n/g,' ').slice(0,20)).slice(-6)"),await ev("document.body.innerText.replace(/\\n+/g,' | ').slice(-420)"))
    P('邀请',await ev("(()=>{const e=[...document.querySelectorAll('button')].filter(V.vis).find(b=>/邀请同行|改与/.test(b.innerText));if(!e)return '没有';e.click();return 'ok'})()"));await asyncio.sleep(4);await shot('03同行')
    for i,(dx,dy) in enumerate([(-200,40),(60,-120)]):
        await ev(E("const p=dFocus(G.pine.zone,'plaza'),q=DT.snap(G.pine.zone,p.x+(%d),p.y+(%d)),d=G.pine;G.player.x=G.player.px=q.x*d.K;G.player.y=G.player.py=q.y*d.KY;d.p.x=q.x;d.p.y=q.y;return 1"%(dx,dy)));await asyncio.sleep(3.5);await shot('04街上%d'%i)
    await ev(E("G.pine.friends.menu();return 1"));await asyncio.sleep(.3);P('再开名单',await ev("document.body.innerText.replace(/\\n+/g,' | ').slice(-420)"))
async def hudx():
    await start();P('建会',await ev("V.guild(14,36)"));await ev("V.adv(120)")
    async def look(n):
        await asyncio.sleep(1.2);await ev("V.adv(20)");await asyncio.sleep(.6);await shot(n);h=await ev("SOCU.hud");k=await ev("[G&&G.kind,G&&G.dgId,SCREEN,PAUSED]");P(n,'气泡位置',h,k)
        if h:
            r=await ev(E("window.__t=G.t;const q=chatDown({x:SOCU.hud.x,y:SOCU.hud.y});return [q,SCREEN,PAUSED]"));await asyncio.sleep(.8);await shot(n+'_点气泡');P('  点气泡',r,'页签',await ev("[...document.querySelectorAll('#stabs .tab')].map(e=>e.innerText)"),'按钮',await ev("V.btn('#s-soc').slice(0,14)"))
            if await ev("SCREEN")=='soc':await ev("V.click('#sx')");await asyncio.sleep(.6);P('  关掉',await ev("[SCREEN,PAUSED,G&&G.kind]"))
    P(await south(g,'waste'));await look('01荒原')
    P(await marsh(g,'reed'));await look('02青岚泽')
    P(await ridge(g,'youshan','s05'));await look('03幽都山')
    P(await five(g,'ruins'));await look('04五人本')
    await ev(E("enterCity();return 1"));await asyncio.sleep(2);P(await arena(g));await look('05竞技场');await ev(E("enterCity();return 1"));await asyncio.sleep(2)
async def qa():
    await start();await ev(E("Capital.service('chat');return 1"));await asyncio.sleep(1)
    async def ask(L,name):
        await ev(E("SAVE.soc.log[CH.fac].length=0;socLogFill(true);return 1"))
        for s in L:
            r=await ev(E("SOC.nextW=socNow()+36e5;SOC.q=[];const inp=$('#sin');inp.value=%s;inp.oninput();$('#ssend').click();for(let i=0;i<60;i++){SOC.shift+=1000;SOC.nextW=socNow()+36e5;socTick()}socLogFill(false);const L=SAVE.soc.log[CH.fac],k=L.findLastIndex(m=>m.s===-1);return L.slice(k+1).map(m=>(m.s>=0?SAVE.soc.P[m.s].n+socLv(SAVE.soc,SAVE.soc.P[m.s],m.t):'系统')+'：'+m.x)"%J(s)));P('问',s,'→',r)
        await shot(name)
    await ask(['有人一起练级吗','求个公会','怎么加好友','怎么建公会','坐骑怎么来','怎么回城'],'01常见问题')
    await ask(['有人一起练级吗','求个公会','有人一起练级吗','求个公会'],'02自带短语')
    await ask(['药水怎么喝','天赋怎么重置','穷奇在哪掉','傻逼'],'03答非所问')
    await ev("V.click('#sx')");await asyncio.sleep(1)
OLD=['败军坡','断戟沟','鼓阵原','东海崖','万人冢','兵主旧垒','洪彘','戍魁','啼虎']
async def oldname():
    await start()
    r=await ev(E("const old=%s,hit=[];let n=0;V.at(19);for(let d=0;d<9&&hit.length<4;d++){V.at(19);for(let i=0;i<14400&&hit.length<4;i++){SOC.shift+=1000;socTick();n++;const L=SAVE.soc.log[CH.fac],m=L[L.length-1];if(m&&m.s>=0&&old.some(o=>m.x.includes(o))&&!hit.includes(m))hit.push(m)}if(hit.length<4)SOC.shift+=864e5-14400e3}V.hit=hit;return [n,hit.map(m=>SAVE.soc.P[m.s].n+' '+m.x)]"%J(OLD)));P('推了多少秒、撞见的',r)
    await ev(E("SAVE.soc.log[CH.fac]=SAVE.soc.log[CH.fac].filter(m=>!V.hit.includes(m)).slice(-5).concat(V.hit);SAVE.soc.log[CH.fac].sort((a,b)=>a.t-b.t);Capital.service('chat');return 1"));await asyncio.sleep(1);await shot('01旧地名')
    r=await ev(E("const hit=[];let n=0;for(let d=0;d<6&&hit.length<4;d++){V.at(19);for(let i=0;i<14400&&hit.length<4;i++){SOC.shift+=1000;socTick();n++;const L=SAVE.soc.log[CH.fac],m=L[L.length-1];if(m&&m.s>=0&&!hit.includes(m)){const lv=socLv(SAVE.soc,SAVE.soc.P[m.s],m.t);if(lv<20&&/(永夜王庭|天倾墟|幽都狱|共工|饕餮|穷奇|黑龙|伪王|猩红伯爵|蚩尤|浑沌|相柳)/.test(m.x)&&!/听说/.test(m.x))hit.push(m)}}SOC.shift+=864e5-14400e3}V.hit=hit;return [n,hit.map(m=>SAVE.soc.P[m.s].n+' '+socLv(SAVE.soc,SAVE.soc.P[m.s],m.t)+' '+m.x)]"));P('低级说满级本',r)
    await ev(E("SAVE.soc.log[CH.fac]=V.hit.slice();socLogFill(true);return 1"));await shot('02小号聊团本')
async def spam():
    await start(gear='T3');P('建会',await ev("V.guild(24,40)"));await ev(E("ksSync(CH);CH.keystone={dg:'ruins',lv:8,wk:ksWeekN(socNow())};CH.guild.log.length=0;V.at(20);V.adv(1800);return 1"))
    r=await ev(E("const L=CH.guild.log.filter(m=>m.s>=0),a=L.filter(m=>m.x.includes('@'+CH.name));return [L.length,a.length,a.map(m=>[new Date(m.t).toString().slice(16,21),SAVE.soc.P[m.s].n,m.x])]"));P('半小时公会里几句、几句@你',r)
    await ev(E("Capital.service('guild');return 1"));await asyncio.sleep(1);await shot('01公会频道')
async def party():
    await start();await ev(E("Capital.service('chat');return 1"));await asyncio.sleep(1)
    for s,k in (('凶水泽来人','five'),('幽都狱来个治疗','raid'),('谁带我打 +5 秘境','ks'),('永夜王庭来人','raid2')):
        r=await ev(E("SOC.lfg=null;SOC.nextW=socNow()+36e5;SOC.q=[];const inp=$('#sin');inp.value=%s;inp.oninput();$('#ssend').click();for(let i=0;i<45;i++){SOC.shift+=1000;SOC.nextW=socNow()+36e5;socTick()}socLogFill(false);socRefreshParty();const L=SAVE.soc.log[CH.fac],k=L.findLastIndex(m=>m.s===-1);return L.slice(k+1).map(m=>(m.s>=0?SAVE.soc.P[m.s].n:'系统')+'：'+m.x)"%J(s)));P('喊',s,'→',r,'条',await txt('#soc-ready',200));await shot('0'+k+'应约')
        P('  去组队',await ev("V.click('#slgo')"));await asyncio.sleep(1);sc=await ev("SCREEN");P('  到',sc,await txt('#s-meet .ms-team',300),await txt('#s-meet .ms-foot',160));await shot('1'+k+'到集合石')
        if sc=='meet':await ev("V.text('#s-meet','返回')");await asyncio.sleep(1)
        if await ev("SCREEN")!='soc':await ev(E("Capital.service('chat');return 1"));await asyncio.sleep(1)
async def perf():
    await start(throttle=0 if ENG=='webkit' else 4);P('满员公会',await ev("V.guild(49,20)"),await ev(E("CH.guild.pts=2000;const W=SAVE.soc;khPals();for(const p of W.P.filter(p=>p.f===CH.fac)){if(khPals().length>=50)break;if(!CH.khPals.includes(p.i))CH.khPals.push(p.i)}return CH.khPals.length")))
    P('每秒计算（毫秒：平均、最慢）',await ev(E("const a=[];for(let i=0;i<400;i++){const t=performance.now();SOC.shift+=1000;socTick();a.push(performance.now()-t)}a.sort((x,y)=>x-y);return [+(a.reduce((x,y)=>x+y,0)/a.length).toFixed(2),+a[399].toFixed(1),+a[380].toFixed(1)]")))
    P('主城里来信检查',await ev(E("const a=[];for(let i=0;i<40;i++){SOC.shift+=61e3;const t=performance.now();khRelTick(SAVE.soc,socNow());a.push(performance.now()-t)}a.sort((x,y)=>x-y);return [+(a.reduce((x,y)=>x+y,0)/a.length).toFixed(2),+a[39].toFixed(1)]")))
    T1="(()=>{const t=performance.now();%s;return Math.round(performance.now()-t)})()"
    await ev(E("Capital.service('chat');return 1"));await asyncio.sleep(1)
    P('开世界频道',await ev(T1%"openSoc('w')"),'再开',await ev(T1%"openSoc('w')"),'开公会(49人)',await ev(T1%"openSoc('g')"),'再开',await ev(T1%"openSoc('g')"),'开日报',await ev(T1%"V.click('#gauto')"));await ev("V.click('#sx')");await asyncio.sleep(1.5)
    await ev(E("Capital.service('friends');return 1"));await asyncio.sleep(1);P('开好友(50人)',await ev(T1%"$('#s-bonds')?.remove();khBondsOpen()"),'切一个人',await ev(T1%"V.click('#s-bonds .kp-row',3)"));await ev("V.click('#s-bonds .kp-close')");await asyncio.sleep(1.5)
    await ev(E("Capital.service('stone');return 1"));await asyncio.sleep(1.5);P('集合石五人',await ev(T1%"V.click('#s-meet [data-ms-act=\"kind\"][data-v=\"five\"]')"),'团本',await ev(T1%"V.click('#s-meet [data-ms-act=\"kind\"][data-v=\"raid\"]')"),'换一批',await ev(T1%"V.click('#s-meet [data-ms-act=\"refresh\"]')"),'秘境',await ev(T1%"V.click('#s-meet [data-ms-act=\"kind\"][data-v=\"ks\"]')"))
    P('存档KB',await ev(E("const k=x=>Math.round(JSON.stringify(x||0).length/1024),W=SAVE.soc;return {全部:k(SAVE),社交:k(W),名单:k(W.P),见闻:k(W.life),频道:k(W.log),公会:k(CH.guild),来信关系:k(CH.khRel)}")))
async def snd():
    await start();await ev(E("window.__s=[];const o=sfx;sfx=(...a)=>{window.__s.push(a[0]);return 0};return 1"))
    P('好友',await ev(E("const W=SAVE.soc,t=socNow();khPals();for(const p of W.P.filter(p=>p.f===CH.fac&&socOnline(W,p,t)&&p.L>=38).slice(0,5))khPalEdit(p);window.__s=[];V.guild(10,38);window.__s=[];let n=0;for(let i=0;i<30&&!(CH.khRel.mail||[]).length;i++){SOC.shift+=61e3;khLettersTick(W,socNow());n++}return [n,(CH.khRel.mail||[]).map(m=>m.x),window.__s]")))
    await asyncio.sleep(2);P('红点',await ev("[...document.querySelectorAll('#cbar .dot,#s-city .dot')].map(e=>e.innerText||e.id)"),'响过',await ev("window.__s"));await shot('01来信后主城')
    P('打开好友',await ev(E("Capital.service('friends');return 1")));await asyncio.sleep(1);P('响过',await ev("window.__s.splice(0)"));await shot('02好友页')
FN=dict(flag=flag,street=street,hud=hudx,qa=qa,oldname=oldname,spam=spam,party=party,perf=perf,snd=snd)
async def main():
    try:await FN[SEC]()
    except Exception:
        import traceback;traceback.print_exc()
        try:await shot('99出错时')
        except Exception:pass
    P('吞掉的报错',await g.ev("khFaults().map(r=>[r.where,r.n,r.at,r.boss,r.text.slice(0,300)])"));P('报错',g.errors[:20]);P('外站',[r for r in g.reqs if r[0].startswith('外站')][:5]);await bye(g)
if __name__=='__main__':asyncio.run(main())
