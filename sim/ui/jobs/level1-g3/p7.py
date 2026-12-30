# 每一步剧情、委托的“现场”：把界面藏起来，人站在目标左边一点，拍目标周围，看故事里说的人和东西画没画出来。参数：组(main/side/qing) 阵营
import sys
from l1 import *
JS=r"""(()=>{if(window.K)return 1;const K=window.K={};
K.near=()=>{const d=G.pine,q=d.story.info();if(!q.at)return null;const a=dFocus(q.zone,q.at);let p=null;for(const [dx,dy] of [[-40,12],[-40,-8],[40,12],[40,-8],[-24,20],[24,20],[0,30]]){const b=DT.snap(d.zone,a.x+dx,a.y+dy);if(Math.hypot(b.x-a.x,b.y-a.y)<56&&Math.hypot(b.x-a.x,b.y-a.y)>18){p=b;break}}p=p||DT.snap(d.zone,a.x,a.y);
 G.player.x=G.player.px=p.x*d.K;G.player.y=G.player.py=p.y*d.KY;d.p.x=p.x;d.p.y=p.y;d.stop();G.player.hp=G.player.hpMax;for(const u of G.units)if(u.team===1&&u.alive&&!u.pineActor?.story)u.combat=0;return [Math.round(a.x),Math.round(a.y)]};
K.scr=()=>{const d=G.pine,q=d.story.info(),a=dFocus(q.zone,q.at);const w=dWorld?dWorld(d.zone,a.x,a.y):null;return w};
return 1})()"""
async def main():
    grp,fac=sys.argv[1:3];g=await boot(char=False)
    try:
        s=Play(g,'A',0,0,True,'%s_%s'%(grp,fac));await s.start(5);await g.ev(JS)
        cells=[]
        async def snap(tag,title):
            await g.ev("L.fast=0,__fr(26),1");n='c%03d'%len(cells);p=await g.shot(n,q=88);im=Image.open(p).convert('RGB');os.remove(p)
            W,H=im.size;im=im.crop((int(W*.20),int(H*.10),int(W*.80),int(H*.80))).resize((452,int(452*(H*.70)/(W*.60))));d=ImageDraw.Draw(im);F=font(17);t=tag+' '+title;d.rectangle((0,im.height-22,min(im.width,d.textlength(t,font=F)+6),im.height),fill='#000');d.text((3,im.height-23),t,font=F,fill='#ffe08a');cells.append(im)
        def flush(name):
            for k in range(0,len(cells),24):
                C=cells[k:k+24];h=C[0].height;S=Image.new('RGB',(4*456,-(-len(C)//4)*(h+4)),'#222')
                for i,im in enumerate(C):S.paste(im,((i%4)*456,(i//4)*(h+4)))
                S.save(os.path.join(OUT,'%s_%02d.jpg'%(name,k//24+1)),quality=80)
        if grp in('main','side'):
            print(await g.ev("L.mk({fac:'%s',cls:'mage',ti:0,lv:10,i:0})"%fac));home='pine' if fac=='seal' else 'peach'
            await g.ev("CH.southV1.story.eastStart=%s,1"%('false' if fac=='seal' else 'true'))
            await g.ev("(South.enter('%s'),1)"%home);await wait(g,"!!G&&!!G.pine&&!!G.pine.nativeGame",40);await asyncio.sleep(1.2);await hud(g,False)
        if grp=='main':
            for i in range(21):
                z=home if i<6 else 'waste'
                if await g.ev("G.pine.zone")!=z:await g.ev("(South.enter('%s'),1)"%z);await wait(g,"!!G.pine&&G.pine.zone==='%s'"%z,30);await asyncio.sleep(1.3)
                vs=[('',{})]
                if i==12:vs=[('西',{'road':'west'}),('东',{'road':'east'})]
                if i==14:vs=[('侧',{'breach':1}),('正',{'breach':2})]
                if i==17:vs=[('甲',{'help':1}),('乙',{'help':2})]
                for vn,vv in vs:
                    last='';n=0
                    while n<16:
                        r=await g.ev(E("const d=G.pine,S=d.state.story,B=S.basin8;S.i=%d;S.part=%s;S.track='';S.props={};S.gate8={...(S.gate8||{}),skip:1};const v=%s;for(const k in v)k==='road'?S.road=v[k]:B.flags[k]=v[k];const key=%d===12?(S.road==='east'?'12e':'12w'):%d===14?(B.flags.breach===1?'14a':'14b'):%d===17&&%d<1?'rescue':'%d';for(const k in B.done)delete B.done[k];if(%d===17&&%d>=1)B.done.rescue=1;B.done[key]=%d===17?Math.max(0,%d-1):%d;d.fresh=0;const q=d.story.info();return {t:q.title,d:q.desc,l:q.label,z:q.zone,trial:!!q.trial,basin:!!q.basin,at:!!q.at}"%(i,'1' if i==12 else '0',J(vv),i,i,i,n,i,i,n,i,n,n)))
                        if '__err' in r:print('!!',i,n,r['__err'][:200]);break
                        if not r['basin']:break
                        if r['t']!=last and not r['trial']:
                            last=r['t'];a=await g.ev("K.near()");await snap('%d%s.%d'%(i,vn,n),r['t']+'〔'+r['l']+'〕');print('现场',i,vn,n,r['t'],r['l'],a)
                        n+=1
                    for part in (0,1):
                        r=await g.ev(E("const d=G.pine,S=d.state.story,B=S.basin8;S.part=%d;if(d.gate8)d.gate8.current0=1;const q=d.story.info();return {t:q.title,d:q.desc,l:q.label,z:q.zone,basin:!!q.basin,g8:!!q.gate8,at:!!q.at}"%part))
                        if '__err' in r:print('!!p',i,part,r['__err'][:160]);continue
                        if r['t']!=last and r['at'] and r['z']==z and r['l']:
                            last=r['t'];a=await g.ev("K.near()");await snap('%d%s.主%d'%(i,vn,part),r['t']+'〔'+r['l']+'〕');print('现场',i,vn,'主%d'%part,r['t'],r['l'],a)
        if grp=='side':
            await g.ev("CH.southV1.story.i=21,CH.qd.q11=1,1")
            ids=await g.ev("G.pine.story.log().filter(a=>a.type==='side').map(a=>[a.id,a.zone])");order=['pine','peach','bell','sun','waste'];ids.sort(key=lambda a:order.index(a[1]))
            for id,z0 in ids:
                if id in('raid','contest','sentinel','millHunt','pitHunt','archHunt','fordHunt','other'):continue
                for k in range(5):
                    n=0;last=''
                    while n<6:
                        r=await g.ev(E("const d=G.pine,S=d.state.story,B=S.basin8;S.steps[%s]=%d;B.done['field-%s']=%d;if(!d.story.track(%s))return {end:1};d.fresh=0;const q=d.story.info();return {t:q.title,d:q.desc,l:q.label,z:q.zone,basin:!!q.basin,trial:!!q.trial}"%(J(id),k,id,n,J(id))))
                        if '__err' in r:print('!!s',id,k,r['__err'][:160]);break
                        if r.get('end') or r['z']=='hollow':break
                        if r['trial']:n+=1;continue
                        if r['d'].split(' · ')[0]==last:break
                        last=r['d'].split(' · ')[0]
                        if await g.ev("G.pine.zone")!=r['z']:
                            await g.ev("(South.enter('%s'),1)"%r['z']);await wait(g,"!!G.pine&&G.pine.zone==='%s'"%r['z'],30);await asyncio.sleep(1.2)
                        a=await g.ev("K.near()");await snap('%s%d.%d'%(id,k,n),r['t']+'〔'+(r['l'] or r['d'][:12])+'〕');print('现场',id,k,n,r['t'],r['l'],r['d'][:30],a)
                        if not r['basin']:break
                        n+=1
                    if r.get('end') or '__err' in r:break
        if grp=='qing':
            print(await g.ev("L.mk({fac:'%s',cls:'mage',ti:0,lv:20,i:21})"%fac))
            await g.ev("(window.__r=0,QL.enter('bridge').then(x=>window.__r=1),1)");await wait(g,"window.__r&&!!G.ql",60);await hud(g,False)
            async def go(tag):
                r=await g.ev(E("const a=QStory.steps(QL.state.main)[QL.state.part];if(!a)return null;const deep=a.area==='sub';const p=deep?QDeep.point(a.room,a.x,a.y):QL.smooth(a.area,a.x,a.y);return {deep,x:p.x,y:p.y,l:a.label,area:a.area,room:a.room}"))
                if not r or '__err' in r:return r
                if r['deep']:await g.ev("(window.__r=0,QL.jump('sub',{x:%f,y:%f}).then(x=>window.__r=1),1)"%(r['x']-90,r['y']+20))
                else:await g.ev("(window.__r=0,QL.jump('%s').then(x=>window.__r=1),1)"%r['area'])
                await wait(g,"window.__r",40);await g.ev(E("const p=QGeo.snap(%f,%f,%s);G.player.x=G.player.px=p.x;G.player.y=G.player.py=p.y;return 1"%(r['x']-90,r['y']+20,J(r['deep']))));await snap(tag,r['l']);print('现场',tag,r['l'],r['area'],r.get('room'));return r
            for i in range(20):
                for v in ({},{'bait':'bait','cargo':'drop','street':'tunnel','sand':1,'mast':1,'brokenLock':1,'brokenChain':1}):
                    n=await g.ev(E("QL.state.main=%d;QL.state.flags=%s;return QStory.steps(%d).length"%(i,J(v),i)))
                    for j in range(n):
                        if v and i not in(6,13):continue
                        await g.ev("QL.state.part=%d,1"%j);await go('%d.%d%s'%(i,j,'b' if v else ''))
        flush('%s_%s'%(grp,fac));print('格数',len(cells),'报错',J(g.errors[:5]),J(await g.ev("khFaults().slice(0,3)")))
    finally:await bye(g)
asyncio.run(main())
