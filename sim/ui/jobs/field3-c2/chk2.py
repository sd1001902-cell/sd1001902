# 第二轮定点：python3 chk2.py door | items | scree | legacy | reach
from f3 import *
async def main():
    mode=sys.argv[1];out=[];lab=[]
    async def snap(nm,t,clip=None,q=90):f=await g.shot(nm,q=q,clip=clip);out.append(f);lab.append(t)
    def flush(nm,c=2,w=790,n=6):
        for i in range(0,len(out),n):sheet(out[i:i+n],'%s_%02d'%(nm,i//n),c,w,lab[i:i+n],q=88)
        for f in out:os.remove(f)
    g=await boot(cls='warrior',gear='T3',w=844,h=390,dpr=2)
    if mode=='door':      # 副本门：站在门口、站在区中间，按钮分别是什么
        for zone,L in (('youshan',[('s09','门口台阶下',430,190),('s09','门前广场南',430,300),('s09','区中间',432,200)]),('zhuolu',[('g12','观海门台阶下',160,150),('g12','观海门正前方',185,185),('g12','区中间海边',432,200),('g12','海边沙地',540,190),('g16','断戟门下',430,150),('g16','青铜门前',395,130),('g16','区中间',432,200)])):
            if zone=='zhuolu':await g.ev("window.__clkOff()")
            await into(g,zone,rv1(20,20,'s',sides=SIDES_S) if zone=='youshan' else rv1(20,40,'g',sides=SIDES_G))
            for z,nm,x,y in L:
                q=await g.ev("(()=>{const p=Ridge.QXY('%s',%d,%d);return [p.x,p.y]})()"%(z,x,y));h=await hero(g,*q);await tiles(g,*q);await g.ev(CALM);await fr(g,30);await g.ev("Ridge.QL.status()");await fr(g,2)
                c=await g.ev("[HUD.ctxOn?HUD.ctxOn.s:'没有按钮',G.ridge.id,Math.round(Math.hypot(G.player.x-Ridge.QPts['%s'].x,G.player.y-Ridge.QPts['%s'].y))]"%(z,z));print(z,nm,h,c);await snap('d%d'%len(out),'%s %s：%s'%(NAME[z],nm,c[0]))
        flush('DOOR',2,790,6)
    if mode=='items':      # 支线让捡的东西，画面里有没有（藏界面看原样）
        L=[('s','s01',1,'拉出松枝下的粮袋'),('s','m07',0,'在溪口装好药，查看断销'),('s','m01',0,'找铜铃'),('g','g00',0,'从矮树上取下彩布'),('g','g00',1,'把彩布系到木杆上'),('g','g02',0,'扛起湿沙洲上的盐袋'),('g','g02',1,'盐袋放到高岸'),('g','g04',1,'从骨缝中捡起铜镜'),('g','g05',0,'捡起落熟的果子'),('g','g05',1,'把熟果搁在矮石上'),('g','g07',0,'拾回滚远的野果'),('g','m24',0,'没入水中的半枚蹄印')]
        cur=''
        for k,key,part,t in L:
            if k!=cur:
                if cur:await g.ev("window.__clkOff()")
                await into(g,'youshan' if k=='s' else 'zhuolu',rv1(0 if k=='s' else 20,20,k));await hud(g,False);cur=k
            side=key[0]!='m';n=int(key[1:])
            r=await g.ev(E("const s=Ridge.QL.state,j=s.journey;s.track='%s';s.main=j.maps[j.map].main=%d;j.parts={};j.parts['%s']=%d;s.sides={};s.hunts={};for(const h of ['s01','s02','s04','g00','g01','g02','g03','g07','g08','m01','m05','m07','m11','m13','m16','m17','m22','m23','m28','m30','m33','m38'])s.hunts[h]=99;const t=Ridge.Journey.target();return t?[t.x,t.y,t.desc,t.key,t.part]:null"%(key if side else '',(20 if k=='s' else 40) if side else n,key,part)))
            if not isinstance(r,list):print('没有',key,r);continue
            h=await hero(g,r[0]-150,r[1]+60);await cam(g,r[0],r[1]-10);await tiles(g,r[0],r[1]);await g.ev(E("for(const e of G.units)if(e.team===1){e.x=e.px=9000}return 1"));await fr(g,40);print(key,part,r[2:],h);await snap('i%d'%len(out),'%s-%d %s'%(key,part,t),dict(x=242,y=70,width=360,height=240))
        flush('ITEM',4,390,12)
    if mode=='scree':      # 长角原、万蹄渡的裂石：撞开前后
        for m in (20,40):
            if m==40:await g.ev("window.__clkOff()")
            await into(g,'zhuolu',rv1(20,m,'g'));await hud(g,False)
            for z,x,y in (('g04',421,72),('g15',406,77)):
                q=await g.ev("(()=>{const p=Ridge.QXY('%s',%d,%d);return [p.x,p.y]})()"%(z,x,y));h=await hero(g,q[0],q[1]+150);await cam(g,q[0],q[1]+40);await tiles(g,*q);await g.ev(CALM);await fr(g,30);await snap('c%d'%len(out),NAME[z]+(' 撞开以前' if m==20 else ' 撞开以后'),dict(x=222,y=60,width=400,height=270))
        flush('SCREE',2,790,4)
    if mode=='legacy':      # 旧画法函数有没有被叫到；旧涿鹿图有没有被下载
        names='bakeTileZhuolu bakeTintZhuolu bakeHalberds bakeChariot bakeWarFlag bakeWarDrum bakeSkulls bakeCliffRock bakeFlagPick bakeSeaGate bakeBronzeGate bakeBonesZ bakeTileYoudu bakeTintYoudu bakeSnowPine bakeSnowRock bakeIce bakeVent bakeHive bakeBones bakeLotus bakeYDoor'.split()
        print(await g.ev(E("window.__cn={};"+''.join("try{const f=%s;%s=function(){window.__cn['%s']=(window.__cn['%s']||0)+1;return f.apply(this,arguments)}}catch(e){window.__cn['%s']='x'}"%(n,n,n,n,n) for n in names)+"return window.__cn")))
        for zone,k,rv in (('youshan','s',rv1(9,20,'s')),('zhuolu','g',rv1(20,29,'g'))):
            if k=='g':await g.ev("window.__clkOff()")
            await into(g,zone,rv);await fr(g,60);await g.ev("Ridge.QL.panel('map')");await asyncio.sleep(1);await g.ev("Ridge.QL.panel('journal')");await asyncio.sleep(1);await g.ev(E("uiShow('');PAUSED=false;return 1"));await fr(g,30)
            print(zone,'旧函数被叫',await g.ev('window.__cn'))
        A=sorted({r[0] for r in g.reqs if r[0].startswith('art/')});print('下载的旧涿鹿图',[a for a in A if a.startswith('art/ridge/g0') or a.startswith('art/ridge/g1') or 'surveyg' in a]);print('本块图一共下了',len([a for a in A if 'ridge' in a or 'zhuolu' in a]),sum(r[1] for r in g.reqs if ('ridge' in r[0] or 'zhuolu' in r[0]))//1024,'KB')
    print('报错',g.errors[:5],await g.ev("khFaults().map(r=>[r.where,r.n,r.text.slice(0,300)])"));await bye(g)
asyncio.run(main())
