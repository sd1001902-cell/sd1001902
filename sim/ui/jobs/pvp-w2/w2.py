# 竞技场、战场还没测到的：对阵页六职业、按键、声音、金币与升档、慢网、整场连画、换装重配、中途离开、10 级战场
from pv2 import *
CL=['warrior','paladin','hunter','rogue','priest','mage']
async def main():
    s=sys.argv[1];w,h=844,390
    if s=='pages':
        g=await boot(cls='mage',w=w,h=h);await g.ev(FEED);L=[]
        for i,c in enumerate(CL):
            fac='seal' if i%2==0 else 'star';await g.ev("G=null;ARENA_UI.foe=null");await g.char(c,i%3,'T3',40,fac,'female' if i%2 else 'male');await city(g);await asyncio.sleep(1)
            await g.ev(E("CH.arena={w:%d,l:0,s:%d,b:%d};Capital.service('arena');return 1"%([0,4,9,22,2,7][i],i,i)));await asyncio.sleep(.5)
            await g.ev(E("ARENA_UI.foe=arenaFoe(CH,MRND,{cls:'%s',tree:%d});buildArena();return 1"%(CL[(i+3)%6],(i+1)%3)));await asyncio.sleep(1.2);L.append(await g.shot('pg_%d_%s'%(i,c)))
            say(c,await g.ev("document.querySelector('#s-arena').innerText.replace(/\\s+/g,' ')"),await g.ev(E("return [...document.querySelectorAll('#s-arena .plate b,#s-arena .plate span')].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.textContent)")))
        sheet(L,'pages',2,900)
    if s=='hud':
        g=await boot(cls='hunter',tree=1,w=w,h=h);await g.ev(FEED);await city(g);await ready(g);say(await duel(g,'warrior',1,0))
        P=lambda b:"__pt('down',1,%s.x,%s.y);__pt('up',1,%s.x,%s.y);__fr(3,30);"%(b,b,b,b)
        for i in range(3):say('模式键',await g.ev(E("const b=HUD.basic,x=b.x+b.w/2,y=b.y+b.h/2;__pt('down',1,x,y);__pt('up',1,x,y);__fr(3,30);return [G.auto,G.khBasic]")),await g.ev("__banner.splice(0)"))
        say('按键表',await g.ev("[HUD.btn.map(b=>b&&[Math.round(b.x),Math.round(b.y),Math.round(b.r)]),HUD.buff&&[HUD.buff.x,HUD.buff.y,HUD.buff.r],HUD.mount&&[HUD.mount.x,HUD.mount.y,HUD.mount.r],HUD.map&&[HUD.map.x,HUD.map.y],LW,LH]"))
        say('换目标',await g.ev(E("G.player.target=0;"+P('HUD.cyc')+"return [G.player.target,G.arena.b.id]")))
        say('点对手',await g.ev(E("G.player.target=0;const O=G.arena.b,q=W2S(O.x,O.y);__pt('down',1,q[0],q[1]-20);__pt('up',1,q[0],q[1]-20);__fr(3,30);return [G.player.target,O.id]")))
        say('聊天泡',await g.ev(E("const b=SOCU.hud;__pt('down',1,b.x,b.y);__pt('up',1,b.x,b.y);__fr(3,30);return [SOCU.arOpen,SCREEN,PAUSED]")));await g.shot('hud_chat')
        say('再点',await g.ev(E("const b=SOCU.hud;__pt('down',1,b.x,b.y);__pt('up',1,b.x,b.y);__fr(3,30);return SOCU.arOpen")))
        say('拖技能只有一个对手',await g.ev(E("G.auto=false;const b=HUD.btn[1];G.player.cds={};__pt('down',1,b.x,b.y);__fr(3,30);__pt('move',1,b.x-40,b.y-20);__fr(5,30);const a=[!!khAim,khAim&&khAim.pick,G.arena.b.id];return a")));await g.shot('hud_aim');say('松手',await g.ev(E("const b=HUD.btn[1];__pt('up',1,b.x-40,b.y-20);__fr(4,30);return [Object.keys(G.player.cds).filter(k=>G.player.cds[k]>0),G.player.target]")))
        say('空格键（没技能的格子）、爆发键',await g.ev("[G.player.sk,khBurstShown&&1]"))
        # 对手近身时：人挡人、字挡字
        await g.ev(E("const A=G.arena;A.b.aa.think=99;A.a.x=A.a.px=0;A.b.x=A.b.px=-34;A.a.y=A.a.py=A.b.y=A.b.py=0;addBuff(A.b,'evade',5);__fr(3,30);return 1"));await g.shot('hud_close');await g.ev(E("const A=G.arena;A.b.x=A.b.px=34;__fr(3,30);return 1"));await g.shot('hud_close2')
        # 走到最右、最下：对手会不会被按键挡住
        for i,(x,y) in enumerate([(190,0),(300,60),(200,200),(0,300)]):await g.ev(E("const A=G.arena;A.b.aa.think=99;A.a.x=A.a.px=%d;A.a.y=A.a.py=%d;A.b.x=A.b.px=%d;A.b.y=A.b.py=%d;__fr(30,30);return 1"%(x-160,y*.5,x,y)));await g.shot('hud_pos%d'%i);say('镜头',await g.ev("[CAM.x,CAM.y].map(Math.round)"),await g.ev(E("const O=G.arena.b,q=W2S(O.x,O.y);return [q.map(Math.round),HUD.btn.filter(b=>b&&Math.hypot(b.x-q[0],b.y-q[1]+20)<b.r+14).length]")))
    if s=='snd':
        g=await boot(cls='mage',tree=0,w=w,h=h);await g.ev(FEED);await g.ev(SFX);await city(g);await ready(g);await g.ev(E("openArena();ARENA_UI.foe=arenaFoe(CH,MRND,{cls:'warrior',tree:1,tier:0});enterArena();return 1"))
        await until(g,140,"G.arena.cd<=0");await until(g,4,"0");say('倒计时到开打',await g.ev("__sfx.splice(0)"));await g.ev("G.auto=true");await until(g,2400,"SCREEN==='pop'");await until(g,6,"0");x=await g.ev("__sfx.splice(0)");say('打完最后',x[-8:],await g.ev("G.result"))
        await popbtn(g,'回主城');await asyncio.sleep(1.5);await g.ev("__sfx.splice(0)");await g.ev(E("openBg();enterBg();return 1"));await until(g,160,"G.bg.cd<=0");await until(g,4,"0");say('战场倒计时',await g.ev("__sfx.splice(0)"));await g.ev("G.auto=true");await g.ev("__banner.splice(0)")
        n=0;C={}
        for k in range(60):
            await until(g,120,"0",60);B=await g.ev("__banner.splice(0)");S=await g.ev("__sfx.splice(0)");n+=len(S)
            for b in B:C[b]=C.get(b,0)+1
        say('六分钟里的提示（次数）',dict(sorted(C.items(),key=lambda x:-x[1])[:24]),'音效总数',n,await g.ev("[+G.bg.t.toFixed(0),G.bg.sc.map(Math.round),G.player.dd]"))
    if s=='gold':
        g=await boot(cls='warrior',tree=1,w=w,h=h);await g.ev(FEED);await city(g);await ready(g)
        for w0,st in ((0,0),(2,2),(7,0),(19,6),(40,9)):
            await g.ev(E("CH.arena={w:%d,l:3,s:%d,b:%d};ARENA_UI.foe=null;openArena();return 1"%(w0,st,max(st,5))));pt=await g.ev("document.querySelector('#s-arena .avtiles').innerText.replace(/\\s+/g,' ')+'｜'+document.querySelector('#s-arena .avtier').innerText");a=await g.ev("CH.gold")
            await g.ev(E("enterArena();G.arena.cd=.02;__fr(4,30);arenaKill(G,G.arena.b);return 1"));await until(g,150,"SCREEN==='pop'");await asyncio.sleep(.4);r=await pop(g);b=await g.ev("CH.gold");say('原来',w0,'胜',st,'连胜 | 页面',pt,'| 实得',b-a,'|',r[1].replace('\n',' ') if isinstance(r,list) else r,await g.ev("CH.arena"));await g.shot('gold_%d'%w0)
            f0=await g.ev("[G.arena.b.name,G.arena.b.cls]");await popbtn(g,'再来一场');await until(g,4,"0");say('再来一场',f0,await g.ev("[G.arena.b.name,G.arena.b.cls,G.arena.lvl,SCREEN]"));await g.ev(E("arenaKill(G,G.arena.a);return 1"));await until(g,150,"SCREEN==='pop'");await asyncio.sleep(.3);await popbtn(g,'回主城');await asyncio.sleep(1.6)
        say('输了一场以后',await g.ev("CH.arena"))
    if s=='gear':
        g=await boot(cls='mage',tree=0,w=w,h=h);await g.ev(FEED);await city(g)
        a=await g.ev(E("openArena();const F=ARENA_UI.foe;return [F.ch.name,F.ch.cls,+F.ps.pow.toFixed(2),F.ps.hpMax,+arenaStats(CH).pow.toFixed(2)]"))
        b=await g.ev(E("$('#avback').click();window.__eq={...CH.eq};for(const s of ['weapon','head','chest'])delete CH.eq[s];openArena();const F=ARENA_UI.foe;return [F.ch.name,F.ch.cls,+F.ps.pow.toFixed(2),F.ps.hpMax,+arenaStats(CH).pow.toFixed(2)]"))
        c=await g.ev(E("$('#avback').click();CH.eq=window.__eq;openArena();const F=ARENA_UI.foe;return [F.ch.name,F.ch.cls,+F.ps.pow.toFixed(2),F.ps.hpMax,+arenaStats(CH).pow.toFixed(2)]"))
        say('原装',a,'脱三件',b,'穿回',c)
        d=await g.ev(E("$('#avback').click();CH.tal={};CH.khMain=undefined;for(const t of TREE[CH.cls][1].t)for(let n=0;n<t.max;n++)if(!talAdd(CH,t.id))break;khMainSet(CH,1);lvLearn(CH);khMainBarRefresh(CH);openArena();return document.querySelector('.avp.me .plate').innerText.replace(/\\s+/g,' ')"));say('改点冰系以后对阵页',d,await g.ev(E("enterArena();return [G.player.sk,G.player.flags.khBranch]")))
    if s=='bgquit':
        g=await boot(cls='mage',tree=0,w=w,h=h);await g.ev(FEED);await city(g);await ready(g);say('离开前',await g.ev("[CH.bg,CH.gold,CH.xp]"));await g.ev(E("openBg();enterBg();return 1"));await until(g,160,"G.bg.cd<=0");await until(g,40,"0")
        await g.ev(E("G.player.hk=7;G.player.caps=2;__pt('down',1,HUD.menu.x,HUD.menu.y);__pt('up',1,HUD.menu.x,HUD.menu.y);return 1"));await asyncio.sleep(.4);say('窗口',await pop(g));say(await popbtn(g,'离开'));await asyncio.sleep(2);say('离开后',await g.ev("[CH.bg,CH.gold,SCREEN,!!G&&khTownField(G)]"))
        await g.ev(E("openBg();return 1"));await asyncio.sleep(.5);say('战场页',await g.ev("document.querySelector('.bgtiles').innerText.replace(/\\s+/g,' ')"));await g.shot('bgquit_page')
        # 打完一场拿什么
        await g.ev(E("enterBg();return 1"));await until(g,160,"G.bg.cd<=0");await g.ev(E("window.__b4=[CH.gold,CH.xp,CH.bag.length,JSON.stringify(CH.arena||0)];G.bg.sc=[999.9,300];G.bg.pts[0].own=0;G.player.hk=20;G.player.caps=3;return 1"));await until(g,200,"SCREEN==='pop'");await asyncio.sleep(.4);say('赢一场前后（金币、经验、背包）',await g.ev("[__b4,[CH.gold,CH.xp,CH.bag.length],CH.bg]"))
    if s=='lv10':
        g=await boot(cls='rogue',tree=0,gear='T0',lv=10,w=w,h=h);await g.ev(FEED);await g.ev(E("CH.tal={};delete CH.khMain;CH.bar=CLS[CH.cls].sk.concat('');CH.eq={...khBotStarter({c:CH.cls,n:CH.name,r:'human'},CH.lv).eq};lvLearn(CH);saveGame();return 1"))
        await city(g);await ready(g);await g.ev(E("Capital.service('battle');return 1"));await asyncio.sleep(.5);await g.shot('lv10_page');await g.ev(E("$('#bggo').click();return 1"));await until(g,160,"G.bg.cd<=0");await g.ev("G.auto=true");await until(g,300,"G.units.filter(u=>u.alive&&u.side===1&&Math.hypot(u.x-G.player.x,u.y-G.player.y)<300).length>=2",60);await until(g,10,"0");await g.shot('lv10_fight');say('电脑血量、技能数',await g.ev("G.units.map(u=>[u.nm,u.cls,u.hpMax,u.sk.filter(Boolean).length])"),await g.ev("G.player.hpMax"))
    if s=='slow':
        g=await boot(cls='mage',tree=0,w=w,h=h,net=(150,250));await g.ev(FEED);t0=time.time();r=await city(g);say('慢网进主城秒',round(time.time()-t0,1),r);await g.ev("Capital.service('arena')");t0=time.time();L=[]
        for t in (.5,2,5,10):await asyncio.sleep(max(0,t-(time.time()-t0)));L.append(await g.shot('slow_p%d'%int(t*10)))
        n=len(g.reqs);await g.ev(E("ARENA_UI.foe=null;openArena();return 1"));await asyncio.sleep(1);L.append(await g.shot('slow_new'));say('换一个对手又下了',[x[0] for x in g.reqs[n:]][:12])
        n=len(g.reqs);await g.ev("$('#avgo').click()");t0=time.time()
        for t in (1,4,8):await asyncio.sleep(max(0,t-(time.time()-t0)));L.append(await g.shot('slow_f%d'%(t*10)))
        say('进场下了',[(x[0],x[1]//1024) for x in g.reqs[n:]][:20]);n=len(g.reqs);await g.ev(E("G=null;resetPlay();openBg();return 1"));await asyncio.sleep(1);await g.ev("$('#bggo').click()");t0=time.time()
        for t in (1,5,10,18):await asyncio.sleep(max(0,t-(time.time()-t0)));L.append(await g.shot('slow_b%d'%(t*10)))
        say('战场下了',[(x[0],x[1]//1024) for x in g.reqs[n:]][:40]);sheet(L,'slow',3,640)
    if s=='soak':
        g=await boot(cls=sys.argv[2],tree=int(sys.argv[3]),w=667,h=375,dpr=1);await g.ev(FEED);await city(g);await ready(g);await g.ev(E("openBg();enterBg();window.__mx=0;return 1"));await until(g,160,"G.bg.cd<=0");await g.ev("G.auto=true")
        for k in range(100):
            r=await g.ev(E("const a=performance.now();const i=__until(60,()=>SCREEN==='pop',90);const d=(performance.now()-a)/60;window.__mx=Math.max(__mx,d);return [i,SCREEN,Number.isFinite(G.player.x)]"))
            if r[1]=='pop' or not r[2]:break
        say('整场连画',k,r,await g.ev("[+__mx.toFixed(1),G.result,G.bg.sc.map(Math.round),+G.bg.t.toFixed(0)]"),(await pop(g))[1][:200]);await g.shot('soak_end')
        for k in range(12):
            await g.ev(E("G=null;ARENA_UI.foe=null;openArena();enterArena();G.auto=true;return 1"));i=await until(g,2600,"SCREEN==='pop'",60);say('竞技场第',k+1,'场',i,await g.ev("[G.result,G.arena.why,+G.arena.t.toFixed(1),G.arena.b.cls]"))
    say('报错',g.errors[:6]);await faults(g);await bye(g)
asyncio.run(main())
