# 不同屏幕：python scr.py 场景,… 机型,… 。记逻辑视野、画布、键位出没出屏，并截图
from scn import *
DEV={'se':(667,375,2,False,'iPhone SE 667×375'),'p13':(844,390,3,True,'iPhone 844×390'),'max':(932,430,3,True,'iPhone Pro Max 932×430'),'ipad':(1180,820,2,False,'iPad 1180×820'),'ipadpro':(1366,1024,2,False,'iPad Pro 1366×1024'),
 'mini':(1133,744,2,False,'iPad mini 1133×744'),'port':(390,844,3,False,'手机竖着拿 390×844'),'long':(1000,417,3,False,'超长屏 2.4:1'),'old':(568,320,2,False,'老小屏 568×320'),'d1':(844,390,1,False,'一倍屏 844×390'),'pc':(1920,1080,1,False,'电脑 1920×1080')}
INFO=E("""const Z=VIEW.z,b=HUD.btn.slice(0,7).map(v=>[Math.round(v.x),Math.round(v.y),Math.round(v.r)]);const out=(x,y,r)=>x-r<0||x+r>LW||y-r<0||y+r>LH;const o=[];HUD.btn.slice(0,7).forEach((v,i)=>{if(out(v.x,v.y,v.r))o.push('技能'+i)});
 for(const k of ['cyc','menu','pot','buff','retreat','basic','map']){const v=HUD[k];if(!v||v.x===undefined)continue;if(v.r?out(v.x,v.y,v.r):v.x<0||v.y<0||v.x+v.w>LW+1||v.y+v.h>LH+1)o.push(k)}
 const c=CV.getBoundingClientRect();return {LW:Math.round(LW),LH:Math.round(LH),PXS:+PXS.toFixed(2),cv:CV.width+'x'+CV.height,mpx:+(CV.width*CV.height/1e6).toFixed(2),css:[Math.round(c.left),Math.round(c.top),Math.round(c.width),Math.round(c.height)],win:[innerWidth,innerHeight],Z:+Z.toFixed(3),seeW:Math.round(LW/Z),seeH:Math.round(LH/Z/KY),scale:+(CSSH/LH).toFixed(3),btn:b,outside:o,safe:[SAFE.l,SAFE.r,SAFE.b].map(v=>Math.round(v)),joy:HUD.joy?[Math.round(HUD.joy.x),Math.round(HUD.joy.y)]:0,font11:+(11*CSSH/LH).toFixed(1),skillpx:+(HUD.btn[0].r*2*CSSH/LH).toFixed(0)}""")
async def main():
    ks=sys.argv[1].split(',');ds=sys.argv[2].split(',')
    for d in ds:
        W,H,D,safe,nm=DEV[d];g=None;ps=[]
        for k in ks:
            s=SC[k]
            try:
                if g is None or g._char!=s['char']:
                    if g:await bye(g)
                    g=await pboot(**s['char'],w=W,h=H,dpr=D,safe=safe);g._char=s['char'];await g.ev("SAVE.set.quality=0;khApplyQuality();1")
                await s['f'](g,*s['a'],**s['kw']);await loaded(g,14)
                if k[:5] in('youdu','tianq','night'):
                    await g.ev(DRIVE);await g.ev(E("setInterval(()=>{if(G&&G.party)for(const u of G.party)if(u.alive)u.hp=u.hpMax},200);return 1"));await wait(g,"G.byId[window.__pullid]?.combat?1:0",10)
                await asyncio.sleep(6);r=await g.ev(INFO)
                print('SCR',J(dict(r,d=d,dev=nm,dpr=D,k=k,cn=s['n'])),flush=True);ps.append(await g.shot('%s_%s'%(d,k),76))
                await g.ev("window.__drive=0;1")
            except Exception as e:print('ERR',d,k,repr(e)[:300],flush=True)
        if g:
            fl=await g.ev("khFaults().map(r=>[r.where,r.n,r.text.slice(0,200)])")
            if fl or g.errors:print('报错',d,fl,g.errors[:3],flush=True)
            await bye(g)
        if ps:
            sheet(ps,'SCR_%s'%d,2 if W>H else 3,760 if W>H else 420,q=76)
            for p in ps:os.remove(p)
asyncio.run(main())
