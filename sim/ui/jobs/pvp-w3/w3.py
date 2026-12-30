# 场地细节、东边主城的接待员、转屏、河里的树、各处每帧耗时对比、战场里聊天和挂机
from pv2 import *
async def main():
    s=sys.argv[1]
    if s=='scene':      # 竞技场空场（藏界面），两个阵营；手机、平板
        L=[]
        for w,h in ((844,390),(1180,820)):
            g=await boot(cls='mage',w=w,h=h,safe=False);await g.ev(FEED)
            for fac in ('seal','star'):
                await g.ev("G=null");await g.char('mage' if fac=='seal' else 'hunter',0,'T3',40,fac,'male');await city(g);await ready(g);await duel(g,'warrior',1);await hud(g,False);await g.ev(E("drawArenaTop=()=>{};drawArenaHud=()=>{};const A=G.arena;A.b.aa.think=99;A.a.x=A.a.px=-60;A.b.x=A.b.px=60;banner('',  '#fff',.01);__fr(40,40);return 1"));L.append(await g.shot('ar_%d_%s'%(w,fac)));await hud(g,True)
            await faults(g);await bye(g)
        sheet(L,'scene',2,900);return
    if s=='starcity':
        g=await boot(cls='rogue',fac='star');await g.ev(FEED);await city(g);await asyncio.sleep(2)
        for k,S in (('arena','arena'),('battle','bg')):
            p=await g.ev(E("const n=Capital.locals().find(a=>a.kind==='%s'),d=G.pine;const q=W2S(n.x*d.K,n.y*d.KY),s=CSSH/LH;return [n.name,q[0]*s,(q[1]-24*VIEW.z)*s]"%k));await g.tap(p[1],p[2]);await asyncio.sleep(1.6);say('扶桑营点',p,await g.ev('SCREEN'));await g.shot('star_'+k);await g.ev("document.querySelector('%s').click()"%('#avback' if k=='arena' else '#bgback'));await asyncio.sleep(2);say('回城',await g.ev("[SCREEN,!!G&&khTownField(G),Math.round(G.pine.p.x),Math.round(G.pine.p.y)]"))
    if s=='rotate':     # 开着对阵页转屏、改窗口大小：底色有没有盖满
        g=await boot(cls='mage',w=844,h=390,safe=False);await city(g);await asyncio.sleep(1.5);await g.ev("Capital.service('arena')");await asyncio.sleep(1);await g.shot('rot_0')
        px="(()=>{const q=(x,y)=>{const d=CX.getImageData(Math.round(x*CV.width),Math.round(y*CV.height),1,1).data;return [d[0],d[1],d[2],d[3]].join()};return [CV.width,CV.height,+CX.getTransform().a.toFixed(2),+PXS.toFixed(2),q(.1,.1),q(.5,.1),q(.9,.9)]})()"
        say('原来',await g.ev(px))
        for i,(w,h) in enumerate(((390,844),(844,390),(844,340),(844,390))):
            await g.pg.set_viewport_size({'width':w,'height':h});await asyncio.sleep(1.5);say((w,h),await g.ev(px));await g.shot('rot_%d'%(i+1))
        sheet(['rot_0','rot_2','rot_3','rot_4'],'rotate',2,800)
        await g.ev("$('#avback').click()");await asyncio.sleep(1.5);await g.ev("Capital.service('battle')");await asyncio.sleep(1);await g.pg.set_viewport_size({'width':844,'height':340});await asyncio.sleep(1.5);say('战场页改高',await g.ev(px),await g.ev("(()=>{const r=document.querySelector('#bgthumb').getBoundingClientRect(),b=document.querySelector('#bggo').getBoundingClientRect();return [r.width,r.height,b.bottom,innerHeight].map(Math.round)})()"));await g.shot('rot_bg')
    if s=='water':      # 树根、石头落在河里的有几棵
        g=await boot(cls='mage',w=1180,h=820,dpr=1);await city(g);await ready(g);await g.ev(E("openBg();enterBg();return 1"));await until(g,20,"0")
        r=await g.ev(E("const S=SCENE.g,c=S.cv.getContext('2d'),R=[];for(const p of SCENE.props){const x=(p.x+S.ox)*S.bs,y=(p.y+S.oy)*KY*S.bs;let n=0,w=0;for(let i=-6;i<=6;i+=3){const d=c.getImageData(Math.round(x+i*S.bs),Math.round(y),1,1).data;n++;if(d[2]>d[0]+6)w++}if(p.y>600)R.push([p.k,Math.round(p.x),Math.round(p.y),w,n,p.sp&&p.sp.w])}return R"))
        say('南边景物',len(r),'泡在水里的（采样点一半以上是水色）',[x for x in r if x[3]*2>=x[4]])
        await hud(g,False);T=[x for x in r if x[3]*2>=x[4] and x[0]=='tree'][:3]
        for i,x in enumerate(T):await g.ev(E("G.bg.cd=0;const P=G.player;for(const u of G.units)if(u!==P){u.x=u.px=-1500;u.y=u.py=-700;u.aa.think=1e9}bgBot=()=>{};P.x=P.px=%d;P.y=P.py=%d;CAM.x=P.x;CAM.y=P.y-40;__fr(20,60);return 1"%(x[1]+90,x[2]-40)));await g.shot('water_%d'%i)
    if s=='perf':       # 同一台机器上各场面每帧多少毫秒（只比相对）
        g=await boot(cls='mage',tree=1,gear='T3',w=844,h=390);await city(g);await ready(g);R={}
        cost=lambda n=90:g.ev(E("const a=performance.now();__fr(%d,16.7);return +((performance.now()-a)/%d).toFixed(1)"%(n,n)))
        R['主城']=await cost();await g.ev(E("openArena();enterArena();G.arena.cd=.05;G.auto=true;return 1"));R['竞技场']=await cost(100)
        await g.ev(E("G=null;openBg();enterBg();return 1"));await until(g,3,"0");R['战场开局']=await cost(60);await g.ev("G.auto=true");X=[]
        for i in range(4):
            await until(g,700,"G.player.alive&&G.units.filter(u=>u.alive&&Math.hypot(u.x-G.player.x,u.y-G.player.y)<330).length>=9",60);X.append(await cost(60));await until(g,60,"0",60)
        R['战场混战']=X
        a=await g.ev(E("const a=performance.now();for(let i=0;i<300;i++){tickG(G);G.ev.length=0}return +((performance.now()-a)/300).toFixed(2)"));R['战场一拍计算']=a
        await g.ev("__clkOff()");await south(g,'waste',1150,760);await g.ev("__clkOn()");R['野外']=await cost(60)
        await g.ev("__clkOff()");await raid(g,'youdu');await g.ev("__clkOn()");R['团本站着']=await cost(60);say('每帧毫秒',R)
        # 分段：画地、画人、画字各多少
        say('缩放',await g.ev("[VIEW.z,PXS,CV.width,CV.height]"))
    if s=='afk':        # 战场里真画面：手动站着不动、开聊天、全自动走完三分钟，字挤不挤
        g=await boot(cls='warrior',tree=1,w=844,h=390);await g.ev(FEED);await city(g);await ready(g);await g.ev(E("openBg();enterBg();return 1"));await until(g,160,"G.bg.cd<=0")
        await g.ev(E("const b=SOCU.hud;if(b){__pt('down',1,b.x,b.y);__pt('up',1,b.x,b.y);__fr(3,30)}return 1"));say('战场点聊天泡',await g.ev("[SCREEN,PAUSED,SOCU.arOpen]"));await g.shot('bg_chat');await g.ev(E("uiShow('');PAUSED=false;return 1"))
        n=ov=lab=0
        await g.ev("G.auto=true")
        for i in range(60):
            await until(g,40,"0",60);r=await g.ev(E("const U=G.units.filter(u=>u.alive&&u!==G.player).map(u=>{const q=W2S(u.x,u.y);return [q[0],q[1]-82*VIEW.z,u.side]}).filter(q=>q[0]>0&&q[0]<LW&&q[1]>0&&q[1]<LH);let o=0,h=0;for(let i=0;i<U.length;i++){let k=0;for(let j=0;j<U.length;j++)if(i!==j&&Math.abs(U[i][0]-U[j][0])<30&&Math.abs(U[i][1]-U[j][1])<12)k=1;o+=k;if(HUD.btn.some(b=>b&&Math.hypot(b.x-U[i][0],b.y-U[i][1]-40)<b.r+8))h++}return [U.length,o,h]"));n+=r[0];ov+=r[1];lab+=r[2]
        say('屏幕里的人次',n,'名字血条压在一起的',ov,'被技能键盖住的',lab)
    say('报错',g.errors[:6]);await faults(g);await bye(g)
asyncio.run(main())
