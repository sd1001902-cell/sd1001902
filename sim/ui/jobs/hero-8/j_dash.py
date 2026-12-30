# 位移技能的样子：翻滚、瞬步、冲锋、影步。镜头钉住不跟人，每 2 帧拍一张
from fl import *
async def m():
    cls,sid,dist=sys.argv[1],sys.argv[2],float(sys.argv[3])
    tr=int(sys.argv[4]) if len(sys.argv)>4 else 0;g=await lab(w=844,h=390);await g.char(cls,tr,'T2',40,'seal','female' if cls in('rogue','mage') else 'male');await g.ev("CH.qd.q11=1;1");await five(g,'xiong');await asyncio.sleep(1.2);await g.ev(CLOCK);await g.ev(TOUCH);await g.ev("__fr(3)");await hud(g,False)
    print(await g.ev("(()=>{const P=G.player;const e=G.units.filter(u=>u.team===1&&u.alive)[0];for(const u of G.units)if(u!==P&&u!==e){u.x=u.px=P.x-5200;u.y=u.py=P.y}window.__e=e.id;e.hpMax=e.hp=9e8;e.dmg=0;e.stun=9;e.x=e.px=P.x+%f;e.y=e.py=P.y;P.target=P.pick=e.id;P.face=0;G.auto=false;P.cast=null;P.gcd=0;P.res=P.resMax;for(const k in P.cds||{})P.cds[k]=0;for(const k in P.cd||{})P.cd[k]=0;return [e.mob]})()"%dist));await g.ev("__fr(40)")
    i=await g.ev("CH.bar.indexOf('%s')"%sid);print('第几个键',i);r0=await g.ev(SC)
    if i<0:print('没装这个技能');await bye(g);return
    if sid in('h_roll','m_blink'):await joy(g,1,0)
    await g.ev("(()=>{const P=G.player;P.gcd=0;P.cast=null;for(const k in P.cds||{})P.cds[k]=0;for(const k in P.cd||{})P.cd[k]=0;const b=HUD.btn[%d];__pt('down',5,b.x,b.y);__fr(1);__pt('up',5,b.x,b.y);return P.x})()"%i)
    ps=[];pos=[]
    for k in range(14):
        ps.append(await g.shot('d%02d'%k,clip={'x':200,'y':90,'width':520,'height':200}));pos.append(await g.ev("[Math.round(G.player.x),Math.round(G.player.y),G.player.dash?1:0]"));await g.ev("__fr(2)")
    print(pos);await joy(g)
    ims=[Image.open(p).convert('RGB').resize((520,200)) for p in ps];s=Image.new('RGB',(524*3,204*5))
    for q,im in enumerate(ims):s.paste(im,((q%3)*524,(q//3)*204))
    s.save(os.path.join(OUT,'dash_%s.jpg'%sid),quality=84)
    for p in ps:os.remove(p)
    await faults(g);await bye(g)
asyncio.run(m())
