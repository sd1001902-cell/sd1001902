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
FN=dict(chat=chat,guild=guild,flag=flag)
async def main():
    try:await FN[SEC]()
    except Exception as e:
        import traceback;traceback.print_exc();
        try:await shot('99出错时')
        except Exception:pass
    P('吞掉的报错',await g.ev("khFaults().map(r=>[r.where,r.n,r.at,r.boss,r.text.slice(0,300)])"));P('报错',g.errors[:20]);P('外站',[r for r in g.reqs if r[0].startswith('外站')][:5]);await bye(g)
if __name__=='__main__':asyncio.run(main())
