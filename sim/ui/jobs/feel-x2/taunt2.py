# 该换坦时屏幕上说了什么、嘲讽键亮不亮。参数：职业(warrior 当副坦 / mage 看别的职业看到什么) 难度 每个秒数 首领…
import sys
from bossk import *
HOOK=r"""(()=>{window.__tcx=()=>{const P=CanvasRenderingContext2D.prototype,f=P.fillText,out=[];P.fillText=function(s,x,y,mw){if(this.canvas===CV&&this.globalAlpha>.35){const m=this.getTransform(),sc=CV.width/LW,w0=this.measureText(s).width,w=(mw?Math.min(w0,mw):w0)*Math.abs(m.a)/sc,h=parseFloat((this.font.match(/([\d.]+)px/)||[0,12])[1])*Math.abs(m.d)/sc;let X=(m.a*x+m.c*y+m.e)/sc,Y=(m.b*x+m.d*y+m.f)/sc;const al=this.textAlign;if(al==='center')X-=w/2;else if(al==='right'||al==='end')X-=w;const bl=this.textBaseline;Y=bl==='middle'?Y-h/2:Y-h*.82;out.push([String(s),X,Y,w,h])}return f.apply(this,arguments)};try{__T.frames(1)}finally{P.fillText=f}
const C=khTacticCells(G),own=new Set();for(const c of C){own.add(c.pick?c.pick.label:c.label);}
const ov=[];for(const [s,x,y,w,h] of out){if(s.trim().length<4||/^[✦+\-×挡 ]*[\d.,]+/.test(s))continue;for(const c of C){if(own.has(s)||c.pick&&s.startsWith(c.pick.hint||'§'))continue;const ox=Math.min(x+w,c.x+c.w)-Math.max(x,c.x),oy=Math.min(y+h,c.y+c.h)-Math.max(y,c.y);if(ox>6&&oy>4)ov.push([s,Math.round(100*ox/w),Math.round(x)])}}
const top=out.filter(o=>o[2]>24&&o[2]<150&&o[1]>SAFE.l+140&&o[1]+o[3]<HUD.map.x+40&&o[0].length>=5&&/[·，！——：]/.test(o[0])).map(o=>o[0]);
return {t:+G.t.toFixed(2),cells:C.map(c=>[c.pick?c.pick.ticket.id:'d'+c.k,c.pick?c.pick.label:c.label||'晨光',c.pick?c.pick.hint||'':'',c.pick?c.pick.kind:'dawn']),ov,top,hp:G.boss?Math.round(100*G.boss.hp/G.boss.hpMax):0,dead:G.party.filter(u=>!u.alive).length,pl:G.player.alive}};return 1})()"""
async def main():
    cls,hero,sec=sys.argv[1],sys.argv[2]=='1',int(sys.argv[3])
    for m in sys.argv[4:]:
        g=None
        try:
            g=await bossgame(m,844,390,cls,0,hero,1,'T2' if m[0]=='t' and m[1]!='q' else 'T3');await prep(g,m);await g.ev(HOOK);await g.ev(REC);ok=await pull(g,m)
            await g.ev(E("__T.imm=true;__T.cap=.97;__T.god=.6;__T.auto=%s;const o=(G.tanks||[]).find(u=>u!==G.player&&u.alive);window.__o=o?o.id:0;if(%s&&o){G.tank=o;const b=G.boss;b.target=o.id;if(b.threat)b.threat[o.id]=(b.threat[G.player.id]||0)+1e7}return 1"%('false' if cls=='warrior' else 'true','true' if cls=='warrior' else 'false')))
            T=collections.Counter();R=collections.Counter();shot=0;i0=await g.ev("G.bar.findIndex(x=>x==='w_taunt'||x==='pl_taunt')")
            for i in range(int(sec*30/6)):
                r=await g.ev("(()=>{const z=__T.go(5,99);if(z[0]==='停')return z;const P=G.player,b=G.boss;%sreturn {...__tcx(),ring:!!(G.r3&&G.r3.tauntMe),tar:b?(b.target===P.id?'我':(G.tanks||[]).some(u=>u.id===b.target)?'另一个坦克':'别人'):'',cd:P.cds.w_taunt||0}})()"%("if(b&&b.alive){P.x=P.px=b.x-b.r-62;P.y=P.py=b.y+44;}" if cls=='warrior' else ''))
                if not isinstance(r,dict) or '__err' in r:P('   停',str(r)[:160]);break
                for s in set(r['top']):
                    if re.search('嘲讽|换坦|接手|交接|补嘲|原坦|副坦|接下追击',s):
                        k=re.sub(r'[\d.]+','#',s);T[(k,'键亮' if r['ring'] else '键没亮',r['tar'])]+=1
                        if shot<2 and r['tar']!='我' and not r['ring'] and re.search('嘲讽|交接|接手',s):shot+=1;await g.shot('taunt_%s_%s_%d'%(cls,m,shot),90)
                if r['ring']:R[r['tar']]+=1
            P(CN[m],'英雄' if hero else '普通',cls,'开打',ok,'嘲讽键在第',(i0 or 0)+1,'格 | 键亮过',dict(R));
            for k,v in T.most_common(14):P('     ',v,k)
            P('   报错',await g.ev(FAULT),g.errors[:2])
        except Exception as e:P(m,'出错',repr(e)[:300])
        finally:
            if g:await bye(g)
asyncio.run(main())
