# 战场的景：三个据点（没主/我方/对面/僵持）、两个营地、路、林子、河沟，藏界面拍一遍；加视角档位、画质档位。参数：场景 宽 高 内核
from pv import *
async def main():
    s=sys.argv[1];w,h=(int(sys.argv[2]),int(sys.argv[3])) if len(sys.argv)>3 else (844,390);eng=sys.argv[4] if len(sys.argv)>4 else 'chrome'
    g=await boot(cls='mage',tree=1,gear='T3',lv=40,fac='star' if s=='star' else 'seal',w=w,h=h,engine=eng);await g.ev(FEED);await ready(g)
    t=time.time();await g.ev(E("G=null;uiShow('');const a=performance.now();enterBg();window.__bake=performance.now()-a;return 1"));say('进场烘焙毫秒',await g.ev("Math.round(__bake)"),'总秒',round(time.time()-t,1));await until(g,3,"0")
    freeze="G.bg.cd=0;for(const u of G.units)if(u!==G.player){u.aa.think=1e9;u.sk=u.sk.map(()=>'')}bgBot=()=>{};bgPlan=()=>{};"
    async def at(x,y,name,own=None,fight=False):
        await g.ev(E("%sconst P=G.player;P.x=P.px=%f;P.y=P.py=%f;CAM.x=P.x;CAM.y=P.y-40;P.hp=P.hpMax;%sreturn 1"%(freeze,x,y,"" if own is None else "G.bg.pts.forEach(p=>{p.own=p.last=%d;p.v=%s});"%(own,'0' if own<0 else '1' if own==0 else '-1'))));await until(g,14,"0",60);await g.shot(name)
    if s in('scene','star'):
        await hud(g,False)
        await g.ev(E("for(const u of G.units)if(u!==G.player){u.x=u.px=u.side?1500:-1500;u.y=u.py=700}return 1"))
        P=await g.ev("BG.pts.map(p=>[p.n,p.x,p.y])")
        for i,(n,x,y) in enumerate(P):
            for own,k in ((-1,'none'),(0,'me'),(1,'foe')):await at(x,y+70,'pt%d_%s'%(i,k),own)
        for f,(x,y) in (await g.ev("BG.spawn")).items():await at(x,y,'camp_'+f);await at(x+(-120 if x<0 else 120),y,'campback_'+f)
        for n,x,y in (('路北西',-1060,-190),('路北东',1060,-190),('路南西',-980,300),('路南东',980,300),('南正中',0,520),('河沟西',-700,720),('河沟东',700,720),('北梁西',-900,-760),('北梁中',0,-760),('北梁东',900,-760),('西北角',-1560,-800),('东南角',1560,800),('焦坑北',0,-160)):await at(x,y,'pl_'+n)
        await hud(g,True)
    if s=='view':
        m=await g.ev("typeof KH_VIEW!=='undefined'?Object.keys(KH_VIEW):0");say('视角表',m)
        say('设置键',await g.ev("Object.keys(SAVE.set)"))
    if s=='crowd':      # 八对八挤在一个点上：血条、名字、读条看不看得清；拖着选人准不准
        await g.ev(E("G.auto=true;return 1"));best=0
        for r in range(6):
            k=await until(g,500,"G.player.alive&&G.units.filter(u=>u.alive&&Math.hypot(u.x-G.player.x,u.y-G.player.y)<300).length>=%d"%(10 if r<3 else 8),60)
            if k is None or k<0:continue
            await g.shot('crowd_%d'%r);say('近处人数',await g.ev("[G.units.filter(u=>u.alive&&u.side===0&&Math.hypot(u.x-G.player.x,u.y-G.player.y)<300).length,G.units.filter(u=>u.alive&&u.side===1&&Math.hypot(u.x-G.player.x,u.y-G.player.y)<300).length]"));await until(g,60,"0",60)
    if s=='drag':       # 混战里连拖 120 次：松手锁的是不是亮着的那个；第一发打的是谁
        await g.ev(E("G.auto=true;return 1"));ok=bad=few=0;L=[]
        for r in range(120):
            await until(g,200,"G.player.alive&&khAimFoes(G).length>=2",50);random.seed(r);a=random.random()*6.283;d=random.uniform(18,70);b=random.choice([0,1,5])
            v=await g.ev(E("G.auto=false;G.khBasic=true;const b=HUD.btn[%d];if(!b||khAimFoes(G).length<2)return null;const n=khAimFoes(G).length;__pt('down',3,b.x,b.y);__fr(2,30);__pt('move',3,b.x+%f,b.y+%f);__fr(5,30);const pk=khAim&&khAim.pick,al=pk&&G.byId[pk].alive;__pt('up',3,b.x+%f,b.y+%f);__fr(2,30);const t=G.player.target;G.auto=true;return [n,pk,al,t,!!khAim]"%(b,d*math.cos(a),d*math.sin(a),d*math.cos(a),d*math.sin(a))))
            if not v or not v[1]:few+=1
            elif v[1]==v[3] or not v[2]:ok+=1
            else:bad+=1;L.append(v)
        say('连拖',ok,'对',bad,'错',few,'没亮谁',L[:6])
    if s=='time':
        for i,(a,b,t2) in enumerate([(640,500,479.7),(500,640,479.7),(500,500,479.7),(999.5,300,200)]):
            await g.ev(E("%sG.bg.pts.forEach((p,i)=>{p.own=p.last=%s;p.v=%s});G.bg.sc=[%f,%f];G.bg.t=%f;CH.bg={n:0,w:0,l:0,d:0,h:0,k:0,c:0};__fr(3,40);return 1"%(freeze,'i===0?0:-1' if i==3 else '-1','i===0?1:0' if i==3 else '0',a,b,t2)))
            if i==0:await g.shot('bgtime_hud')
            await until(g,80,"G.state!=='play'",40);await until(g,12,"0");await g.shot('bgtime_%d_end'%i);await until(g,150,"SCREEN==='pop'");await asyncio.sleep(.5);await g.shot('bgtime_%d_res'%i);say((a,b),await pop(g),await g.ev("[G.result,CH.bg]"));await popbtn(g,'再来一局');await until(g,5,"0")
    if s=='perf':       # 每帧画多久：竞技场、战场混战、主城，同一台机器只比相对
        async def cost(n):return await g.ev(E("const a=performance.now();__fr(%d,16.7);return +((performance.now()-a)/%d).toFixed(1)"%(n,n)))
        await g.ev("__clkOff&&0");r={}
        r['战场开局']=await cost(60);await g.ev("G.auto=true");await until(g,700,"G.player.alive&&G.units.filter(u=>u.alive&&Math.hypot(u.x-G.player.x,u.y-G.player.y)<330).length>=9",60);r['战场混战']=await cost(90);r['混战人数']=await g.ev("G.units.filter(u=>u.alive&&Math.hypot(u.x-G.player.x,u.y-G.player.y)<330).length")
        await g.ev(E("G=null;ARENA_UI.foe=null;enterArena();G.arena.cd=.05;G.auto=true;return 1"));r['竞技场']=await cost(120)
        await g.ev(E("G=null;uiShow('');enterDungeon('ruins');G.auto=true;return 1"));await until(g,200,"G.units.some(e=>e.team===1&&e.combat)",60);r['五人本交战']=await cost(90);say('每帧毫秒',r)
    say('报错',g.errors[:6]);await faults(g);await bye(g)
asyncio.run(main())
