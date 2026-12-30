# 野外见闻、秘藏、剧情灯的每个实物摆出来看；参数 part 0-3
from f2 import *
N=[('echo',0,None),('echo',1,None),('echo',2,None),('ferry',0,None),('ferry',1,None),('ferry',2,None),('fawn',0,None),('fawn',1,None),('fawn',2,None),('letter',0,None),('letter',1,None),
('eggs',0,None),('eggs',1,None),('eggs',2,None),('ghost',0,None),('ghost',1,None),('ghost',2,None),('ghost',1,'lightning'),('ghost',2,'lightning'),('roots',0,None),('roots',1,None),('roots',2,None),('whistle',0,None),('whistle',1,None),('whistle',2,None),
('incense',0,None),('incense',1,'smoke'),('incense',2,'smoke'),('incense',1,'stealth'),('watch',0,None),('watch',1,None),('watch',2,None),('watch',1,'watchFight'),('mist',0,None),('mist',1,None),('mist',2,None),('mist',1,'signal'),
('run',0,None),('run',1,None),('run',2,None),('run',1,'runFight'),('cargo',0,None),('cargo',1,'race'),('cargo',2,'lead'),('cargo',1,'calm'),('cargo',2,'calm'),('fire',0,None),('fire',1,None),('fire',2,None),('fire',1,'fireFight')]
async def cr(g,name,x,y,w=420,h=300):
    p=await g.ev(E("const a=W2S(%f,%f),s=CSSH/LH;return [a[0]*s,a[1]*s]"%(x,y)));X=max(0,min(g.w-w,p[0]-w/2));Y=max(0,min(g.h-h,p[1]-h*.62));return await g.shot(name,88,{'x':X,'y':Y,'width':w,'height':h})
async def main():
    part=int(sys.argv[1]);g=await boot('mage',0,'T1',20)
    try:
        await g.ev(SET);await marsh(g,'bridge');await settle(g);S=[];L=[];sub=False
        if part<3:
            for id,i,b in sorted(N[part::3],key=lambda t:0):
                key='w_'+id;await g.ev(E("QL.state.wild[%s]={i:%d,branch:%s};QL.state.track=%s;return 1"%(J(key),i,J(b),J(key))))
                q=await g.ev(E("const p=QWild.list().find(a=>a.key===%s),f=QWild.focus(%s);return p?[p.area,p.room,p.pt.x,p.pt.y,p.n,QWild.hint(%s),f&&f.mob||'']:null"%(J(key),J(key),J(key))))
                if not isinstance(q,list):print('没有',id,i,b,q);continue
                area,room,x,y,n,hint,mob=q
                if area=='sub':await marsh(g,'sub',room);sub=True
                elif sub:await marsh(g,'bridge');sub=False
                await put(g,x-70,y+46);await cam(g,x,y-30);await settle(g,20,.9);S.append(await cr(g,'t/%s%d%s'%(id,i,b or ''),x,y));w=await g.ev(E("return G.ql.sub?3:QGeo.water(%f,%f)"%(x,y)));L.append('%s·%s 水%d'%(n,hint,w));print(id,i,b,area,round(x),round(y),L[-1],mob)
                await g.ev(E("QL.state.wild={};QL.state.track='';return 1"))
            for k in range(0,len(S),12):sheet(S[k:k+12],'见闻%d_%d'%(part,k),4,480,L[k:k+12],84)
        else:
            for i in range(6):
                await marsh(g,'sub',i);q=await g.ev(E("const a=QStory.more().find(o=>o.key==='find%d');return [a.pt.x,a.pt.y,a.n]"%i));await put(g,q[0]-60,q[1]+40);await cam(g,q[0],q[1]-30);await settle(g,20,.9);S.append(await cr(g,'t/f%d'%i,q[0],q[1]));L.append('秘藏 '+q[2])
            await marsh(g,'sub',2);q=await g.ev("QDeep.point(2,-158,-136)");await put(g,q['x']-60,q['y']+40);await cam(g,q['x'],q['y']-30);await settle(g,20,.9);S.append(await cr(g,'t/an',q['x'],q['y']));L.append('断桅客 锚链')
            for m,nm,pl in ((0,'reed',"QL.smooth('reed',168,321)"),(19,'village',"QL.smooth('village',391,262)"),(19,'altar',"QL.smooth('altar',432,197)"),(4,'shoal',"QL.smooth('shoal',504,205)"),(9,'bay',"QL.smooth('bay',432,198)")):
                await g.ev(E("QL.state.main=%d;QL.state.part=0;return 1"%m));await marsh(g,nm);q=await g.ev(pl);await put(g,q['x']-60,q['y']+40);await cam(g,q['x'],q['y']-30);await settle(g,20,1.1);S.append(await cr(g,'t/m%d%s'%(m,nm),q['x'],q['y']));L.append('主线%d %s'%(m,nm))
            sheet(S,'秘藏和剧情灯',4,480,L,84)
        print('报错',g.errors[:5]);os.system('rm -rf '+os.path.join(OUT,'t'))
    finally:await bye(g)
asyncio.run(main())
