# 三档：全自动跑一阵看走多远、停多久、拉几只；插手和松手后接不接回去。参数：职业 主修 秒数 场景…
import sys
from fk import *
cls,tree,SEC=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);SC=sys.argv[4:]
RUN=r"""(()=>{window.__auto=(secs)=>{const N=Math.round(secs/TICK),P=G.player,R={walk:0,idle:0,maxIdle:0,pull:0,kills:0,die:0,act:0,far:0,ticks:0,idleAt:null};let lx=P.x,ly=P.y,id=0,ox=P.x,oy=P.y,acts=0;
for(let i=0;i<N;i++){if(!live()||!G||G.state!=='play'||PEND)break;NOW+=TICK;tickG(G);R.ticks++;for(const e of G.ev){if(e.k==='kill')R.kills++;if(e.k==='die'&&e.u===P.id)R.die++;if((e.k==='sk'||e.k==='cast')&&e.u===P.id){acts++;id=0}}try{metaEvents()}catch(e){khFault('meta',e)}if(!G)break;G.ev.length=0;
const d=Math.hypot(P.x-lx,P.y-ly);R.walk+=d;lx=P.x;ly=P.y;R.far=Math.max(R.far,Math.hypot(P.x-ox,P.y-oy));if(d<.2&&!P.cast&&P.alive){id+=TICK;if(id>4)R.idle+=TICK;if(id>R.maxIdle){R.maxIdle=id;R.idleAt=[Math.round(P.x),Math.round(P.y),P.combat?1:0,G.units.filter(u=>u.team===1&&u.alive&&u.combat).length]}}else id=0;
R.pull=Math.max(R.pull,G.units.filter(u=>u.team===1&&u.alive&&u.combat).length)}R.act=acts;for(const k in R)if(typeof R[k]==='number')R[k]=+R[k].toFixed(1);R.end=[SCREEN,G&&G.state,G&&khMode(G)];return R};return 1})()"""
async def main():
    g=await boot(cls,tree,'T1')
    try:
        await kit(g);await g.ev(RUN)
        for s in SC:
            try:
                await go(g,s);await fr(g,20);lv=await g.ev("G.kind==='field'?[G.player.lv,Math.round(G.units.filter(u=>u.team===1).reduce((a,u)=>a+u.lv,0)/(G.units.filter(u=>u.team===1).length||1))]:0")
                await g.ev(E("khSetMode(2);return khMode(G)"));r=await g.ev('__auto(%d)'%SEC);P('全自动',SN.get(s.split(':')[0],s),cls,tree,SEC,'秒 →',r,'等级',lv);await g.shot('auto_%s_%s'%(cls,s.replace(':','_')))
                # 插手：打着的时候推摇杆 1.2 秒再松
                ok=None
                for i in range(60):
                    ok=await g.ev(E("if(!live())return -1;const r=__auto(1);return G&&G.player.combat&&G.player.alive&&G.units.some(u=>u.team===1&&u.alive&&u.combat)?1:0"))
                    if ok:break
                if ok==1:
                    r=await g.ev(E("window.__rec.length=0;const P=G.player,x0=P.x,y0=P.y;__pt('down',9,HUD.joy.x,HUD.joy.y);__pt('move',9,HUD.joy.x-40,HUD.joy.y);__fr(72);const mv=Math.round(x0-P.x),man=G.manual;__pt('up',9,HUD.joy.x-40,HUD.joy.y);const t0=Math.round(NOW*1000);let n=0,first=null;const x1=P.x,y1=P.y;while(n<240&&first===null){__fr(1);n++;if(window.__rec.some(e=>e[0]>=t0&&e[1]==='ev'&&(e[2]==='sk'||e[2]==='cast'))||Math.hypot(P.x-x1,P.y-y1)>14)first=n}return [mv,man,first,khMode(G),P.alive]"));P('  插手推摇杆 1.2 秒 → 往左走了 %s，当时归手动 %s，松手后 %s 帧又自己动了，模式还是 %s'%tuple(r[:4]) if isinstance(r,list) else r)
                    r=await g.ev(E("const L=G.units.filter(u=>u.team===1&&u.alive&&u.combat&&u.id!==G.player.target);if(!L.length)return '只有一只';const w=L[0].id;G.input.target=w;__fr(30);const a=G.player.target===w;__fr(60);return [a,G.player.target===w,!!(G.byId[w]&&G.byId[w].alive)]"));P('  全自动时点另一只怪 → 半秒后打它/1.5 秒后还打它/它还活着',r)
                    await g.ev(E("%s;window.__rec.length=0;__tapk(3,4);__fr(30);return 1"%FULL.replace('G.player.cast=null;','')));rr=await recs(g);P('  全自动时自己按第 4 键 →',[e[2]+':'+str(e[3]) for e in rr if e[1]=='ev' and e[2] in('sk','cast','fail')][:6])
                else:P('  没等到开打',ok)
                P('  存下的报错',await g.ev(FAULT),g.errors[:3])
            except Exception as e:P(s,'出错',repr(e)[:300])
    finally:await bye(g)
asyncio.run(main())
