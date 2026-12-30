# 同一帧两种画法：上贴小图，下现画。放大三倍；再出一条连续 12 帧的走路带
from cost import *
SPLITV=r"""(()=>{if(!khBeastMotion.__u){khBeastMotion.__u=khBeastMotion.unit;khBeastMotion.unit=(c,...a)=>{if(!window.__plain)return khBeastMotion.__u(c,...a);const k=G.kind;G.kind='x';try{return khBeastMotion.__u(c,...a)}finally{G.kind=k}}}
if(!window.__du){window.__du=drawUnit;drawUnit=(c,G,u,...a)=>window.__hide&&u===G.player?0:__du(c,G,u,...a)}
window.__snap=plain=>{window.__plain=plain;const d=FDT;FDT=1e-6;render(G,1);FDT=d;window.__plain=false;const k=document.createElement('canvas');k.width=CV.width;k.height=CV.height;k.getContext('2d').drawImage(CV,0,0);return k};
window.__mobs=()=>G.units.filter(u=>u.team===1&&u.alive).map(u=>{const [x,y]=W2S(u.x,u.y);return [x,y,u.name,u.id]}).filter(a=>a[0]>60&&a[0]<LW-60&&a[1]>90&&a[1]<LH-20);
window.__zoom=(list,w,h,f)=>{const cols=Math.min(4,list.length),rows=Math.ceil(list.length/cols),o=document.createElement('canvas'),S=PXS;o.width=cols*(w*f*S+6);o.height=rows*(2*h*f*S+12);const g=o.getContext('2d');g.fillStyle='#d33';g.fillRect(0,0,o.width,o.height);g.imageSmoothingEnabled=false;list.forEach(([a,b,x,y],i)=>{const X=(i%cols)*(w*f*S+6),Y=(i/cols|0)*(2*h*f*S+12);for(const [im,dy] of [[a,0],[b,h*f*S+4]])g.drawImage(im,(x-w/2)*S,(y-h*.8)*S,w*S,h*S,X,Y+dy,w*f*S,h*f*S)});return o.toDataURL('image/jpeg',.92)};return 1})()"""
async def save(g,expr,name):
    import base64
    r=await g.ev(expr)
    if not isinstance(r,str):print(name,r);return
    open(os.path.join(OUT,name+'.jpg'),'wb').write(base64.b64decode(r.split(',')[1]))
async def main():
    for name in sys.argv[1].split(','):
        g=await prep(name,ROOT)
        try:
            print(name,await g.ev(SPLITV));await g.ev("__fr(200);1")
            await save(g,"(()=>{const a=__snap(false),b=__snap(true),m=__mobs().slice(0,4);return __zoom(m.map(q=>[a,b,q[0],q[1]]),84,70,3)})()",name+'_still')
            # 拉一只过来打，看出招和受击
            await g.ev("(()=>{const e=G.units.filter(u=>u.team===1&&u.alive).sort((a,b)=>-1*(Math.hypot(a.x-G.player.x,a.y-G.player.y)-Math.hypot(b.x-G.player.x,b.y-G.player.y))).find(u=>{const [x,y]=W2S(u.x,u.y);return x>90&&x<LW-90&&y>100&&y<LH-30});window.__e=e;window.__hide=1;e.hp=e.hpMax=1e8;engage(G,e,G.player);return e.name})()")
            await save(g,"(()=>{const l=[];for(let i=0;i<12;i++){__fr(2);const [x,y]=W2S(__e.x,__e.y);l.push([__snap(false),__snap(true),x,y])}return __zoom(l,84,70,2)})()",name+'_run')
            await g.ev("__fr(60);1")
            await save(g,"(()=>{const l=[];for(let i=0;i<120&&l.length<12;i++){__fr(1);if(__e.act==='atk'||__e.bc){__fr(2);const [x,y]=W2S(__e.x,__e.y);l.push([__snap(false),__snap(true),x,y])}}return l.length?__zoom(l,84,70,2):'data:,'})()",name+'_atk')
            print(name,'小图',await g.ev("khBeastMotion.room"),'怪',await g.ev("__mobs().map(a=>a[2])"),g.errors[:2])
        finally:await bye(g)
if __name__=='__main__':asyncio.run(main())
