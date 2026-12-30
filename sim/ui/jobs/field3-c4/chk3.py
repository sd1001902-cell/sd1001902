# 裂石：真撞一次。python3 chk3.py rock | fade
from f3 import *
async def main():
    mode=sys.argv[1];out=[];lab=[]
    async def snap(nm,t,clip=None,q=90):f=await g.shot(nm,q=q,clip=clip);out.append(f);lab.append(t)
    def flush(nm,c=2,w=790,n=6):
        for i in range(0,len(out),n):sheet(out[i:i+n],'%s_%02d'%(nm,i//n),c,w,lab[i:i+n],q=88)
        for f in out:os.remove(f)
    g=await boot(cls='warrior',gear='T3',w=844,h=390,dpr=2)
    await into(g,'zhuolu',rv1(20,23,'g'))
    if mode=='rock':
        for key,n,form in (('m23',23,'rhino'),('m35',35,'ape')):
            r=await g.ev(E("const s=Ridge.QL.state,j=s.journey;s.track='';s.main=%d;j.maps[j.map].main=%d;j.parts={'%s':0};j.paths={};for(const h of ['m22','m23','m28','m30','m33','m38'])s.hunts[h]=99;const t=Ridge.Journey.target();return [t.x,t.y,t.desc,t.id]"%(n,n,key)))
            h=await hero(g,r[0],r[1]);await cam(g);await tiles(g,r[0],r[1]);await g.ev(E("for(const e of G.units)if(e.team===1){e.x=e.px=9000}return 1"));await fr(g,60);await g.ev("Ridge.QL.status()");await fr(g,2);print(key,r,h,await g.ev("HUD.ctxOn&&HUD.ctxOn.s"));await snap(key+'a',NAME[r[3]]+' 站在任务圈里：裂石在哪')
            await g.ev("HUD.ctxOn.fn()");await fr(g,60);await g.ev("Ridge.QL.status()");await fr(g,2);print('变身后按钮',await g.ev("[Ridge.Beast.form,HUD.ctxOn&&HUD.ctxOn.s]"));await snap(key+'b','变身后')
            await g.ev("HUD.ctxOn.fn()");
            for i,k in enumerate((10,14,20,60)):await fr(g,k);await snap(key+'c%d'%i,'按下去以后 第%d帧'%(10,24,44,104)[i])
            print('做完',await g.ev("[Ridge.Journey.has('%s'),Ridge.QL.state.main,Ridge.Beast.form]"%key));await fr(g,120);await snap(key+'d','三秒后')
            await g.ev("Ridge.Beast.leave()");await fr(g,30)
        flush('ROCK',3,530,14)
    if mode=='fade':      # 走到巨树、巨轮、羊圈、毡房边上的淡化
        for z,x,y,t in (('g11',300,40,'巨树左'),('g11',360,60,'巨树右'),('g01',150,60,'羊圈里'),('g02',130,60,'毡房后'),('g08',90,40,'头骨后')):
            q=await g.ev("(()=>{const p=Ridge.QXY('%s',%d,%d);return [p.x,p.y]})()"%(z,x*2,y*2));await hero(g,*q);await cam(g);await tiles(g,*q);await g.ev(CALM);await fr(g,50);await snap('f%d'%len(out),NAME[z]+' '+t)
        flush('FADE',2,790,6)
    print('报错',g.errors[:5],await g.ev("khFaults().map(r=>[r.where,r.n,r.text.slice(0,300)])"));await bye(g)
asyncio.run(main())
