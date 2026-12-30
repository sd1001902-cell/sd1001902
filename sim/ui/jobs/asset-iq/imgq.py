# 逐张查图：清晰度、压缩痕迹、透明边、脏点；拼小样。参数：第几份 共几份
import os,sys,json,math,io
import numpy as np
from PIL import Image,ImageDraw,ImageFont
R=os.environ['KH_ROOT'];OUT=os.environ['KH_OUT'];os.makedirs(OUT,exist_ok=True)
part,parts=int(sys.argv[1]),int(sys.argv[2])
L=[]
for top in ('art','maps','preview','chapters/preview','src/art/beasts','src/art/images'):
    for r,_,fs in os.walk(os.path.join(R,top)):
        for f in fs:
            if f.endswith(('.webp','.png')):L.append(os.path.relpath(os.path.join(r,f),R))
if part==0:L.append('apple-touch-icon.png')
L=sorted(set(L));mine=L[part::parts]
def sm(a,k):
    a=np.cumsum(np.pad(a,((k+1,k),(0,0)),'edge'),0);a=(a[2*k+1:]-a[:-2*k-1]);a=np.cumsum(np.pad(a,((0,0),(k+1,k)),'edge'),1);return (a[:,2*k+1:]-a[:,:-2*k-1])/(2*k+1)**2
for f in mine:
    try:
        im=Image.open(os.path.join(R,f));w,h=im.size;al=im.mode in('RGBA','LA','PA') or 'transparency' in im.info
        a=np.asarray(im.convert('RGBA'),np.float32);A=a[...,3];Y=a[...,:3]@np.array([.299,.587,.114],np.float32)
        o=dict(f=f,w=w,h=h,b=os.path.getsize(os.path.join(R,f)),al=bool(al));o['bpp']=round(o['b']*8/(w*h),3)
        op=A>250;o['op']=round(float(op.mean()),4)
        # 频谱：取不透明的 256 方块，求 1/4–1/2、1/2–1 奈奎斯特的能量落差（放大过或压狠的图会很陡）
        B=256;ok=[]
        win=np.hanning(B)[:,None]*np.hanning(B)[None,:];fy=np.fft.fftfreq(B)[:,None];fx=np.fft.rfftfreq(B)[None,:];rr=np.hypot(fy,fx)*2
        b1,b2,b3=(rr>.125)&(rr<=.25),(rr>.25)&(rr<=.5),(rr>.5)&(rr<=1)
        for y in range(0,max(1,h-B+1),B):
            for x in range(0,max(1,w-B+1),B):
                if h<B or w<B:break
                if op[y:y+B,x:x+B].mean()<.97:continue
                t=Y[y:y+B,x:x+B];sd=float(t.std())
                if sd<5:continue
                P=np.abs(np.fft.rfft2((t-t.mean())*win))**2;e=[float(P[m].mean()) for m in(b1,b2,b3)];lap=np.abs(4*t[1:-1,1:-1]-t[:-2,1:-1]-t[2:,1:-1]-t[1:-1,:-2]-t[1:-1,2:]).mean()
                ok.append((10*math.log10(e[1]/e[0]+1e-9),10*math.log10(e[2]/e[1]+1e-9),float(lap),sd,x,y))
        if ok:
            q=np.array([k[:4] for k in ok]);o.update(n=len(ok),d1=round(float(np.median(q[:,0])),2),d2=round(float(np.median(q[:,1])),2),lap=round(float(np.median(q[:,2])),2),sd=round(float(np.median(q[:,3])),1),lapmin=round(float(q[:,2].min()),2),lapmax=round(float(q[:,2].max()),2),d2sd=round(float(q[:,1].std()),2))
        # 8 像素方块痕迹：方块边界处的跳变比块内大多少
        gx=np.abs(np.diff(Y,axis=1));m=(op[:,1:]&op[:,:-1])
        if m.mean()>.2:
            c=np.array([ (gx[:,k::8]*m[:,k::8]).sum()/max(1,m[:,k::8].sum()) for k in range(8)]);o['blk']=round(float(c[7]/np.median(c)),3)
        if al:
            ed=(A>25)&(A<230);o['edge']=round(float(ed.mean()),4)
            if ed.sum()>50:
                k=4;W=sm(op.astype(np.float32),k)
                if W.max()>0:
                    I=sm(Y*op,k)/np.maximum(W,1e-3);g=ed&(W>.06);d=(Y-I)[g]
                    if d.size>50:o.update(halo=round(float(np.mean(d)),1),white=round(float((d>45).mean()),3),dark=round(float((d<-45).mean()),3))
                rgb=a[...,:3][ed];mg=(rgb[:,0]>150)&(rgb[:,2]>150)&(rgb[:,1]<90);gr=(rgb[:,1]>150)&(rgb[:,0]<100)&(rgb[:,2]<110);o.update(magenta=round(float(mg.mean()),4),green=round(float(gr.mean()),4))
            low=(A>0)&(A<=25);o['faint']=round(float(low.mean()),4)
            # 主体有没有顶到图边（会被切边）
            o['cut']=[int((A[0]>120).sum()),int((A[-1]>120).sum()),int((A[:,0]>120).sum()),int((A[:,-1]>120).sum())]
        o['lum']=round(float(Y[op].mean()) if op.any() else 0,1)
        print('图 '+json.dumps(o,ensure_ascii=False),flush=True)
    except Exception as e:print('坏 '+f+' '+repr(e))
# 小样
FT=[p for p in ['/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc','/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'] if os.path.exists(p)][0]
F=ImageFont.truetype(FT,13);cw,chh=300,236;cols=5;per=25
def cell(f):
    im=Image.open(os.path.join(R,f)).convert('RGBA');s=min((cw-6)/im.width,(chh-24)/im.height);im=im.resize((max(1,int(im.width*s)),max(1,int(im.height*s))),Image.LANCZOS)
    bg=Image.new('RGB',(cw,chh),'#2a2a2e');ck=Image.new('RGB',im.size,'#6f6f78');d=ImageDraw.Draw(ck)
    for y in range(0,im.height,14):
        for x in range((y//14%2)*14,im.width,28):d.rectangle((x,y,x+13,y+13),fill='#8b8b95')
    ck.paste(im,(0,0),im);bg.paste(ck,(3,3));ImageDraw.Draw(bg).text((4,chh-19),f.replace('src/art/','')[-44:],font=F,fill='#ffe9a0');return bg
if len(sys.argv)>3:
    G=[f for f in L if any(f.startswith(p) for p in sys.argv[3].split(','))]
    for k in range(0,len(G),per):
        g=G[k:k+per];s=Image.new('RGB',(cols*cw,-(-len(g)//cols)*chh),'#111')
        for i,f in enumerate(g):s.paste(cell(f),(i%cols*cw,i//cols*chh))
        s.save(os.path.join(OUT,'sm_%s_%03d.jpg'%(sys.argv[3].split(',')[0].replace('/','-'),k//per)),quality=80)
