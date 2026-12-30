# 青岚泽测试公用：固定镜头、等图块下完、拼图
from kh import *
SET=E("""if(!window.__f2){window.__f2=1;window.__pend=0;window.__fail=[];const rq=ChapterArt.request;ChapterArt.request=(img,path,op,settle)=>{window.__pend++;return rq(img,path,op,ok=>{window.__pend--;if(!ok)window.__fail.push(path);settle(ok)})};
const kc=khCamera;khCamera=dt=>{kc(dt);if(window.__cam){CAM.x=window.__cam[0];CAM.y=window.__cam[1];CAM.sx=CAM.sy=0}}}return 1""")
async def cam(g,x=None,y=None):
    await g.ev("window.__cam="+("null" if x is None else "[%f,%f]"%(x,y)))
async def settle(g,sec=25,extra=.35):
    t=time.time();ok=0
    while time.time()-t<sec:
        ok=ok+1 if (await g.ev("window.__pend"))==0 else 0
        if ok>=3:break
        await asyncio.sleep(.15)
    await asyncio.sleep(extra);return ok>=3
async def stand(g,x,y,sub=False):
    """人站到离 (x,y) 最近能站的地方，镜头不动"""
    return await g.ev(E("const p=G.ql.sub?QDeep.snap(%f,%f,6):QGeo.snap(%f,%f,false);for(const u of G.party){u.x=u.px=p.x;u.y=u.py=p.y;u.dash=u.chase=null}return [Math.round(p.x),Math.round(p.y),G.ql.sub?3:QGeo.water(p.x,p.y)]"%(x,y,x,y)))
def cells(paths,labels,out,cols=2,w=1000,q=80):
    return sheet(paths,out,cols,w,labels,q)
