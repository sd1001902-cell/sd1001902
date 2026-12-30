# 五人本开头：真按键出招、真摇杆走，挨打、倒下；每帧 1/60 秒
from fl import *
async def m():
    cls=sys.argv[1];sex=sys.argv[2];gear=sys.argv[3];tree=int(sys.argv[4])
    g=await lab(w=844,h=390);await g.char(cls,tree,gear,40,'seal',sex);await g.ev("CH.qd.q11=1;CH.mounts={horse:{time:1}};CH.khSaddle='horse';1")
    print(await five(g,'xiong'));await asyncio.sleep(1.2);await g.ev(CLOCK);await g.ev(TOUCH);await g.ev("__fr(3)")
    # 留一只怪当木桩，别的怪和队友挪走
    print(await g.ev("(()=>{const P=G.player;const M=G.units.filter(u=>u.team===1&&u.alive).sort((a,b)=>Math.hypot(a.x-P.x,a.y-P.y)-Math.hypot(b.x-P.x,b.y-P.y));const e=M[0];for(const u of G.units)if(u!==P&&u!==e){u.x=u.px=P.x-(u.team===1?-5200:5200);u.y=u.py=P.y}window.__e=e.id;e.hpMax=e.hp=9e8;G.auto=false;P.target=P.pick=e.id;return [e.mob,G.units.length]})()"))
    fix="(()=>{const P=G.player,e=G.byId[__e];for(const u of G.units)if(u!==P&&u!==e){u.x=u.px=P.x+(u.team===1?5200:-5200);u.y=u.py=P.y;if(u.cast)u.cast=null}e.hp=e.hpMax;e.dmg=0;e.stun=9;e.x=e.px=P.x+%d;e.y=e.py=P.y;P.target=P.pick=e.id;P.hp=P.hpMax;P.res=P.resMax;for(const k in P.cd||{})P.cd[k]=0;P.gcd=0;P.gcdT=0;return 1})()"%(170 if cls in('mage','priest','hunter') else 48)
    await hud(g,False);await g.ev(fix);await g.ev("__fr(20)")
    await film(g,'站着',8,9)
    print(await joy(g,1,0));await film(g,'跑',8,4);await joy(g);await g.ev("__fr(12)")
    print(await joy(g,.35,0));await film(g,'轻推',8,6);await joy(g);await g.ev("__fr(12)")
    bar=await g.ev("CH.bar.slice(0,7).map(i=>[i,SK[i]&&SK[i].n])");print(bar)
    for i in range(7):
        await g.ev(fix);await g.ev("__fr(45)");await g.ev(fix)
        nm=str((bar[i] or ['',''])[1]) if i<len(bar) else '?'
        print(nm,await g.ev("(()=>{const b=HUD.btn[%d];if(!b)return 'no btn';__pt('down',5,b.x,b.y);__fr(2);__pt('up',5,b.x,b.y);return [G.player.cast&&G.player.cast.id,G.player.act]})()"%i))
        cast=await g.ev("G.player.cast?G.player.cast.dur:0") or 0
        await film(g,nm+(' 读条%.1f秒'%cast if cast else ''),8,max(4,int((cast+.4)*60/8)))
        await g.ev("__fr(70)")
    r=await g.ev("(()=>{const b=HUD.burst||HUD.bst;return b?[b.x,b.y]:Object.keys(HUD).join()})()");print('爆发键',r)
    await g.ev(fix);await g.ev("(()=>{try{khPressBurst()}catch(e){return String(e)}return 1})()");await film(g,'爆发大招',8,4)
    await g.ev(fix);await g.ev("(()=>{const P=G.player;dealDmg(G,G.byId[__e],P,600,{phys:1,melee:1});return 1})()");await film(g,'挨打',8,3)
    await g.ev("(()=>{const P=G.player;P.shield=0;P.hp=1;dealDmg(G,G.byId[__e],P,999999,{phys:1});return P.alive})()");await film(g,'倒下',8,6)
    flush('act_'+cls,12);await faults(g);await bye(g)
asyncio.run(m())
