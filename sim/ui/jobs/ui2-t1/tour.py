# 固定路线逐页体检：tour.py 状态(rich|n1|n12|n40) 宽 高 [引擎] ；每页截图+自动检查，最后拼图
from flib import *
A=sys.argv[1:];ST=A[0];W=int(A[1]);H=int(A[2]);ENG=A[3] if len(A)>3 else 'chrome'
KW=dict(w=W,h=H,engine=ENG,dpr=1.2 if W<1000 else 1)
T='%s_%d%s_'%(ST,W,'k' if ENG=='webkit' else '')
RESET="document.querySelector('#kh-invite')?.remove();document.querySelector('#soc-card')?.classList.remove('on');document.querySelector('#s-bonds')?.remove();G=null;PAUSED=false;SAVE=JSON.parse(window.__snap);CH=SAVE.chars[SAVE.cur];if(typeof SOCU!=='undefined'){SOCU.gv='';SOCU.ao=null};UI_T=-1e9;"
C="()=>{uiShow('city')}"
PG=[ # 名字, 打开, 点击步骤[(选择器,第几个,文字)]
('聊天世界',"openSoc('w')",[]),('资料卡',"openSoc('w');socCard(SAVE.soc.P.find(p=>p.f===CH.fac&&p.n!==CH.name).i)",[]),
('公会',"openSoc('g')",[]),('公会申请',"openSoc('g')",[('#gapp',0,None)]),('公会日报',"openSoc('g')",[('#sbody button',0,'公会日报')]),('成员任命',"openSoc('g')",[('#sbody button',0,'公会日报'),('#sbody button',0,'成员任命')]),('出团规则',"openSoc('g')",[('#sbody button',0,'公会日报'),('#sbody button',0,'出团规则')]),
('战报战斗',"openSoc('g')",[('#sbody button',0,'公会日报'),('[data-ao="report"]',0,None)]),('战报掉落',"openSoc('g')",[('#sbody button',0,'公会日报'),('[data-ao="report"]',0,None),('[data-v="loot"]',0,None)]),('战报伤害',"openSoc('g')",[('#sbody button',0,'公会日报'),('[data-ao="report"]',0,None),('[data-v="dmg"]',0,None)]),('战报频道',"openSoc('g')",[('#sbody button',0,'公会日报'),('[data-ao="report"]',0,None),('[data-v="chat"]',0,None)]),
('好友',"khBondsOpen()",[]),('好友装备',"khBondsOpen()",[('.kp-head button',0,'看装备')]),('好友菜单',"khBondsOpen()",[('.kp-more',0,None)]),('加好友',"khBondsOpen()",[('header button',0,'加好友')]),
('坐骑',"khMountPage()",[]),('坐骑巨鲲',"khMountPage()",[('[data-stable="jukun"]',0,None)]),('巨鲲来源',"khKunDialog(%s)"%C,[]),('团本挑战',"bpHonorBook(%s)"%C,[]),
('志首领',"khCollectionPage(%s,'boss')"%C,[]),('志散件',"khCollectionPage(%s,'item')"%C,[]),('志稀有',"khCollectionPage(%s,'rare')"%C,[]),('志套装',"khCollectionPage(%s,'set')"%C,[]),('志橙装',"khCollectionPage(%s,'legend')"%C,[]),('志坐骑',"khCollectionPage(%s,'mount')"%C,[]),('志时装',"khCollectionPage(%s,'boss')"%C,[('[data-jtab="dress"]',0,None)]),('志心愿',"khCollectionPage(%s,'wish')"%C,[]),('志首获',"khCollectionPage(%s,'found')"%C,[]),('志首领英雄',"khCollectionPage(%s,'boss','',true)"%C,[('[data-jplace="nt_king"],[data-jplace]',7,None)]),
('职业套装',"khSetsPage(%s,1)"%C,[]),('职业套装英雄',"khSetsPage(%s,1)"%C,[('[data-khsetmode]',0,None)]),('套装外观',"khSetsPage(%s,1)"%C,[('[data-khpreview]',0,None)]),
('幻化',"khVanityPage()",[]),('时装',"khVanityPage()",[('[data-khv="dress"]',0,None)]),
('五人本',"openMeetStone('xiong')",[]),('五人选本',"openMeetStone('xiong')",[('.ms-dg',0,None)]),('五人选职业',"openMeetStone('xiong')",[('.ms-class',0,None)]),('五人成长',"openMeetStone('xiong')",[('[data-ms-act="modal"][data-v="journey"]',0,None)]),('五人看装备',"openMeetStone('xiong')",[('[data-ms-act="gear"]',0,None)]),
('团本',"openMeetStone('youdu')",[]),('团本英雄王庭',"openMeetStone('night',null,true)",[]),('团本选本',"openMeetStone('youdu')",[('.ms-dg',0,None)]),('推进策略',"openMeetStone('youdu')",[('[data-v="marchPace"]',0,None)]),('王庭策略',"openMeetStone('night')",[('[data-v="courtPace"]',0,None)]),
('秘境申请',"openMeetKs()",[]),('秘境选人',"openMeetKs()",[('[data-ms-act="kstab"][data-v="visitors"]',0,None),('[data-ms-act="kssel"]',0,None)]),('秘境成长',"openMeetKs()",[('[data-ms-act="kstab"][data-v="visitors"]',0,None),('[data-ms-act="kssel"]',0,None),('[data-ms-act="ksjourney"]',0,None)]),('秘境分奖励',"openMeetKs()",[('[data-ms-act="ksmedals"]',0,None)]),('秘境导入',"openMeetKs()",[('[data-ms-act="ksimport"]',0,None)]),('秘境找队伍',"openMeetKs(null,true)",[]),('秘境镇石',"openMeetKs()",[('.ms-ks',0,None)]),
('副本页',"openDgPick()",[]),('副本页英雄',"openDgPick(true)",[]),('开荒册',"khBook(%s,'youdu')"%C,[]),('开荒册王庭英雄',"khBook(%s,'night')"%C,[('[data-krmode="heroic"],[data-kr-mode="heroic"]',0,None)]),
('竞技场',"openArena()",[]),('竞技场说明',"openArena()",[('#avhelp',0,None)]),('战场',"openBg()",[]),('战场说明',"openBg()",[('#bghelp',0,None)]),
('待领取',"khStashOpen(%s)"%C,[]),('整理紫装',"khWorkshop()",[]),('兑换套装',"khWorkshop('set')",[]),('升英雄',"khWorkshop('hero')",[]),('扩容与其他',"khWorkshop('buy')",[]),('周宝箱',"ksChestPick()",[])]
async def main():
    if ST=='rich':g=await boot2('rich',days=6,**KW)
    else:
        lv=int(ST[1:]);g=await boot2('new',lv=lv,**KW)
        if lv>=20:await g.ev(E("CH.qd.q11=1;CH.gold=1234;saveGame();window.__snap=JSON.stringify(SAVE);return 1"))
    names=[];bad=[];only=os.environ.get('ONLY','').split(',') if os.environ.get('ONLY') else None
    for n,op,steps in PG:
        if only and n not in only:continue
        r=await g.ev(E(RESET+op+";UI_T=-1e9;return SCREEN"));await asyncio.sleep(.28)
        if isinstance(r,dict):P('!! 打不开',n,str(r)[:200]);continue
        miss=None
        for sel,i,tx in steps:
            q=await g.pg.evaluate("""([s,i,t])=>{let L=[...document.querySelectorAll(s)].filter(e=>e.offsetParent!==null);if(t)L=L.filter(e=>(e.innerText||'').replace(/\\s+/g,' ').includes(t));const e=L[Math.min(i,L.length-1)];if(!e)return 0;e.click();return e.disabled?2:1}""",[sel,i,tx])
            await g.ev("UI_T=-1e9;1");await asyncio.sleep(.16)
            if q!=1:miss=(sel,tx,q);break
        to=await g.pg.evaluate("()=>document.querySelector('#khToast.visible')?.textContent||''");s=await g.ev("SCREEN");nm=T+n;await g.shot(nm,78);a=await aud2(g);names.append(nm)
        P('##',n,s,'按钮',a.get('btn'),'字',a.get('chars'),('没点到 '+str(miss)) if miss else '',to[:50],a.get('err',''))
        for k,t in (('over','重叠'),('cov','被盖'),('off','出屏'),('edge','进刘海'),('tiny','小字'),('cut','截断'),('clip','裁掉')):
            if a.get(k) and not(k=='cov' and n=='资料卡'):P('   ',t,J(a[k])[:520])
        sc=[x for x in a.get('scr',[]) if x[2]>x[3]+6]
        if sc:P('    滚动',J([[x[0],x[2],x[3]] for x in sc])[:200])
    nshot=8 if W<1000 else 6
    for k in range(0,len(names),nshot):sheet(names[k:k+nshot],'S_%s%d'%(T,k//nshot),2,w=720 if W<1000 else 780,q=74)
    for x in names:
        try:os.remove(os.path.join(OUT,x+'.jpg'))
        except OSError:pass
    await faults(g);await bye(g)
asyncio.run(main())
