# 滑翔：python3 fly.py pads | over | edge | land
from f3 import *
async def step(g,n):await fr(g,n)
FL="(()=>{const f=Ridge.Flight.data;return f?{x:Math.round(G.player.x),y:Math.round(G.player.y),z:+f.z.toFixed(2),t:+f.t.toFixed(1),auto:f.auto,aim:f.aim&&f.aim.label,warn:f.warn>0,free:Ridge.QGeo.free(G.player.x,G.player.y),near:G.ridge.id}:null})()"
async def joy(g,a=None):
    """推摇杆 a=弧度；None 松开"""
    if a is None:return await g.ev("__pt('up',7,0,0)")
    j=await g.ev("[HUD.joy.x,HUD.joy.y]");await g.ev("__pt('down',7,%f,%f)"%tuple(j));await g.ev("__pt('move',7,%f,%f)"%(j[0]+60*math.cos(a),j[1]+60*math.sin(a)))
async def main():
    mode=sys.argv[1];w=int(sys.argv[2]) if len(sys.argv)>2 else 844;h=int(sys.argv[3]) if len(sys.argv)>3 else 390
    g=await boot(cls=os.environ.get('KCLS','warrior'),gear='T3',w=w,h=h,dpr=2 if w<1000 else 1.5);print('进图',await into(g,'youshan',rv1(20,20,'s',sides=SIDES_S)));out=[];lab=[]
    async def snap(nm,t):f=await g.shot(nm,q=86);out.append(f);lab.append(t)
    if mode=='pads':      # 六处起飞点：站上去的提示、起飞、飞行中、落点、落地
        for id in ('s03','s04','s07','s11','s16','s17'):
            x,y=(await g.ev("(()=>{const p=Ridge.QXY('%s',...Ridge.Flight.pads['%s']);return [p.x,p.y]})()"%(id,id)));await hero(g,x,y,False);await g.ev(CALM);await fr(g,90);await g.ev("Ridge.QL.status()");await fr(g,3)
            print(id,'站上去',await g.ev("[G.ridge.id,HUD.ctxOn?HUD.ctxOn.s:'',Ridge.QGeo.free(G.player.x,G.player.y)]"));await snap(id+'_a',id+NAME[id]+' 起飞点')
            r=await g.ev("Ridge.QL.launch('%s')"%id);await fr(g,14);await snap(id+'_b','起飞第14帧');await fr(g,46);await snap(id+'_c','1秒');print(id,'飞',await g.ev(FL))
            for k in range(60):
                s=await g.ev(FL)
                if not s or not s['auto']:break
                await fr(g,30)
            print(id,'到',k*.5,'秒',s);await snap(id+'_d','飞到落点上空 %.1f秒'%(k*.5+1))
            await g.ev("Ridge.Flight.touchDown()");await fr(g,18);await snap(id+'_e','收翼中');await fr(g,60);print(id,'落',await g.ev(FL),await g.ev("[G.ridge.id,Math.round(G.player.x),Math.round(G.player.y),Ridge.QGeo.free(G.player.x,G.player.y)]"));await snap(id+'_f','落地')
        for i in range(0,len(out),6):sheet(out[i:i+6],'FP%s_%02d'%('' if w==844 else w,i//6),3,530,lab[i:i+6],q=84)
    if mode=='over':      # 从障碍上空降落、贴着各种障碍降落
        await g.ev("Ridge.QL.launch('')");await fr(g,70)
        spots=[('s03',310,60),('s06',480,120),('s07',60,200),('s09',430,60),('s10',430,60),('s12',150,40),('s15',432,150),('s17',430,60),('s01',250,60),('s13',330,60),('s18',430,40),('s02',250,40)]
        for id,sx,sy in spots:
            await g.ev(E("const p=Ridge.QXY('%s',%d,%d),f=Ridge.Flight.data;G.player.x=G.player.px=p.x;G.player.y=G.player.py=p.y;f.vx=f.vy=0;f.auto=false;f.aim=null;f.aims=[];return 1"%(id,sx,sy)));await fr(g,40);a=await g.ev(FL);await g.ev("Ridge.Flight.touchDown()");await fr(g,8);b=await g.ev(FL);await snap('o_'+id,'%s 障碍上空 能落=%s'%(NAME[id],a and a['free']))
            print(id,'障碍上空',a,'点降落后',b)
            if not b or not a:
                await g.ev("Ridge.QL.launch('')");await fr(g,70)
        for i in range(0,len(out),6):sheet(out[i:i+6],'FO_%02d'%(i//6),2,790,lab[i:i+6],q=84)
    if mode=='edge':      # 飞到地图四边四角
        await g.ev("Ridge.QL.launch('')");await fr(g,70)
        for nm,x,y in (('西北角',-4578,-4066),('北边',0,-4066),('东北角',4578,-4066),('东边',4578,0),('东南角',4578,4066),('南边',0,4066),('西南角',-4578,4066),('西边',-4578,0)):
            await g.ev(E("const f=Ridge.Flight.data;G.player.x=G.player.px=%d;G.player.y=G.player.py=%d;f.vx=f.vy=0;f.auto=false;f.aim=null;f.aims=[];return 1"%(x,y)));await fr(g,50);await snap('e_'+nm,nm);print(nm,await g.ev(FL),stats(out[-1]))
        for i in range(0,len(out),4):sheet(out[i:i+4],'FE_%02d'%(i//4),2,800,lab[i:i+4],q=84)
    if mode=='all':      # 飞行视野拍满全图（镜头拉远后一屏约 1600×1200）
        await hud(g,False);await g.ev("Ridge.QL.launch('')");await fr(g,70)
        for y in np.linspace(-3700,3700,8):
            for x in np.linspace(-3900,3900,6):
                await g.ev(E("const f=Ridge.Flight.data;G.player.x=G.player.px=%d;G.player.y=G.player.py=%d;f.vx=f.vy=0;f.auto=false;f.aim=null;f.aims=[];return 1"%(x,y)));await fr(g,45);await snap('a%d_%d'%(x,y),'(%d,%d) %s'%(x,y,await g.ev("Ridge.QPts[G.ridge.id].n")))
        for i in range(0,len(out),4):sheet(out[i:i+4],'FA_%02d'%(i//4),2,800,lab[i:i+4],q=84)
    if mode=='move':      # 推摇杆转向、松手悬停、尾迹、拉边
        await g.ev("Ridge.QL.launch('')");await fr(g,70)
        for nm,a in (('向右',0),('向下',math.pi/2),('向左',math.pi),('向上',-math.pi/2)):
            await joy(g,a);await fr(g,45);await snap('m_'+nm,nm+' 0.75秒');print(nm,await g.ev(FL),await g.ev("[Math.round(Ridge.Flight.data.vx),Math.round(Ridge.Flight.data.vy),+Ridge.Flight.data.b.toFixed(2)]"));await joy(g);await fr(g,30);await snap('m2_'+nm,'松手 0.5秒');print('松手',await g.ev("[Math.round(Ridge.Flight.data.vx),Math.round(Ridge.Flight.data.vy)]"))
        for i in range(0,len(out),4):sheet(out[i:i+4],'FM_%02d'%(i//4),2,800,lab[i:i+4],q=84)
    for f in out:os.remove(f)
    print('报错',g.errors[:5],await g.ev("khFaults().map(r=>[r.where,r.n,r.text.slice(0,300)])"));await bye(g)
asyncio.run(main())
