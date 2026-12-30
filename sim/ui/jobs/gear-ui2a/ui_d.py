# 四章野外真打：普通怪掉绿装、满包自动卖、精英蓝装紫装坐骑的提示、灵角鹿行迹、野外没药水提示
import sys;from gl import *
PART=sys.argv[1];T='844'
HOOK=E("window.__say=[];const _t=toast,_f=feed,_b=banner;toast=function(...a){window.__say.push('弹:'+a[0]);return _t(...a)};feed=function(...a){window.__say.push('播:'+a[0]);return _f(...a)};banner=function(...a){window.__say.push('大字:'+a[0]);return _b(...a)};return 1")
SAY="(()=>{const s=window.__say.splice(0);return s})()"
KILLN=r"""((mob)=>{const P=G.player;let u=null,bd=1e18;for(const e of G.units)if(e.team===1&&e.alive&&(!mob||e.mob===mob)){const d=(e.x-P.x)**2+(e.y-P.y)**2;if(d<bd){bd=d;u=e}}if(!u)return null;P.x=P.px=u.x-40;P.y=P.py=u.y;P.target=u.id;dealDmg(G,P,u,u.hpMax*3,{raw:1});return [u.mob,u.lv,u.elite||0,u.alive,Math.round(u.hp)]})"""
async def kill(g,mob=None,w=1.0):
    r=await g.ev("(%s)(%s)"%(KILLN,J(mob)));await asyncio.sleep(w);return r
async def main():
    g=await boot(cls='hunter',tree=0,gear='T0',lv=40)
    print('行迹起点',await g.ev("[CH.khTrail,!!CH.mounts?.deer]"))
    if PART=='south':
        await south(g,'waste');await asyncio.sleep(1);await g.ev(HOOK)
        await g.ev("(()=>{MRND=()=>.05;return 1})()")
        for i in range(3):print('打怪掉绿装',await kill(g),J(await g.ev(SAY)),await g.ev("[CH.bag.length,CH.gold]"))
        await g.shot('d_south_掉绿装');await g.ev("(()=>{while(CH.bag.length<48)CH.bag.push('g_ring_'+(CH.bag.length%18));return CH.bag.length})()")
        for i in range(3):
            g0=await g.ev("[CH.bag.length,CH.gold,(CH.khStash||[]).length]");r=await kill(g);print('满包打怪',r,g0,'→',await g.ev("[CH.bag.length,CH.gold,(CH.khStash||[]).length]"),J(await g.ev(SAY)))
        await g.shot('d_south_满包')
        await g.ev("(()=>{CH.bag.length=5;const s=CH.southV1?.story||{};return Object.keys(s)})()")
        for m in ['greymane','hook','shardmom']:
            await g.ev("(()=>{MRND=()=>.0005;return 1})()");print('精英',m,await g.ev("(()=>{const u=G.units.find(u=>u.mob==='%s'&&u.alive);return u?[u.elite,u.lv]:null})()"%m),await kill(g,m,1.4),J(await g.ev(SAY)),J(await g.ev("[CH.bag.map(i=>ITEM[i].n).slice(5),CH.mounts&&Object.keys(CH.mounts)]")));await g.shot('d_south_精英_'+m)
        print('行迹',J(await g.ev("[CH.khTrail,CH.southV1&&CH.southV1.story&&CH.southV1.story.visits]")))
    if PART=='marsh':
        await marsh(g,'shoal');await asyncio.sleep(1);await g.ev(HOOK);await g.ev("(()=>{MRND=()=>.05;return 1})()")
        print('普通',await kill(g),J(await g.ev(SAY)))
        await g.ev("(()=>{while(CH.bag.length<48)CH.bag.push('g_ring_'+(CH.bag.length%18));return 1})()");print('满包',await kill(g),J(await g.ev(SAY)));await g.shot('d_marsh_满包');await g.ev("(()=>{CH.bag.length=5;return 1})()")
        for area,m in [('shoal','panmu'),('bamboo','baisuo'),('pool','zhenyuan')]:
            await marsh(g,area);await asyncio.sleep(.8);await g.ev("(()=>{MRND=()=>.0005;return 1})()");e=await g.ev("G.units.filter(u=>u.elite).map(u=>[u.mob,u.lv,u.alive])");print('精英',m,e,await kill(g,m,1.4),J(await g.ev(SAY)),J(await g.ev("[CH.bag.map(i=>ITEM[i].n).slice(5),CH.mounts&&Object.keys(CH.mounts)]")));await g.shot('d_marsh_精英_'+m)
        print('行迹',await g.ev("[CH.khTrail]"))
    if PART in('youshan','zhuolu'):
        z=PART;await ridge(g,z);await asyncio.sleep(1);await g.ev(HOOK);await g.ev("(()=>{MRND=()=>.05;return 1})()")
        print('普通',await kill(g),J(await g.ev(SAY)))
        L=[('s04','baishou','s02'),('s07','wulie','s04'),('s12','fengjun','s06')] if z=='youshan' else [('g07','huier','g03'),('g11','e_heyu',''),('g17','leisi','g09')]
        for id_,m,key in L:
            await ridge(g,z,id_);await asyncio.sleep(.8);print(id_,m,'没做支线时有没有',await g.ev("G.units.some(u=>u.mob==='%s'&&u.alive)"%m))
        await g.ev(E("const s=CH.ridgeV1;if(s){const side=s.sides||(s.sides={});for(const k of ['s02','s04','s06','g03','g09'])side[k]=1}return Object.keys(CH.ridgeV1||{})"))
        for id_,m,key in L:
            await ridge(g,z,id_);await asyncio.sleep(1.2);await g.ev("(()=>{MRND=()=>.0005;return 1})()");print('精英',id_,m,await g.ev("G.units.filter(u=>u.mob==='%s').map(u=>[u.lv,u.elite,u.alive])"%m),await kill(g,m,1.4),J(await g.ev(SAY)),J(await g.ev("[CH.bag.map(i=>ITEM[i].n),CH.mounts&&Object.keys(CH.mounts),CH.khEliteKills]")));await g.shot('d_%s_精英_%s'%(z,m))
        print('行迹',await g.ev("[CH.khTrail]"))
    if PART=='trail':
        await south(g,'waste');await asyncio.sleep(1.2);print('荒原后',await g.ev("CH.khTrail"))
        await marsh(g,'bridge');await asyncio.sleep(1.2);print('青岚后',await g.ev("CH.khTrail"))
        await ridge(g,'youshan');await asyncio.sleep(1.2);print('幽都后',await g.ev("CH.khTrail"))
        await ridge(g,'zhuolu');await asyncio.sleep(1.2);print('涿鹿后',await g.ev("[CH.khTrail,Object.keys(CH.mounts||{})]"))
        await city(g);print('回城',await g.ev("[CH.khTrail,Object.keys(CH.mounts||{})]"));await g.ev(E("saveGame();SEL=0;toTitle();return 1"));await asyncio.sleep(.5);await g.ev(E("pickChar(0);return 1"));await asyncio.sleep(1);print('重新选角',await g.ev("[CH.khTrail,Object.keys(CH.mounts||{}),CH.khReturnNote]"))
        await g.ev(E("khMountPage(null,'deer');return 1"));await asyncio.sleep(.5);await shots(g,'d_行迹_鹿')
        await south(g,'waste');await g.ev("(()=>{G.player.pot=CH.pot=0;return 1})()");await g.ev(HOOK);await g.ev(E("G.input.pot=1;return 1"));await asyncio.sleep(.6);print('没药水',await g.ev(SAY));await marsh(g,'bridge');await g.ev("(()=>{G.player.pot=CH.pot=0;return 1})()");await g.ev("__pt('down',9,HUD.pot.x,HUD.pot.y)");await g.ev("__pt('up',9,HUD.pot.x,HUD.pot.y)");await asyncio.sleep(.5);print('青岚没药水',await g.ev(SAY));await g.shot('d_没药水')
    await fin(g)
asyncio.run(main())
