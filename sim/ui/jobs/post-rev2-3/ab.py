import sys,subprocess,tempfile
import kh
from kh import *
NEW='d38b830cd3e6de4ba887ae120b450836fb07164a';OLD='9e9f6442036d7254aadc110dd604ebfd9d8d0b42'
R=os.environ['KH_ROOT']
def old():
    d=tempfile.mkdtemp();c='cd %s && (git cat-file -e %s 2>/dev/null || git fetch -q origin %s) && git archive %s kaihuang-demo/party05 | tar -x -C %s'
    top=subprocess.check_output(['git','-C',R,'rev-parse','--show-toplevel'],text=True).strip();subprocess.run(c%(top,OLD,OLD,OLD,d),shell=True,check=True);return d+'/kaihuang-demo/party05'
from perf import PLACES,METER
async def one(name,root,secs,prof=False):
    kind,z,lv,x,y=PLACES[name]
    g=await boot('hunter',0,'T0',lv,throttle=4,root=root)
    try:
        await g.ev(E("CH.xp=0;CH.lv=%d;for(const s of SLOTS){const id=greenFor(CH.cls,s,tierOf(CH.lv));if(ITEM[id]&&mayEquip(CH,ITEM[id]))CH.eq[s]=id}CH.pot=20;eachSkillBar(CH,lvLearn);saveGame();G=null;pickChar(0);enterCity();return 1"%lv));await asyncio.sleep(2)
        if kind=='south':await south(g,z,x,y)
        elif kind=='marsh':
            await marsh(g,z);await g.ev(E("const q=QL.smooth('%s',%d,%d);G.player.x=G.player.px=q.x;G.player.y=G.player.py=q.y;return 1"%(z,x,y)))
        else:
            await ridge(g,kind.split(':')[1]);await g.ev(E("const q=Ridge.QXY('%s',%d,%d),p=Ridge.QGeo.snap(q.x,q.y);G.player.x=G.player.px=p.x;G.player.y=G.player.py=p.y;return 1"%(z,x,y)))
        await g.ev(METER);await g.ev(E("try{for(const c of KhPosts.CHAPS)KhPosts.accept(c,CH)}catch(e){};PAUSED=false;uiShow('');khSetMode(0);G.player.hpMax=G.player.hp=1e9;return 1"))
        await asyncio.sleep(4)
        if prof:
            cdp=await g.ctx.new_cdp_session(g.pg);await cdp.send('Profiler.enable');await cdp.send('Profiler.setSamplingInterval',{'interval':500});await cdp.send('Profiler.start')
        await g.ev("G.player.hp=1e9;__m.on=1;1");await asyncio.sleep(secs)
        r=await g.ev("(()=>{__m.on=0;const q=(a,p)=>{a=[...a].sort((x,y)=>x-y);return +(a[Math.floor(a.length*p)]||0).toFixed(1)},av=a=>+(a.reduce((x,y)=>x+y,0)/a.length).toFixed(1);return [__m.f.length,av(__m.f),q(__m.f,.95),q(__m.f,.9999),av(__m.j),q(__m.j,.95),q(__m.j,.9999),G.units.filter(u=>u.team===1&&u.alive).length,G.units.filter(u=>u.team===1&&u.alive&&Math.hypot(u.x-G.player.x,u.y-G.player.y)<600).length]})()")
        if prof:
            p=(await cdp.send('Profiler.stop'))['profile'];dt=p['timeDeltas'];by={n['id']:n for n in p['nodes']};self={}
            for s,t in zip(p['samples'],dt):
                f=by[s]['callFrame'];k=(f['functionName'] or '匿名')+':'+str(f['lineNumber']+1);self[k]=self.get(k,0)+t
            tot=sum(self.values());fr=max(1,r[0]);print('  自耗',' '.join('%s %.1f'%(k,v/1000/fr) for k,v in sorted(self.items(),key=lambda a:-a[1])[:22]))
            par={}
            for n in p['nodes']:
                for c in n.get('children',[]):par[c]=n['id']
            tt={}
            for s,t in zip(p['samples'],dt):
                seen=set();i=s
                while i is not None:
                    f=by[i]['callFrame'];k=(f['functionName'] or '匿名')+':'+str(f['lineNumber']+1)
                    if k not in seen:seen.add(k);tt[k]=tt.get(k,0)+t
                    i=par.get(i)
            print('  总耗',' '.join('%s %.1f'%(k,v/1000/fr) for k,v in sorted(tt.items(),key=lambda a:-a[1])[:45]))
        return r
    finally:await bye(g)
async def main(name):
    o=old();rows={'旧':[],'新':[]}
    for i in range(3):
        for tag,root in (('旧',o),('新',R)) if i%2==0 else (('新',R),('旧',o)):
            r=await one(name,root,9);rows[tag].append(r);print(name,tag,'帧数 帧均 p95 最长 | js均 p95 最长 | 怪 近处怪',J(r),flush=True)
    for t in rows:
        a=rows[t];print('==',name,t,'帧均中位',sorted(x[1] for x in a)[1],'js中位',sorted(x[4] for x in a)[1],'最长帧中位',sorted(x[3] for x in a)[1],flush=True)
    for tag,root in (('旧',o),('新',R)):
        print(name,tag,'剖析');await one(name,root,8,True)
if __name__=='__main__':asyncio.run(main(sys.argv[1]))
