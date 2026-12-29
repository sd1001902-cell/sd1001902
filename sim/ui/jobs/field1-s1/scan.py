# 走完整张图：贪心选最少的能站的点，让每一处玩家能看到的地面都至少拍到一次
import os;from f1 import *
async def main():
    zone,part,parts=sys.argv[1],int(sys.argv[2]),int(sys.argv[3])
    extra=sys.argv[4] if len(sys.argv)>4 else None
    g=await start(zone,extra=extra)
    print('zone',await g.ev("[G&&G.pine&&G.pine.zone,VIEW.z,PXS,LW,LH]"),'err',g.errors[:3])
    await at(g,*(await g.ev("(()=>{const m=DT.maps[G.pine.zone],p=m.points[m.start];return [p.x,p.y]})()")))
    pl=await g.ev(PLAN.replace('%PAD%','8'))
    if 'out' not in pl:print(pl);return
    pts=pl['out'];print('plan',len(pts),{k:pl[k] for k in pl if k!='out'})
    pts=sorted(pts,key=lambda a:(int(a[1]//180),a[0]));mine=[(i,p) for i,p in enumerate(pts) if i*parts//len(pts)==part]
    sm=[];meta=[]
    for i,p in mine:
        r=await at(g,p[0],p[1]);c=await cam(g);n='%s_%03d'%(zone.replace('+','o'),i);f=await g.shot(n,q=72)
        ruler(f,c,out=os.path.join(OUT,'s_'+n+'.jpg'),w=784,label='%d  人(%d,%d)'%(i,r[0],r[1]));sm.append(os.path.join(OUT,'s_'+n+'.jpg'))
        meta.append([i,r[0],r[1]]+[round(v,2) for v in c]);print('shot',meta[-1])
    json.dump(meta,open(os.path.join(OUT,'meta_%s_%d.json'%(zone.replace('+','o'),part)),'w'))
    for k in range(0,len(sm),8):grid(sm[k:k+8],os.path.join(OUT,'S_%s_%d_%d.jpg'%(zone.replace('+','o'),part,k//8)))
    for f in sm:os.remove(f)
    print('faults',await g.ev("khFaults().map(r=>[r.where,r.n,r.at,r.text.slice(0,300)])"));print('errors',g.errors[:6],'404',[r for r in g.reqs if r[2]!=200][:5]);await bye(g)
asyncio.run(main())
