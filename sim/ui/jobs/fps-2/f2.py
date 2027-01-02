# 每个版本同一场面：程序耗时、主画布笔数、小图重画。两遍：先不包一层量时间，再包一层数笔数
from scn import *
WRAP=r"""(()=>{if(window.__wr)return 1;window.__wr=1;const P=CanvasRenderingContext2D.prototype,S=window.__W={on:0};
const zero=()=>Object.assign(S,{main:0,off:0,sw:0,last:null,dirty:new Set(),blit:0,blitDirty:0,newc:0,shadow:0,filter:0,read:0,paint:0,clip:0,offc:new Set()});zero();S.zero=zero;
for(const k of ['fill','stroke','fillRect','strokeRect','clearRect','fillText','strokeText','drawImage','clip','getImageData','putImageData']){const f=P[k];P[k]=function(...a){if(S.on){const c=this.canvas,m=c===CV;
 if(c!==S.last){S.sw++;S.last=c}
 if(k==='clip')S.clip++;else if(m)S.main++;else S.off++;
 if(!m&&!S.dirty.has(c)){S.dirty.add(c);S.paint+=c.width*c.height}
 if(k==='getImageData'||k==='putImageData')S.read++;
 if(this.shadowBlur>0)S.shadow++;if(this.filter&&this.filter!=='none')S.filter++;
 if(k==='drawImage'&&a[0] instanceof HTMLCanvasElement){S.blit++;if(S.dirty.has(a[0]))S.blitDirty++}}
 return f.apply(this,a)}}
const ce=document.createElement.bind(document);document.createElement=(t,o)=>{if(S.on&&String(t).toLowerCase()==='canvas')S.newc++;return ce(t,o)};return 1})()"""
RUN=r"""(async(n,wrap)=>{const A=[],R=[],T0=__S.tick,R0=__S.render,H0=__S.hud;for(let i=0;i<n;i++){__keep();if(wrap){__W.zero();__W.on=1}const a=performance.now();__fr(1);A.push(performance.now()-a);if(wrap){__W.on=0;R.push([__W.main,__W.off,__W.sw,__W.dirty.size,__W.blit,__W.blitDirty,__W.newc,__W.shadow,__W.filter,__W.read,Math.round(__W.paint/1000),__W.clip])}else CX.getImageData(0,0,1,1);if(i%6===5)await new Promise(r=>setTimeout(r,0))}
const avg=i=>+(R.reduce((s,r)=>s+r[i],0)/Math.max(1,R.length)).toFixed(1);const B=A.slice().sort((x,y)=>x-y);
return wrap?{主:avg(0),小图:avg(1),换画布:avg(2),当帧重画:avg(3),贴图:avg(4),重画又贴:avg(5),新建:avg(6),阴影:avg(7),滤镜:avg(8),读像素:avg(9),重画千像素:avg(10),剪裁:avg(11)}:{平均:+(A.reduce((s,x)=>s+x,0)/n).toFixed(2),中位:+B[n>>1].toFixed(2),九五:+B[n*.95|0].toFixed(2),最大:+B[n-1].toFixed(1),算:+((__S.tick-T0)/n).toFixed(2),画:+((__S.render-R0)/n).toFixed(2),界面:+((__S.hud-H0)/n).toFixed(2)}})"""
async def one(k,eng):
    s=SC[k];g=await boot(s['char']['cls'],s['char'].get('tree',0),s['char']['gear'],s['char']['lv'],s['char']['fac'],w=874,h=402,dpr=3,safe=True,engine=eng)
    try:
        g.srv=type('X',(),{'active':0,'log':[]})()
        await g.ev(E("SAVE.set.quality=0;khApplyQuality();return 1"))
        r=await s['f'](g,*s['a'],**s['kw']);print(k,'进场',J(r),flush=True)
        await tools(g);await g.ev(WRAP);await g.ev(E("window.__bosshp=.5;window.__revive=1;window.__nopend=1;__W.on=0;return 1"))
        if k[:5] in('youdu','tianq','night'):print('开打',await pull(g));await g.ev(DRIVE)
        await warm(g,420)
        for i in range(3):
            a=await g.pg.evaluate("s=>window.__ev(s)",RUN+"(240,false)");b=await g.pg.evaluate("s=>window.__ev(s)",RUN+"(120,true)")
            st=await g.ev("[khSamplePerf.step,G.units.filter(u=>u.team===1&&u.alive&&u.combat).length,G.party.filter(u=>u.alive).length,khMode(G),G.state,Math.round(G.t)]")
            print('RES',J(dict(k=k,i=i,a=a,b=b,st=st)),flush=True)
        await g.shot(k)
        if g.errors:print('报错',g.errors[:2])
    finally:await bye(g)
asyncio.run(one(sys.argv[1],sys.argv[2] if len(sys.argv)>2 else 'chrome'))
