# 逐步看任务点：文字说的东西画面里有没有。python3 story.py s|g main|side 起 止
from f3 import *
CROP=dict(w=560,h=330)
async def main():
    k,kind,a,b=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]);zone='youshan' if k=='s' else 'zhuolu'
    g=await boot(cls='warrior',gear='T3',w=844,h=390,dpr=2)
    print('进图',await into(g,zone,rv1(0 if k=='s' else 20,20,k)))
    out=[];lab=[]
    for n in range(a,b):
        for part in range(5):
            if kind=='main':
                key='m%02d'%n;r=await g.ev(E("const s=Ridge.QL.state,j=s.journey;s.track='';s.main=%d;j.maps[j.map].main=%d;j.parts={};j.parts['%s']=%d;j.paths={};s.sides={};s.hunts={};for(const h of ['m01','m05','m07','m11','m13','m16','m17','m22','m23','m28','m30','m33','m38'])s.hunts[h]=99;const t=Ridge.Journey.target();return t&&t.part===%d?t:null"%(n,n,key,part,part)))
            else:
                key='%s%02d'%(k,n);r=await g.ev(E("const s=Ridge.QL.state,j=s.journey;s.main=j.maps[j.map].main=%d;j.parts={};j.parts['%s']=%d;s.sides={};s.hunts={};for(const h of ['s01','s02','s04','g00','g01','g02','g03','g07','g08'])s.hunts[h]=99;s.track='%s';const t=Ridge.Journey.target();return t&&t.part===%d&&t.key==='%s'?t:null"%(20 if k=='s' else 40,key,part,key,part,key)))
            if not isinstance(r,dict) or r.get('__err'):
                if part==0:print('没有',key,r)
                break
            step=await g.ev(E("const c=Ridge.Journey;return 1"))
            x,y=r['x'],r['y'];p=await hero(g,x-62,y+34);await cam(g,x,y-10);await tiles(g,x,y);await g.ev(CALM);await g.ev(E("Ridge.QL.status();return 1"));await fr(g,45);await g.ev(CALM);await fr(g,5)
            ctx=await g.ev("HUD.ctxOn?HUD.ctxOn.s:''")
            nm='%s_%d'%(key,part);f=await g.shot(nm,q=88,clip=dict(x=142,y=30,width=CROP['w'],height=CROP['h']))
            print(J(dict(key=key,part=part,id=r['id'],title=r['title'],desc=r['desc'],verb=r['verb'],kind=r['kind'],x=round(x),y=round(y),hero=p,ctx=ctx)))
            out.append(f);lab.append('%s-%d %s｜%s'%(key,part,NAME[r['id']],r['desc'][:24]))
    for i in range(0,len(out),6):sheet(out[i:i+6],'%s_%s_%02d'%(k,kind,a*10+i//6),2,790,lab[i:i+6],q=84)
    for f in out:os.remove(f)
    print('报错',g.errors[:5],await g.ev("khFaults().map(r=>[r.where,r.n,r.text.slice(0,300)])"));await bye(g)
asyncio.run(main())
