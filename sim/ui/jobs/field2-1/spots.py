# 每处地名正常落点，带界面看一眼（玩家真正看到的样子）
from f2 import *
IDS='bridge seal star reed village shoal deer bamboo fog bay gate snake pool pass east altar'.split()
async def main():
    part=int(sys.argv[1]);ids=IDS[part*8:part*8+8] if part<2 else list(range(6));g=await boot('mage',0,'T1',20)
    try:
        await g.ev(SET);S=[];L=[]
        for id in ids:
            r=await (marsh(g,'sub',id) if part==2 else marsh(g,id));await settle(g);await asyncio.sleep(.8)
            i=await g.ev(E("const p=G.player;return {id:G.ql.id,sub:G.ql.sub,x:Math.round(p.x),y:Math.round(p.y),dep:G.ql.sub?3:QGeo.water(p.x,p.y),track:HUD.track,ctx:HUD.ctxOn&&HUD.ctxOn.s,mount:khMountAvailable(G),lw:LW,lh:LH,z:VIEW.z}"));print(id,json.dumps(i,ensure_ascii=False))
            S.append(await g.shot('t/s%s'%id,86));L.append(str(id)+' '+(i.get('id') or ''))
            if len(S)==4:cells(S,L,'spot%d_%s'%(part,id),2,1000,82);S=[];L=[]
        if S:cells(S,L,'spot%d_end'%part,2,1000,82)
        print('报错',g.errors[:5]);os.system('rm -rf '+os.path.join(OUT,'t'))
    finally:await bye(g)
asyncio.run(main())
