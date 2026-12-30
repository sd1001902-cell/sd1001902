# 野外、村子、主城：走到各处，收画面上所有字。tf.py 模式 [参数]
from tlib import *
A=sys.argv[1:];M=A[0]
async def look(g,tag,sec=1.1,shot=None,q=72):
    await g.ev(E("__X.tag=%s;return 1"%J(tag)));await asyncio.sleep(sec);await g.ev(E("__X.scan();return 1"))
    if shot:await g.shot(shot,q)
async def clickall(g,tag,sel,shot,n=6):
    """把符合的按钮挨个点开收字，再回来"""
    c=await g.ev("[...document.querySelectorAll(%s)].filter(e=>e.offsetParent).length"%J(sel))
    for i in range(min(n,c if isinstance(c,int) else 0)):
        t=await g.ev("(()=>{const e=[...document.querySelectorAll(%s)].filter(e=>e.offsetParent)[%d];if(!e)return null;const t=(e.innerText||e.id||'').trim().slice(0,20);e.click();return t||'钮'})()"%(J(sel),i))
        if t:await look(g,tag+' > '+str(t),.5,'%s_%d'%(shot,i))
async def main():
    kw=dict(w=844,h=390,dpr=1.5)
    if M=='city':
        for fac,z in (('seal','bell'),('star','sun')):
            for lv in (40,9):
                g=await boot('mage',0,'T3' if lv==40 else 'T0',lv,fac,**kw);await g.ev(LIB);await city(g);await asyncio.sleep(2);await look(g,'主城 '+z+' '+str(lv),1.5,'city_%s_%d'%(z,lv),86)
                print('秘境碑',z,lv,J(await g.ev("(()=>{const e=document.querySelector('#sp-ks');if(!e)return '没有这个按钮';const r=e.getBoundingClientRect(),c=getComputedStyle(e);return [c.display,c.visibility,Math.round(r.width),Math.round(r.height),e.innerText.slice(0,40),e.offsetParent?1:0]})()")))
                print('主城看得见的按钮',z,lv,J(await g.ev("[...document.querySelectorAll('button,[role=button]')].filter(e=>e.offsetParent&&e.getBoundingClientRect().width>4).map(e=>(e.innerText||e.getAttribute('aria-label')||e.id).trim().replace(/\\s+/g,' ').slice(0,24))")))
                print('岗位',z,J(await g.ev("(G.pine&&G.pine.points||G.pine&&G.pine.stops||[]).map(p=>p.n||p.name)")))
                for i in range(5):
                    await g.ev(E("const d=G.pine;if(!d)return 0;const a=%f;const x=d.p.x+Math.cos(a)*220,y=d.p.y+Math.sin(a)*150,q=DT.snap(d.zone,x,y);G.player.x=G.player.px=q.x*d.K;G.player.y=G.player.py=q.y*d.KY;d.p.x=q.x;d.p.y=q.y;return 1"%(i*1.256)));await look(g,'主城 '+z+' 走动',1.0,'city_%s_%d_w%d'%(z,lv,i) if lv==40 else None)
                report('city_%s_%d'%(z,lv),await g.ev(DUMP));await faults(g);await bye(g)
    if M=='south':
        zone,fac,lv=A[1],A[2],int(A[3]);g=await boot('hunter',0,'T0',lv,fac,**kw);await g.ev(LIB);await south(g,zone);await asyncio.sleep(1.5);await look(g,zone,1,zone+'_%s_%d'%(fac,lv),86)
        size=(2304,1536) if zone=='waste' else (1536,1024)
        for i in range(12):
            x=size[0]*(.12+.76*((i%4)/3));y=size[1]*(.18+.64*((i//4)/2));await south(g,zone,x,y);await look(g,zone+' %d,%d'%(x,y),1.0,'%s_%s_%d_%02d'%(zone,fac,lv,i))
        for k in ('','log','wander','invite','progress','map'):
            await g.ev(E("for(const b of document.querySelectorAll('.ssModal button.ssX,.ssClose'))b.click();openMenu('quest');return 1"));await asyncio.sleep(.5)
            if k:await g.ev(E("document.querySelector('[data-pine=\"%s\"]')?.click();return 1"%k))
            await look(g,zone+' 任务页 '+k,.9,'%s_%s_%d_q%s'%(zone,fac,lv,k or '0'),84)
        report('south_%s_%s_%d'%(zone,fac,lv),await g.ev(DUMP));await faults(g);await bye(g)
    if M=='marsh':
        fac,lv=A[1],int(A[2]);g=await boot('priest',0,'T0',lv,fac,**kw);await g.ev(LIB);await marsh(g,'bridge');ids=await g.ev("QAll.map(q=>q.id||q[0]||q)");print('去处',J(ids),J(await g.ev("Object.keys(QFolk)")))
        lst=[x for x in ids if isinstance(x,str)] if isinstance(ids,list) else []
        for i,p in enumerate(lst or ['bridge','seal','star','village']):
            await marsh(g,p);await look(g,'青岚泽 '+p,1.4,'marsh_%s_%s'%(fac,p))
        await g.ev(E("openMenu('quest');return 1"));await look(g,'青岚泽 任务页',1,'marsh_%s_quest'%fac,84)
        await clickall(g,'青岚泽 任务页','[data-ql],[data-qa],.pineLinks button','marsh_%s_q'%fac,6)
        print('路人',J(await g.ev("Object.entries(QFolk).map(([k,v])=>[k,v.map(r=>r[2])])")))
        report('marsh_%s_%d'%(fac,lv),await g.ev(DUMP));await faults(g);await bye(g)
    if M=='ridge':
        z,fac,lv=A[1],A[2],int(A[3]);g=await boot('rogue',0,'T0',lv,fac,**kw);await g.ev(LIB);await ridge(g,z);pre='s' if z=='youshan' else 'g'
        for i in range(1,19):
            r=await ridge(g,z,'%s%02d'%(pre,i));await look(g,'%s %s%02d'%(z,pre,i),1.3,'%s_%s_%02d'%(z,fac,i))
        for k in ('','journal','tasks','hero','map'):
            await g.ev(E("openMenu('quest');return 1"));await asyncio.sleep(.6)
            if k:await g.ev(E("document.querySelector('[data-ridge-tab=\"%s\"]')?.click();return 1"%k))
            await look(g,'%s 任务页 %s'%(z,k),1.2,'%s_%s_q%s'%(z,fac,k or '0'),84)
        report('ridge_%s_%s'%(z,fac),await g.ev(DUMP));await faults(g);await bye(g)
asyncio.run(main())
