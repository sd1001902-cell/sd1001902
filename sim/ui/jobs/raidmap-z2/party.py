# 十个人站满、怪和首领都在、界面开着：每区一张。party.py 团本 视角(std/war/near) 宽 高 [只拍哪些区,逗号]
import sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from rmlib import *
dg=sys.argv[1];view=sys.argv[2];W=int(sys.argv[3]);H=int(sys.argv[4]);only=[int(x) for x in sys.argv[5].split(',')] if len(sys.argv)>5 and sys.argv[5]!='all' else None
eng=os.environ.get('ENGINE','chrome')
async def main():
    g=await go(dg,w=W,h=H,**({'engine':'webkit'} if eng=='webkit' else {}))
    print('视角',await g.ev(E("khSampleSet('%s');return khSampleChoice(G)"%{'std':'standard','war':'wide','near':'close'}[view])))
    await g.ev("khSuspended=true;1")
    if dg=='youdu':Z=await g.ev("ydRooms.map((h,i)=>[h.reg,i+1,h.n,h.x+(h.box[0]+h.box[2])/2,h.y+(h.box[1]+h.box[3])/2,h.boss||''])")
    else:Z=await g.ev("G.map.zones.map(z=>{const a=G.map.arenas.find(a=>a.zone===z.id);return [z.reg,z.id,z.n,(a?a.x:z.nav?z.nav[0]:z.x),(a?a.y:z.nav?z.nav[1]:z.y),z.boss||(a&&a.boss)||'']})")
    names=[];lab=[];reg=0;info=[]
    for r,i,n,x,y,b in Z:
        if only and i not in only:continue
        if r>reg:
            await g.ev(E("for(const e of G.units.slice())if(e.team===1&&e.alive&&(e.pk?.reg||e.arena?.reg||9)<%d)kill(G,e,G.player);for(let k=1;k<%d;k++)G.gates[k]=true;G.ev.length=0;__T.quiet();__T.tick(5);return 1"%(r,r)));reg=r
        # 站在首领或怪堆前面两百步，不清怪
        await g.ev(E("G.calm=9;__T.party(%f,%f);__T.cam();__T.quiet();for(const u of G.party)u.hp=u.hpMax;__T.frames(3);return 1"%(x-(210 if b else 0),y+(110 if b else 60))));await asyncio.sleep(.6)
        await g.ev(E("G.calm=9;__T.frames(14);__T.quiet();for(const u of G.party){u.alive=true;u.hp=u.hpMax}__T.frames(1);return 1"))
        k='p_%s_%s_%02d'%(dg,view,i);await g.shot(k,86);names.append(k);q=await g.ev("[+VIEW.z.toFixed(3),G.units.filter(e=>e.team===1&&e.alive&&Math.abs(e.x-CAM.x)<700&&Math.abs(e.y-CAM.y)<500).length]");lab.append('%d %s z%s'%(i,n,q[0] if isinstance(q,list) else '?'));info.append([i,n,q])
    print(json.dumps(dict(dg=dg,view=view,info=info,err=g.errors[:4],faults=await g.ev("khFaults().slice(0,3).map(r=>r.text.slice(0,300))")),ensure_ascii=False))
    for i in range(0,len(names),6):sheet(names[i:i+6],'P_%s_%s%d_%d'%(dg,view,W,i//6),2,820,lab[i:i+6],80)
    for nm in names:
        f=os.path.join(OUT,nm+'.jpg');im=Image.open(f).convert('RGB')
        if im.width>1266:im.resize((1266,int(im.height*1266/im.width))).save(f,quality=78)
    await bye(g)
asyncio.run(main())
