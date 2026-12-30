# 手势：摇杆、多指、滑出、取消、拖选和别的界面打架。先用假时钟逐帧量，再用真的多点触摸（浏览器底层派发）复核。参数：宽 高 场景
import sys
from fk import *
W,H,S=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]
CLEAN="(()=>{const L=[];if(khAim)L.push('khAim 没清');if(PT.size)L.push('触点没清 '+[...PT.values()].map(v=>v.role));if(JOY.on)L.push('摇杆没松');if(Math.abs(G.input.mx)+Math.abs(G.input.my)>.01)L.push('还在走');if(G.input.hold.some(Boolean))L.push('按住没松');return L})()"
async def main():
    g=await boot('mage',0,'T3',w=W,h=H)
    try:
        await kit(g);await g.ev(DUMMY);await go(g,S);await fr(g,40);await g.ev(E("setAuto(false);G.khBasic=false;__fr(2);return 1"))
        near=170;pos=json.dumps([(near,0),(near+30,70),(near,-70)])
        async def fresh(p=pos,x=''):await g.ev(E("khReleaseControls();if(SCREEN!=='play'){uiShow('');PAUSED=false;ACC=0}PEND=null;HUD.mapBig=false;if(G.auto)setAuto(false);G.khBasic=false;__dummy(%s);%s%s__fr(4);window.__rec.length=0;FX.toast=null;FX.hint={};return 1"%(p,FULL,x)))
        P('  主循环在走',await g.ev(E("const t=G.t;__fr(12);return +(G.t-t).toFixed(2)")))
        P('==',SN.get(S.split(':')[0],S),'%dx%d'%(W,H))
        # 摇杆
        await fresh();r=await g.ev(E("const p=G.player,j=HUD.joy,x0=p.x;__pt('down',9,j.x,j.y);__pt('move',9,j.x+40,j.y);let a=0;while(a<30&&Math.abs(p.x-x0)<.5){__fr(1);a++}__fr(30);const x1=p.x;__fr(30);const v=(p.x-x1)*2;__pt('move',9,j.x-10,j.y);let b=0,xm=p.x;while(b<30&&p.x>=xm-.01){xm=Math.max(xm,p.x);__fr(1);b++}const x2=p.x;__pt('up',9,j.x-10,j.y);let c=0,l=p.x;for(;c<30;c++){__fr(1);if(Math.abs(p.x-l)<.01)break;l=p.x}return [a,+v.toFixed(0),b,c,p.spd]"));P('摇杆：推下去到动 %s 帧，速度 %s（面板 %s），往回拉 50 像素到掉头 %s 帧，松手到站住 %s 帧'%(r[0],r[1],r[4],r[2],r[3]) if isinstance(r,list) else r)
        for lab,dx,dy in (('坐骑键上起手往右拖','HUD.mount.x','HUD.mount.y'),('聊天键上起手往右拖','SOCU.hud.x','SOCU.hud.y')):
            await fresh();r=await g.ev(E("const p=G.player,x0=p.x,X=%s,Y=%s;__pt('down',9,X,Y);for(let i=1;i<=12;i++){__pt('move',9,X+i*6,Y);__fr(1)}__fr(20);const d=Math.round(p.x-x0),s=SCREEN,j=JOY.on;__pt('up',9,X+72,Y);__fr(2);const t=FX.toast&&FX.toast.s;return [d,s,j,t,khJoyZone({x:X,y:Y}),PAUSED]"%(dx,dy)));P('  %s → 走了 %s，页面 %s，摇杆起来 %s，提示 %s，在摇杆区里 %s，暂停 %s'%((lab,)+tuple(r) if isinstance(r,list) else (lab,r,'','','','','')));await g.shot('g_%s_%d'%(lab[:3],W))
        # 摇杆区外拖动、摇杆区里点怪再拖
        await fresh();r=await g.ev(E("const p=G.player,x0=p.x;__pt('down',9,LW*.42,LH*.55);for(let i=1;i<=10;i++){__pt('move',9,LW*.42+i*6,LH*.55);__fr(1)}__fr(10);const d=Math.round(p.x-x0);__pt('up',9,LW*.42+60,LH*.55);__fr(20);return [d,Math.round(p.x-x0),JOY.on]"));P('  摇杆区外按住拖 →',r)
        for lab,dx in (('摇杆区里点怪不动',0),('摇杆区里按着怪往右拖开',46)):
            await fresh();r=await g.ev(E("const j=HUD.joy,p=G.player,w=(j.x-W2S(p.x,p.y)[0])/VIEW.z,h=(j.y-W2S(p.x,p.y)[1])/VIEW.z/KY;const L=__dummy([[w,h+18],[170,0]]);G.player.target=L[1];__fr(3);const u=G.byId[L[0]],[X,Y]=W2S(u.x,u.y),y=Y-uz(u)*VIEW.z,x0=p.x;__pt('down',9,X,y);__fr(3);for(let i=1;i<=6;i++){__pt('move',9,X+%d*i/6,y);__fr(1)}__fr(18);const o=[G.player.target===L[0],Math.round(p.x-x0),khJoyZone({x:X,y})];__pt('up',9,X+%d,y);__fr(3);return o"%(dx,dx)));P('  %s → 选中它 %s，走了 %s，在摇杆区里 %s'%((lab,)+tuple(r)) if isinstance(r,list) else r)
        # 拖着的时候第二根手指干别的
        async def during(lab,js,after=''):
            await fresh();
            r=await g.ev(E("const b=HUD.btn[0];__pt('down',5,b.x,b.y);__fr(2);for(let i=1;i<=8;i++){__pt('move',5,b.x-i*6,b.y-i*3);__fr(1)}__fr(8);const lit=khAim&&khAim.pick;%s;__fr(4);const mid=[SCREEN,PAUSED,HUD.mapBig,!!khAim];return [lit,mid]"%js))
            await g.shot('g2_%s_%d'%(lab,W))
            q=await g.ev(E("%s;const b=HUD.btn[0];__pt('up',5,b.x-48,b.y-24);__fr(4);const s0=SCREEN;if(SCREEN!=='play'){uiShow('');PAUSED=false}HUD.mapBig=false;__fr(6);return [s0,G.player.target]"%after));rr=await recs(g);c=await g.ev(CLEAN)
            P('  拖着时%s → 亮着 %s，当时 %s，松手后 %s，出招 %s，提示 %s，残留 %s'%(lab,r[0] if isinstance(r,list) else r,r[1] if isinstance(r,list) else '',q,[e[2]+':'+str(e[3]) for e in rr if e[1]=='ev' and e[2] in('sk','cast','fail')],[e[2] for e in rr if e[1] in('toast','banner')][:3],c or '无'))
        await during('按另一个技能',"const c=HUD.btn[1];__pt('down',6,c.x,c.y);__fr(3);__pt('up',6,c.x,c.y)")
        await during('推摇杆',"__pt('down',9,HUD.joy.x,HUD.joy.y);__pt('move',9,HUD.joy.x+40,HUD.joy.y);__fr(12)","__pt('up',9,HUD.joy.x+40,HUD.joy.y)")
        await during('点小地图',"__pt('down',6,HUD.map.x+40,HUD.map.y+30);__pt('up',6,HUD.map.x+40,HUD.map.y+30)")
        await during('点菜单',"__pt('down',6,HUD.menu.x,HUD.menu.y);__pt('up',6,HUD.menu.x,HUD.menu.y)")
        await during('点模式键',"const c=__kp(-5);__pt('down',6,c[0],c[1]);__pt('up',6,c[0],c[1])")
        await during('点另一只怪',"const u=G.units.filter(u=>u.team===1)[1],[X,Y]=W2S(u.x,u.y);__pt('down',6,X,Y-15);__pt('up',6,X,Y-15)")
        await during('点坐骑',"__pt('down',6,HUD.mount.x,HUD.mount.y);__pt('up',6,HUD.mount.x,HUD.mount.y)")
        await during('点爆发',"const c=__kp(-3);__pt('down',6,c[0],c[1]);__pt('up',6,c[0],c[1])")
        await during('怪全死了',"for(const u of G.units)if(u.team===1){u.alive=false;u.hp=0}")
        await during('自己倒下',"G.player.alive=false;G.player.hp=0","G.player.alive=true;G.player.hp=G.player.hpMax")
        await during('被晕住',"G.player.stun=1.5")
        await during('切到后台再回来',"Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'));Object.defineProperty(document,'hidden',{value:false,configurable:true});document.dispatchEvent(new Event('visibilitychange'))")
        # 三根手指
        await fresh();r=await g.ev(E("const p=G.player,x0=p.x;__pt('down',9,HUD.joy.x,HUD.joy.y);__pt('move',9,HUD.joy.x,HUD.joy.y-40);__fr(2);const a=HUD.btn[1],b=__kp(-3);__pt('down',5,a.x,a.y);__pt('down',6,b[0],b[1]);__fr(5);__pt('up',5,a.x,a.y);__pt('up',6,b[0],b[1]);__fr(6);const w=G.input.my;__pt('up',9,HUD.joy.x,HUD.joy.y-40);__fr(3);return [w]"));rr=await recs(g);P('  摇杆+瞬发+爆发三指 → 还在走 %s，事件 %s'%(r,[e[2]+':'+str(e[3]) for e in rr if e[1]=='ev' and e[2] in('sk','cast','khBurst')]))
        await fresh();await g.ev(E("const a=HUD.btn[1],b=HUD.btn[4];__pt('down',5,a.x,a.y);__pt('down',6,b.x,b.y);__fr(4);__pt('up',5,a.x,a.y);__pt('up',6,b.x,b.y);__fr(20);return 1"));rr=await recs(g);P('  两个技能同时按下 →',[e[2]+':'+str(e[3]) for e in rr if e[1]=='ev' and e[2] in('sk','cast','fail')])
        # 旋转、来电
        await fresh();await g.ev(E("__pt('down',9,HUD.joy.x,HUD.joy.y);__pt('move',9,HUD.joy.x+40,HUD.joy.y);__fr(6);return 1"));await g.pg.set_viewport_size({'width':H,'height':W});await asyncio.sleep(.5);await fr(g,6);c1=await g.ev(CLEAN);await g.shot('g_竖屏_%d'%W);await g.pg.set_viewport_size({'width':W,'height':H});await asyncio.sleep(.5);await fr(g,6);P('  推着摇杆时转成竖屏 → 残留',c1 or '无')
        await fresh();await g.ev(E("__pt('down',9,HUD.joy.x,HUD.joy.y);__pt('move',9,HUD.joy.x+40,HUD.joy.y);__fr(6);__pt('cancel',9,HUD.joy.x+40,HUD.joy.y);__fr(3);return 1"));P('  推着摇杆来电取消 → 残留',await g.ev(CLEAN) or '无')
        P('  存下的报错',await g.ev("khFaults().map(r=>[r.where,r.n,r.text.slice(0,200)])"),g.errors[:4])
        # 真多点触摸：浏览器底层派发，看指针捕获、手势冲突
        await g.ev("window.__ck=0;1") if False else None
        await g.ev('__clkOff()');await go(g,S);await g.ev(E("setAuto(false);G.khBasic=false;__dummy(%s);%s;window.__rec.length=0;return 1"%(pos,FULL)))
        cdp=await g.ctx.new_cdp_session(g.pg);k=(await g.ev('CSSH/LH'))
        async def tc(t,pts):await cdp.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[{'x':x*k,'y':y*k,'id':i,'radiusX':8,'radiusY':8,'force':1} for i,x,y in pts]})
        j=await g.ev('[HUD.joy.x,HUD.joy.y]');b=await g.ev('[HUD.btn[1].x,HUD.btn[1].y]');x0=await g.ev('G.player.x')
        await g.ev("window.__pe=[];for(const n of ['pointerdown','pointerup','pointercancel','lostpointercapture'])CV.addEventListener(n,e=>__pe.push(n[7]+e.pointerId));1")
        await tc('touchStart',[(1,j[0],j[1])])
        for i in range(1,7):await tc('touchMove',[(1,j[0]+i*7,j[1])]);await asyncio.sleep(.02)
        await asyncio.sleep(.4);x1=await g.ev('G.player.x');a=(1,j[0]+42,j[1])
        await tc('touchStart',[a,(2,b[0],b[1])]);await asyncio.sleep(.05)
        for i in range(1,11):await tc('touchMove',[a,(2,b[0]-i*5,b[1]-i*3)]);await asyncio.sleep(.02)
        await asyncio.sleep(.2);mid=await g.ev("[!!khAim,khAim&&khAim.pick,JOY.on]");await g.shot('g_真触摸_%d'%W)
        await tc('touchEnd',[a]);await asyncio.sleep(.35);x2=await g.ev('G.player.x');jo=await g.ev('JOY.on');await tc('touchEnd',[]);await asyncio.sleep(.3)
        rr=await recs(g);P('  真触摸：左手推摇杆走了 %d，右手拖选亮着 %s，松手后出招 %s，摇杆还在 %s，全松后残留 %s，指针事件 %s'%(round(x1-x0),mid,[e[2]+':'+str(e[3]) for e in rr if e[1]=='ev' and e[2] in('sk','cast')],jo,await g.ev(CLEAN) or '无',(await g.ev('__pe.join(" ")'))[:200]))
        P('报错',g.errors[:4])
    finally:await bye(g)
asyncio.run(main())
