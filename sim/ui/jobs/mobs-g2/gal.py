# 逐只画：python3 gal.py 名字 id,id,… [boss]
import sys,os,base64
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'));sys.path.insert(0,'/'.join(['','home','claude','ft']) if os.environ.get('KH_LOCAL') else '.')
from kh import *
D=os.path.dirname(os.path.abspath(__file__))
name=sys.argv[1];ids=sys.argv[2].split(',');boss=len(sys.argv)>3 and sys.argv[3]=='boss'
EX="""MOB.huier=MOB.huier||{...MOB.wolf,n:'灰耳',elite:1,art:['dy','heju',1.55],hp:12100,dmg:176,iv:1.65,r:20,spd:150,abil:[{k:'line',n:'飞扑',wind:1.2,len:295,w:62,dmg:370,first:1.2,cd:9},{k:'line',n:'回扑',wind:1.05,len:298,w:65,dmg:415,first:3.8,cd:9}]};
MOB.leisi=MOB.leisi||{n:'雷兕',elite:1,art:['dyb','xiqu',.84],hp:14600,dmg:190,iv:1.9,r:32,spd:121,aggro:155,abil:[{k:'line',n:'奔雷冲',wind:1.45,len:356,w:72,dmg:475,first:1.6,cd:10},{k:'circleT',n:'落雷',cnt:2,self:1,r:73,delay:1.42,dmg:404,first:4.4,cd:10}]};return 1"""
async def main():
    g=await boot(cls='warrior',tree=0,gear='T1',lv=40)
    await g.ev(CLOCK);print(await g.ev(E(EX)))
    print(await g.ev(open(D+'/gal.js',encoding='utf8').read()),await g.ev("__stage('ruins')"),await g.ev(open(D+'/seq.js',encoding='utf8').read()));await g.ev("__fr(20)")
    R=[];n=2 if boss else 6
    for i in range(0,len(ids),n):
        o={'cols':5,'cw':312,'ch':228,'W':430,'up':34} if boss else {}
        t=time.time();r=await g.ev("__sheet(%s,%s)"%(J(ids[i:i+n]),J(o)))
        if isinstance(r,dict):print('ERR',r);continue
        s=await g.pg.evaluate("q=>window.__png(q)",.84);open(os.path.join(OUT,'%s_%d.jpg'%(name,i//n)),'wb').write(base64.b64decode(s.split(',')[1]))
        for x in r:print('REP '+J(x),flush=True)
        print('秒',round(time.time()-t,1),flush=True)
    print('ERRORS',J(g.errors[:8]));print('FAULTS',await g.ev("typeof khFaults==='function'?khFaults().slice(0,6).map(r=>[r.where,r.at,r.n]):0"));await bye(g)
asyncio.run(main())
