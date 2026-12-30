# 补测：extra.py 场景 [宽 高 引擎]
from flib import *
A=sys.argv[1:];SCENE=A[0];W=int(A[1]) if len(A)>1 else 844;H=int(A[2]) if len(A)>2 else 390;ENG=A[3] if len(A)>3 else 'chrome'
KW=dict(w=W,h=H,engine=ENG,dpr=1.5 if W<1000 else 1.2)
T='%s%d%s_'%(SCENE,W,'k' if ENG=='webkit' else '')
SHOTS=[]
async def sn(g,name,label=None):SHOTS.append(T+name);return await snap(g,T+name,label)
def pack(tag,cols=2,w=760,n=6):
    global SHOTS
    for k in range(0,len(SHOTS),n):sheet(SHOTS[k:k+n],'S_%s%s_%d'%(T,tag,k//n),cols,w=w,q=76)
    for x in SHOTS:
        try:os.remove(os.path.join(OUT,x+'.jpg'))
        except OSError:pass
    SHOTS=[]
async def f_coll():
    """山海志九个页签：普通/英雄、本职业/全职业、部位筛选、翻页"""
    g=await boot2('rich',days=3,**KW);await city(g);await g.ev("khCollectionPage()");await asyncio.sleep(.5)
    for t in ('boss','item','rare','set','legend','mount','dress','wish','found'):
        await g.ev("khCollectionPage(()=>{uiShow('city')},'%s')"%t);await asyncio.sleep(.35);r=await tapsel(g,'[data-jtab="%s"]'%t,0,.4);await sn(g,t,'页签 '+t);P('标题栏',t,r and r[4],await g.ev("SCREEN"))
        if t in('boss','item','rare','set','legend'):
            r=await tapsel(g,'[data-jmode="heroic"]',0,.4);await sn(g,t+'_h','英雄');P('英雄',r and r[4])
            r=await tapsel(g,'[data-jgo="mine"]',0,.4);await sn(g,t+'_all','全职业');P('全职业',r and r[4])
            for k in range(3):
                r=await tapsel(g,'[data-jgo="next"]',0,.25)
            P('翻三页',r and r[2:4],await g.pg.evaluate("()=>{const e=[...document.querySelectorAll('.pop *')].find(e=>!e.children.length&&/已收/.test(e.textContent));return e&&e.textContent}"))
        if t=='item':
            await g.pg.select_option('#jSelect',index=3);await asyncio.sleep(.3);await sn(g,'item_part','筛选部位')
    pack('',2,760,6);await faults(g);await bye(g)
async def f_guild0():
    """没公会的号：建公会、起名极端、空的日报和任命"""
    g=await boot2('new',lv=12,**KW);await city(g);await tapsel(g,'#cbar .socb2',0,.6);await sn(g,'new','还没有公会')
    for nm in ('','   ','一二三四五六七八九十','<b>坏</b>','🐉龙🔥'):
        await g.pg.fill('#gname',nm);await asyncio.sleep(.15);P('起名',J(nm),'框里',J(await g.pg.input_value('#gname')),'牌子',J(await g.pg.evaluate("()=>document.querySelector('#gpn').textContent")))
        if not nm.strip():await tapsel(g,'#gmk',0,.3);P('  点建公会',await g.ev("!!CH.guild"),'提示',await g.pg.evaluate("()=>document.querySelector('#khToast.visible')?.textContent"))
    for i in (3,7,11):await tapsel(g,'.gembs button',i,.12)
    for i in range(6):await tapsel(g,'.gcols button',i,.12)
    await sn(g,'new2','选了会徽');await g.pg.fill('#gname','一二三四五六七八');await tapsel(g,'#gmk',0,.6);P('建好',await g.ev("CH.guild&&[CH.guild.n,CH.guild.mem.length]"));await sn(g,'made','刚建好的公会')
    r=await taptxt(g,'申请','#sbody button',0,.4);P('申请',r);await sn(g,'app','申请页');r=await taptxt(g,'同意','#sbody button',0,.4);P('同意',r,await g.ev("CH.guild.mem.length"));r=await taptxt(g,'拒绝','#sbody button',0,.4);await sn(g,'app2','处理以后');await tapsel(g,'#gback',0,.3)
    r=await taptxt(g,'公会日报','#sbody button',0,.4);await sn(g,'news','新公会的日报');P('日报',r,(await g.pg.evaluate("()=>document.querySelector('#sbody').innerText.replace(/\\n+/g,' / ').slice(0,400)")))
    r=await taptxt(g,'成员任命','#sbody button',0,.4);await sn(g,'staff','新公会的任命');r=await taptxt(g,'出团规则','#sbody button',0,.4);await sn(g,'policy','新公会的规则')
    pack('',2,760,6);await faults(g);await bye(g)
async def f_pals():
    g=await boot2('rich',days=6,**KW);await city(g)
    dot="[document.querySelector('#kh-friends')?.classList.contains('dot'),khRelUnread(),(khRel(CH).mail||[]).filter(m=>!m.read).length]"
    P('进去前红点',await g.ev(dot));await tapsel(g,'#kh-friends',0,.6);await sn(g,'open','好友页');P('第一位自动打开，角标',await g.pg.evaluate("()=>[...document.querySelectorAll('.kp-row')].map(r=>r.innerText.replace(/\\s+/g,' ').slice(0,40)+(r.getAttribute('aria-pressed')==='true'?' ←选中':'')).slice(0,4)"))
    await tapsel(g,'.kp-close',0,.8);P('看完第一位直接关，红点',await g.ev(dot));await tapsel(g,'#kh-friends',0,.6)
    n=await g.pg.evaluate("()=>document.querySelectorAll('.kp-row').length")
    for i in range(min(n,14)):await tapsel(g,'.kp-row',i,.12)
    P('一个个点过以后',await g.ev(dot),'共',n)
    ops=[]
    for i in range(min(n,8)):
        await tapsel(g,'.kp-row',i,.2);nm=await g.pg.evaluate("()=>document.querySelector('.kp-head .kp-name').innerText.replace(/\\s+/g,' ')");r=await taptxt(g,'一起打本','.kp-head button',0,.7);s=await g.ev("SCREEN");to=await g.pg.evaluate("()=>document.querySelector('#khToast.visible')?.textContent");t=(await pop(g) or '')[:80] if s=='pop' else ''
        P('一起打本',nm,'→',s,to,t)
        if s=='meet' and len(ops)<1:ops.append(1);await sn(g,'meet','从好友进集合石')
        if s=='pop':
            if len(ops)<3:ops.append(1);await sn(g,'pop%d'%i,'约本弹窗')
            await tapsel(g,'#pbtns button',0,.4)
        if await g.ev("SCREEN")=='meet':await tapsel(g,'#s-meet [data-ms-act="back"]',0,.4)
        if await g.ev("SCREEN")!='bonds':P('  没回到好友页',await g.ev("SCREEN"));await g.ev(E("G=null;khBondsOpen();return 1"));await asyncio.sleep(.4)
    await tapsel(g,'.kp-row',0,.2);await taptxt(g,'看装备','.kp-head button',0,.3);await sn(g,'gear','好友装备');P('装备格',J(await g.pg.evaluate("()=>[...document.querySelectorAll('.kp-gear button')].slice(1,4).map(b=>{const r=b.getBoundingClientRect(),s=b.querySelector('span').getBoundingClientRect();return {格高:Math.round(r.height),字高:Math.round(s.height),上边超出:Math.round(r.y-s.y),下边超出:Math.round(s.bottom-r.bottom)}})")))
    await tapsel(g,'.kp-gear button',2,.4);await sn(g,'item','装备详情');await taptxt(g,'返回','#pbtns button',0,.4);await taptxt(g,'返回聊天','.kp-gear button',0,.3)
    await tapsel(g,'.kp-more',0,.3);await sn(g,'menu','三个点菜单');await taptxt(g,'删除好友','.kp-menu button',0,.4);await sn(g,'del','删除好友');P('删除弹窗',await pop(g),await btn_list(g));await taptxt(g,'取消','#pbtns button',0,.4)
    await taptxt(g,'加好友','header button',0,.4);await sn(g,'find','加好友页');await g.pg.fill('.kp-search input','没有这个人啊');await asyncio.sleep(.2);await sn(g,'find0','搜不到');P('搜不到',await g.pg.evaluate("()=>document.querySelector('.kp-results').innerText"))
    for k in range(4):
        await tapsel(g,'.kp-row',0,.15);await tapsel(g,'footer button',k,.3)
    await sn(g,'quick','四句快捷话');pack('',2,760,6);await faults(g);await bye(g)
HIT=r"""()=>{const vis=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>1&&r.height>1&&s.visibility!=='hidden'&&s.display!=='none'&&(e.offsetParent!==null||s.position==='fixed')};
 const top=[...document.querySelectorAll('#soc-card.on,#kh-invite')].filter(vis)[0]||[...document.querySelectorAll('.scr.on')].filter(vis).pop()||document.body;const out={};
 for(const b of top.querySelectorAll('button,.btn,input,select,summary')){if(!vis(b)||b.disabled)continue;const r=b.getBoundingClientRect(),cx=r.x+r.width/2,cy=r.y+r.height/2;if(cx<0||cy<0||cx>innerWidth||cy>innerHeight)continue;
  const own=(x,y)=>{const t=document.elementFromPoint(x,y);return !!t&&(t===b||b.contains(t))};if(!own(cx,cy))continue;
  let u=0,d=0,l=0,q=0;while(u<80&&own(cx,cy-u-1))u++;while(d<80&&own(cx,cy+d+1))d++;while(l<200&&own(cx-l-1,cy))l++;while(q<200&&own(cx+q+1,cy))q++;
  const w=l+q+1,h=u+d+1;if(Math.min(w,h)<36){const n=(b.innerText||b.getAttribute('aria-label')||b.title||b.id||b.className).toString().replace(/\s+/g,' ').trim().slice(0,12);const k=w+'×'+h;(out[k]=out[k]||[]).push(n)}}
 return Object.entries(out).map(([k,v])=>[k,[...new Set(v)].slice(0,8).join('、'),v.length])}"""
async def f_hit():
    """手指真正点得到的范围（把按钮外面扩出来的那圈也算上），小于 36 的列出来"""
    g=await boot2('rich',days=3,**KW);await city(g)
    async def m(n):
        r=await g.pg.evaluate(HIT);P('@@',n,J(sorted(r,key=lambda x:min(map(int,x[0].split('×'))))[:14]))
    await m('主城')
    for n,op in (('世界频道',"openSoc('w')"),('公会页',"openSoc('g')"),('好友',"khBondsOpen()"),('五人本集合石',"openMeetStone('xiong')"),('团本集合石',"openMeetStone('youdu')"),('秘境集合石',"openMeetKs()"),('副本页',"openDgPick()"),('开荒册',"khBook(()=>{uiShow('city')},'youdu')"),('坐骑',"khMountPage()"),('收藏',"khCollectionPage()"),('职业套装',"khSetsPage(()=>{uiShow('city')},1)"),('幻化',"khVanityPage()"),('竞技场',"openArena()"),('战场',"openBg()"),('待领取',"khStashOpen(()=>{uiShow('city')})"),('行囊整理',"khWorkshop()"),('周宝箱',"ksChestPick()"),('团本挑战',"bpHonorBook(()=>{uiShow('city')})")):
        await g.ev(E("document.querySelector('#s-bonds')?.remove();document.querySelector('#soc-card')?.classList.remove('on');G=null;PAUSED=false;%s;return 1"%op));await asyncio.sleep(.35);await m(n)
        if n=='公会页':
            await taptxt(g,'公会日报','#sbody button',0,.3);await m('公会日报');await taptxt(g,'成员任命','#sbody button',0,.3);await m('成员任命');await taptxt(g,'出团规则','#sbody button',0,.3);await m('出团规则')
        if n=='世界频道':
            await g.ev(E("socCard(SAVE.soc.P.find(p=>p.f===CH.fac&&p.n!==CH.name).i);return 1"));await asyncio.sleep(.3);await m('资料卡')
    await south(g,'pine');await asyncio.sleep(1);await g.ev(E("RegionAtlas.open();return 1"));await asyncio.sleep(.6);await m('区域地图');await g.ev(E("WorldAtlas.open();return SCREEN"));await tapsel(g,'#s-region .ra-world',0,.8);await m('世界地图');await faults(g);await bye(g)
async def f_maps3():
    """井下地图、世界图上画着的副本名能不能点、低级点高级区、放大接缝"""
    kw=dict(KW);kw['dpr']=2;g=await boot2('rich',days=1,**kw)
    await south(g,'waste');await asyncio.sleep(1.5);await g.ev(E("RegionAtlas.open();return 1"));await asyncio.sleep(1)
    for i in range(3):await tapsel(g,'#s-region .ra-tools button',1,.2)
    await g.shot(T+'waste_big',88);await tapsel(g,'#s-region .ra-close',0,.4)
    r=await g.ev(E("const d=G.pine;d.state.story=d.state.story||{};d.state.story.i=20;d.state.story.done=1;d.change('hollow','well');return [d.zone]"));await asyncio.sleep(2.5);P('下井',r,await g.ev("[SCREEN,G&&G.pine&&G.pine.zone]"));await g.shot(T+'hollow_scene',80)
    await g.ev(E("RegionAtlas.open();return 1"));await asyncio.sleep(1);await sn(g,'hollow_map','井下区域图');P('井下图',await g.pg.evaluate("()=>[document.querySelector('#s-region h2').textContent,[...document.querySelectorAll('#s-region .ra-row')].map(e=>e.innerText.replace(/\\s+/g,' '))]"))
    await tapsel(g,'#s-region .ra-world',0,.9);await sn(g,'hollow_world','井下开世界图')
    # 世界图上画着的副本名：点上去有没有反应
    L=[('天倾墟',.474,.107),('永夜王庭',.905,.14),('幽都狱',.125,.345),('北极天柜',.67,.145),('流波海墟',.93,.355),('凶水泽',.495,.32),('星陨遗迹',.505,.575)]
    q=await g.pg.evaluate("()=>{const r=document.querySelector('.wa-land').getBoundingClientRect();return [r.x,r.y,r.width,r.height]}")
    for n,fx,fy in L:
        x,y=q[0]+q[2]*fx,q[1]+q[3]*fy;h0=await g.pg.evaluate("()=>document.querySelector('.wa-hint')?.textContent");e=await g.pg.evaluate("([x,y])=>{const t=document.elementFromPoint(x,y);return t&&(t.className||t.tagName)}",[x,y]);await g.tap(x,y);await asyncio.sleep(.35);P('点',n,e,'→',await g.ev("SCREEN"),h0,'→',await g.pg.evaluate("()=>document.querySelector('.wa-hint')?.textContent"))
    pack('',2,760,4)
    # 站在每个地方各开一次世界图
    for z in ('bell','sun','peach','waste'):
        await south(g,z);await asyncio.sleep(.8);await g.ev(E("WorldAtlas.open();return 1"));await asyncio.sleep(.7);await g.shot(T+'at_'+z,80);SHOTS.append(T+'at_'+z);await tapsel(g,'.wa-close',0,.3)
    await marsh(g,'reed');await asyncio.sleep(1);await g.ev(E("WorldAtlas.open();return 1"));await asyncio.sleep(.7);await g.shot(T+'at_marsh',80);SHOTS.append(T+'at_marsh');await tapsel(g,'.wa-close',0,.3)
    await ridge(g,'youshan');await asyncio.sleep(1);await g.ev(E("WorldAtlas.open();return 1"));await asyncio.sleep(.7);await g.shot(T+'at_youshan',80);SHOTS.append(T+'at_youshan');pack('at',2,760,6);await faults(g);await bye(g)
async def f_low():
    """新号点高级地区、每个锁着的副本"""
    g=await boot2('new',lv=4,**KW);await city(g);await g.ev(E("WorldAtlas.open();return 1"));await asyncio.sleep(.8);await sn(g,'w0','4 级世界图')
    for z in('waste','marsh','youshan','zhuolu','sun','peach'):
        r=await tapsel(g,'[data-warp="%s"]'%z,0,.4);P('4级点',r and r[4],await g.ev("[SCREEN,G&&G.pine&&G.pine.zone]"),await g.pg.evaluate("()=>document.querySelector('.wa-hint')?.textContent"))
        if await g.ev("SCREEN")!='world':await asyncio.sleep(2.5);await city(g);await g.ev(E("WorldAtlas.open();return 1"));await asyncio.sleep(.6)
    await sn(g,'w1','点完以后');await g.ev(E("CH.lv=9;CH.qd.q11=1;G=null;openDgPick();return 1"));await asyncio.sleep(.5);await sn(g,'dg','9 级副本页')
    for i in range(8):
        r=await tapsel(g,'.dgs [data-id]',i,.35);P('9级点副本',r and r[4],await g.ev("SCREEN"),await g.pg.evaluate("()=>document.querySelector('#khToast.visible')?.textContent"))
        if await g.ev("SCREEN")=='meet':
            if i==0:await sn(g,'meet9','9 级集合石')
            await tapsel(g,'#s-meet [data-ms-act="back"]',0,.4)
    pack('',2,760,6);await faults(g);await bye(g)
async def f_long():
    """名字最长、钱最多、公会名八个字、好友名最长时各页"""
    g=await boot2('rich',days=2,name='龙行天下我最强啊',**KW);await g.ev(E("CH.gold=99999999;CH.khShards=999;CH.guild.n='一二三四五六七八';const W=SAVE.soc;const ids=khPals().slice(0,3);['爱睡觉的小土豆土豆','ABCDEFGHWWWW','飞翔的荷兰人与猫'].forEach((n,i)=>{if(W.P[ids[i]])W.P[ids[i]].n=n});saveGame();return 1"));await city(g);await sn(g,'city','主城')
    for n,op in (('guild',"openSoc('g')"),('pals',"khBondsOpen()"),('meet',"openMeetStone('youdu')"),('ks',"openMeetKs()"),('arena',"openArena()"),('market',"openNpc?.('shop')"),('shop',"khWorkshop()")):
        await g.ev(E("document.querySelector('#s-bonds')?.remove();G=null;PAUSED=false;%s;return 1"%op));await asyncio.sleep(.4);await sn(g,n,n)
    pack('',2,760,6);await faults(g);await bye(g)
F={'coll':f_coll,'guild0':f_guild0,'pals':f_pals,'hit':f_hit,'maps3':f_maps3,'low':f_low,'long':f_long}
asyncio.run(F[SCENE]())
