# 同一批人在苹果内核和谷歌内核里各画一张；顺便量画一个人要多久
from base import *
async def m():
    eng=sys.argv[1];g=await lab(engine=eng);print('桃夭',await aev(g,"return await khPeach.load()"))
    await cvs(g,"""const C=%s,K=['new','T1','T2','T3','OR','D1','D2','D3','cast','ride'];const CW=138,H=150;const [cv,c]=__cv(CW*10,H*6);C.forEach((cls,j)=>{c.fillStyle=j%%2?'#59614e':'#646c58';c.fillRect(0,j*H,cv.width,H);K.forEach((k,i)=>{c.save();c.beginPath();c.rect(CW*i,H*j,CW,H);c.clip();const o=k==='cast'?{cue:{skill:CLS[cls].sk[0],k:khGestureKind(cls,CLS[cls].sk[0]),p:.6}}:k==='ride'?{ride:'nightwolf',mv:1,run:1,walk:3}:{};__man(c,CW*(i+.5),H*j+H-16,__L(cls,j%%2?'female':'male',j%%3?'star':'seal',o.cue||o.ride?'T3':k),k==='ride'?1.5:2.05,{t:1.2,...o});c.restore()})});__man(c,CW*9.5,H*5+H-16,__L('mage','female','seal','D4'),2,{t:1.2});return cv"""%J(CLS),'wk_'+eng)
    print(await aev(g,"""const cv=document.createElement('canvas');cv.width=cv.height=400;const c=cv.getContext('2d'),o={};const t=(L,x)=>{let b=1e9;for(let r=0;r<4;r++){const t0=performance.now();for(let i=0;i<60;i++)__man(c,200,340,L,2.2,{t:i*.016,mv:1,walk:i*.3,...x});c.getImageData(0,0,1,1);b=Math.min(b,(performance.now()-t0)/60)}return +b.toFixed(2)};for(const cls of %s){o[cls]={};for(const k of ['new','T1','T2','T3','D1','D2','D3'])o[cls][k]=t(__L(cls,'male','seal',k),{})}o.peach=t(__L('mage','female','seal','D4'),{});o.ride=t(__L('warrior','male','seal','T3'),{ride:'horse',run:1});return o"""%J(CLS)))
    print(g.errors[:3]);await bye(g)
asyncio.run(m())
