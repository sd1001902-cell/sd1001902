# 证据图和补测。参数：组
import sys
from l1 import *
async def tapsel(g,sel):
    await asyncio.sleep(.2);r=await g.ev(E("const b=document.querySelector(%s);if(!b)return null;const r=b.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,r.width,r.height]"%J(sel)))
    if not r or isinstance(r,dict):print('没找到',sel,r);return
    await g.tap(r[0],r[1]);await asyncio.sleep(.3);return r
async def south_at(g,s,z,i,part=0,done=None,lv=10,at=None,fac='seal',cls='mage',extra=''):
    await g.ev("(G=null,CH=null,SAVE.chars.length=0,1)");print(await g.ev("L.mk({fac:'%s',cls:'%s',ti:0,lv:%d,i:%d,name:'阿试'})"%(fac,cls,lv,i)))
    await g.ev(E("const S=CH.southV1.story;S.part=%d;S.eastStart=%s;S.basin8={done:%s,flags:{},wins:{}};%s;return 1"%(part,'true' if fac=='star' else 'false',J(done or {}),extra)))
    await g.ev("(South.enter('%s'%s),1)"%(z,',{x:%f,y:%f}'%at if at else ''));await wait(g,"!!G&&!!G.pine&&!!G.pine.nativeGame",40);await asyncio.sleep(1.5);await g.ev("SCREEN==='pop'?(uiShow(''),PAUSED=false,1):0")
async def walkto(g,sec=40):
    await g.ev("L.tapTrack()")
    for k in range(int(sec/2)):
        r=await g.ev("L.go(2,{mode:2,notrack:0})")
        if r=='act' or (isinstance(r,str) and r.startswith('scr')):return r
    return r
async def main():
    grp=sys.argv[1]
    if grp=='name':
        g=await boot(char=False,quiet=False)
        try:
            await g.ev("SND_ON=false,SAVE.set.snd=0,1");await tapsel(g,'#khGo');await g.shot('建_默认')
            for fac in('seal','star'):
                await tapsel(g,'#cfac [data-k="%s"]'%fac)
                for sex in('male','female'):
                    await tapsel(g,'#csex [data-k="%s"]'%sex)
                    for c in('warrior','paladin','hunter','rogue','priest','mage'):
                        await tapsel(g,'#ccls [data-k="%s"]'%c);await g.shot('建_%s_%s_%s'%(fac,sex,c),q=80);print(fac,sex,c,(await g.ev("document.querySelector('#cinfo').innerText")).replace('\n',' '))
            sheet(['建_%s_%s_%s'%(f,x,c) for f in('seal','star') for x in('male','female') for c in('warrior','paladin','hunter','rogue','priest','mage')],'建角色24种',4,460,q=78)
            for f in('seal','star'):
                for x in('male','female'):
                    for c in('warrior','paladin','hunter','rogue','priest','mage'):os.remove(os.path.join(OUT,'建_%s_%s_%s.jpg'%(f,x,c)))
            for n in ('','   ','一二三四五六七八','😀😀😀😀','<b>粗</b>','阿 试','abcdefgh','客服01'):
                if await g.ev("SCREEN")!='create':
                    await g.ev("(G=null,toTitle(),1)");await asyncio.sleep(.4);b=await g.ev("SCREEN");await g.ev("(openCreate(),1)");await asyncio.sleep(.3)
                await g.pg.evaluate("n=>{const e=document.querySelector('#cname');e.focus();e.value='';}",n);await g.pg.fill('#cname',n);v=await g.ev("document.querySelector('#cname').value");await tapsel(g,'#cok');await asyncio.sleep(.8);print('起名',J(n),'框里',J(v),'→',J(await g.ev("[SCREEN,CH&&CH.name,SAVE.chars.length,G&&G.pine&&G.pine.zone]")))
            await g.shot('怪名进村');await g.ev("(G=null,toTitle(),1)");await asyncio.sleep(.5);await g.shot('首页有号');print('首页字',await g.ev("document.querySelector('#s-title').innerText.replace(/\\n+/g,' | ')"))
            # 角色满了再建
            for k in range(12):
                await g.ev("(openCreate(),1)");await asyncio.sleep(.15);await g.pg.fill('#cname','号%d'%k);await tapsel(g,'#cok');await asyncio.sleep(.5);r=await g.ev("[SCREEN,SAVE.chars.length,FX.toast&&FX.toast.s]")
                if r[0]=='create':print('满了',r);await g.shot('角色满');break
                await g.ev("(G=null,1)")
            print('角色数',await g.ev("SAVE.chars.length"))
        finally:await bye(g)
        return
    dpr=3 if grp=='seam3' else 2
    g=await boot(char=False,dpr=dpr)
    try:
        s=Play(g,'A',2,0,True,'n');await s.start(5)
        if grp in('seam','seam3'):
            await south_at(g,s,'waste',21);await hud(g,False)
            for n,x,y in (('A草甸弯',1446,1071),('B井东',1156,804),('C断拱',1419,651),('D落星驿',1098,1399),('E北桥口',1830,60),('F北岸东',1500,40),('G西坡',381,1143),('H盗墓坑',627,832),('I晶簇地',1686,939)):
                await south(g,'waste',x,y);await g.ev("L.fast=0,__fr(40),1");await g.shot('缝_%s_%d'%(n,dpr),q=88)
            for z,x,y in (('pine',480,744),('peach',800,560),('bell',768,617),('sun',760,520)):
                await g.ev("(South.enter('%s'),1)"%z);await wait(g,"!!G.pine&&G.pine.zone==='%s'"%z,30);await asyncio.sleep(1.4);await g.ev("L.fast=0,__fr(40),1");await g.shot('缝_%s_%d'%(z,dpr),q=88)
        if grp=='npc':
            for nm,z,i,done,lv,fac in (('打听同伴','pine',5,{'5':1},2,'seal'),('请教带路人','pine',5,{'5':2},2,'seal'),('查看空车','waste',6,{},3,'seal'),('稳住车轮','waste',9,{},4,'seal'),('放下车架','waste',10,{'10':2},4,'seal'),('安葬士兵','waste',11,{'11':1},5,'seal'),('听信','waste',7,{},3,'seal'),('前哨','waste',8,{},3,'seal'),('渡车','waste',6,{},3,'star')):
                await south_at(g,s,z,i,0,done,lv,None,fac,extra="S.gate8={done:99}" if 0 else '');await g.ev("(khSetMode(1),1)");r=await walkto(g);await g.ev("L.fast=0,__fr(8),1");await g.shot('人_%s_到'%nm,q=88);st=await g.ev("L.st()");print(nm,r,st.get('track'),st.get('ctx'));await g.ev("L.tapCtx()");await asyncio.sleep(.15);await g.ev("SCREEN==='play'?__fr(12):0");await g.shot('人_%s_办'%nm,q=88)
                if await g.ev("SCREEN")=='pop':await g.ev("($$('#pbtns button')[0].click(),1)");await asyncio.sleep(.1)
        if grp=='lvl':
            await south_at(g,s,'pine',4,0,{'4':3},2);await g.ev("(CH.xp=xpNeed(2)-20,khSetMode(1),1)");print(await walkto(g));await g.ev("L.fast=0,__fr(6),1");await g.ev("L.tapCtx()");await asyncio.sleep(.1)
            for k in range(4):await g.ev("__fr(10),1");await g.shot('升级叠字%d'%k,q=88)
            # 等级提示常驻
            await south_at(g,s,'waste',12,0,{'12w':5},4);await g.ev("__fr(30),1");await g.shot('前方较强',q=86)
            await g.ev("(openMenu('set'),1)");await asyncio.sleep(.4);await g.shot('设置页',q=84);print(await tapsel(g,'#stut'));await g.shot('怎么玩1',q=84);t=await g.ev("[...document.querySelectorAll('#pbody .tg')].map(b=>b.innerText.replace(/\\n/g,' '))");print(t)
            for k in range(len(t or [])):
                await g.ev("(document.querySelectorAll('#pbody .tg')[%d].click(),1)"%k);print(k,await g.ev("document.querySelector('#tdesc').textContent"))
                if k in(1,3):await g.shot('怎么玩%d'%(k+1),q=84)
        if grp=='qing':
            await g.ev("L.mk({fac:'seal',cls:'mage',ti:0,lv:18,i:21})");await g.ev("(window.__r=0,QL.enter('bridge').then(x=>window.__r=1),1)");await wait(g,"window.__r&&!!G.ql",60)
            for nm,i,j,fl in (('接住小满',16,1,{}),('逆流找碎星',16,0,{}),('救船匠',7,1,{}),('药铺',13,3,{'street':'road'}),('窗灯',12,0,{}),('店门',11,1,{}),('徒弟',13,4,{'street':'road'}),('送信人',15,0,{}),('船工',2,0,{}),('蚌壳',1,0,{})):
                await g.ev("(QL.state.main=%d,QL.state.part=%d,QL.state.flags=%s,QL.state.track='',1)"%(i,j,J(fl)));r=await g.ev(E("const a=QStory.steps(%d)[%d];const deep=a.area==='sub';const p=deep?QDeep.point(a.room,a.x,a.y):QL.smooth(a.area,a.x,a.y);return {deep,x:p.x,y:p.y,l:a.label,area:a.area}"%(i,j)))
                if r['deep']:await g.ev("(window.__r=0,QL.jump('sub',{x:%f,y:%f}).then(x=>window.__r=1),1)"%(r['x']-60,r['y']+16))
                else:await g.ev("(window.__r=0,QL.jump('%s').then(x=>window.__r=1),1)"%r['area'])
                await wait(g,"window.__r",40);await g.ev(E("const p=QGeo.snap(%f,%f,%s);G.player.x=G.player.px=p.x;G.player.y=G.player.py=p.y;return 1"%(r['x']-60,r['y']+16,J(r['deep']))));await g.ev("L.fast=0,__fr(70),1");await g.shot('泽_%s'%nm,q=88);print(nm,r['l'],await g.ev("[HUD.ctxOn&&HUD.ctxOn.s,HUD.track.map(t=>t.txt)]"))
            await g.ev("(QL.state.main=4,QL.state.part=1,QL.state.flags={sand:1},window.__r=0,QL.jump('shoal').then(x=>window.__r=1),1)");await wait(g,"window.__r",40)
            for k in range(12):
                await g.ev("L.fast=0,__fr(20),1")
            w=await g.ev("QWild.list().filter(a=>a.key==='w_run'||a.key==='w_cargo').map(a=>[a.key,a.pt.x,a.pt.y,a.area])");print(w)
            for a in w:
                await g.ev("(window.__r=0,QL.jump('%s').then(x=>window.__r=1),1)"%a[3]);await wait(g,"window.__r",40);await g.ev(E("const p=QGeo.snap(%f,%f);G.player.x=G.player.px=p.x;G.player.y=G.player.py=p.y;G.player.cp=3;return 1"%(a[1]+150,a[2]+40)));await g.ev("L.fast=0,__fr(80),1");await g.shot('泽事件条_%s'%a[0],q=88)
        print('报错',J(g.errors[:4]),J(await g.ev("khFaults().slice(0,3)")))
    finally:await bye(g)
asyncio.run(main())
