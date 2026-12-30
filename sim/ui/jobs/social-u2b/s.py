# 社交各页一趟走完。参数：段名 宽 高 [阵营] 。云端、本机同一份
import sys,random
from kh import *
SEC=sys.argv[1];W=int(sys.argv[2]) if len(sys.argv)>2 else 844;H=int(sys.argv[3]) if len(sys.argv)>3 else 390;FACX=sys.argv[4] if len(sys.argv)>4 else 'seal'
ENG=os.environ.get('KH_ENG') or ('webkit' if 'wk' in sys.argv[5:] else 'chrome')
PRE=E(r"""
window.S={err:[]};
S.at=h=>{const d=new Date(socNow());d.setHours(Math.floor(h),Math.round(h%1*60),0,0);SOC.shift+=d-socNow();return new Date(socNow()).toString().slice(0,24)};
S.adv=(sec,step=1)=>{for(let i=0;i<sec;i+=step){SOC.shift+=step*1000;socTick()}if(SCREEN==='soc'&&$('#slog')){socLogFill(false);socRefreshParty()}return 1};
S.day=(n,h=22.1)=>{for(let k=0;k<n;k++){SOC.shift+=864e5;S.at(20);KH_LIFE_POLL.delete(SAVE.soc);socTick();if(CH.guild&&CH.guild.app)for(const a of CH.guild.app.list.slice(0,S.take||0))khInviteApprove(a.i);S.at(h);KH_LIFE_POLL.delete(SAVE.soc);SOC.shift+=61000;socTick()}return SAVE.soc.d};
S.fill=(n,min=40)=>{const W=SAVE.soc,g=CH.guild;for(const p of W.P.filter(p=>p.f===CH.fac&&p.L>=min&&!socInMyGuilds(p.i)).slice(0,n))guildDo(g,{k:'join',i:p.i,t:socNow()});return g.mem.length};
S.log=(n=30)=>[...document.querySelectorAll('#slog .sm')].slice(-n).map(e=>e.innerText.replace(/\n/g,' '));
S.vis=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0};
S.btn=(root='#ui')=>[...document.querySelectorAll(root+' button')].filter(S.vis).map(b=>{const r=b.getBoundingClientRect();return [b.innerText.replace(/\n/g,' ').slice(0,24),Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)]});
S.click=(sel,n=0)=>{const e=[...document.querySelectorAll(sel)].filter(S.vis)[n];if(!e)return '没有 '+sel;e.click();return e.innerText.replace(/\n/g,' ').slice(0,30)||'ok'};
S.text=(root,t)=>{const e=[...document.querySelectorAll(root+' button')].filter(S.vis).find(b=>b.innerText.includes(t));if(!e)return '没有按钮 '+t;e.click();return 'ok'};
// 溢出：文字被截、按钮出屏、按钮小于 30 像素
S.over=(root)=>{const R=document.querySelector(root);if(!R)return ['没有 '+root];const out=[],vw=innerWidth,vh=innerHeight;for(const e of R.querySelectorAll('button,b,span,small,p,h3,div')){if(!S.vis(e))continue;const r=e.getBoundingClientRect(),t=(e.innerText||'').trim();if(e.tagName==='BUTTON'){if(r.right>vw+1||r.left<-1||r.bottom>vh+1&&!e.closest('.scroll,.slog,.sq,.gmem,.ms-info')||r.top<-1&&!e.closest('.scroll,.slog'))out.push('按钮出屏 '+t.slice(0,14)+' '+[r.left,r.top,r.right,r.bottom].map(Math.round));}
 if(!e.children.length&&t&&e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).overflow==='hidden')out.push('文字被截 '+t.slice(0,30))}return [...new Set(out)].slice(0,40)};
return 1""")
async def start(cls='mage',gear='T1',lv=40,**kw):
    global g
    g=await boot(cls=cls,tree=0,gear=gear,lv=lv,fac=FACX,sex='male',w=W,h=H,engine=ENG,dpr=2,**kw)
    r=await g.ev(PRE)
    if r!=1:print('PRE',r)
    await g.ev(E("const d=new Date();d.setHours(20,30,0,0);SOC.shift=d-Date.now();CH.qd=CH.qd||{};CH.qd.q11=1;return 1"))
    print('进城',await city(g));await asyncio.sleep(2.2);return g
def P(*a):print(*[x if isinstance(x,str) else J(x) for x in a],flush=True)
async def ev(s):
    r=await g.ev(s)
    if isinstance(r,dict) and '__err' in r:P('!!报错',s[:120],r['__err'][:400])
    return r
async def shot(n):
    await asyncio.sleep(.35);p=await g.shot(SEC+'_'+n,q=80);return p
async def chat():
    await start();P('底栏',await ev("S.btn('#s-city')"));await shot('00城')
    await ev(E("Capital.service('chat');return SCREEN"));await asyncio.sleep(1);P('SCREEN',await ev("SCREEN"),'在线',await ev("socOnlineList(SAVE.soc,CH.fac,socNow()).length"))
    P('开场',await ev("S.log(20)"));await shot('01世界频道');P('按钮',await ev("S.btn('#s-soc')"));P('溢出',await ev("S.over('#s-soc')"))
    # 一句句发，推进 45 秒看有没有人接
    says=['大家好','有人一起练级吗','谢谢','幽都狱怎么打','梼杌碎骨怎么换坦','凶水泽来人','晒一下【%s】','求个公会','药水在哪买','自动战斗怎么开','竞技场几级能打','你们是机器人吗','怎么加好友','怎么建公会','秘境怎么开','这周什么词缀','周宝箱在哪领','我想退游了','傻逼','bug好多','什么时候更新','谁有坐骑','穷奇在哪掉','装备怎么强化','天赋怎么点','1','？','哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈']
    it=await ev("ITEM[socBragItem()]?.n||''")
    for s in says:
        s=s.replace('%s',it or '云锦护符');n0=await ev("SAVE.soc.log[CH.fac].length&&SAVE.soc.log[CH.fac].at(-1).t")
        r=await ev(E("SOC.nextW=socNow()+36e5;SOC.q=[];const inp=$('#sin');inp.value=%s;inp.oninput();$('#ssend').click();const left=inp.value;S.adv(50);const L=SAVE.soc.log[CH.fac],k=L.findLastIndex(m=>m.s===-1);return {left,mine:L[k]&&L[k].x,re:L.slice(k+1).map(m=>(m.s>=0?SAVE.soc.P[m.s].n+socLv(SAVE.soc,SAVE.soc.P[m.s],m.t):'系统')+'：'+m.x)}"%J(s)))
        P('问',s[:20],'→',r)
    await shot('02问答');
    # 塞网页代码、只有空格、超长、表情
    for s in ['<img src=x onerror="window.__x=1">','   ','<b>粗</b>&amp;"\'','😂😂😂👍','a'*80,'@不存在的人 在吗','@']:
        P('塞',s[:20],await ev(E("SOC.nextW=socNow()+36e5;const L=SAVE.soc.log[CH.fac],n=L.length,t=L.at(-1).t;const inp=$('#sin');inp.value=%s;inp.oninput&&inp.oninput();$('#ssend').click();return {len:L.length-n,last:L.at(-1).x.slice(0,90),n:L.at(-1).x.length,left:inp.value.slice(0,20),x:window.__x||0,imgs:document.querySelectorAll('#slog img').length}"%J(s))))
    await shot('03塞代码')
    # 点名问
    who=await ev(E("const W=SAVE.soc,p=socOnlineList(W,CH.fac,socNow()).find(p=>p.L>=40);return p&&[p.i,p.n,p.c]"));P('点名',who)
    for q in ['你能打什么位置？','你缺什么装备？','还记得上次打本吗？','你几级','一起打本吗','你是机器人吗','你在哪个公会','晚安','伪王怎么打','那然后呢','你喜欢我吗','滚']:
        r=await ev(E("SOC.nextW=socNow()+36e5;SOC.q=[];socSend('w','@'+%s+' '+%s);S.adv(30);const L=SAVE.soc.log[CH.fac],k=L.findLastIndex(m=>m.s===-1);return L.slice(k+1).map(m=>(m.s>=0?SAVE.soc.P[m.s].n:'系统')+'：'+m.x)"%(J(who[1]),J(q))));P('  @',q,'→',r)
    await shot('04点名')
    P('约队条',await ev("(document.querySelector('#soc-ready')||{}).innerText"));
    # 点头像开资料卡
    P('点人',await ev("S.click('#slog .sm[data-who]',3)"));await shot('05资料卡');P('卡上按钮',await ev("S.btn('#soc-card')"));P('卡文字',await ev("document.querySelector('#soc-card').innerText"));P('溢出',await ev("S.over('#soc-card')"))
    P('看装备',await ev("S.text('#soc-card','看装备')"));await shot('06资料卡装备');P(await ev("document.querySelector('#soc-card').innerText.slice(0,900)"))
    P('返回',await ev("S.text('#soc-card','返回成员资料')"));P('加好友',await ev("S.text('#soc-card','加好友')"));await shot('07加了好友');P('卡上按钮',await ev("S.btn('#soc-card')"))
    P('邀请',await ev("S.text('#soc-card','先建公会')"));await shot('08先建公会');P(await ev("(document.querySelector('#kh-invite')||{}).innerText"));P(await ev("S.text('#kh-invite','返回')"))
    P('@',await ev("S.text('#soc-card','@ 对话')"));await shot('09@对话');P('输入框',await ev("$('#sin').value"),'快捷问',await ev("[...document.querySelectorAll('.sq button')].map(b=>b.innerText)"))
    P('退出',await ev("S.click('#sx')"));await asyncio.sleep(1.5);P('SCREEN',await ev("SCREEN"),await ev("G&&G.pine&&G.pine.zone"));await shot('10回城')
async def guild():
    await start();await ev(E("Capital.service('guild');return SCREEN"));await asyncio.sleep(1);await shot('00没公会');P('按钮',await ev("S.btn('#s-soc')"));P(await ev("S.over('#s-soc')"))
    for i in (0,3,7,11):await ev("S.click('.gembs button',%d)"%i)
    await ev("S.click('.gcols button',2)");await ev(E("$('#gname').value='';$('#gname').oninput();$('#gmk').click();return SOCU.gv"));P('空名建会后',await ev("!!CH.guild"))
    await ev(E("$('#gname').value='<b>山</b>';$('#gname').oninput();return 1"));await shot('01选会徽')
    await ev(E("$('#gname').value='同舟共济山海行会'.slice(0,8);$('#gname').oninput();$('#gmk').click();return 1"));await asyncio.sleep(.5);await shot('02刚建好');P('公会',await ev("[CH.guild.n,CH.guild.mem.length,CH.guild.app&&CH.guild.app.list.length]"));P('页',await ev("$('#sbody').innerText.slice(0,500)"))
    P('申请',await ev("S.click('#gapp')"));await shot('03申请');P(await ev("$('#sbody').innerText.slice(0,700)"));P(await ev("S.over('#s-soc')"))
    P('同意',await ev("S.click('[data-acc]')"),'拒绝',await ev("S.click('[data-rej]')"));await shot('04处理后');n=await ev("CH.guild.mem.length");
    for _ in range(6):await ev("S.click('[data-acc]')")
    await shot('05处理完');P('成员',await ev("CH.guild.mem.length"));await ev("S.click('#gback')")
    await ev("S.adv(120)");await shot('06新会频道');P('频道',await ev("S.log(20)"))
    P('补成员',await ev("S.fill(16,34)"));P('过四天',await ev("S.day(4)"));await ev(E("S.at(20.6);buildSoc();return 1"));await asyncio.sleep(.6);await shot('07公会主页');P('溢出',await ev("S.over('#s-soc')"));P('页',await ev("$('#sbody').innerText.slice(0,1500)"))
    P('频道',await ev("S.log(40)"))
    for q in ['大家好','今晚几点出团','昨晚公会团打得怎么样','永夜王庭来人','谁带我打秘境','晚安','谢谢大家','我是会长','发红包']:
        r=await ev(E("SOC.nextG=socNow()+36e5;SOC.nextW=socNow()+36e5;SOC.q=[];socSend('g',%s);S.adv(45);const L=CH.guild.log,k=L.findLastIndex(m=>m.s===-1);return L.slice(k+1).map(m=>(m.s>=0?SAVE.soc.P[m.s].n:'系统')+'：'+m.x)"%J(q)));P('会内问',q,'→',r)
    await shot('08会内问答')
    P('点成员',await ev("S.click('.gmr[data-who]',2)"));await shot('09会员卡');P(await ev("document.querySelector('#soc-card').innerText"));P('钮',await ev("S.btn('#soc-card')"))
    P('请离',await ev("S.text('#soc-card','请他离会')"));await shot('10请离确认');P(await ev("$('#pbody').innerText"),await ev("S.btn('#s-pop')"));n0=await ev("CH.guild.mem.length");P(await ev("S.text('#s-pop','确认离会')"));await asyncio.sleep(.6);P('离会前后',n0,await ev("CH.guild.mem.length"),await ev("SCREEN"));await shot('11离会后')
    # 日报
    P('日报',await ev("S.click('#gauto')"));await shot('20日报');P(await ev("$('#sbody').innerText.slice(0,1600)"));P('溢出',await ev("S.over('#s-soc')"))
    P('战报',await ev("S.click('.ao-entry')"));await shot('21战报战斗');
    for i,k in enumerate(['loot','dmg','heal','chat']):
        P(k,await ev("S.click('[data-ao=\"section\"][data-v=\"%s\"]')"%k));await shot('22战报%s'%k);P(await ev("$('.ao-grid article').innerText.slice(0,500)"))
    P('返回',await ev("S.click('.ao-bar .btn')"))
    for k in ['staff','policy','pending']:
        P(k,await ev("S.click('[data-ao=\"page\"][data-v=\"%s\"]')"%k));await shot('23%s'%k);P(await ev("$('#sbody').innerText.slice(0,900)"));P('溢出',await ev("S.over('#s-soc')"))
    P('任命',await ev("S.click('[data-ao=\"page\"][data-v=\"staff\"]')"),await ev("S.click('[data-ao=\"post\"][data-v=\"captain\"]')"),await ev("S.click('[data-ao=\"office\"]')"));await shot('24任命团长');P('团长',await ev("CH.guild.mem.filter(m=>m.office).map(m=>SAVE.soc.P[m.i].n+m.office)"))
    P('规则',await ev("S.click('[data-ao=\"page\"][data-v=\"policy\"]')"));
    for k in ['first','heroic','legend','recruit','raid','five']:P(k,await ev("S.click('[data-ao=\"toggle\"][data-v=\"%s\"]')"%k),await ev("CH.guild.auto.%s"%k))
    for k in ['roll','dkp','lead','fair']:P(k,await ev("S.click('[data-ao=\"rule\"][data-v=\"%s\"]')"%k),await ev("CH.guild.auto.rule"))
    await shot('25规则改过')
    await ev(E("CH.guild.auto.five=true;CH.guild.auto.raid=true;CH.guild.auto.first=true;SOC.shift+=864e5;S.at(20);socTick();SOCU.gv='auto';SOCU.ao={};buildSoc();return 1"));await shot('26召集前');P(await ev("$('.ao-grid aside').innerText"))
    P('召集',await ev("S.click('[data-ao=\"preview\"]')"));await shot('27出发名单');P(await ev("$('#sbody').innerText.slice(0,900)"));P('出发',await ev("S.click('[data-ao=\"run\"]')"));await shot('28出团结果');P(await ev("$('#sbody').innerText.slice(0,1200)"))
    P('再点一次',await ev("S.click('.ao-bar .btn')"));await shot('29已出过团');P(await ev("$('.ao-grid aside').innerText"))
async def flag():      # 公会三级、五级回主城看有没有旗；街上有没有别的玩家
    await start();await ev(E("guildNew(CH,'同舟',2,1);S.fill(12,30);CH.guild.pts=170;CH.guild.lvS=2;S.adv(8);return 1"));P('等级',await ev("guildLv(CH.guild)"),await ev("CH.guild.log.slice(-4).map(m=>m.x)"))
    await ev(E("Capital.refresh();return 1"));await asyncio.sleep(2);await shot('01三级公会');
    P('街上的人',await ev(E("const d=G.pine;const n=[];for(const k of ['friends','folk','people','npcs'])if(Array.isArray(d[k]))n.push([k,d[k].map(x=>x.name||x.n)]);return n")),'在线人数',await ev("socOnlineList(SAVE.soc,CH.fac,socNow()).length"))
    await hud(g,False);await shot('02藏界面');
    z=await ev("G.pine.zone")
    for i,(dx,dy) in enumerate([(-300,40),(300,40),(0,-200),(0,220)]):
        await ev(E("const p=dFocus(G.pine.zone,'plaza'),q=DT.snap(G.pine.zone,p.x+(%d),p.y+(%d)),d=G.pine;G.player.x=G.player.px=q.x*d.K;G.player.y=G.player.py=q.y*d.KY;d.p.x=q.x;d.p.y=q.y;return 1"%(dx,dy)));await asyncio.sleep(1.2);await shot('03街%d'%i)
    sheet([SEC+'_03街%d'%i for i in range(4)],SEC+'_04街拼图',2,800)

TOASTS="S.toasts=S.toasts||[];if(!S.tw){S.tw=1;const o=toast;toast=(...a)=>{S.toasts.push(String(a[0]));return o(...a)}}return S.toasts.splice(0)"
async def toasts():return await ev(E(TOASTS))
async def txt(sel,n=900):return await ev("(document.querySelector(%s)?.innerText||'').replace(/\\n+/g,' | ').slice(0,%d)"%(J(sel),n))
BOX="#s-bonds"
async def reopen(i='null'):
    await ev(E("$('#s-bonds')?.remove();khBondsOpen(%s);return 1"%i));await asyncio.sleep(.25)
async def friends(n,lo=1):      # 真的点搜索、加好友
    return await ev(E("const W=socWorld(),t=socNow();khPals();const L=W.P.filter(p=>p.f===CH.fac&&p.L>=%d&&socOnline(W,p,t)&&!khPals().includes(p.i)).slice(0,%d);for(const p of L)khPalEdit(p);return L.map(p=>[p.i,p.n,p.c,socLv(W,p,t)])"%(lo,n)))
async def bonds():
    await start();await toasts()
    P('打开',await ev(E("Capital.service('friends');return SCREEN")));await asyncio.sleep(1);P('空好友页',await ev("SCREEN"),await txt(BOX,500));await shot('00空');P('按钮',await ev("S.btn('#s-bonds')"));P('溢出',await ev("S.over('#s-bonds')"))
    for q in ['小','zzzz','<b>x','A','']:
        P('搜',q,await ev(E("const i=document.querySelector('#s-bonds input');if(!i)return '没有搜索框';i.value=%s;i.oninput();const R=[...document.querySelectorAll('#s-bonds .kp-results>div')];return [R.length,R.slice(0,4).map(e=>e.innerText.replace(/\n/g,' '))]"%J(q))))
    await shot('01搜索');P('加第一个',await ev("S.click('#s-bonds .kp-results .kp-btn',0)"),await toasts());await shot('02加好友后');P(await txt(BOX,400))
    more=await friends(4,38);P('再加四个',more,await toasts());await reopen()
    await ev(E("const W=SAVE.soc,p=W.P.find(p=>p.f===CH.fac&&!socOnline(W,p,socNow())&&!khPals().includes(p.i));khPalEdit(p);return p.n"));await reopen();await shot('03六位好友');P('名单',await ev("[...document.querySelectorAll('#s-bonds .kp-row')].map(e=>e.innerText.replace(/\\n/g,' '))"));P('溢出',await ev("S.over('#s-bonds')"))
    await ev("S.click('#s-bonds .kp-row',1)");P('看装备',await ev("S.text('#s-bonds','看装备')"));await shot('04看装备');P(await txt('#s-bonds .kp-gear',700));P('点一件',await ev("S.click('#s-bonds .kp-gear button',1)"));await shot('05装备详情');P(await ev("SCREEN"),await txt('#s-pop',500));P('返回',await ev("S.text('#s-pop','返回')"),await ev("SCREEN"));await ev("S.text('#s-bonds','返回聊天')")
    for k in range(4):
        P('快捷',k,await ev("S.click('#s-bonds footer .kp-btn',%d)"%k),await toasts());
    P('对话',await txt('#s-bonds .kp-log',900));await shot('06快捷四句')
    t=await ev(E("const a=performance.now();for(let i=0;i<30;i++)document.querySelectorAll('#s-bonds footer .kp-btn')[3].click();return [Math.round(performance.now()-a),CH.khRel.mail.length,document.querySelectorAll('#s-bonds .kp-message').length]"));P('连点三十次哈哈哈 毫秒、信箱封数、气泡数',t,await toasts());await shot('07连点')
    P('···',await ev("S.click('#s-bonds .kp-more')"));await shot('08更多');P('删除',await ev("S.text('#s-bonds','删除好友')"));await shot('09删除确认');P(await txt('#s-pop',300));P('取消',await ev("S.text('#s-pop','取消')"),await ev("khPals().length"));await ev("S.click('#s-bonds .kp-more')");await ev("S.text('#s-bonds','删除好友')");P('确认删',await ev("S.click('#s-pop #pbtns button',1)"),await ev("khPals().length"),await ev("SCREEN"),await txt(BOX,300))
    # 离线的好友
    P('离线好友',await ev(E("const W=SAVE.soc,i=khPals().find(i=>!socOnline(W,W.P[i],socNow()));if(i==null)return '没有离线的';$('#s-bonds')?.remove();khBondsOpen(i);return W.P[i].n")));P('对他说在吗',await ev("S.click('#s-bonds footer .kp-btn',0)"),await toasts());P('约他打本',await ev("S.text('#s-bonds','一起打本')"),await toasts(),await ev("SCREEN"));await shot('10离线好友')
    # 约在线好友打本
    P('在线好友',await ev(E("const W=SAVE.soc,i=khPals().find(i=>socOnline(W,W.P[i],socNow())&&socLv(W,W.P[i],socNow())>=40);if(i==null)return '没有在线满级的';$('#s-bonds')?.remove();khBondsOpen(i);return W.P[i].n")));P('一起打本',await ev("S.text('#s-bonds','一起打本')"),await toasts());await asyncio.sleep(.6);P(await ev("SCREEN"),await txt('#s-meet',700));await shot('11约好友进集合石');P('返回',await ev("S.text('#s-meet','返回')"),await ev("SCREEN"));await asyncio.sleep(.3);await shot('12返回后')
    # 申请
    P('塞两份申请',await ev(E("const W=SAVE.soc,t=socNow();for(const p of W.P.filter(p=>p.f===CH.fac&&!khPals().includes(p.i)).slice(20,22))CH.khPalAsk.push({i:p.i,t});return CH.khPalAsk.length")));await reopen();await shot('13申请');P(await txt('#s-bonds .kp-prompt'));P('同意',await ev("S.text('#s-bonds .kp-prompt','同意')"),await toasts(),await ev("[khPals().length,CH.khPalAsk.length]"));P('忽略',await ev("S.text('#s-bonds .kp-prompt','忽略')"),await ev("[khPals().length,CH.khPalAsk.length]"))
    # 每种来信和每个动作
    P('=====来信')
    who=await ev(E("const W=SAVE.soc,t=socNow();return khPals().map(i=>W.P[i]).filter(p=>socOnline(W,p,t)&&socLv(W,p,t)>=40).map(p=>p.i)"));P('在线满级好友',who)
    i=who[0] if who else 0
    L=[('普通本 走','要不要一起去星陨遗迹？','invite','ruins',{},['go']),('普通本 等我半小时','凶水泽走一趟？','invite','xiong',{},['later']),('再来一封也等半小时','黑水玄宫，你有空吗？','invite','xuangong',{},['later','decline']),('取消约定','','','',None,['cancel']),('秘境 走','我有块 +3 凶水泽 的镇石，来不来？','invite','xiong',{'ks':{'dg':'xiong','lv':3,'own':False}},['go']),('秘境 等我半小时','+3 北极天柜 走一趟？就差你了','invite','tiangui',{'ks':{'dg':'tiangui','lv':3,'own':False}},['later']),('秘境 取消','','','',None,['cancel']),('团本复练','上回一起打饕餮，还剩 32% 血，再试试？','raid','youdu',{},['go']),('求带','我想打流波海墟，你方便带我一趟吗？','help','liubo',{},['decline']),('晒装备 恭喜','刚换上【%s】，好看吗？','share','',{'item':1},['reply']),('满级 羡慕','我满级了！','share','',{},['envy']),('过层 带带我','我过了 6 层凶水泽！','share','',{},['guide']),('谢礼 收下','谢谢带我！这 10 金币你收着','share','',{'gift':10},['take']),('谢礼 不用','谢谢带我！这 10 金币你收着啦','share','',{'gift':10},['pass']),('心愿','你想要的【%s】，饕餮有机会掉。去幽都狱碰碰运气？','wish','youdu',{},['later']),('重逢','好久不见，还记得我吗？','return','',{},['reply']),('徒弟','我 40 级了！','apprentice','',{},['reply']),('问好','今天想去哪？有需要我就来。','hello','',{},['reply'])]
    j=0
    for name,x,kind,dg,extra,acts in L:
        if extra is not None:
            ii=who[j%len(who)] if who else 0;j+=1
            r=await ev(E("const W=SAVE.soc,p=W.P[%d];let x=%s;const id=Object.values(socEq(p,socLv(W,p,socNow())))[2];if(x.includes('%%s'))x=x.replace('%%s',ITEM[id].n);SOC.shift+=1000;const m=khLetterSend(CH,p,x,%s,%s,socNow());if(!m)return '没发出去';const e=%s;if(e.item)m.item=id;if(e.gift)m.gift=e.gift;if(e.ks)m.ks=e.ks;S.m=m;$('#s-bonds')?.remove();khBondsOpen(p.i);return [p.n,khLetterActions(m).map(a=>a.label)]"%(ii,J(x),J(kind),J(dg),J(extra))))
            P('信',name,r)
        else:P('信',name,await ev("khLetterActions(S.m).map(a=>a.label)"))
        await shot('20信_'+name.replace(' ',''))
        for a in acts:
            g0=await ev("CH.gold")
            r=await ev(E("const a=khLetterActions(S.m).find(a=>a.key===%s);if(!a)return '没有这个按钮';return S.text('#s-bonds .kp-log',a.label)+' '+a.label"%J(a)));await asyncio.sleep(.9)
            P('  点',a,r,'→',await ev("[SCREEN,S.m.state||'',S.m.answer||'',S.m.reply||'',S.m.until?Math.round((S.m.until-socNow())/60000):0,G?G.dgId||'城':'']"),'金币',g0,await ev("CH.gold"),'提示',await toasts());await shot('21点后_'+name.replace(' ','')+a)
            sc=await ev("SCREEN")
            if sc=='meet':P('   集合石',await txt('#s-meet',500));await ev("S.text('#s-meet','返回')")
            if sc in('play','') or await ev("!!G&&!!G.dg"):
                P('   进了副本',await ev("G&&G.dgId&&[G.dgId,G.ks&&G.ks.lv,G.party.map(u=>u.name)]"));await ev(E("enterCity();return 1"));await asyncio.sleep(2)
            if sc=='pop':P('   弹窗',await txt('#s-pop',400));await ev("S.click('#s-pop #pbtns button',0)")
        if (await ev("S.m.state"))=='go':await ev(E("const a=khLetterActions(S.m).find(a=>a.key==='cancel');if(a)khLetterAct(S.m,'cancel',()=>{});return S.m.state"))
    # 约好半小时没去
    P('过期',await ev(E("const W=SAVE.soc,p=W.P[%d];SOC.shift+=1000;const m=khLetterSend(CH,p,'去星陨遗迹走走？','invite','ruins',socNow());$('#s-bonds')?.remove();khBondsOpen(p.i);S.m=m;return S.text('#s-bonds .kp-log','等我半小时')"%i)),await ev("[S.m.state,S.m.reply]"));await ev(E("SOC.shift+=31*60000;return 1"));await reopen(i);P('31分钟后',await ev("[S.m.state,S.m.reply]"));await shot('22过期')
    # 会员想离会、分装异议
    P('建会',await ev(E("$('#s-bonds')?.remove();guildNew(CH,'同舟',2,1);S.fill(16,38);const W=SAVE.soc,u=CH.guild.mem.find(m=>socOnline(W,W.P[m.i],socNow())),p=W.P[u.i];khLifeEnsure&&khLifeEnsure(CH.guild);u.warnedAt=socNow()-1000;u.talkedAt=0;u.mood=10;u.trust=20;u.loyal=20;S.u=u;return [p.n,khLifeTrust(u),Object.keys(u)]")))
    P('他来信',await ev(E("const W=SAVE.soc,p=W.P[S.u.i];const m=khLetterSend(CH,p,'会长，我有点想离会，能聊聊吗？','hello','',socNow());if(!m)return '没发出';m.issue='mood'+S.u.warnedAt;S.m=m;khBondsOpen(p.i);return khLetterActions(m).map(a=>a.label)")));await shot('23想离会');P('挽留',await ev("S.text('#s-bonds .kp-log','挽留')"),await ev("[S.m.state,S.m.reply,CH.guild.mem.length]"),await toasts());await shot('24挽留后')
    # 上限
    P('加满',await ev(E("const W=SAVE.soc;for(const p of W.P.filter(p=>p.f===CH.fac)){if(khPals().length>=50)break;khPalEdit(p)}S.toasts.length=0;const q=W.P.find(p=>p.f===CH.fac&&!khPals().includes(p.i));const r=khPalEdit(q);return [khPals().length,r]")),await toasts())
    P('五十人打开毫秒',await ev(E("$('#s-bonds')?.remove();const a=performance.now();khBondsOpen();return Math.round(performance.now()-a)")));await shot('25五十位好友');P('关',await ev("S.click('#s-bonds .kp-close')"),await ev("SCREEN"));await asyncio.sleep(1.5);P(await ev("SCREEN"),await ev("G&&G.pine&&G.pine.zone"));await shot('26关掉回城')
MS='#s-meet'
async def ms(a,v=None,n=0):
    sel=MS+' [data-ms-act="%s"]'%a+('' if v is None else '[data-v="%s"]'%v);r=await ev("S.click(%s,%d)"%(J(sel),n));await asyncio.sleep(.12);return r
FILL=r"""(()=>{const el=()=>document.querySelector('#s-meet');const hit=(a,v)=>{const b=[...el().querySelectorAll('[data-ms-act="'+a+'"]')].find(b=>(v===undefined||b.dataset.v===String(v))&&!b.disabled);if(b)b.click();return !!b};let t=0,r=0;for(let i=0;i<40;i++){const f=el().querySelector('.ms-free');if(!f)break;f.click();t++;if(hit('pick',0)&&(t++,hit('invite')))t++;else {hit('refresh');r++}}return {点了:t,换批:r,还空:el().querySelectorAll('.ms-free').length}})()"""
CAND="[...document.querySelectorAll('#s-meet .ms-list .ms-row')].map(e=>e.innerText.replace(/\\n/g,' '))"
async def meet():
    await start();await toasts();P('进',await ev(E("CH.qd.q11=1;Capital.service('stone');return SCREEN")));await asyncio.sleep(1.2);P(await ev("SCREEN"),await txt(MS,900));await shot('00集合石');P('按钮',await ev("S.btn('#s-meet')"));P('溢出',await ev("S.over('#s-meet')"))
    P('五人',await ms('kind','five'));await shot('01五人');P('选副本',await ms('modal','dg'));await shot('02选副本');P(await txt(MS+' .ms-mask',500))
    for d in ['ruins','xiong','xuangong','liubo','tiangui']:
        P('  选',d,await ms('target',d),await txt(MS+' .ms-foot',200));await ms('modal','dg')
    P('选回',await ms('target','ruins'));P('职业筛选',await ms('modal','class'));await shot('03职业');P(await txt(MS+' .ms-mask',300))
    for c in ['warrior','paladin','priest','mage','hunter','rogue']:
        P('  ',c,await ms('class',c),await ev(CAND));await ms('modal','class')
    await ms('class','')
    for f in ['tank','heal','dps','']:P('  职责',f,await ms('filter',f),await ev(CAND),await txt(MS+' .ms-page',60))
    seen=[]
    for k in range(4):
        for p in range(12):
            seen+=await ev(CAND) or [];b=await ev("[...document.querySelectorAll('#s-meet [data-ms-act=\"page\"][data-v=\"1\"]')].map(b=>b.disabled)[0]")
            if b is not False:break
            await ms('page','1')
        await ms('refresh')
    P('四批看到的人次、人数',len(seen),len(set(seen)));P('点人',await ms('pick','0'));await shot('04看人');P(await txt(MS+' .ms-info',400))
    for k in range(3):P('  主修',k,await ms('spec',str(k)),await txt(MS+' .ms-title',120))
    P('点装备',await ev("S.click('#s-meet [data-ms-act=\"gear\"]',2)"),await txt(MS+' .ms-note',100));P('成长',await ms('modal','journey'));await shot('05成长');P(await txt(MS+' .ms-story',1200));P('溢出',await ev("S.over('#s-meet .ms-story')"));P('返回',await ev("S.text('#s-meet .ms-story','返回')"))
    P('没人时点出发',await ev(E("const b=document.querySelector('#s-meet [data-ms-act=\"go\"]');return [b.disabled,b.innerText]")));P('凑五人',await ev(FILL));await shot('06满员');P(await txt(MS+' .ms-team',400),await txt(MS+' .ms-foot',200))
    P('点队员',await ev("S.click('#s-meet .ms-team .ms-row',2)"));P('换人',await ms('replace'));P('移出',await ev("S.click('#s-meet .ms-team .ms-row',2)"),await ms('remove'),await txt(MS+' .ms-foot',160));P('保存',await ms('save'),await txt(MS+' .ms-foot',160))
    P('乙队',await ms('team','1'),await txt(MS+' .ms-team',160));P('甲队',await ms('team','0'),await txt(MS+' .ms-team',160));await ev(FILL);P('保存',await ms('save'))
    P('返回',await ev("S.text('#s-meet','返回')"));await asyncio.sleep(1.2);P(await ev("SCREEN"));await ev(E("Capital.service('stone');return 1"));await asyncio.sleep(1);await ms('kind','five');P('再进队还在',await txt(MS+' .ms-team',300))
    P('系统组队',await txt(MS+' [data-ms-act="auto"]'),await ms('auto'));await asyncio.sleep(2.5);P('进本',await ev("G&&[G.dgId,G.party.map(u=>[u.name,u.cls,u.il,+(u.skill||0).toFixed(2)])]"),await toasts());await shot('07系统组队进本');await ev(E("enterCity();return 1"));await asyncio.sleep(2)
    # 自己组的五人出发
    await ev(E("Capital.service('stone');return 1"));await asyncio.sleep(1);await ms('kind','five');P('补满',await ev(FILL));t=await txt(MS+' .ms-team',400);P('出发',await ms('go'));await asyncio.sleep(2.5);P('选的人',t);P('进本的人',await ev("G&&[G.dgId,G.party.map(u=>[u.name,u.cls,u.il])]"));await ev(E("enterCity();return 1"));await asyncio.sleep(2)
    # 团本
    await ev(E("Capital.service('stone');return 1"));await asyncio.sleep(1);P('团本',await ms('kind','raid'));await shot('10团本');P(await txt(MS,700));P('溢出',await ev("S.over('#s-meet')"));P('选本',await ms('modal','dg'));await shot('11团本选本');P(await txt(MS+' .ms-mask',500));await ms('difficulty','heroic');await shot('12英雄');P(await txt(MS+' .ms-mask',500));await ms('target','youdu')
    P('难度',await ms('difficulty','normal'),await txt(MS+' .ms-foot',200));P('策略',await ms('modal','marchPace'));await shot('13推进策略');P(await txt(MS+' .ms-mask',600));await ev("S.text('#s-meet .ms-mask','返回')")
    P('候选',await ev(CAND));P('凑十人',await ev(FILL));await shot('14团本满员');P(await txt(MS+' .ms-team',700));P('底部',await txt(MS+' .ms-foot',200));P('溢出',await ev("S.over('#s-meet')"))
    P('职业',await ev("(()=>{const c={};document.querySelectorAll('#s-meet .ms-team small').forEach(e=>{const k=e.innerText.split(' ').pop();c[k]=(c[k]||0)+1});return c})()"));P('出发',await ms('go'));await asyncio.sleep(3);P('进团',await ev("G&&[G.dgId,G.party.map(u=>[u.name,u.cls,u.race,u.il,+(u.skill||0).toFixed(2)])]"),await toasts());await shot('15进团本');await ev(E("enterCity();return 1"));await asyncio.sleep(2)
    # 秘境
    await ev(E("Capital.service('stone');return 1"));await asyncio.sleep(1);P('秘境',await ms('kind','ks'));await shot('20秘境');P(await txt(MS,1200));P('按钮',await ev("S.btn('#s-meet')"));P('溢出',await ev("S.over('#s-meet')"))
    P('秘境分',await ms('ksmedals'));await shot('21秘境分');P(await txt(MS+' .ms-mask',600));P('关',await ms('kscancel'))
    for t in ['apps','visitors','find']:P('页',t,await ms('kstab',t),await ev(CAND));await shot('22秘境'+t)
    P('选一支队',await ev("S.click('#s-meet .ms-list .ms-row',0)"));await shot('23别人的队');P(await txt(MS+' .ms-info',600))
    ok=''
    for k in range(5):
        a=await ev("S.click('#s-meet .ms-list .ms-row',%d)"%k);b=await txt(MS+' .ms-action',40);c=await ms('ksapply') if '申请' in (b or '') else '-';d=await txt(MS+' .ms-foot',120);P('  车',k,a,b,c,d)
        if '进本' in (await txt(MS+' .ms-action',40) or ''):ok=k;break
    await shot('24申请结果')
    if ok!='':
        P('进本',await ms('ksjoin'));await asyncio.sleep(3);P(await ev("G&&[G.dgId,G.ks&&[G.ks.lv,G.ks.own],G.party.map(u=>[u.name,u.cls,u.il])]"));await shot('25上别人的车');await ev(E("enterCity();return 1"));await asyncio.sleep(2);await ev(E("Capital.service('stone');return 1"));await asyncio.sleep(1);await ms('kind','ks')
    P('导入',await ms('ksimport'));await shot('26导入');P(await txt(MS+' .ms-mask',200));P('复制甲队',await ms('kscopy','0'),await txt(MS+' .ms-foot',160));P(await txt(MS+' .ms-team',300))
    P('点队员',await ev("S.click('#s-meet .ms-team .ms-row',2)"));await shot('27秘境队员');P(await txt(MS+' .ms-info',500));P('移出',await ev("S.text('#s-meet .ms-action','移出')"),await txt(MS+' .ms-foot',160))
    P('空位',await ev("S.click('#s-meet .ms-team .ms-free',0)"),await ev(CAND));P('选',await ev("S.click('#s-meet .ms-list .ms-row',0)"));P('收进',await ms('kspick'),await txt(MS+' .ms-foot',160));P('谢绝',await ms('kskick'));await shot('28谢绝');P(await txt(MS+' .ms-mask',200));P('确认',await ms('ksconfirm'),await txt(MS+' .ms-foot',160))
    for k in range(8):
        if not await ev("!!document.querySelector('#s-meet .ms-team .ms-free')"):break
        await ev("S.click('#s-meet .ms-team .ms-free',0)")
        if not await ev(CAND):await ms('kstab','visitors')
        await ev("S.click('#s-meet .ms-list .ms-row',0)");P('  补',await ms('kspick'),await txt(MS+' .ms-foot',90))
    await shot('29秘境满员');P('开始',await ms('ksgo'));await asyncio.sleep(3);P(await ev("G&&[G.dgId,G.ks&&G.ks.lv,G.party.map(u=>[u.name,u.cls,u.il])]"),await toasts());await shot('30秘境进本');await ev(E("enterCity();return 1"));await asyncio.sleep(2);P('放弃后',await toasts(),await ev("CH.keystone"));await shot('31放弃回城')
async def crew():
    await start();await toasts();P('五人本',await five(g,'ruins'));await asyncio.sleep(1.5);P('队伍',await ev("G.party.map(u=>[u.name,u.cls,u.il,+(u.skill||0).toFixed(2),u.rep||''])"));await shot('00五人本')
    P('点队友格',await ev(E("const f=HUD.frames[1];return crewTap({x:f.x+6,y:f.y+6})")));await asyncio.sleep(.4);await shot('01队友卡');P(await txt('#s-pop',500));P('按钮',await ev("S.btn('#s-pop')"));P('溢出',await ev("S.over('#s-pop')"))
    P('看装备',await ev("S.click('#pbody [data-crew-gear]')"));await shot('02当前装备');P(await txt('#s-pop',500));P('近期获装',await ev("S.text('#s-pop','近期获装')"));await shot('03近期获装');P(await txt('#s-pop',400));P('返回',await ev("S.text('#s-pop','返回队友资料')"))
    old=await ev("G.party[1].name");P('换人',await ev("S.text('#s-pop','换人')"));await shot('04招人');P(await txt('#s-pop',500));names=[]
    for k in range(8):names.append(await ev("[...document.querySelectorAll('#pbody .zr')].map(e=>e.innerText.replace(/\\n/g,' '))"));await ev("S.text('#s-pop','换一批')")
    for n in names[:4]:P('  批',n)
    P('八批人次',sum(len(n or []) for n in names),'不同',len({x for n in names for x in (n or [])}));P('选第一个',await ev("S.click('#pbody .zr',0)"),await toasts());await asyncio.sleep(1.2);await shot('05新人跑来');P('队伍',await ev("G.party.map(u=>[u.name,u.cls,u.il])"),'记仇',await ev("CH.crewMem[%s]"%J(old)))
    P('头顶话',await ev(E("G.party.slice(1).forEach((u,i)=>crewSay(u,['hit','die','intr','pull'][i%4],1));return [...SAYS.values()].map(s=>s.s)")));await asyncio.sleep(.3);await shot('06头顶话')
    P('打完',await ev(E("G.result='win';G.st.deaths=0;const r=[];try{showResult()}catch(e){r.push(String(e.stack).slice(0,300))}return [SCREEN,r,CH.khPalAsk]")));await asyncio.sleep(.5);await shot('07结算');P(await txt('#s-pop',700));P('加好友',await ev("S.click('#pbody [data-kp-add]',0)"),await ev("[...document.querySelectorAll('#pbody [data-kp-add]')].map(b=>b.innerText)"),await toasts());await shot('08已添加');P('好友',await ev("khPals().map(i=>SAVE.soc.P[i].n)"));await ev(E("enterCity();return 1"));await asyncio.sleep(2)
    # 团本
    P('进团',await raid(g,'youdu'));await asyncio.sleep(1.5);P('队伍',await ev("G.party.map(u=>[u.name,u.cls,u.race,u.il,+(u.skill||0).toFixed(2),u.soc!==undefined?'世界':'旅人'])"));await shot('10团本')
    P('点第三格',await ev(E("const f=HUD.frames[3];return crewTap({x:f.x+6,y:f.y+6})")));await asyncio.sleep(.4);await shot('11团本队友卡');P(await txt('#s-pop',600));P('换人',await ev("S.text('#s-pop','换人')"));await shot('12团本招人');P(await txt('#s-pop',700));P('溢出',await ev("S.over('#s-pop')"));P('返回',await ev("S.text('#s-pop','返回')"));P('留队',await ev("S.text('#s-pop','留队')"),await ev("SCREEN"))
    P('有人想歇',await ev(E("const u=G.party[4];u.khBreak=true;G.khCrew.ask=u.id;SAYS.set(u.id,{s:'我想歇一场',t:0,life:4.6});openCrewCard(u);return u.name")));await shot('13想歇一场');P(await txt('#s-pop',600));P('再试一次',await ev("S.text('#s-pop','再试一次')"),await toasts());await ev(E("const u=G.party[4];u.khBreak=true;openCrewCard(u);return 1"));P('让他休息',await ev("S.text('#s-pop','让他休息')"));P('选',await ev("S.click('#pbody .zr',1)"),await toasts());await asyncio.sleep(1);await shot('14换好');P('队伍',await ev("G.party.map(u=>u.name)"),await ev("CH.crewMem"))
    # 战斗里点格子：指定治疗目标，不弹卡
    P('散队回城',await ev(E("enterCity();return 1")));await asyncio.sleep(2.2);P(await ev("SCREEN"),await ev("G&&G.pine&&G.pine.zone"));await shot('15回城')
async def mailcity():      # 站在主城里，好友、公会会不会来信
    await start();await toasts();P('好友',await friends(6,30));P('公会',await ev(E("guildNew(CH,'同舟',2,1);S.fill(14,38);S.at(12.2);return CH.guild.mem.length")));n=[]
    for k in range(75):
        await ev(E("SOC.shift+=300000;return 1"));await asyncio.sleep(1.05)
        if k%6==5:n.append(await ev("[new Date(socNow()).toString().slice(16,21),(CH.khRel?.mail||[]).length,(CH.khRel?.mail||[]).filter(m=>!m.read).length,khRelUnread(),!!document.querySelector('#kh-friends.dot,#cbar .dot')]"));P(n[-1])
    P('信',await ev("(CH.khRel?.mail||[]).map(m=>[new Date(m.t).toString().slice(4,21),SAVE.soc.P[m.i].n,m.kind,m.x])"));await shot('00主城收信');P('SCREEN',await ev("SCREEN"),'红点',await ev("[...document.querySelectorAll('#s-city .dot,#cbar .dot')].map(e=>e.innerText||e.id)"));await ev(E("Capital.service('friends');return 1"));await asyncio.sleep(1);await shot('01好友页');P(await txt(BOX,600))
OFFJS="""(()=>{const o=+(localStorage.getItem('__off')||0);if(!o)return;const D=Date;window.Date=new Proxy(D,{construct(t,a){return a.length?new t(...a):new t(t.now()+o)},get(t,k){return k==='now'?()=>t.now()+o:typeof t[k]==='function'&&k!=='prototype'?t[k].bind(t):t[k]},apply(){return new D(D.now()+o).toString()}})})()"""
async def off():      # 关掉网页过 N 天再打开，走真实的首页进入
    N=float(next((a[3:] for a in sys.argv if a.startswith('off') and a!='off'),'30'))
    await start(init=OFFJS);await toasts();P('公会好友',await ev(E("SOC.shift=0;guildNew(CH,'同舟',2,1);S.fill(18,34);return CH.guild.mem.length")),await friends(6,20));await ev("S.adv(1200)");await ev(E("khRelTick(SAVE.soc,socNow());CH.last=Date.now();khWriteDisk();return 1"));P('走前',await ev(E("return [Math.round(JSON.stringify(SAVE).length/1024),new Date().toString().slice(0,21),SAVE.soc.d,CH.guild.mem.length]")))
    await ev(E("localStorage.setItem('__off',%d);return 1"%int(N*864e5)));await g.pg.reload();await g.pg.wait_for_function('!!window.__ev',timeout=60000);await asyncio.sleep(1.5);await ev(TOUCH);P(await ev(PRE));await toasts();P('回来',await ev("new Date().toString().slice(0,21)"),await ev("SCREEN"),await txt('#s-home',200));await shot('00首页')
    import time as T;t=T.time();P('点开始',await ev("S.click('#khGo')"));sc=[]
    for k in range(60):
        s=await ev("[SCREEN,(([...document.querySelectorAll('#app>div')].find(e=>/整理离线/.test(e.innerText))||{}).innerText||''),G&&G.pine?G.pine.zone:'']")
        if not sc or sc[-1][1]!=s:sc.append([round(T.time()-t,2),s])
        if k in(0,2,4):await shot('01进城中%d'%k)
        if s and s[0]=='play' and s[2]:break
        if s and s[0]=='pop':P('弹窗',await txt('#s-pop',400));await shot('02弹窗');await ev("S.click('#s-pop #pbtns button',0)")
        if s and s[0]=='title':await ev("S.click('#tgo')")
        await asyncio.sleep(.15)
    P('过程',sc);await asyncio.sleep(3);await shot('03到主城');P('提示',await toasts());P('红点',await ev("[...document.querySelectorAll('#s-city .dot,#cbar .dot')].map(e=>(e.innerText||e.id).trim())"));P('存档KB',await ev("Math.round(JSON.stringify(SAVE).length/1024)"),'世界',await ev("[SAVE.soc.d===socDayN(socNow()),SAVE.soc.P.length,SAVE.soc.P.filter(p=>p.L>=40).length]"),'公会',await ev("[CH.guild.mem.length,CH.guild.auto.reports.length,CH.guild.app&&CH.guild.app.list.length]"),'信',await ev("(CH.khRel?.mail||[]).map(m=>[m.kind,m.x,m.state||''])"))
    await ev(E("Capital.service('chat');return 1"));await asyncio.sleep(1);await shot('04世界频道');P('频道',await ev("S.log(12)"));await ev("S.click('#stabs .tab[data-k=\"g\"]')");await asyncio.sleep(.5);await shot('05公会');P('公会频道',await ev("S.log(14)"));await ev("S.click('#gauto')");await shot('06日报');P(await txt('#sbody',900));await ev("S.click('#sx')");await asyncio.sleep(1);await ev(E("Capital.service('friends');return 1"));await asyncio.sleep(.8);await shot('07好友');P(await txt(BOX,600))
async def small():      # 小屏、大屏、平板、苹果内核：每页看有没有出屏、被截
    await start();await toasts();P('备料',await friends(7,30),await ev(E("guildNew(CH,'同舟共济',2,1);S.fill(18,34);return CH.guild.mem.length")));await ev("S.day(2)");await ev(E("S.at(20.5);const W=SAVE.soc,p=W.P[khPals()[0]];khLetterSend(CH,p,'要不要一起去星陨遗迹？','invite','ruins',socNow());return 1"))
    pages=[('世界',"openSoc('w')",'#s-soc'),('公会',"openSoc('g')",'#s-soc'),('日报',"S.click('#gauto')",'#s-soc'),('任命',"S.click('[data-ao=\"page\"][data-v=\"staff\"]')",'#s-soc'),('规则',"S.click('[data-ao=\"page\"][data-v=\"policy\"]')",'#s-soc'),('战报',"[S.click('[data-ao=\"page\"][data-v=\"reports\"]'),S.click('.ao-entry')]",'#s-soc'),('资料卡',"socCard(khPals()[0])",'#soc-card')]
    await ev(E("Capital.service('chat');return 1"));await asyncio.sleep(1)
    for n,js,root in pages:
        P(n,await ev("(()=>{%s;return SCREEN})()"%js));await asyncio.sleep(.4);await shot('0'+n);P('  溢出',await ev("S.over(%s)"%J(root)))
    await ev(E("$('#soc-card')?.classList.remove('on');closeSoc();return 1"));await asyncio.sleep(1.2);await ev(E("Capital.service('friends');return 1"));await asyncio.sleep(1);await shot('1好友');P('好友 溢出',await ev("S.over('#s-bonds')"));await ev("S.click('#s-bonds .kp-close')");await asyncio.sleep(1.2)
    await ev(E("Capital.service('stone');return 1"));await asyncio.sleep(1)
    for k in ['five','raid','ks']:
        P(k,await ms('kind',k));P(await ev(FILL) if k!='ks' else '');await shot('2集合石'+k);P('  溢出',await ev("S.over('#s-meet')"))
    await ev("S.text('#s-meet','返回')");await asyncio.sleep(1.5);P(await ev("SCREEN"));await shot('3回城')

FN=dict(chat=chat,guild=guild,flag=flag,bonds=bonds,meet=meet,crew=crew,mailcity=mailcity,off=off,small=small)
async def main():
    try:await FN[SEC]()
    except Exception as e:
        import traceback;traceback.print_exc();
        try:await shot('99出错时')
        except Exception:pass
    P('吞掉的报错',await g.ev("khFaults().map(r=>[r.where,r.n,r.at,r.boss,r.text.slice(0,300)])"));P('报错',g.errors[:20]);P('外站',[r for r in g.reqs if r[0].startswith('外站')][:5]);await bye(g)
if __name__=='__main__':asyncio.run(main())
