# 打架时屏幕上的字：tb.py raid 首领 职业 主修 0/1英雄 秒 | five 副本 职业 主修 等级 秒 | ks 副本 层 职业 主修 秒 | arena/bg 职业 主修 秒
from tlib import *
from rh import *
A=sys.argv[1:];M=A[0]
async def loop(g,tag,sec,stop="G?.state",shots=5,every=None):
    """每 10 拍画一次，收画布上的字；每 2 秒收一次页面里的字"""
    await g.ev(E("__X.tag=%s;return 1"%J(tag)));t0=await g.ev("G.t");n=0;last=-99;sh=0;t=time.time();gap=max(6,sec/max(1,shots))
    while time.time()-t<float(os.environ.get('KH_LIM','420')):
        r=await g.ev(E("let k=0;for(let i=0;i<12;i++){if(!live())break;const q=__adv(10);__fr(1);k+=q[0]}__X.scan();return [k,G?+G.t.toFixed(1):0,SCREEN,G?.state||'']"))
        if isinstance(r,dict):print('循环出错',r);break
        if r[1]-t0-last>gap and sh<shots:last=r[1]-t0;sh+=1;await g.shot('%s_%02d'%(re.sub(r'\W+','_',tag),sh),64)
        if r[1]-t0>sec or r[0]==0:break
    print('打了',tag,r,'用时',round(time.time()-t));return r
async def main():
    global W0
    if M=='raid':
        B,cls,ti,hero,sec=A[1],A[2],int(A[3]),A[4]=='1',float(A[5]);dg=dgof(B)
        g=await boot(cls,ti,GEAR[dg],w=844,h=390,dpr=1);await g.ev(LIB);await g.ev("(__X.on=1)")
        q=await at(g,dg,B,hero);tag='%s_%s_%s%d'%(B,'H' if hero else 'N',cls,ti)
        r=await loop(g,tag,sec);await g.ev("__fr(40)");await g.ev(E("__X.scan();return 1"));await g.shot(tag+'_end',72)
        print('收尾',J(await popx(g)))
    elif M=='five':
        dg,cls,ti,lv,sec=A[1],A[2],int(A[3]),int(A[4]),float(A[5]);g=await boot(cls,ti,'T0',lv,w=844,h=390,dpr=1);await g.ev(LIB)
        await five(g,dg);await prep(g);tag='five_%s_%s%d'%(dg,cls,ti);await g.ev("__fr(30)");await g.ev(E("__X.tag='%s 进门';__X.scan();return 1"%tag));await g.shot(tag+'_in',72)
        await g.ev(E("khSetMode(2);return khMode(G)"));r=await loop(g,tag,sec,shots=6);await g.ev("__fr(40)");await g.ev(E("__X.scan();return 1"));await g.shot(tag+'_end',72);print('收尾',J(await popx(g)))
    elif M=='ks':
        dg,lv,cls,ti,sec=A[1],int(A[2]),A[3],int(A[4]),float(A[5]);g=await boot(cls,ti,'T3',w=844,h=390,dpr=1);await g.ev(LIB)
        await keystone(g,dg,lv);await prep(g);tag='ks_%s_%d_%s%d'%(dg,lv,cls,ti);await g.ev("__fr(30)");await g.ev(E("__X.tag='%s 进门';__X.scan();return 1"%tag));await g.shot(tag+'_in',72)
        await g.ev(E("khSetMode(2);return khMode(G)"));r=await loop(g,tag,sec,shots=6);await g.ev("__fr(40)");await g.ev(E("__X.scan();return 1"));await g.shot(tag+'_end',72);print('收尾',J(await popx(g)))
    else:
        cls,ti,sec=A[1],int(A[2]),float(A[3]);g=await boot(cls,ti,'T3',w=844,h=390,dpr=1);await g.ev(LIB);await (arena if M=='arena' else bg)(g);await prep(g);tag=M+'_'+cls
        await g.ev(E("khSetMode(2);return khMode(G)"));r=await loop(g,tag,sec,shots=5);await g.ev("__fr(40)");await g.ev(E("__X.scan();return 1"));await g.shot(tag+'_end',72)
    report(tag,await g.ev(DUMP));await faults(g);await bye(g)
asyncio.run(main())
