# 三种化身：python3 beast.py look | wall | places
from f3 import *
async def main():
    mode=sys.argv[1]
    g=await boot(cls='warrior',gear='T3',w=844,h=390,dpr=2);print('进图',await into(g,'zhuolu',rv1(20,40,'g',sides=SIDES_G)));out=[];lab=[]
    async def snap(nm,t,clip=None):f=await g.shot(nm,q=88,clip=clip);out.append(f);lab.append(t)
    mid=dict(x=222,y=45,width=400,height=270)
    if mode=='look':      # 站、走、普攻、招牌技逐帧，朝左朝右
        for id,x0,y0 in (('g10',432,230),):
            q=await g.ev("(()=>{const p=Ridge.QXY('%s',%d,%d);return [p.x,p.y]})()"%(id,x0,y0))
            for f in ('rhino','tiger','ape'):
                await hero(g,*q);await tiles(g,*q);await g.ev(CALM);await g.ev("Ridge.Beast.leave()");await fr(g,60);await snap(f+'_h',f+' 变身前',mid)
                print(f,'变身',await g.ev("Ridge.Beast.enter('%s')"%f));await fr(g,4);await snap(f+'_0','变身第4帧',mid);await fr(g,60);await snap(f+'_1','站着',mid)
                await g.ev("KEYS['d']=1;G.input.mx=1");
                for i in range(4):
                    await g.ev("KEYS['d']=1");await fr(g,7);await snap(f+'_w%d'%i,'走 %d'%i,mid)
                await g.ev("KEYS['d']=0;G.input.mx=0;G.input.my=0");await fr(g,30)
                await g.ev("Ridge.QL.beastAction(0)")
                for i in range(3):await fr(g,4);await snap(f+'_a%d'%i,'普攻 第%d帧'%(4+i*4),mid)
                await fr(g,60);await g.ev("Ridge.QL.beastAction(1)")
                for i in range(6):await fr(g,6);await snap(f+'_s%d'%i,'招牌技 第%d帧'%(6+i*6),mid)
                await fr(g,60)
                print(f,'体型',await g.ev("[Ridge.Beast.height(),Ridge.Beast.radius(),VIEW.z]"))
        for i in range(0,len(out),16):sheet(out[i:i+16],'BL_%02d'%(i//16),4,400,lab[i:i+16],q=84)
    if mode=='wall':      # 朝墙、水、崖连冲 6 次看会不会穿
        spots=[('g01',318,257,-2.4),('g10',432,208,-.6),('g11',432,208,-1.2),('g04',380,201,0),('g14',353,181,0),('g15',449,216,-.4),('g12',420,253,0),('g06',424,176,-1.57),('g05',211,181,3.14),('g16',424,179,-1.57),('g08',201,157,0),('g02',262,171,0)]
        for id,sx,sy,a in spots:
            for f in ('rhino','tiger','ape'):
                r=await g.ev(E("""const Q=Ridge.QGeo,B=Ridge.Beast,p0=Ridge.QXY('%s',%d,%d);let bad=0,n=0,maxd=0;B.enter('%s');for(let k=0;k<16;k++){const s=Q.snap(p0.x,p0.y),p=G.player;p.x=p.px=s.x;p.y=p.py=s.y;const a=k*Math.PI/8;for(let c=0;c<5;c++){for(let i=0;i<200&&B.busy();i++){B.tick(G,1/60)}G.t+=5;G.input.mx=Math.cos(a);G.input.my=Math.sin(a);const x=p.x,y=p.y;B.press(1);for(let i=0;i<60&&B.busy();i++){G.t+=1/60;B.tick(G,1/60);n++;if(!Q.free(p.x,p.y))bad++}if(!Q.clear(x,y,p.x,p.y))maxd++}}G.input.mx=G.input.my=0;B.leave();return [n,bad,maxd]"""%(id,sx,sy,f)));print(id,f,'帧数/站进墙/跨墙',r)
    if mode=='places':      # 化身站在各处，看比例、树下、门下、桥上
        for id,x0,y0 in (('g01',318,257),('g02',262,171),('g06',424,176),('g08',201,157),('g11',480,145),('g12',282,189),('g14',421,147),('g15',449,216),('g16',424,179),('g16',432,120),('g17',421,222),('g18',305,237)):
            q=await g.ev("(()=>{const p=Ridge.QXY('%s',%d,%d);return [p.x,p.y]})()"%(id,x0,y0))
            for f in ('rhino','ape'):
                await hero(g,*q);await tiles(g,*q);await g.ev(CALM);await g.ev("Ridge.Beast.enter('%s')"%f);await fr(g,110);await snap(id+f+str(y0),NAME[id]+' '+f)
        for i in range(0,len(out),6):sheet(out[i:i+6],'BP_%02d'%(i//6),2,790,lab[i:i+6],q=84)
    for f in out:os.remove(f)
    print('报错',g.errors[:5],await g.ev("khFaults().map(r=>[r.where,r.n,r.text.slice(0,300)])"));await bye(g)
asyncio.run(main())
