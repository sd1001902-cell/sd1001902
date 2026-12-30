# 普通五人本每个平台走一遍：量每张图放大几倍，拍图；星陨遗迹也进
from kh import *
import traceback
HERE=os.path.dirname(os.path.abspath(__file__));HOOK=open(HERE+'/hook.js',encoding='utf8').read()
async def main():
    dg=sys.argv[1];g=await boot('mage',0,'T3',init=HOOK,quiet=True,w=844,h=390,dpr=2);shots=[]
    try:
        await g.ev(E("CH.qd.q11=1;SAVE.set.quality=0;khApplyQuality();return 1"));print('进',await five(g,dg),'图',await wait(g,"twArtId===G.dgId?1:0",45));await hud(g,False)
        L=await g.ev(E("return twPlates.map((p,i)=>p.art?['块'+i,p.art[0]+p.art[2]/2,p.art[1]+p.art[3]/2,p.art[2],p.art[3]]:[(rooms[p.zone-2]||{}).name||'区'+p.zone,p.x,p.y,p.w,p.h])"));print('平台',len(L) if isinstance(L,list) else L)
        O=await g.ev("[typeof SX,SX,SY,KY]");print('坐标',O)
        await g.ev(E("G.units=G.units.filter(u=>u.team===0);G.tw.front=99;G.tw.last=footprints.length-1;return 1"))
        for n,x,y,w,h in L:
            X=x-O[1];Y=(y-O[2])/O[3];await put(g,X,Y);await g.ev(E("CAM.x=G.player.x;CAM.y=G.player.y-20;return 1"));await asyncio.sleep(.55);k='s%02d'%len(shots);await g.shot(k,q=84);shots.append((k,n))
        m=await g.ev('__magDump()');print('倍 '+J([[k,r[0] if isinstance(r,list) else r] for k,r in []]));json.dump({'tag':'fw_%s_ph'%dg,'mag':m,'reqs':[[r[0].split('?')[0],r[1],r[2]] for r in g.reqs]},open(OUT+'/fw_%s.json'%dg,'w'),ensure_ascii=False)
        for r in sorted([r for r in m if not r[0].startswith(('cv:','data:'))],key=lambda r:-r[5])[:24]:print('图 '+J(r))
        for r in sorted([r for r in m if r[0].startswith('cv:')],key=lambda r:-r[5])[:8]:print('布 '+J(r))
    except Exception:traceback.print_exc()
    print('报错',J(g.errors[:4]),J(await g.ev("khFaults().map(r=>[r.where,r.n,r.text.slice(0,200)])")))
    for i in range(0,len(shots),12):sheet([a for a,_ in shots[i:i+12]],'fw_%s_%d'%(dg,i//12),3,620,[b for _,b in shots[i:i+12]],q=80)
    if shots:im=Image.open(OUT+'/'+shots[min(3,len(shots)-1)][0]+'.jpg');im.save(OUT+'/one_%s.jpg'%dg,quality=88)
    for a,_ in shots:os.remove(OUT+'/'+a+'.jpg')
    await bye(g)
asyncio.run(main())
