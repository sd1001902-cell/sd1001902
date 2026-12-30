from kh import *
# 秘境真浏览器第三批：全图点按、撤退、报名组队每个按钮、入口、清早没人
S=sys.argv[1];ARG=sys.argv[2:]
def P(*a):print(J(list(a)),flush=True)
SET="const w=weekKey(Date.now());CH.keystone={dg:'%s',lv:%d,wk:w};CH.qd.q11=1;saveGame();"
FA="khFaults().map(r=>[r.where,r.n,r.at,r.boss,r.text.slice(0,300)])"
FOOT="document.querySelector('.ms-foot')?.innerText.replace(/\\s+/g,' ')"
TXT="document.querySelector('#s-pop.on')?document.querySelector('#s-pop').innerText.replace(/\\s+/g,' ').slice(0,900):SCREEN"
async def click(g,sel,n=0,w=.5,no='',has=''):
    r=await g.pg.evaluate("([s,n,no,has])=>{const a=[...document.querySelectorAll(s)].filter(e=>e.offsetWidth&&!e.disabled&&!(no&&e.innerText.includes(no))&&!(has&&!e.innerText.includes(has)));const e=a[n];if(!e)return null;e.scrollIntoView({block:'nearest'});const b=e.getBoundingClientRect();return [Math.round(b.x+b.width/2),Math.round(b.y+b.height/2),e.innerText.replace(/\\s+/g,' ').slice(0,60),a.length,Math.round(b.width),Math.round(b.height)]}",[sel,n,no,has])
    if r:await g.tap(r[0],r[1]);await asyncio.sleep(w)
    return r
async def txtbtn(g,t,w=.7):
    r=await g.pg.evaluate("t=>{const a=[...document.querySelectorAll('button,[role=button],.cb,.spot')].filter(e=>e.offsetWidth&&!e.disabled&&e.innerText.includes(t));const e=a[a.length-1];if(!e)return null;const b=e.getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2,e.innerText.replace(/\\s+/g,' ').slice(0,50),a.length]}",t)
    if r:await g.tap(r[0],r[1]);await asyncio.sleep(w)
    return r
async def lt(g,x,y,w=.6):      # 逻辑坐标点一下
    s=await g.ev("CSSH/LH");await g.tap(x*s,y*s);await asyncio.sleep(w)
AT="(()=>{const q=G.tw,a=q.aim?G.byId[q.aim]:null;return {去处:q.destination?[Math.round(q.destination.x),Math.round(q.destination.y)]:null,盯上:a?a.name+'@'+rooms[groups[a.twIdx][0]].name:null,在:rooms[q.where].name,图开着:HUD.mapBig,全自动:G.auto,走:[Math.round(G.player.x),Math.round(G.player.y)]}})()"
async def main():
    if S=='map':
        g=await boot('mage',0,'T3',w=int(ARG[1]) if len(ARG)>1 else 844,h=int(ARG[2]) if len(ARG)>2 else 390)
        try:
            dg=ARG[0];await g.ev(E("G=null;uiShow('');ksLaunch('%s',%d,{aff:['taotie','jiuying'],own:true,pre:true},null);return 1"%(dg,10)));await wait(g,"SCREEN==='play'&&!!G&&!!G.player&&G.units.length>1&&!khAtlas(G)?.loading?1:0",50);await asyncio.sleep(1)
            P('开局',await g.ev(AT));m=await g.ev("[HUD.map.x+HUD.map.w/2,HUD.map.y+HUD.map.h/2]");await lt(g,*m);P('点小地图',await g.ev("HUD.mapBig"));await asyncio.sleep(.5);await g.shot('m_%s_open'%dg)
            # 找各种字在图上的位置：钩住 txt 画一帧
            await g.ev(E("window.__T=[];const o=txt;txt=function(c,s,x,y,...a){if(window.__T)window.__T.push([String(s),x,y,a[2]]);return o(c,s,x,y,...a)};return 1"));await asyncio.sleep(.6);T=await g.ev("(()=>{const t=window.__T;window.__T=null;const m=new Map();for(const r of t)m.set(r[0]+'|'+Math.round(r[1])+'|'+Math.round(r[2]),r);return [...m.values()]})()")
            T=[t for t in T or [] if re.search('[一-龥]',t[0])];P('图上的字',[t[0] for t in T][:80])
            f=lambda s:next((t for t in T if s in t[0]),None)
            dx=lambda t:t[1]+(-20 if t[3]=='right' else 20 if t[3] in('left',None) else 0)
            names=await g.ev("rooms.map(r=>r.name)");far=names[-3]
            for lab in [far,names[4]]:
                t=[x for x in T if x[0]==lab]
                if t:
                    t=t[0];await g.ev("HUD.mapBig=true");await asyncio.sleep(.3);b=await g.ev(AT);await lt(g,t[1],t[2]-4,1.2);P('点地名',lab,b,await g.ev(AT));await g.shot('m_%s_go'%dg)
                    await asyncio.sleep(1.5);P('过 1.5 秒',await g.ev(AT))
            await g.ev(E("G.tw.destination=null;G.tw.aim=null;HUD.mapBig=true;return 1"));await asyncio.sleep(.5)
            t=f('前往') or None
            if t:await lt(g,dx(t),t[2]-4,1.2);P('点首领「前往」',t,await g.ev(AT));await g.shot('m_%s_boss'%dg)
            await g.ev(E("HUD.mapBig=true;return 1"));await asyncio.sleep(.4);t=f('秘境说明')
            if t:await lt(g,dx(t),t[2]-4,.8);P('点秘境说明',await g.ev(TXT));await g.shot('m_%s_help'%dg);await txtbtn(g,'继续')
            await g.ev(E("HUD.mapBig=true;return 1"));await asyncio.sleep(.4);t=f('关闭')
            if t:await lt(g,dx(t),t[2]-4,.8);P('点关闭',await g.ev("[HUD.mapBig,SCREEN]"))
            t=f('就近补怪')
            if t:await g.ev(E("HUD.mapBig=true;return 1"));await asyncio.sleep(.4);await lt(g,t[1],t[2]-4,.8);P('点就近补怪',await g.ev(AT))
            # 场地上点怪、点地
            await g.ev(E("HUD.mapBig=false;G.tw.destination=null;G.tw.aim=null;return 1"));p=await g.ev(E("const e=G.units.filter(e=>e.team===1&&e.alive&&khAtlas(G).canPull(G,e)).map(e=>[e,W2S(e.x,e.y)]).filter(([e,p])=>p[0]>180&&p[0]<LW-230&&p[1]>90&&p[1]<LH-110)[0];return e?[e[1][0],e[1][1]-14,e[0].name]:null"));
            if p:await lt(g,p[0],p[1],1);P('点场上的怪',p[2],await g.ev(AT))
            P('err',g.errors[:5],await g.ev(FA))
        finally:await bye(g)
    if S=='retreat':
        g=await boot('mage',0,'T3')
        try:
            await g.ev(E(SET%(ARG[0],9)+"G=null;ksStart(null);return 1"));await wait(g,"!!G&&!!G.ks&&!khAtlas(G)?.loading?1:0",50);await asyncio.sleep(.8);await g.ev("setAuto(true)");await wait(g,"G.pull?1:0",40);await asyncio.sleep(3)
            b=await g.ev("[Math.round(ksTime(G)),G.ks.deaths,G.stage.n,G.units.filter(e=>e.team===1&&e.alive).length]");r=await g.pg.evaluate("()=>1");t=await g.ev("HUD.quit||HUD.retreat||HUD.flee||null");P('放弃键',t,await g.ev("Object.keys(HUD).join(' ')"));
            await g.ev(E("khRetreatPrompt();return 1"));await asyncio.sleep(.6);await g.shot('q_%s_ask'%ARG[0]);P(await txtbtn(g,'撤回重整',2));P('撤回重整',b,await g.ev("[SCREEN,G.state,Math.round(ksTime(G)),G.ks.deaths,G.stage.n,G.units.filter(e=>e.team===1&&e.alive).length,G.auto,CH.keystone.lv]"));await g.shot('q_%s_after'%ARG[0])
            await g.ev(E("khRetreatPrompt();return 1"));await asyncio.sleep(.6);P(await txtbtn(g,'放弃回城',4));P('放弃回城',await g.ev("[SCREEN,!!(G&&khTownField(G)),CH.keystone,localStorage.getItem(KS_RUN)]"));P('err',g.errors[:5],await g.ev(FA))
        finally:await bye(g)
    if S=='meet':
        g=await boot('mage',0,'T3',w=int(ARG[0]),h=int(ARG[1]))
        try:
            await g.ev(E(SET%('liubo',7)+"G=null;ksPanel();return 1"));await asyncio.sleep(1.3)
            P('点空位',await click(g,'.ms-free',0),await g.ev(FOOT),await g.ev("document.querySelector('.ms-page')?.innerText.replace(/\\s+/g,' ')"));await g.shot('t_%s_seat'%ARG[0])
            P('旅人',await click(g,'[data-ms-act=kstab][data-v=visitors]'),await g.ev("[...document.querySelectorAll('.ms-recruit .ms-row')].map(e=>e.innerText.replace(/\\s+/g,' '))"));P('换一批',await click(g,'[data-ms-act=ksrefresh]'),await g.ev("[...document.querySelectorAll('.ms-recruit .ms-row')].map(e=>e.innerText.replace(/\\s+/g,' '))"))
            P('选人',await click(g,'.ms-recruit [data-ms-act=kssel]',0));await g.shot('t_%s_cand'%ARG[0]);P('收',await click(g,'[data-ms-act=kspick]'),await g.ev(FOOT))
            P('成长',await click(g,'[data-ms-act=ksjourney]'),await g.ev("document.querySelector('.ms-mask')?.innerText.replace(/\\s+/g,' ').slice(0,500)"));await g.shot('t_%s_journey'%ARG[0]);P(await click(g,'.ms-mask button',0))
            P('看装备',await click(g,'[data-ms-act=ksgear]',0),await g.ev(FOOT));P('换主修',await click(g,'[data-ms-act=ksspec]',1),await g.ev(FOOT));P('再换',await click(g,'[data-ms-act=ksspec]',2),await g.ev(FOOT));await g.shot('t_%s_spec'%ARG[0])
            P('换人',await click(g,'[data-ms-act=ksreplace]'),await g.ev(FOOT));P('移出前',await click(g,'.ms-team [data-ms-act=kssel]',0,has='') )
            P('来申请',await click(g,'[data-ms-act=kstab][data-v=apps]'),await g.ev("[...document.querySelectorAll('.ms-recruit .ms-row')].map(e=>e.innerText.replace(/\\s+/g,' '))"));r=await click(g,'.ms-recruit [data-ms-act=kssel]',0,no='已收');P('选申请的人',r,await g.ev("document.querySelector('.ksq')?.innerText"));P('收',await click(g,'[data-ms-act=kspick]'),await g.ev(FOOT));await g.shot('t_%s_app'%ARG[0])
            P('谢绝',await click(g,'[data-ms-act=kskick]'),await g.ev("document.querySelector('.ms-mask')?.innerText.replace(/\\s+/g,' ')"));await g.shot('t_%s_kick'%ARG[0]);P('确认谢绝',await click(g,'[data-ms-act=ksconfirm]'),await g.ev(FOOT))
            P('乙队',await click(g,'[data-ms-act=ksteam][data-v="1"]'),await g.ev(FOOT));P('导入',await click(g,'[data-ms-act=ksimport]'),await g.ev("document.querySelector('.ms-mask')?.innerText.replace(/\\s+/g,' ')"));await g.shot('t_%s_import'%ARG[0]);P(await click(g,'[data-ms-act=kscancel]'))
            P('保存阵容',await click(g,'[data-ms-act=kssave]'),await g.ev(FOOT));P('没满就点开始',await g.ev("(()=>{const b=document.querySelector('[data-ms-act=ksgo]');return [b.innerText,b.disabled]})()"))
            P('甲队',await click(g,'[data-ms-act=ksteam][data-v="0"]'),await g.ev(FOOT));P('秘境分',await click(g,'[data-ms-act=ksmedals]'));await g.shot('t_%s_medal'%ARG[0]);P('err',g.errors[:5],await g.ev(FA))
        finally:await bye(g)
    if S=='entry':
        g=await boot('mage',0,'T3')
        try:
            await g.ev(E(SET%('liubo',7)+"G=null;enterCity();return 1"));await wait(g,"SCREEN==='play'&&!!G&&khTownField(G)",25);await asyncio.sleep(1);await g.shot('e_city')
            P('左上卡片',await txtbtn(g,'秘境',1.2),await g.ev("[SCREEN,!!document.querySelector('.ks-frame')]"));await g.shot('e_card')
            c=await g.ev(E("return (HUD.cards||[]).map(x=>JSON.stringify(x).slice(0,120))"));P('画布卡片',c)
            await g.ev(E("G=null;enterCity();return 1"));await wait(g,"SCREEN==='play'&&!!G&&khTownField(G)",25);await asyncio.sleep(1)
            p=await g.ev(E("const e=G.units.find(u=>/副本/.test(u.name||''))||(G.npcs||[]).find(u=>/副本/.test(u.name||u.n||''));if(!e)return Object.keys(G).join(' ').slice(0,500);const [x,y]=W2S(e.x,e.y);return [x,y-20,e.name||e.n]"));P('副本官在',p)
            if isinstance(p,list):await lt(g,p[0],p[1],2.5);P('点副本官',await g.ev("[SCREEN,document.querySelector('.scr.on,#s-dg.on,#s-meet.on,#s-pop.on')?.id,(document.querySelector('.scr.on,#s-dg.on,#s-meet.on,#s-pop.on')?.innerText||'').replace(/\\s+/g,' ').slice(0,300)]"));await g.shot('e_npc')
            P('点山海秘境',await txtbtn(g,'秘境',1.2),await g.ev("[SCREEN,!!document.querySelector('.ks-frame')]"));await g.shot('e_npc2');P('err',g.errors[:5],await g.ev(FA))
        finally:await bye(g)
    if S=='empty':
        g=await boot('mage',0,'T0')
        try:
            for (d,h) in [(2,5),(3,9),(6,21)]:
                n=await g.ev(E("const D=window.__D||(window.__D=Date.now.bind(Date));const t=new Date(D());t.setDate(t.getDate()+((%d-t.getDay()+7)%%7));t.setHours(%d,12,0,0);const off=t.getTime()-D();Date.now=()=>D()+off;"%(d,h)+SET%('xiong',2)+"G=null;ksPanel();return [ksApplicants().length,ksGroups().length,new Date(Date.now()).toString().slice(0,24)]"));await asyncio.sleep(1.3);P('星期%d %d 点'%(d,h),n);await g.shot('n_%d_%d_a'%(d,h));await click(g,'[data-ms-act=kstab][data-v=find]');await g.shot('n_%d_%d_f'%(d,h));P(await g.ev("document.querySelector('.ms-recruit')?.innerText.replace(/\\s+/g,' ')"))
            P('err',g.errors[:5],await g.ev(FA))
        finally:await bye(g)
asyncio.run(main())
