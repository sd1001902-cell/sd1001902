# 打桩看飘字：python3 num.py 职业 天赋 宽 高
from kh import *
cls,tree,w,h=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4])
async def main():
    g=await boot(cls,tree,'T3',40,w=w,h=h,dpr=2)
    try:
        await g.ev(E("G=null;enterField();return 1"));await wait(g,"SCREEN==='play'&&!!G&&G.player?1:0",20);await asyncio.sleep(1)
        print(await g.ev(E(r"""
        window.__N={};const K0=khNumber;khNumber=function(u,kind,n,al,tint,pw,at,po,cp){const b=FX.texts.length,r=K0.apply(this,arguments);const f=FX.texts[FX.texts.length-1];const key=kind+(tint?'+强化':'')+(po?'+毒':'')+(u.id===G.player.target?'':'·旁边');const o=window.__N[key]||(window.__N[key]={n:0,col:{},size:{},lo:1e9,hi:0});o.n++;o.lo=Math.min(o.lo,n);o.hi=Math.max(o.hi,n);if(f&&f.uid===u.id&&f.type===kind){o.col[f.col]=1;o.size[f.size]=(o.size[f.size]||0)+1}return r};
        const P=G.player;for(const e of G.units)if(e.team===1){e.alive=false}G.units=G.units.filter(e=>e.team!==1);
        const id=Object.keys(MOB).find(k=>!MOB[k].boss&&!MOB[k].elite&&ZONE.id&&(ZONE.mobs||[]).some?.(m=>(m[0]||m)===k))||'wolf';
        const mid=MOB[id]?id:Object.keys(MOB).find(k=>!MOB[k].boss&&!MOB[k].elite);
        window.__M=[];[[0,-120],[-62,-150],[62,-150],[-34,-196],[36,-196]].forEach(([x,y])=>{const e=mkMob(G,mid,40,P.x+x,P.y+y,{});e.hp=e.hpMax=5e8;e.pow=.001;e.abil=[];e.combat=true;e.spd=0;if(!G.units.includes(e))G.units.push(e);window.__M.push(e)});
        P.target=window.__M[0].id;P.hpMax=P.hp=1e7;setAuto(true);return [mid,G.units.length]""")))
        t0=time.time();i=0
        while time.time()-t0<16:
            await g.ev(E("const P=G.player;for(const e of window.__M){e.combat=true;e.hp=5e8;e.reset=false}P.hp=P.hpMax;P.pick=window.__M[0].id;P.target=window.__M[0].id;return 1"));await asyncio.sleep(.55)
            if time.time()-t0>6 and i<8:
                await g.shot('s%d'%i);print(i,J(await g.ev("FX.texts.map(f=>[f.s,f.type||'',f.col,f.size])")));i+=1
        for k,v in (await g.ev("window.__N")).items():print(k,'次数',v['n'],'颜色',list(v['col']),'字号',v['size'],'数值',v['lo'],'到',v['hi'])
        print('错',g.errors[:3])
    finally:await bye(g)
asyncio.run(main())
