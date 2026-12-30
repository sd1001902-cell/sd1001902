# 第一章截图：python3 shots.py 宽 高 组。组：seal star w1 w2 touch well
import sys,asyncio
from kh import *
W,H,GRP=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]
STEPS=r"""
(()=>{window.__new=(fac,cls,lv)=>{South.leave();G=null;const c=newChar(fac,FAC[fac].races[0],cls,'初行');c.lv=lv||1;if(c.lv>1){equipBest(c);eachSkillBar(c,lvLearn)}addChar(c);CH=c;South.enter(c.lv>3?'waste':fac==='seal'?'pine':'peach');uiShow('');return 1};
window.__post=(i,w,on,n)=>{KhPosts.state('south',CH);CH.posts.south={i,w,on,n:n||{}};return KhPosts.chain('south',CH)[i].zone};
window.__at=(x,y)=>{const d=G.pine,q=DT.snap(d.zone,x,y);G.player.x=G.player.px=q.x*d.K;G.player.y=G.player.py=q.y*d.KY;d.p.x=q.x;d.p.y=q.y;CAM.x=G.player.x;CAM.y=G.player.y-40;d.quest.refresh();return [q.x,q.y]};
window.__row=id=>{const b=(HUD.trackBox||[]).find(b=>b.row.id===id);const s=CSSH/LH;return b?[(b.x+LW-SAFE.r)/2*s,(b.y0+b.y1)/2*s]:null};
window.__scr=(x,y)=>{const d=G.pine,s=CSSH/LH,q=W2S(x*d.K,y*d.KY);return [q[0]*s,q[1]*s]};
return 1})()"""
READY="SCREEN==='play'&&!!G&&!!G.pine&&PineView.percent()>=100?1:0"
async def main():
    g=await boot(char=False,w=W,h=H,dpr=2 if W<1000 else 1)
    n=[0]
    async def shot(name):n[0]+=1;await g.shot('%d-%s-%02d%s'%(W,GRP,n[0],name))
    async def enter(fac,cls,lv=1):
        print(await g.ev(E("return __new('%s','%s',%d)"%(fac,cls,lv))));await wait(g,READY,60);await asyncio.sleep(1.5)
    async def go(i,w,on,done,x,y,name,sl=1.3):
        z=await g.ev("__post(%d,%d,%d,%s)"%(i,w,on,J(done)))
        if await g.ev("G.pine.zone")!=z:
            await g.ev(E("South.enter('%s');uiShow('');return 1"%z));await wait(g,READY,60)
        await g.ev("__at(%f,%f)"%(x,y));await asyncio.sleep(sl);await shot(name)
    async def big():await g.ev("document.querySelector('#pbtns .big')?.click()");await asyncio.sleep(.9)
    async def pop():r=await wait(g,"SCREEN==='pop'?1:0",25);await asyncio.sleep(.6);return r
    try:
        await g.ev(STEPS)
        if GRP in ('seal','star'):
            s=GRP=='seal';await enter(GRP,'warrior' if s else 'mage');await shot('出生')
            await g.ev("KhPosts.here().go()");await pop();await shot('接任务');await big();await asyncio.sleep(1.5);await shot('赶路')
            a='pine' if s else 'peach'
            await go(0,0,1,{a+'1':3},*((245,365) if s else (780,640)),'打怪')
            await go(0,0,1,{a+'1':8,a+'2':1},*((643,790) if s else (1085,628)),'采集',.75)
            await go(0,0,1,{a+'1':8,a+'2':4},*((478,735) if s else (1097,770)),'头顶问号')
            await g.ev("KhPosts.here().go()");await pop();await shot('交任务');await big();await shot('下一轮')
            await g.ev(E("PAUSED=false;uiShow('');return 1"))
            await go(0,1,1,{a+'3':2},*((1200,250) if s else (290,290)),'第二轮怪窝')
            await go(0,1,1,{a+'3':8},*((1250,365) if s else (200,435)),'精英')
        if GRP=='w1':
            await enter('seal','warrior',5)
            await go(1,0,0,{},1098,1415,'落星驿');await go(1,0,1,{'camp1':4},600,1100,'狼窝');await go(1,0,1,{},1560,1140,'草甸')
            await go(1,0,1,{'camp1':10,'camp2':10},850,1215,'货箱');await go(1,1,1,{},440,1090,'灰鬃')
            await go(2,0,0,{},1200,985,'枯河床');await go(2,0,1,{'river1':3},640,890,'盗墓坑');await go(2,0,1,{'river1':12},960,1030,'水怪')
            await go(2,0,1,{'river1':12,'river2':10},1412,1062,'星铁',.7);await go(2,1,1,{},1760,990,'晶簇地');await go(2,1,1,{'river4':12},470,865,'铁钩')
        if GRP=='w2':
            await enter('star','hunter',9)
            await go(3,0,0,{},1445,690,'断拱');await go(3,0,1,{},1060,725,'信徒');await go(3,0,1,{'arch1':12},1670,640,'山精')
            await go(3,1,1,{},1750,360,'北汊');await go(3,1,1,{'arch3':12},1602,240,'北桥');await go(3,2,1,{},940,690,'晶母')
            await go(4,0,0,{},1155,490,'遗迹门前');await go(4,0,1,{},1197,440,'进入遗迹')
            await g.ev("openMenu('quest')");await asyncio.sleep(.8);await shot('任务页');await g.ev("closeMenu()")
            await g.ev("Journey.localMap()");await asyncio.sleep(1.2);await shot('地图');await g.ev("uiShow('');PAUSED=false")
            await g.ev(E("G=null;PAUSED=false;Journey.home();return 1"));await wait(g,READY,40);await asyncio.sleep(1.5);await shot('主城里')
        if GRP=='touch':      # 全用手指：点任务栏 → 说话 → 接 → 点地上的草 → 点人
            await enter('seal','hunter');p=await g.ev("__row('npc')");print('任务栏',p);await g.tap(*p);print('走到开口',await pop());await shot('点任务栏开口')
            b=await g.pg.evaluate("(()=>{const r=document.querySelector('#pbtns .big').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()");await g.tap(*b);await asyncio.sleep(1)
            print('接下以后',await g.ev("[KhPosts.view('south',CH).phase,!!G.pine.trip,G.pine.trip?.goal?.id]"));await shot('接下就走')
            p=await g.ev("__row('pine2')");await g.tap(*p);await asyncio.sleep(.6);print('改去采药',await g.ev("[G.pine.trip?.goal?.id,HUD.track.map(r=>r.txt)]"))
            p=await g.ev("__row('pine2')");await g.tap(*p);await asyncio.sleep(.4);print('再点停下',await g.ev("!G.pine.trip"))
            p=await g.ev("__row('pine2')");await g.tap(*p);print('采满',await wait(g,"KhPosts.view('south',CH).jobs[1].ok?1:0",60,.5));await shot('采满')
            p=await g.ev("__row('pine1')");await g.tap(*p);await asyncio.sleep(.8);print('去打怪',await wait(g,"!G.pine.trip?1:0",30));await asyncio.sleep(.5);await shot('走到怪跟前')
            print('提示',await g.ev("G.pine.quest.info().hint"))
            q=await g.ev("(()=>{const f=G.pine.quest.target().foe;return __scr(f.x,f.y-9)})()");await g.tap(*q);await asyncio.sleep(5);await shot('点怪开打');print('打',await g.ev("[!!G.player.target,CH.kills,KhPosts.view('south',CH).jobs[0].have]"))
            await g.ev("__post(0,0,1,{pine1:8,pine2:4})");await g.ev("__at(520,740)");await asyncio.sleep(.8);q=await g.ev("__scr(478,680)");await g.tap(*q);print('点人开口',await pop());await shot('点人交任务')
        if GRP=='well':
            await enter('seal','paladin',7);await go(2,0,1,{},*(1279,930),'井边')
            await g.ev("G.pine.controls().find(a=>a.id==='descend').act()");await wait(g,"G&&G.pine&&G.pine.zone==='hollow'&&PineView.percent()>=100?1:0",50);await asyncio.sleep(2);await shot('井下')
            await g.ev("openMenu('quest')");await asyncio.sleep(.8);await shot('井下任务页')
        print('errors',g.errors[:6],'fault',await g.ev('KH_FAULT.open'))
    finally:await bye(g)
asyncio.run(main())
