# 首领每一招：python3 boss.py 副本 首领,首领 [英雄0/1] [秒]
import sys,os,base64
D=os.path.dirname(os.path.abspath(__file__))
if os.environ.get('KH_LOCAL'):sys.path.insert(0,os.path.join(D,'..','..'))
from kh import *
FIVE={'ruins':{'badger':1,'tusk':3,'golem':4},'xiong':{'bifang':1,'qinpi':3,'jiuying':4},'xuangong':{'gudiao':1,'jiuweihu':3,'yayu':4},'liubo':{'kui':1,'daxie':3,'kun':4},'tiangui':{'tg_dashe':1,'tg_longchi':3,'tg_jiufeng':4}}
async def rec(g,dg,boss,secs,T,extra=''):
    await g.ev("__recStart(%s,{T:%f%s})"%("G.bossU?G.bossU.find(u=>u.mob==='%s'):G.boss"%boss,T,extra))
    t=time.time();last=0
    while time.time()-t<secs*6+60:
        r=await g.ev("__recTick(20)")
        if isinstance(r,dict):print('TICKERR',r);break
        if r[0]>=secs or r[1]>=46 or r[3]!='play' or not r[2]:break
    print('END',boss,J(r));out=await g.ev("__recStop()");print('REC '+J([boss,out]),flush=True)
    n=out.get('n',0) if isinstance(out,dict) else 0
    for k in range(0,n,8):
        s=await g.pg.evaluate("a=>window.__recSheet(a[0],a[1],a[2])",[k,2,4])
        if s:open(os.path.join(OUT,'%s_%d.jpg'%(boss,k//8)),'wb').write(base64.b64decode(s.split(',')[1]))
async def main():
    dg=sys.argv[1];bosses=sys.argv[2].split(',');hero=len(sys.argv)>3 and sys.argv[3]=='1';secs=float(sys.argv[4]) if len(sys.argv)>4 else 150
    cls=sys.argv[5] if len(sys.argv)>5 else 'mage';js=open(D+'/rec.js',encoding='utf8').read()
    if dg in FIVE:
        for b in bosses:
            g=await boot(cls=cls,tree=0,gear='T0',lv=40)
            print(await g.ev(js),await g.ev("__five('%s',0)"%dg));await asyncio.sleep(1.5)
            i=FIVE[dg][b];print(await g.ev(E("G.five.done=%d;setupStage(G,%d,false);return [G.stageI,G.boss&&G.boss.mob]"%(i,i))));await asyncio.sleep(5)
            await g.ev(CLOCK);await g.ev("__fr(30)");await g.shot(b+'_before',80)
            await g.ev(E("const b=G.boss;engage(G,b,G.tank||G.player);G.player.target=b.id;return 1"))
            await rec(g,dg,b,secs,secs*.96);print('ERRORS',J(g.errors[:6]));await bye(g)
        return
    g=await boot(cls=cls,tree=0,gear='H3' if hero else 'T3',lv=40)
    print('进本',await raid(g,dg,hero));print(await g.ev(js));await g.ev("(()=>{saveGame=()=>true;showRoll=()=>{};showResult=()=>{};metaEvents=()=>{};return 1})()");await g.ev(CLOCK)
    for b in bosses:
        r=await g.ev(E("""const b=G.bossU.find(u=>u.mob==='%s');if(!b)return 'no boss';for(const u of G.units)if(u.team===1&&u.kind!=='boss'&&!u.arena){u.alive=false;u.hp=0}
          for(const o of G.bossU)if(o!==b&&G.bossU.indexOf(o)<G.bossU.indexOf(b)&&o.alive&&!(o.arena===b.arena)){o.alive=false;o.hp=0}
          G.state='play';G.party.forEach((u,i)=>{u.alive=true;u.hp=u.hpMax;u.buffs.length=0;u.swal=0;u.stun=0;u.x=u.px=b.x+(i%%5-2)*55;u.y=u.py=b.y+150+Math.floor(i/5)*45});
          G.region=G.map.regions.find(r=>r.id===b.arena.reg)||G.region;if(G.stage)G.stage.n=G.region.n;G.ntRoute=null;try{ntDistrictTick(G,0,true)}catch(e){}
          CAM.x=G.player.x;CAM.y=G.player.y-80;G.player.target=b.id;return [b.name,Math.round(b.x),Math.round(b.y),G.region&&G.region.n]"""%b))
        print('到',b,J(r));
        for k in range(10):await g.ev("__fr(6)");await asyncio.sleep(.35)
        await g.shot(b+'_before',80);await g.ev(E("G.player.target=(G.bossU.find(u=>u.mob==='%s')||{}).id;G.input.pull=1;return 1"%b));await g.ev("__fr(8)")
        c=await g.ev("(G.bossU.find(u=>u.mob==='%s')||{}).combat?1:0"%b)
        if not c:print('点开打没反应，直接拉',await g.ev(E("const b=G.bossU.find(u=>u.mob==='%s');G.r3.pullT=b.id;engage(G,b,G.tank,false,true);return [b.combat,G.state]"%b)))
        await rec(g,dg,b,secs,secs*.96);print('ERRORS',J(g.errors[:6]))
        await g.ev(E("const b=G.bossU.find(u=>u.mob==='%s');for(const e of G.units)if(e.team===1&&e.sumBy)e.alive=false;b.hp=1;b.guardK=0;b.m7k=0;try{G.bpWhy='';if(G.bp)bpEnd(G,true)}catch(e){};b.alive=false;b.hp=0;b.combat=false;G.zones.length=0;G.state='play';G.night&&(G.night.cast=null);return G.state"%b));await g.ev("__fr(30)")
    await bye(g)
asyncio.run(main())
