# 补测：late.py edge 首领,首领  |  dragon  |  clear 团本  |  low 团本  |  resume 团本
import sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from boss import *
async def fin(g,names,lab,tag,cols=2,w=820):
    print(json.dumps(dict(tag=tag,err=g.errors[:4],faults=await g.ev("khFaults().slice(0,3).map(r=>[r.where,r.n,r.text.slice(0,300)])")),ensure_ascii=False))
    for i in range(0,len(names),6):sheet(names[i:i+6],'L_%s_%d'%(tag,i//6),cols,w,lab[i:i+6],80)
    for nm in names:
        f=os.path.join(OUT,nm+'.jpg');im=Image.open(f).convert('RGB');im.resize((1266,int(im.height*1266/im.width))).save(f,quality=78)
    await bye(g)
async def main():
    mode=sys.argv[1];names=[];lab=[]
    if mode=='edge':
        for m in sys.argv[2].split(','):
            g=await go(dgof(m),False);await g.ev("khSuspended=true;1");await g.ev(DRV);print(m,'prep',await prep(g,m))
            async def none(t):pass
            print(m,'开打',await pull(g,m,none));await g.ev("(()=>{__T.god=.9;__T.imm=1;__T.auto=false;__T.cap=1;__T.floor=.97;return 1})()")
            c=await g.ev("(S=>S?[Math.round(S.x),Math.round(S.y),Math.round(S.r),!!S.court]:null)(G.seal)");print(m,'场地',c)
            for dn,dx,dy in (('西',-1,0),('东',1,0),('南',0,1),('北',0,-1),('东南',.7,.7),('西南',-.7,.7)):
                q=await g.ev(E("const p=G.player,S=G.seal;if(!S)return '没封场';p.stun=0;p.kb=null;p.x=p.px=S.x;p.y=p.py=S.y+40;let n=0,st=0,lx=p.x,ly=p.y;for(;n<420;n++){G.input.mx=%f;G.input.my=%f;p.stun=0;p.kb=null;p.hp=p.hpMax;p.alive=true;__T.tick(1);const d=Math.hypot(p.x-lx,p.y-ly);if(d<.3)st++;else st=0;lx=p.x;ly=p.y;if(st>14)break}G.input.mx=%f;G.input.my=%f;const gap=typeof sealGap==='function'&&G.seal?Math.round(sealGap(G.seal,p)):null;__T.frames(8);return [Math.round(p.x),Math.round(p.y),n,gap,G.boss&&Math.round(100*G.boss.hp/G.boss.hpMax)]"%(dx,dy,dx,dy)))
                k='e_%s_%s'%(m,{'西':'w','东':'e','南':'s','北':'n','东南':'se','西南':'sw'}[dn]);await g.shot(k,86);names.append(k);lab.append('%s 往%s 停%s'%(CN[m],dn,q));print(json.dumps([m,dn,q],ensure_ascii=False))
            print(m,g.errors[:3],await g.ev("khFaults().slice(0,2).map(r=>[r.where,r.n,r.text.slice(0,200)])"));await bye(g)
        for i in range(0,len(names),6):sheet(names[i:i+6],'E_%d'%(i//6),2,820,lab[i:i+6],80)
        for nm in names:
            f=os.path.join(OUT,nm+'.jpg');im=Image.open(f).convert('RGB');im.resize((1266,int(im.height*1266/im.width))).save(f,quality=78)
        return
    if mode=='dragon':
        g=await go('night',False);await g.ev("khSuspended=true;1");await g.ev(DRV);print(await prep(g,'nt_dragon'))
        async def snap(t):
            k='dr_%02d'%len(names);q=await g.ev("[+G.t.toFixed(1),G.boss&&+(100*G.boss.hp/G.boss.hpMax).toFixed(0),+VIEW.z.toFixed(3),G.night&&G.night.stage,G.night&&G.night.title,G.night&&G.night.lights]");await g.shot(k,86);names.append(k);lab.append('%s %s'%(t,q));print(k,t,json.dumps(q,ensure_ascii=False))
        print('开打',await pull(g,'nt_dragon',snap));await g.ev("(()=>{__T.god=.6;__T.imm=1;return 1})()")
        # 每阶段：先走几秒，再把当前要打的部件压到快死，让正常流程换阶段
        for step in range(46):
            r=await g.ev("__T.go(45,5)");await asyncio.sleep(.03)
            st=await g.ev(E("const n=G.night;if(!n)return ['没了',G.state];for(const e of G.units)if(e.alive&&e.team===1&&/nt_(jaw_scale|wing_joint|clutch)/.test(e.mob)&&%d%%3===2)e.hp=Math.min(e.hp,1);if(G.boss&&%d%%3===2&&n.stage<3)G.boss.hp=Math.min(G.boss.hp,G.boss.hpMax*(n.stage===1?.71:.31));if(n.stage===4&&%d%%4===3)G.boss.hp=Math.min(G.boss.hp,G.boss.hpMax*.004);if(n.stage===3&&%d>30)G.boss.hp=Math.min(G.boss.hp,G.boss.hpMax*.105);return [n.stage,n.title,n.lights,+(100*G.boss.hp/G.boss.hpMax).toFixed(0)]"%(step,step,step,step)))
            if step%2==1 or isinstance(st,list) and st[0]!=2:await snap('%d'%step)
            if isinstance(st,list) and st[0]=='没了':break
        for j,n in enumerate((20,30,45,60,90,120)):
            await g.ev("__T.go(%d,3)"%n);await snap('倒下后%d'%j)
        await fin(g,names,lab,'dragon')
    if mode=='clear':
        dg=sys.argv[2];last={'youdu':'t_taotie','tianqing':'tq_gonggong','night':'nt_dragon'}[dg]
        for h in (False,True):
            g=await go(dg,h);await g.ev("khSuspended=true;1");await g.ev(DRV);await prep(g,last);await g.ev("__T.frames(4);1")
            await g.ev(E("const b=__T.B('%s');engage(G,b,G.tank);__T.go(30,6);kill(G,b,G.player);return 1"%last))
            for j in range(4):
                await g.ev("__T.go(%d,3)"%(9 if j==0 else 24));await asyncio.sleep(.05);k='c_%s_%d_%d'%(dg,int(h),j);await g.shot(k,86);names.append(k);q=await g.ev("[FX.banner&&FX.banner.s,DUNGEON[G.dgId].n,G.state]");lab.append('%s %s'%('英雄' if h else '普通',q));print(json.dumps(q,ensure_ascii=False))
            if h:await fin(g,names,lab,'clear_'+dg)
            else:await bye(g)
    if mode=='low':
        dg=sys.argv[2];P={'youdu':[(-1590,1160),(-1590,-1210),(-1680,-6050),(6690,-4780),(4510,350)],'tianqing':[(2250,2050),(870,2050),(-2250,320),(68,-2050),(-375,-389)],'night':[(-6300,960),(-4375,960),(-875,1200),(2100,960),(6300,960),(2625,-600)]}[dg]
        for q in (0,2):
            g=await go(dg);await g.ev(E("SAVE.set.quality=%d;khApplyQuality();khSuspended=true;return FX.low"%q))
            print('画质',q,await g.ev("[FX.low,CV.width,CV.height]"))
            for x,y in P:
                await at(g,x,y,solo=False);k='q%d_%s_%d'%(q,dg,len(names));await g.shot(k,86);names.append(k);lab.append('%s (%d,%d)'%('省电' if q else '高清',x,y))
            if q==2:await fin(g,names,lab,'low_'+dg)
            else:await bye(g)
    if mode=='resume':
        dg=sys.argv[2];L=ORD[dg]
        for n in (1,2,4,5,7):
            g=await boot('mage',0,GEAR[dg]);await g.ev(E("raidWeek(CH,false).done=%s;saveGame();return 1"%J(L[:n])));r=await raid(g,dg,False);await g.ev(LIB)
            await asyncio.sleep(1.2);await g.ev("khSuspended=true;1");await g.ev("__T.frames(30);1");await asyncio.sleep(.6);await g.ev("__T.frames(12);1")
            q=await g.ev("[G.stage.n,Math.round(G.player.x),Math.round(G.player.y),JSON.stringify(G.gates),G.bossU.filter(b=>b.alive).map(b=>b.mob).length]");k='re_%s_%d'%(dg,n);await g.shot(k,86);names.append(k);lab.append('已倒%d个 %s'%(n,q));print(json.dumps([n,q],ensure_ascii=False))
            if n==7:await fin(g,names,lab,'resume_'+dg)
            else:print(g.errors[:3]);await bye(g)
asyncio.run(main())
