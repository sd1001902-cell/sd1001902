# 赶路时换地块卡不卡：python hitch.py 场景,… [引擎] [秒] 。人按跑步速度直线穿过地图，记每帧耗时和最卡的几下
from scn import *
WALK=r"""window.__walk=async(sec,vx,vy,fps)=>{const n=Math.round(sec*(fps||60)),js=[],px=[],t0=performance.now(),big=[];let x0=G.player.x,y0=G.player.y,i=0,turn=0;const lim=SCENE.lim||{x0:-3300,x1:3300,y0:-3800,y1:3800},d=G.pine;const im0=window.__mem?__mem().madeImage:0;
 for(;i<n;i++){__keep();const p=G.player;const step=1/(fps||60);
  if(d){let X=d.p.x+vx*step/d.K,Y=d.p.y+vy*step/d.KY;const m=DT.maps[d.zone];if(X<60||X>m.w-60){vx=-vx;turn++;X=d.p.x}if(Y<60||Y>m.h-60){vy=-vy;turn++;Y=d.p.y}d.p.x=X;d.p.y=Y;p.x=p.px=X*d.K;p.y=p.py=Y*d.KY}
  else{let X=p.x+vx*step,Y=p.y+vy*step;if(X<lim.x0+300||X>lim.x1-300){vx=-vx;turn++;X=p.x}if(Y<lim.y0+300||Y>lim.y1-300){vy=-vy;turn++;Y=p.y}for(const u of G.party){u.x=u.px=X;u.y=u.py=Y;if(u.pet){u.pet.x=u.pet.px=X;u.pet.y=u.pet.py=Y}}}
  for(const u of G.units)if(u.team===1&&u.combat){u.combat=false}
  const a=performance.now();__fr(1,1000*step);const b=performance.now();CX.getImageData(0,0,1,1);const c=performance.now();js.push(b-a);px.push(c-b);if(c-a>30)big.push([i,+(b-a).toFixed(1),+(c-b).toFixed(1)]);
  await new Promise(r=>setTimeout(r,Math.max(0,1000*step-(c-a))));if(performance.now()-t0>sec*4000)break}
 const st=a=>{const s=a.slice().sort((x,y)=>x-y),q=p=>+s[Math.min(s.length-1,Math.floor(p*s.length))].toFixed(1);return [q(.5),q(.95),q(.99),q(.9999)]};const all=js.map((v,i)=>v+px[i]);
 return {n:i,js:st(js),px:st(px),all:st(all),over30:big.length,top:big.sort((x,y)=>y[1]+y[2]-x[1]-x[2]).slice(0,10),turn,newimg:window.__mem?__mem().madeImage-im0:0,dist:Math.round(Math.hypot(vx,vy)*i/(fps||60)),cal:+__cal().toFixed(1)}};1"""
async def main():
    ks=sys.argv[1].split(',');eng=sys.argv[2] if len(sys.argv)>2 else 'chrome';sec=float(sys.argv[3]) if len(sys.argv)>3 else 40
    for k in ks:
        s=SC[k];g=None
        try:
            g=await pboot(**s['char'],w=844,h=390,dpr=2,engine=eng,init=MEM);await g.ev("SAVE.set.quality=1;khApplyQuality();1")
            kw=dict(s['kw']);
            if s['f'] in(s_south,s_marsh,s_ridge):kw['auto']=False
            await s['f'](g,*s['a'],**kw);await loaded(g,14);await tools(g);r=await g.ev(WALK)
            if r!=1:print('WALK',r)
            await warm(g,90)
            for tag,v in (('走',(165,60)),('骑',(330,120))):
                r=await g.pg.evaluate("([s,x,y])=>window.__walk(s,x,y,60)",[sec,*v]);print('HITCH',J(dict(r,k=k,cn=s['n'],eng=eng,way=tag,mem=await mem(g))),flush=True)
            fl=await g.ev("khFaults().map(r=>[r.where,r.n,r.text.slice(0,200)])")
            if fl or g.errors:print('报错',k,fl,g.errors[:3],flush=True)
        except Exception as e:print('ERR',k,repr(e)[:400],flush=True)
        if g:await bye(g)
asyncio.run(main())
