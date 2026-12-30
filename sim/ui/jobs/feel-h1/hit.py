# 打中、暴击、击杀、挨打、快死：每隔 2 帧截一小块，排成一行看反馈
import sys
from fk import *
async def main():
    rows=[]
    async def strip(g,name,n=9,step=2,box=(300,70,300,190)):
        im=[]
        for i in range(n):
            im.append(await g.shot('hs_%s_%d'%(name,i),86,dict(x=box[0],y=box[1],width=box[2],height=box[3])));await g.ev('__fr(%d)'%step)
        rows.append((name,im))
    for cls,tr,near in (('warrior',1,60),('rogue',0,60),('mage',0,190),('hunter',0,190)):
        g=await boot(cls,tr,'T3')
        try:
            await kit(g);await g.ev(DUMMY);await go(g,'waste');await fr(g,60);await g.ev(E("setAuto(false);G.khBasic=false;return 1"))
            P(cls,'震屏、闪光开着吗',await g.ev("[typeof khImpactOn==='function'&&khImpactOn(),FX.low]"))
            await g.ev(E("__dummy([[%d,0]]);%sG.player.autoT=30;__fr(6);G.player.autoT=30;window.__rec.length=0;const x0=FX.shake;__tapk(0,1);return 1"%(near,FULL)))
            if cls in('mage','hunter'):
                for i in range(200):
                    if await g.ev("(()=>{__fr(1);return window.__rec.some(e=>e[1]==='num'&&(e[4]==='hit'||e[4]==='crit'))?1:0})()"):break
            await strip(g,cls+'_打中')
            P('  最大震屏',await g.ev(E("let m=0;__tapk(5,2);for(let i=0;i<40;i++){m=Math.max(m,FX.shake);__fr(1)}return +m.toFixed(1)")))
            if cls=='warrior':
                await g.ev(E("const L=__dummy([[60,0]]);const u=G.byId[L[0]];u.dummy=0;%s__fr(4);u.hp=5;__tapk(0,1);return 1"%FULL));await strip(g,'击杀',9,3)
                await g.ev(E("const L=__dummy([[60,0]]);__fr(4);const P=G.player;P.hp=P.hpMax*.7;dealDmg(G,G.byId[L[0]],P,P.hpMax*.12,{raw:1,av:1});return 1"));await strip(g,'吃了该躲的招',9,2,(222,30,400,330))
                await g.ev(E("const P=G.player;P.hp=P.hpMax*.7;dealDmg(G,G.units.find(u=>u.team===1),P,P.hpMax*.06,{raw:1});return 1"));await strip(g,'普通挨打',9,2)
                await g.ev(E("G.player.hp=G.player.hpMax*.16;__fr(20);G.player.hp=G.player.hpMax*.16;__fr(1);return 1"));await g.shot('hs_快死')
            P('  报错',await g.ev(FAULT),g.errors[:3])
        except Exception as e:P(cls,'出错',repr(e)[:200])
        finally:await bye(g)
    W=9*200;s=Image.new('RGB',(W,len(rows)*150),'#222');F=font(17)
    for r,(n,im) in enumerate(rows):
        for i,p in enumerate(im):
            a=Image.open(p).convert('RGB');a=a.resize((198,int(a.height*198/a.width)));s.paste(a.crop((0,0,198,146)),(i*200,r*150));os.remove(p)
        d=ImageDraw.Draw(s);d.rectangle((0,r*150,d.textlength(n,font=F)+8,r*150+22),fill='#000');d.text((3,r*150),n,font=F,fill='#ffe08a')
    s.save(os.path.join(OUT,'hits.jpg'),quality=84)
asyncio.run(main())
