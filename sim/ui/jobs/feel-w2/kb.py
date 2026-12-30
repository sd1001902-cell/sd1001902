# 键盘、摇杆死区、点空位、按住放、设置里的拖选开关、点队友框、队伍小卡。
import sys
from fk import *
async def main():
    g=await boot('mage',0,'T3')
    try:
        await kit(g);await g.ev(DUMMY);await go(g,'waste');await fr(g,40);await g.ev(E("setAuto(false);G.khBasic=false;__fr(2);return 1"))
        fresh=E("khReleaseControls();if(SCREEN!=='play'){uiShow('');PAUSED=false;ACC=0}setAuto(false);G.khBasic=false;__dummy([[170,0],[200,70],[170,-70]]);%s__fr(4);window.__rec.length=0;FX.toast=null;return 1"%FULL)
        # 死区
        o=[]
        for d in (3,5,6,7,8,10,14):
            await g.ev(fresh);o.append((d,await g.ev(E("const P=G.player,x0=P.x,j=HUD.joy;__pt('down',9,j.x,j.y);__pt('move',9,j.x+%d,j.y);__fr(20);const r=Math.round(P.x-x0);__pt('up',9,j.x+%d,j.y);__fr(2);return r"%(d,d)))))
        P('摇杆死区：手指挪几像素 → 20 帧走了多远',o)
        r=await g.ev(E("const P=G.player,j=HUD.joy,o=[];for(let i=0;i<8;i++){khReleaseControls();const a=i*Math.PI/4,x0=P.x,y0=P.y;__pt('down',9,j.x,j.y);__pt('move',9,j.x+Math.cos(a)*30,j.y+Math.sin(a)*30);__fr(20);o.push([Math.round(P.x-x0),Math.round(P.y-y0)]);__pt('up',9,j.x,j.y);__fr(2)}return o"));P('八个方向各推 20 帧',r)
        async def key(k,typ='keydown'):await g.ev("window.dispatchEvent(new KeyboardEvent('%s',{key:'%s',bubbles:true,cancelable:true}));1"%(typ,k))
        for k in 'wasd':
            await g.ev(fresh);x=await g.ev('[G.player.x,G.player.y]');await key(k);await fr(g,20);y=await g.ev('[G.player.x,G.player.y]');await key(k,'keyup');await fr(g,2);P('键盘',k,'→ 走',[round(b-a) for a,b in zip(x,y)])
        for k in ('1','2','8','Tab','q','g','r','v','m','f','Escape'):
            await g.ev(fresh);t0=await g.ev('G.player.target');await key(k);await fr(g,8);r=await recs(g);P('键盘',k,'→',[e[1:4] for e in r if e[1] in('ev','toast','sfx') and e[2] not in('swing',)][:4],'目标换了' if await g.ev('G.player.target')!=t0 else '','页面',await g.ev('SCREEN'));await key(k,'keyup')
        # 设置里关掉拖选：三只怪在，按下就放
        await g.ev(fresh);r=await g.ev(E("const o0=SAVE.set.khAim;SAVE.set.khAim=0;const b=HUD.btn[1];__pt('down',5,b.x,b.y);__fr(2);const a=[!!khAim];__fr(2);__pt('up',5,b.x,b.y);__fr(2);a.push(window.__rec.filter(e=>e[1]==='ev'&&e[2]==='sk').length);SAVE.set.khAim=o0;return a"));P('设置关掉拖选 → 进拖选',r)
        # 队伍框
        await go(g,'five');await fr(g,30);r=await g.ev(E("khSetMode(0);const o=[];for(let i=0;i<G.party.length;i++){const f=HUD.frames[i];FX.toast=null;const s0=SCREEN;__pt('down',3,f.x+f.w/2,f.y+f.h/2);__pt('up',3,f.x+f.w/2,f.y+f.h/2);__fr(3);o.push([G.party[i].name,SCREEN,G.player.ftarget===G.party[i].id]);if(SCREEN!=='play'){uiShow('');PAUSED=false}}return o"));P('没开打时点队伍框',r)
        r=await g.ev(E("const e=G.units.find(u=>u.team===1&&u.alive);engage(G,e,G.tank||G.player);__fr(20);const o=[];for(let i=0;i<G.party.length;i++){const f=HUD.frames[i];__pt('down',3,f.x+f.w/2,f.y+f.h/2);__pt('up',3,f.x+f.w/2,f.y+f.h/2);__fr(3);o.push([G.party[i].name,SCREEN,G.player.ftarget===G.party[i].id])}return [khDungeonFighting(G),o]"));P('打着时点队伍框',r);await g.shot('frames_five')
        P('  报错',await g.ev(FAULT),g.errors[:3])
    finally:await bye(g)
asyncio.run(main())
