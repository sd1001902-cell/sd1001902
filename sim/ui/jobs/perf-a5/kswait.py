# 秘境等地图时点右上角菜单、按摇杆、点屏幕会怎样
from ent import *
async def main():
    g=await pboot(**S);await city(g);await asyncio.sleep(1);g.srv.miss=[r'^(art|maps|preview)/'];g.srv.bad='hang'
    await g.ev(E("G=null;uiShow('');ksLaunch('xiong',12,{aff:['taotie'],own:true,pre:true},null);return 1"));await asyncio.sleep(2);ps=[await g.shot('kw_1',72)]
    ST="[SCREEN,PAUSED,!!khAtlas(G)?.loading,G&&G.dgId,document.querySelector('.scr.on')?.id||'',G&&G.player.moving,CH.keystone]"
    print('进去',await g.ev(ST))
    for n,x in (('菜单','HUD.menu'),('地图','({x:HUD.map.x+10,y:HUD.map.y+10})')):
        await g.ev(E("const b=%s;__pt('down',3,b.x,b.y);__pt('up',3,b.x,b.y);return 1"%x));await asyncio.sleep(1);print('点',n,await g.ev(ST));ps.append(await g.shot('kw_'+n,72))
        await g.ev(E("if(SCREEN!=='play'){const b=document.querySelector('.scr.on #mx,.scr.on .close,#mx');b&&b.click()}return SCREEN"));await asyncio.sleep(.6);print('关掉',await g.ev(ST))
    await asyncio.sleep(27);print('30 秒后',await g.ev(ST),await g.ev("document.querySelector('#khToast')?.textContent"));ps.append(await g.shot('kw_end',72));print(await g.ev("khFaults().map(r=>[r.where,r.n,r.text.slice(0,200)])"),g.errors[:3])
    sheet(ps,'KSWAIT',2,560,q=76);[os.remove(p) for p in ps];await bye(g)
asyncio.run(main())
