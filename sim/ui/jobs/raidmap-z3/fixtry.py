# 试修法：只在内存里改网页内容再打开，不动任何文件。看门、招牌、复活圈、场地边、龙巢小地图、通关大字
import sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import kh
from boss import *
PATCH=[("crownGround(c,G,S,x0,y0,x1,y1);c.restore();return","""crownGround(c,G,S,x0,y0,x1,y1);
      for(const w of M.walls)if(w.gate&&!ntGateOpen(G,w.gate))walls(c,G,{...w,from:w.gate.c-w.gate.w/2,to:w.gate.c+w.gate.w/2},x0,y0,x1,y1);
      for(const b of M.barriers){
        if(b.boss==='nt_gargoyle'||b.x<x0-45||b.x>x1+45||ntLifeFlags(G)[b.boss.slice(3)])continue;
        const cy=(M.regions[b.reg-1].y0+M.regions[b.reg-1].y1)*.5;
        walls(c,G,{a:'v',at:b.x,from:cy-205,to:cy+205,gate:{r:-1,w:410,c:cy}},x0,y0,x1,y1);
      }
      if(G.door){
        const {x,y}=G.door;
        c.lineWidth=2.6;c.strokeStyle='#e2be71a8';c.beginPath();c.arc(x,y,72,0,TA);c.stroke();
        c.lineWidth=1.7;c.strokeStyle='#ffe7a766';c.beginPath();c.arc(x,y,63,0,TA);c.stroke();
      }
      ntCourtSigns(c,G,x0,y0,x1,y1);c.restore();return"""),
 ("if(G.crown||G.seal?.rqOpen||G.rideQuest)return;","if(G.seal?.court?.zone===17||G.seal?.rqOpen||G.rideQuest)return;"),
 ("'幽都狱打通了'","DUNGEON[G.dgId].n+'打通了'"),
 ("const a=d.dome,k=Math.acos((d.x1-a.x)/a.w);","const a=d.dome,k=Math.acos(Math.max(-1,(d.x1-a.x)/a.w));")]
_open=kh.Game.open
async def _patched(self,query=''):
    for a,b in PATCH:
        assert self.src.count(a)==1,a[:40];self.src=self.src.replace(a,b)
    await _open(self,query)
kh.Game.open=_patched
async def main():
    names=[];lab=[]
    async def keep(g,k,t):await g.shot(k,86);names.append(k);lab.append(t)
    g=await go('night');await g.ev("khSuspended=true;1")
    await at(g,-6700,1050,solo=False,clear=False);await keep(g,'fx_door','复活圈')
    for r,n,x,y in ((1,'狩猎场东口',-1830,1000),(1,'集市当铺招牌',-1440,1430),(2,'宴会厅西口',-2730,-930),(2,'酒庄往东去王宫',-90,-930),(3,'演武场东口',2720,1000),(3,'军营往北去王宫',765,110),(4,'王室宝库招牌',1450,-1500)):
        await g.ev(E("for(const b of G.bossU.slice())if(b.alive&&b.arena.reg<%d)kill(G,b,G.player);for(let k=1;k<%d;k++)G.gates[k]=true;G.ev.length=0;__T.quiet();__T.tick(5);__T.quiet();return 1"%(r,r)))
        if n=='集市当铺招牌':await g.ev(E("const b=__T.B('nt_wolf');G.__w=b&&b.alive;return 1"))
        await at(g,x,y,solo=False);await keep(g,'fx_%d'%len(names),n)
    print(g.errors[:3],await g.ev("khFaults().slice(0,3).map(r=>[r.where,r.text.slice(0,200)])"))
    # 龙巢小地图
    await g.ev(E("for(const b of G.bossU.slice())if(b.alive&&b.mob!=='nt_dragon')kill(G,b,G.player);G.gates[4]=true;G.ev.length=0;__T.quiet();__T.tick(90);__T.quiet();__T.party(5300,-900);__T.cam();__T.frames(3);G.calm=9;ntAtlasOpen(G);__T.frames(3);return 1"));await asyncio.sleep(.4);await g.ev("__T.frames(3);1");await keep(g,'fx_atlas','分区图（全图页）')
    h=await g.ev("ntAtlasLayout(G).tabs.find(h=>h.key==='view:near')")
    if isinstance(h,dict) and 'x' in h:
        await g.ev(E("__pt('down',7,%f,%f);__T.frames(1);__pt('up',7,%f,%f);__T.frames(3);return 1"%((h['x']+h['w']/2,h['y']+h['h']/2)*2)));await asyncio.sleep(.3);await g.ev("__T.frames(3);1");await keep(g,'fx_near','附近图：龙巢平台')
    await bye(g)
    for m in ('nt_king','nt_count'):
        g=await go('night');await g.ev("khSuspended=true;1");await g.ev(DRV);await prep(g,m)
        async def none(t):pass
        await pull(g,m,none);await g.ev("(()=>{__T.god=.9;__T.imm=1;__T.auto=false;__T.cap=1;__T.floor=.97;return 1})()")
        await g.ev(E("const p=G.player,S=G.seal;p.x=p.px=S.x;p.y=p.py=S.y+40;for(let n=0;n<300;n++){G.input.mx=1;G.input.my=0;p.stun=0;p.kb=null;p.hp=p.hpMax;__T.tick(1)}G.input.mx=1;__T.frames(8);return 1"));await keep(g,'fx_edge_'+m,CN[m]+' 往东走到边')
        print(m,g.errors[:3],await g.ev("khFaults().slice(0,3).map(r=>[r.where,r.text.slice(0,200)])"));await bye(g)
    g=await go('tianqing');await g.ev("khSuspended=true;1");await g.ev(DRV);await prep(g,'tq_gonggong');await g.ev("__T.frames(4);1")
    await g.ev(E("const b=__T.B('tq_gonggong');engage(G,b,G.tank);__T.go(30,6);kill(G,b,G.player);return 1"));await g.ev("__T.go(9,3)");await keep(g,'fx_clear','共工倒下');print(await g.ev("FX.banner&&FX.banner.s"),g.errors[:3]);await bye(g)
    sheet(names,'FX',3,560,lab,82)
asyncio.run(main())
