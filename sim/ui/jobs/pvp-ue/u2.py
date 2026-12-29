# 战场：入口、地图页、倒计时、抢点、混战、拖着选人、大地图、倒下复活、离开、结算、到时间。参数：宽 高 内核
from pv import *
FF=E("window.__ff=(sec,f)=>{let i=0;for(;i<sec*30;i++){tickG(G);metaEventsQuiet();if(G.state!=='play'||f&&f())break}return +(i/30).toFixed(1)};window.metaEventsQuiet=()=>{G.ev.length=0};return 1")
async def main():
    w,h=int(sys.argv[1]),int(sys.argv[2]);eng=sys.argv[3] if len(sys.argv)>3 else 'chrome';T='%d_%s_bg'%(w,eng[0]);full=len(sys.argv)>4
    g=await boot(cls='mage',tree=0,gear='T3',lv=40,w=w,h=h,engine=eng);await g.ev(FEED)
    await city(g);await asyncio.sleep(1.5)
    p=await g.ev(E("const n=Capital.locals().find(a=>a.kind==='battle'),d=G.pine;const q=W2S(n.x*d.K,n.y*d.KY),s=CSSH/LH;return [n.name,q[0]*s,(q[1]-24*VIEW.z)*s]"));await g.tap(p[1],p[2]);await asyncio.sleep(1.5);say('点接待员以后',p,await g.ev('SCREEN'))
    if await g.ev("SCREEN")!='bg':await g.ev("Capital.service('battle')");await asyncio.sleep(1.2)
    await g.shot(T+'_page');say('页文字',await g.ev("document.querySelector('#s-bg')?.innerText.replace(/\\s+/g,' ')"))
    await g.ev("$('#bghelp').click()");await asyncio.sleep(.3);say('问号',await g.ev("document.querySelector('#bgdet span').textContent"),await g.ev(E("const d=document.querySelector('#bgdet').getBoundingClientRect();return [Math.round(d.top),Math.round(d.bottom),innerHeight]")));await g.shot(T+'_help')
    await ready(g);await g.ev(FF);t0=time.time();await g.ev("$('#bggo').click()");say('进场',await g.ev("[SCREEN,G.kind,G.auto,G.khBasic]"),'秒',round(time.time()-t0,1))
    await until(g,90,"G.bg.cd<2.3");await g.shot(T+'_count');say('我方',await g.ev("G.bg.sides[0].map(u=>[u.nm,u.cls,u.role,u.race,u.gear&&u.gear.look])"),'对面',await g.ev("G.bg.sides[1].map(u=>[u.nm,u.cls,u.role,u.race])"))
    await until(g,200,"G.bg.cd<=0");await until(g,16,"0");await g.shot(T+'_go');say('横幅',await g.ev("__banner.splice(0)"))
    await g.ev(E("G.auto=true;G.khBasic=false;return 1"));await until(g,700,"G.bg.pts.some(p=>p.own>=0&&Math.hypot(p.x-G.player.x,p.y-G.player.y)<300)");await until(g,8,"0");await g.shot(T+'_cap');say('占点',await g.ev("__banner.splice(0)"))
    k=await until(g,1500,"G.player.alive&&G.units.filter(u=>u.alive&&u.side===1&&Math.hypot(u.x-G.player.x,u.y-G.player.y)<330).length>=4");await g.shot(T+'_fight');say('混战',k,await g.ev("G.units.filter(u=>u.alive&&Math.hypot(u.x-G.player.x,u.y-G.player.y)<400).length"))
    # 拖技能键选人：按住第一个键往外拖
    r=await g.ev(E("const b=HUD.btn[0],l=khAimFoes(G);if(l.length<2)return ['人不够',l.length];__pt('down',1,b.x,b.y);__fr(4,30);__pt('move',1,b.x-30,b.y-26);__fr(8,30);return [l.length,!!khAim,khAim&&khAim.pick&&G.byId[khAim.pick].nm,G.player.target]"));await g.shot(T+'_aim');say('拖着选人',r)
    r=await g.ev(E("const want=khAim&&khAim.pick;__pt('up',1,HUD.btn[0].x-30,HUD.btn[0].y-26);__fr(3,30);return [want,G.player.target,G.byId[G.player.target]?.nm]"));say('松手',r)
    # 小地图点开
    await g.ev(E("const m=BGUI.map;__pt('down',1,m.x+m.w/2,m.y+m.h/2);__pt('up',1,m.x+m.w/2,m.y+m.h/2);__fr(3,30);return HUD.mapBig"));await g.shot(T+'_map');say('大地图',await g.ev("HUD.mapBig"));await g.ev(E("__pt('down',1,LW/2,LH/2);__pt('up',1,LW/2,LH/2);__fr(2,30);return HUD.mapBig"));say('收起',await g.ev("HUD.mapBig"))
    # 点队友小格当加血目标
    say('点队友格',await g.ev(E("const b=BGUI.cells[2];__pt('down',1,b.x+20,b.y+8);__pt('up',1,b.x+20,b.y+8);__fr(3,30);return [b.id,G.player.ftarget,Math.round(b.w),Math.round(b.h)]")))
    # 倒下与复活
    k=await until(g,2400,"!G.player.alive");await until(g,10,"0");await g.shot(T+'_dead');say('倒下',k,await g.ev("__banner.splice(-4)"));a=await g.ev("G.t");await until(g,400,"G.player.alive");say('几秒复活',round((await g.ev("G.t"))-a,1),await g.ev("[G.player.hp,G.player.hpMax,Math.round(G.player.x),Math.round(G.player.y),__banner.splice(-2)]"));await until(g,4,"0");await g.shot(T+'_respawn')
    # 骑马
    await g.ev(E("G.auto=false;G.input.mx=G.input.my=0;__fr(2,30);__pt('down',1,HUD.mount.x,HUD.mount.y);__pt('up',1,HUD.mount.x,HUD.mount.y);__fr(10,50);return 1"));say('坐骑键',await g.ev("[khRider(G,G.player),khMountAvailable(G),SCREEN,__banner.splice(-2)]"));await g.shot(T+'_mount')
    if await g.ev("SCREEN")!='play':await g.ev("uiShow('');PAUSED=false")
    # 菜单键 = 离开
    await g.ev(E("__pt('down',1,HUD.menu.x,HUD.menu.y);__pt('up',1,HUD.menu.x,HUD.menu.y);return 1"));await asyncio.sleep(.5);say('菜单键',await pop(g));await g.shot(T+'_quit');await popbtn(g,'接着打');await until(g,3,"0")
    # 快进到打完
    await g.ev(E("G.auto=true;return 1"));s=await g.ev("__ff(520,()=>G.bg.sc[0]>970||G.bg.sc[1]>970||G.bg.t>470)");await until(g,1200,"G.state==='ending'",100);await until(g,14,"0");await g.shot(T+'_end');say('打完',s,await g.ev("[G.result,G.bg.why,Math.round(G.bg.t),G.bg.sc.map(Math.round)]"),await g.ev("__banner.splice(-3)"))
    await until(g,120,"SCREEN==='pop'");await asyncio.sleep(.6);await g.shot(T+'_result');say('结算',await pop(g),await g.ev("CH.bg"))
    say('回主城',await popbtn(g,'回主城'));await asyncio.sleep(2.5);say(await g.ev("[SCREEN,G&&khTownField(G)]"))
    say('报错',g.errors[:6]);await faults(g);await bye(g)
asyncio.run(main())
