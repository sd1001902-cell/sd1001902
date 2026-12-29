# 竞技场各种状态的画面：六职业的保命、地上的东西、控制、时限、平局、低等级、东土阵营。参数：场景名
from pv import *
async def duel(g,cls,tree,tier=2):
    return await g.ev(E("ARENA_UI.foe=arenaFoe(CH,MRND,{cls:'%s',tree:%d,tier:%d});enterArena();G.arena.cd=.05;__fr(6,30);return [G.arena.b.name,G.arena.b.cls]"%(cls,tree,tier)))
async def tapkey(g,k):await g.ev(E("const b=HUD.%s;__pt('down',1,b.x,b.y);__pt('up',1,b.x,b.y);return 1"%k))
async def main():
    s=sys.argv[1];w,h=(int(sys.argv[2]),int(sys.argv[3])) if len(sys.argv)>3 else (844,390);eng=sys.argv[4] if len(sys.argv)>4 else 'chrome'
    if s=='low':      # 低等级：4 级、9 级点接待员；5 级、10 级进场
        for lv in (4,5,9,10):
            g=await boot(cls='warrior',tree=0,gear='T0',lv=lv,w=w,h=h,engine=eng);await g.ev(FEED)
            await g.ev(E("CH.tal={};delete CH.khMain;CH.bar=CLS[CH.cls].sk.concat('');CH.eq={...khBotStarter({c:CH.cls,n:CH.name,r:'human'},CH.lv).eq};saveGame();return 1"))
            await city(g);await asyncio.sleep(1.2)
            for k in ('arena','battle'):
                await g.ev("Capital.service('%s')"%k);await asyncio.sleep(.8);say(lv,'级',k,await g.ev("SCREEN"),await g.ev("[...document.querySelectorAll('.toast,#khToast,.nui-toast,[class*=toast]')].map(e=>e.textContent.trim()).filter(Boolean)"),await g.ev("__banner.splice(0)"));await g.shot('low_%d_%s'%(lv,k))
                if await g.ev("SCREEN") in ('arena','bg'):
                    if k=='arena':say('对阵文字',await g.ev("document.querySelector('#s-arena').innerText.replace(/\\s+/g,' ')"))
                    await ready(g);await g.ev("document.querySelector('%s').click()"%('#avgo' if k=='arena' else '#bggo'));await until(g,120,"(G.arena?G.arena.cd:G.bg.cd)<=0");await until(g,40,"0");await g.shot('low_%d_%s_in'%(lv,k));say('进场',await g.ev("[G.kind,G.player.sk,G.units.length]"));break
            await faults(g);say('报错',g.errors[:4]);await bye(g)
        return
    g=await boot(cls='mage' if s!='star' else 'hunter',tree=0 if s!='star' else 1,gear='T3',lv=40,fac='star' if s=='star' else 'seal',w=w,h=h,engine=eng);await g.ev(FEED);await ready(g)
    if s=='star':
        await city(g);await asyncio.sleep(1.5);await g.shot('star_city');await g.ev("Capital.service('arena')");await asyncio.sleep(1);await g.shot('star_page')
        say(await duel(g,'paladin',0));await g.ev("G.auto=true");await until(g,120,"0");await g.shot('star_arena');await g.ev(E("G=null;return 1"));await g.ev("enterBg()");await until(g,30,"0");await g.shot('star_bg');await until(g,100,"G.bg.cd<=0");await until(g,40,"0",100);await g.shot('star_bg2')
    if s=='buffs':     # 每种保命、状态都让对手开一次
        for i,(c,t,sk) in enumerate([('paladin',0,'pl_shield'),('rogue',0,'r_evade'),('warrior',0,'w_reflect'),('warrior',0,'w_wall'),('priest',1,'p_bell'),('warrior',2,'w_rage'),('rogue',0,'r_flurry'),('priest',1,'p_ward'),('paladin',1,'pl_ward'),('mage',1,'m_ring'),('hunter',1,'h_bite')]):
            await duel(g,c,t);r=await g.ev(E("const A=G.arena,O=A.b;O.aa.think=99;A.a.hp=A.a.hpMax*.6;O.hp=O.hpMax*.7;O.x=O.px=90;A.a.x=A.a.px=-90;if(O.sk.indexOf('%s')<0)O.sk[3]='%s';O.cds={};O.res=O.resMax;O.ftarget=O.id;let q;arenaAs(G,O,A.a,()=>{q=castSk(G,O,'%s')});__fr(6,40);return [O.name,'%s',q,O.buffs.map(b=>b.id),Math.round(O.shield)]"%(sk,sk,sk,sk)));say(r);await g.shot('buff_%02d_%s'%(i,sk))
    if s=='ground':
        for i,(c,t,sk) in enumerate([('paladin',0,'pl_ground'),('hunter',0,'h_rain'),('rogue',1,'r_cloud'),('hunter',0,'h_trap'),('hunter',2,'h_bomb'),('mage',0,'m_meteor')]):
            await duel(g,c,t);r=await g.ev(E("const A=G.arena,O=A.b,P=A.a;O.aa.think=99;P.hp=P.hpMax*.9;O.x=O.px=%d;P.x=P.px=-60;P.y=P.py=O.y=O.py=30;if(O.sk.indexOf('%s')<0)O.sk[3]='%s';O.cds={};O.res=O.resMax;O.target=P.id;let q;arenaAs(G,O,P,()=>{q=castSk(G,O,'%s')});return [O.name,'%s',q]"%(20 if c=='paladin' else 170,sk,sk,sk,sk)));k=await until(g,140,"G.fz.length||G.traps.length||G.proj.some(p=>p.k==='meteor')",40);await until(g,8,"0",40);say(r,k,await g.ev("[G.fz.map(f=>f.k+f.r),G.traps.map(t=>t.r),G.proj.map(p=>p.k)]"));await g.shot('ground_%02d_%s'%(i,sk))
    if s=='cc':        # 自己被晕、被定、被减速；对手被晕、被定；读条被断
        for i,(who,k) in enumerate([('a','stun'),('a','root'),('a','slow'),('b','stun'),('b','root')]):
            await duel(g,'warrior',1);await g.ev(E("const A=G.arena,u=A.%s;A.b.aa.think=99;arenaCC(G,u,'%s',4,0);__fr(5,40);return 1"%(who,k)));await g.shot('cc_%s_%s'%(who,k));say(who,k,await g.ev("[G.arena.a.stun.toFixed(1),G.arena.a.buffs.map(b=>b.id+b.t.toFixed(1)),G.arena.b.stun.toFixed(1)]"))
            if k=='stun':await until(g,200,"G.arena.%s.stun<=0"%who);await g.ev(E("const u=G.arena.%s;arenaCC(G,u,'stun',4,0);__fr(4,40);return 1"%who));await g.shot('cc_%s_imm'%who);say('七秒内再晕',await g.ev("G.arena.%s.stun"%who))
        await duel(g,'rogue',0);await g.ev(E("const A=G.arena,P=A.a;A.b.aa.think=99;P.target=A.b.id;castSk(G,P,'m_bolt',true);__fr(12,40);arenaAs(G,A.b,P,()=>arenaIntr(G,A.b,P));__fr(5,40);return 1"));await g.shot('cc_a_intr');say('我被打断',await g.ev("[G.arena.a.cds,__banner.splice(-2)]"))
    if s=='time':      # 到时间：赢、输、平；同归于尽
        for i,(a,b) in enumerate([(.6,.4),(.3,.7),(.5,.5)]):
            await duel(g,'priest',0);await g.ev(E("const A=G.arena;A.b.aa.think=99;CH.arena.s=4;A.a.hp=A.a.hpMax*%f;A.b.hp=A.b.hpMax*%f;A.t=101;__fr(3,40);return 1"%(a,b)));
            if i==0:await g.shot('time_hud')
            await g.ev("G.arena.t=119.9");await until(g,60,"G.state!=='play'");await until(g,10,"0");await g.shot('time_%d_end'%i);await until(g,120,"SCREEN==='pop'");await asyncio.sleep(.5);await g.shot('time_%d_res'%i);say((a,b),await pop(g),await g.ev("[G.result,CH.arena]"));await popbtn(g,'回主城');await asyncio.sleep(1.5)
        await duel(g,'warrior',1);r=await g.ev(E("const A=G.arena;A.a.hp=1;A.b.hp=1;A.b.aa.think=99;arenaAs(G,A.b,A.a,()=>addProj(G,A.b,A.a,'arrow',99999,{dmg:500}));arenaAs(G,A.a,A.b,()=>addProj(G,A.a,A.b,'arrow',99999,{dmg:500}));tickG(G);return [G.result,A.a.hp,A.b.hp,A.a.alive,A.b.alive]"));say('同一拍都倒',r)
    if s=='quit':      # 打到一半关页面：记不记输
        await duel(g,'warrior',1);await g.ev("CH.arena.s=9;CH.arena.w=9;saveGame()");a=await g.ev("CH.arena");await g.pg.reload();await g.pg.wait_for_function('!!window.__ev');await asyncio.sleep(1.5);say('刷新前后',a,await g.ev("SAVE.chars[SAVE.cur].arena"),await g.ev("SCREEN"))
    if s=='foes':      # 对阵页上的人、场上的人、结算页的人是不是同一个样子
        for c in ('warrior','paladin','hunter','rogue','priest','mage'):
            await g.ev(E("G=null;ARENA_UI.foe=null;openArena();ARENA_UI.foe=arenaFoe(CH,MRND,{cls:'%s',tier:2});buildArena();uiShow('arena');return 1"%c));await asyncio.sleep(.6);await g.shot('foe_%s_0page'%c)
            await g.ev(E("enterArena();G.arena.cd=.05;__fr(6,40);const A=G.arena;A.b.aa.think=99;A.b.x=A.b.px=40;A.a.x=A.a.px=-60;__fr(6,40);return 1"));await g.shot('foe_%s_1fight'%c)
            await g.ev(E("arenaKill(G,G.arena.b);return 1"));await until(g,150,"SCREEN==='pop'");await asyncio.sleep(.5);await g.shot('foe_%s_2res'%c);say(c,await g.ev("[ARENA_UI.foe,G.arena.b.name,G.arena.b.race]"))
    say('报错',g.errors[:6]);await faults(g);await bye(g)
asyncio.run(main())
