# 定点复核：python3 chk.py occl | animal | through | survey | pop | auto | padany
from f3 import *
import glob
async def main():
    mode=sys.argv[1];out=[];lab=[];cap=dict(x=172,y=20,width=500,height=350)
    async def snap(nm,t,clip=None,q=90):f=await g.shot(nm,q=q,clip=clip);out.append(f);lab.append(t)
    def flush(nm,c=3,w=530,n=6):
        for i in range(0,len(out),n):sheet(out[i:i+n],'%s_%02d'%(nm,i//n),c,w,lab[i:i+n],q=88)
        for f in out:os.remove(f)
    g=await boot(cls='warrior',gear='T3',w=844,h=390,dpr=2)
    if mode=='occl':      # 雪山：怪、队友站到树和岩石背后，是被挡住还是画在树前面
        await into(g,'youshan',rv1(20,20,'s',sides=SIDES_S));await hud(g,False)
        L=await g.ev(E("const w=Ridge.QLand.getWorld('s'),Q=Ridge.QGeo;return w.plants.filter(p=>p.t<2&&p.w>120||p.t===4&&p.w>150).map(p=>({x:p.x,y:p.y,w:p.w,h:p.h,ry:p.ry,t:p.t})).filter(p=>Q.free(p.x,p.y-p.ry-22)&&Q.free(p.x-190,p.y+60)).slice(0,400)"))
        random.seed(3);pick=random.sample([p for p in L if p['t']<2],3)+random.sample([p for p in L if p['t']==4],1)
        for p in pick:
            r=await g.ev(E("const e=G.units.filter(u=>u.team===1&&u.alive)[0];e.x=e.px=%f;e.y=e.py=%f;e.wildPoint=null;e.aggro=0;e.spd=0;return e.name"%(p['x'],p['y']-p['ry']-26)))
            await hero(g,p['x']-200,p['y']+70);await cam(g,p['x'],p['y']-90);await g.ev(CALM);await fr(g,30);await snap('o%d'%len(out),'%s 站在树（岩）后面'%r,cap)
            await hero(g,p['x'],p['y']-p['ry']-26);await g.ev(E("const e=G.units.filter(u=>u.team===1&&u.alive)[0];e.x=e.px=9000;return 1"));await fr(g,40);await snap('o%d'%len(out),'自己站到同一处',cap)
        flush('CH_occl',4,398,8)
    if mode=='animal':      # 起飞那一下动物会不会突然没了
        await into(g,'youshan',rv1(0,20,'s'));await hud(g,False)
        for z,x,y in (('s02',297,190),('s01',236,280),('s18',304,295),('s06',220,180)):
            q=await g.ev("(()=>{const p=Ridge.QXY('%s',%d,%d);return [p.x,p.y]})()"%(z,x,y));await hero(g,q[0]+60,q[1]+60);await cam(g,*q);await g.ev(CALM);await fr(g,60);await snap(z+'a',NAME[z]+' 起飞前',cap)
            await g.ev("Ridge.QL.launch('')");await fr(g,3);await snap(z+'b','起飞后第 3 帧',cap);await cam(g);await g.ev("Ridge.Flight.cancel()");await fr(g,5)
        flush('CH_animal',4,398,8)
    if mode=='through':      # 涿鹿三个没设占地的实心景物
        await into(g,'zhuolu',rv1(20,40,'g'));await hud(g,False)
        for nm,x,y in (('矮松',-4574,2588),('裂石堆',-1235,-575),('小裂石堆',870,-113),('石碑（对照）',None,None)):
            if x is None:
                p=await g.ev("(()=>{const p=Ridge.Zhuolu.props.find(p=>p.type===11&&p.rx);return [p.x,p.y]})()");x,y=p
            for dx,dy,t in ((-90,0,'左边'),(0,2,'走进去'),(0,-26,'背后'),(90,0,'右边')):
                h=await hero(g,x+dx,y+dy,False);f=await g.ev("Ridge.QGeo.free(G.player.x,G.player.y)");await cam(g,x,y-50);await tiles(g,x,y);await g.ev(CALM);await fr(g,24);p=await g.ev("[Math.round(G.player.x),Math.round(G.player.y)]");await snap('t%d'%len(out),'%s %s 能站=%s'%(nm,t,f),dict(x=272,y=60,width=300,height=230));print(nm,t,(x+dx,y+dy),'能站',f,'实际',p)
        flush('CH_through',4,398,16)
    if mode=='survey':      # 区域图底图和实景对照
        for zone,k,img in (('youshan','s','surveyS'),('zhuolu','g','surveyG')):
            if k=='g':await g.ev("window.__clkOff();window.__ck=0;1");await g.ev(E("G=null;return 1"))
            await into(g,zone,rv1(20,20,'s') if k=='s' else rv1(20,40,'g'));await hud(g,False)
            W,H=(9216,8192) if k=='s' else (9600,8192);src=glob.glob(ROOT+('/art/ridge/surveys-*.webp' if k=='s' else '/art/zhuolu/survey.webp'))[0];S=Image.open(src).convert('RGB')
            for x,y in ((-3188,-1689),(-1366,-1689),(2277,1200),(0,2400),(-2800,900)):
                await hero(g,x,y);await cam(g,x,y);await tiles(g,x,y);await g.ev(CALM);await fr(g,20);f=await g.shot('v',q=90);A=Image.open(f).convert('RGB').resize((780,360))
                hw,hh=LWH[0]/2/.85,LWH[1]/2/.527;b=((x-hw+W/2)/W*S.width,(y-hh+H/2)/H*S.height,(x+hw+W/2)/W*S.width,(y+hh+H/2)/H*S.height);B=S.crop(tuple(map(int,b))).resize((780,360),Image.LANCZOS);C=Image.new('RGB',(1564,360));C.paste(A,(0,0));C.paste(B,(784,0));p=os.path.join(OUT,'v%s%d.jpg'%(k,len(out)));C.save(p,quality=90);out.append(p);lab.append('%s (%d,%d) 左实景 右区域图'%(k,x,y))
        flush('CH_survey',1,1564,5)
    if mode=='auto':      # 全自动在营地站不站住、有没有提示
        for zone,ids in (('youshan',['s01','s03','s08','s13','s17','s18','s04']),('zhuolu',['g01','g02','g11','g18','g10'])):
            if zone=='zhuolu':await g.ev("window.__clkOff();window.__ck=0;1")
            await into(g,zone,rv1(20,20,'s') if zone=='youshan' else rv1(20,40,'g'))
            for z in ids:
                await g.ev(E("Ridge.QL.setup('%s');return 1"%z));await fr(g,20);a=await g.ev("[G.player.x,G.player.y]");await g.ev(E("window.__toast=[];if(!window.__t0){window.__t0=toast;toast=function(m){window.__toast.push(String(m));return window.__t0.apply(this,arguments)}}setAuto(true);return G.auto"));k0=await g.ev("(()=>{window.__k=0;return 1})()")
                await g.ev("__fr(1200)");b=await g.ev("[G.player.x,G.player.y,G.auto,G.units.filter(u=>u.team===1&&!u.alive).length,G.units.some(u=>u.team===1&&u.combat)]");print(NAME[z],'全自动 20 秒走了',round(math.hypot(b[0]-a[0],b[1]-a[1])),'倒下的怪',b[3],'在打',b[4],'提示',await g.ev("window.__toast"));await g.ev("setAuto(false)")
                if z in('s01','g01'):await snap('au'+z,NAME[z]+' 全自动 20 秒后')
        flush('CH_auto',2,790,4)
    if mode=='padany':      # 飞行任务从别处起飞，直接落到目标
        await into(g,'youshan',rv1(2,20,'s'));print('开始',await g.ev("[Ridge.QL.state.main,Ridge.Journey.target().desc,Ridge.Journey.target().kind]"))
        q=await g.ev("(()=>{const p=Ridge.QL.spawn('s01');return [p.x,p.y]})()");await hero(g,*q);await fr(g,5);print('起飞',await g.ev("[Ridge.QL.launch('s01'),Ridge.Flight.data&&Ridge.Flight.data.aims.map(a=>a.label)]"));await fr(g,70)
        a=await g.ev("(()=>{const a=Ridge.Flight.data.aims[0];return [a.x,a.y]})()");await g.ev(E("const f=Ridge.Flight.data;G.player.x=G.player.px=%f;G.player.y=G.player.py=%f;f.vx=f.vy=0;f.auto=false;return 1"%(a[0]+30,a[1])));await fr(g,5);await g.ev("Ridge.Flight.touchDown()");await fr(g,60);print('落地后',await g.ev("[Ridge.QL.state.main,Ridge.Journey.target().desc,Ridge.Flight.active]"));await snap('pad','从松雪驿起飞落到对岸');flush('CH_pad',1,1200,1)
    print('报错',g.errors[:5],await g.ev("khFaults().map(r=>[r.where,r.n,r.text.slice(0,300)])"));await bye(g)
LWH=(865.6,400)
asyncio.run(main())
