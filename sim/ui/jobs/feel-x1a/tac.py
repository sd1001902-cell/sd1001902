# 一键战术、救场格子在真打里能亮多久、压不压字、点得到点不到；顶上的话同时有几句。参数：难度(0普通1英雄) 每个打多少秒 首领…
import sys
from bossk import *
HOOK=r"""(()=>{window.__tcx=()=>{const P=CanvasRenderingContext2D.prototype,f=P.fillText,out=[];P.fillText=function(s,x,y,mw){if(this.canvas===CV&&this.globalAlpha>.35){const m=this.getTransform(),sc=CV.width/LW,w0=this.measureText(s).width,w=(mw?Math.min(w0,mw):w0)*Math.abs(m.a)/sc,h=parseFloat((this.font.match(/([\d.]+)px/)||[0,12])[1])*Math.abs(m.d)/sc;let X=(m.a*x+m.c*y+m.e)/sc,Y=(m.b*x+m.d*y+m.f)/sc;const al=this.textAlign;if(al==='center')X-=w/2;else if(al==='right'||al==='end')X-=w;const bl=this.textBaseline;Y=bl==='middle'?Y-h/2:Y-h*.82;out.push([String(s),X,Y,w,h])}return f.apply(this,arguments)};try{__T.frames(1)}finally{P.fillText=f}
const C=khTacticCells(G),own=new Set();for(const c of C){own.add(c.pick?c.pick.label:c.label);}
const ov=[];for(const [s,x,y,w,h] of out){if(s.trim().length<4||/^[✦+\-×挡 ]*[\d.,]+/.test(s))continue;for(const c of C){if(own.has(s)||c.pick&&s.startsWith(c.pick.hint||'§'))continue;const ox=Math.min(x+w,c.x+c.w)-Math.max(x,c.x),oy=Math.min(y+h,c.y+c.h)-Math.max(y,c.y);if(ox>6&&oy>4)ov.push([s,Math.round(100*ox/w),Math.round(x)])}}
const top=out.filter(o=>o[2]>24&&o[2]<150&&o[1]>SAFE.l+140&&o[1]+o[3]<HUD.map.x+40&&o[0].length>=5&&/[·，！——：]/.test(o[0])).map(o=>o[0]);
return {t:+G.t.toFixed(2),cells:C.map(c=>[c.pick?c.pick.ticket.id:'d'+c.k,c.pick?c.pick.label:c.label||'晨光',c.pick?c.pick.hint||'':'',c.pick?c.pick.kind:'dawn']),ov,top,hp:G.boss?Math.round(100*G.boss.hp/G.boss.hpMax):0,dead:G.party.filter(u=>!u.alive).length,pl:G.player.alive}};return 1})()"""
async def main():
    hero=sys.argv[1]=='1';sec=int(sys.argv[2])
    for m in sys.argv[3:]:
        g=None
        try:
            g=await bossgame(m,844,390,'mage' if hash(m)%2 else 'hunter',0,hero,1,'T2' if m[0]=='t' and m[1]!='q' else 'T3');await prep(g,m);await g.ev(HOOK);ok=await pull(g,m);await g.ev("__T.god=0;__T.auto=true;__T.imm=false;__T.cap=0;1")
            seen={};ov=collections.Counter();ovt=collections.Counter();n=0;nc=0;lines=collections.Counter();shots=0;last=None
            for i in range(int(sec*30/6)):
                r=await g.ev("(()=>{const z=__T.go(5,99);return z[0]==='停'?z:__tcx()})()")
                if not isinstance(r,dict) or '__err' in r:P('   停',str(r)[:120]);break
                n+=1;last=r;nc+=bool(r['cells']);lines[len(set(r['top']))]+=1
                for id_,lab,hint,kind in r['cells']:
                    s=seen.setdefault((str(id_),lab),[r['t'],r['t'],kind]);s[1]=r['t']
                for s,p,x in r['ov']:
                    k=re.sub(r'[\d.]+','#',s);ov[k]=max(ov[k],p);ovt[k]+=1
                    if shots<2 and p>=12:shots+=1;await g.shot('tacov_%s_%d'%(m,shots),92)
                if not r['pl']:P('   主角倒下 第',r['t'],'秒');break
            L=[(k[1],v[2],round(v[1]-v[0]+.2,1)) for k,v in seen.items()]
            P(CN[m],'英雄' if hero else '普通','开打',ok,'打了 %.0f 秒，剩血 %s%%，倒下 %s 人'%(last['t'] if last else 0,last and last['hp'],last and last['dead']),'| 亮过 %d 张，占时间 %d%%'%(len(L),100*nc/max(1,n)),'| 每张亮多久',L)
            P('   被格子盖住的话（最多盖掉几成宽、出现几次）',[(k,p,ovt[k]) for k,p in ov.most_common(12)]);P('   顶上同时有几句话（次数）',dict(lines),'报错',await g.ev(FAULT),g.errors[:2])
        except Exception as e:P(m,'出错',repr(e)[:300])
        finally:
            if g:await bye(g)
asyncio.run(main())
