# 竞技场：入口、对阵页、倒计时、战斗、读条、控制、结算、认输。参数：宽 高 内核
from pv import *
async def main():
    w,h=int(sys.argv[1]),int(sys.argv[2]);eng=sys.argv[3] if len(sys.argv)>3 else 'chrome';T='%d_%s'%(w,eng[0])
    g=await boot(cls='mage',tree=0,gear='T3',lv=40,w=w,h=h,engine=eng);await g.ev(FEED)
    say('主城',await city(g));await asyncio.sleep(2.5);await g.shot(T+'_city')
    # 点真人站着的接待员进去
    p=await g.ev(E("const n=Capital.locals().find(a=>a.kind==='arena'),d=G.pine,X=(n.x*d.K),Y=(n.y*d.KY);const q=W2S(X,Y),s=CSSH/LH;return [n.name,q[0]*s,(q[1]-24*VIEW.z)*s,LW,LH]"));say('接待员',p)
    if isinstance(p,list):
        await g.tap(p[1],p[2]);await asyncio.sleep(1.5);say('点接待员以后',await g.ev('SCREEN'))
    if await g.ev("SCREEN")!='arena':
        await g.ev("Capital.service('arena')");await asyncio.sleep(1.2);say('用入口函数',await g.ev('SCREEN'))
    await g.shot(T+'_page');say('对阵页文字',await g.ev("document.querySelector('#s-arena')?.innerText.replace(/\\s+/g,' ')"))
    say('溢出',await g.ev(E("const r=[];for(const e of document.querySelectorAll('#s-arena *')){const b=e.getBoundingClientRect();if(b.width&&(b.right>innerWidth+1||b.bottom>innerHeight+1||b.left<-1||b.top<-1))r.push([e.className||e.tagName,Math.round(b.left),Math.round(b.top),Math.round(b.right),Math.round(b.bottom)])}return r.slice(0,8)")))
    say('按钮大小',await g.ev(E("return [...document.querySelectorAll('#s-arena button')].map(b=>{const r=b.getBoundingClientRect();return [(b.id||b.dataset.sk),Math.round(r.width),Math.round(r.height)]})")))
    # 每个技能点开看说明；问号
    n=await g.ev("document.querySelectorAll('#s-arena .avsk button').length");bad=[]
    for i in range(n or 0):
        await g.ev("document.querySelectorAll('#s-arena .avsk button')[%d].click()"%i);t=await g.ev("document.querySelector('#avdet span').textContent")
        o=await g.ev(E("const d=document.querySelector('#avdet').getBoundingClientRect();return [Math.round(d.bottom),innerHeight]"))
        if not t or len(t)<6 or o[0]>o[1]:bad.append([i,t,o])
    say('技能说明',n,'个，空的或出框',bad)
    await g.shot(T+'_skill');await g.ev("$('#avhelp').click()");say('问号',await g.ev("document.querySelector('#avdet span').textContent"));await g.shot(T+'_help')
    say('问号出框',await g.ev(E("const d=document.querySelector('#avdet').getBoundingClientRect();return [Math.round(d.top),Math.round(d.bottom),innerHeight]")))
    # 换对手 60 次：职业、名字、种族分布
    r=await g.ev(E("const c={},nm={},tr={};let same=0;for(let i=0;i<60;i++){const o=ARENA_UI.foe;document.querySelector('#avnew').click();const f=ARENA_UI.foe;if(f.ch.name===o.ch.name&&f.ch.cls===o.ch.cls&&f.tree===o.tree)same++;c[f.ch.cls]=(c[f.ch.cls]||0)+1;nm[f.ch.name]=(nm[f.ch.name]||0)+1;tr[f.ch.race]=(tr[f.ch.race]||0)+1}return [c,nm,tr,same]"));say('换对手60次',r)
    # 开打
    await ready(g);await g.ev(E("ARENA_UI.foe=arenaFoe(CH,MRND,{cls:'priest',tree:2,tier:2});buildArena();document.querySelector('#avgo').click();return 1"));say('开打后',await g.ev("[SCREEN,G.kind,G.auto,G.khBasic,G.arena.cd]"))
    await until(g,60,"G.arena.cd<2.4");await g.shot(T+'_count');await until(g,120,"G.arena.cd<=0");await until(g,6,"0");await g.shot(T+'_go');say('横幅',await g.ev("__banner.splice(0)"))
    say('模式键',await g.ev("[khModeName?khModeName(G):'',G.auto,G.khBasic]"))
    k=await until(g,300,"G.arena.b.cast&&G.arena.b.cast.t>.5");await g.shot(T+'_foecast');say('对手读条',k,await g.ev("G.arena.b.cast&&G.arena.b.cast.sk.n"))
    # 开全自动
    await g.ev(E("G.auto=true;G.khBasic=false;return 1"))
    k=await until(g,400,"G.arena.b.stun>0||hasBuff(G.arena.b,'root')");await g.shot(T+'_foecc');say('对手被控',k)
    await until(g,2400,"G.state!=='play'||G.arena.a.hp<G.arena.a.hpMax*.35||G.arena.b.hp<G.arena.b.hpMax*.35");await g.shot(T+'_mid')
    await until(g,2400,"G.state==='ending'");await until(g,12,"0");await g.shot(T+'_end');say('结束横幅',await g.ev("__banner.splice(0)"),await g.ev("[G.result,G.arena.why,G.arena.t]"))
    await until(g,120,"SCREEN==='pop'");await asyncio.sleep(.6);await g.shot(T+'_result');say('结算',await pop(g),await g.ev("[CH.arena,CH.gold]"))
    # 再来一场
    say('再来一场',await popbtn(g,'再来一场'));await until(g,10,"0");say(await g.ev("[SCREEN,G.kind,G.arena.cd.toFixed(1),G.arena.b.name,G.arena.b.cls]"))
    await until(g,100,"G.arena.cd<=0")
    # 菜单键 = 认输
    await g.ev(E("__pt('down',1,HUD.menu.x,HUD.menu.y);__pt('up',1,HUD.menu.x,HUD.menu.y);return 1"));await asyncio.sleep(.5);say('菜单键',await pop(g));await g.shot(T+'_quit')
    t0=await g.ev("G.arena.t");await until(g,60,"0");say('弹窗时停表',t0,await g.ev("G.arena.t"));await popbtn(g,'接着打');await until(g,20,"0");say('接着打以后',await g.ev("[SCREEN,PAUSED,G.arena.t]"))
    await g.ev(E("__pt('down',1,HUD.pot.x,HUD.pot.y);__pt('up',1,HUD.pot.x,HUD.pot.y);return 1"));await until(g,6,"0");say('药水键',await g.ev("__banner.splice(0)"))
    await g.ev(E("__pt('down',1,HUD.mount.x,HUD.mount.y);__pt('up',1,HUD.mount.x,HUD.mount.y);return 1"));await until(g,6,"0");say('坐骑键',await g.ev("__banner.splice(0)"),await g.ev("[SCREEN,khMountAvailable(G)]"));await g.shot(T+'_hud')
    # 切后台
    await g.pg.evaluate("()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'))}");await asyncio.sleep(.8);t1=await g.ev("G.arena.t");await asyncio.sleep(1)
    await g.pg.evaluate("()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))}");await asyncio.sleep(.8);say('切后台回来',await pop(g),t1,await g.ev("G.arena.t"));await g.shot(T+'_back')
    say('继续',await popbtn(g,'继续'));await asyncio.sleep(.5);
    for i in range(5):await asyncio.sleep(1.1)
    say('倒数以后',await g.ev("[SCREEN,PAUSED,G.arena.t]"))
    await until(g,20,"0");await g.ev(E("__pt('down',1,HUD.menu.x,HUD.menu.y);__pt('up',1,HUD.menu.x,HUD.menu.y);return 1"));await asyncio.sleep(.4);r0=await g.ev("JSON.stringify(CH.arena)");await popbtn(g,'认输');await asyncio.sleep(2.5);say('认输',r0,await g.ev("[JSON.stringify(CH.arena),SCREEN,G&&khTownField(G)]"));await g.shot(T+'_after')
    say('报错',g.errors[:6]);await faults(g);await bye(g)
asyncio.run(main())
