# 贴近看：主城和桃溪村的大建筑，边上有没有白雾、毛边；黑龙在夜里有没有白边
from kh import *
import traceback
async def main():
    g=await boot('mage',0,'T3',quiet=True,w=844,h=390,dpr=3);parts=[]
    try:
        for z,ts in [('bell',['bell','western']),('sun',['sun','eastern']),('peach',['peach'])]:
            await south(g,z);await asyncio.sleep(1);await hud(g,False)
            L=await g.ev(E("const P=G.pine.zone==='hollow'?HollowLand.layout:SouthLayouts.get('%s',DT.maps['%s'].points),o=[],s=new Set();for(const a of P.objects){if(!%s.includes(a.t))continue;const k=a.t+a.id;if(s.has(k))continue;s.add(k);o.push([a.t,a.id,a.x,a.y,a.w,a.h])}return o"%(z,z,J(ts))));print(z,len(L) if isinstance(L,list) else L)
            for t,i,x,y,w,h in L:
                await south(g,z,x,y+(18 if h else 18));await g.ev(E("CAM.x=%f*G.pine.K;CAM.y=(%f-%f)*G.pine.KY;return 1"%(x,y,(h or 100)/2)));await asyncio.sleep(.4)
                p=await g.shot('q',q=92);im=Image.open(p).convert('RGB');W,H=im.size;k=await g.ev(E("return [W2S(%f*G.pine.K,%f*G.pine.KY),W2S(%f*G.pine.K,%f*G.pine.KY),CSSH/LH]"%(x-(w or 100)/2,y-(h or 100),x+(w or 100)/2,y)))
                s=k[2]*3;a,b=k[0],k[1];bx=(max(0,int(a[0]*s)-40),max(0,int(a[1]*s)-40),min(W,int(b[0]*s)+40),min(H,int(b[1]*s)+50))
                if bx[2]-bx[0]<60 or bx[3]-bx[1]<60:print('出画',t,i,bx);continue
                c=im.crop(bx);c.save(OUT+'/%s_%s_%d.jpg'%(z,t,i),quality=88);parts.append((OUT+'/%s_%s_%d.jpg'%(z,t,i),'%s %s-%d'%(z,t,i)))
    except Exception:traceback.print_exc()
    cw,ch=480,400;cols=4;s=Image.new('RGB',(cols*(cw+4),-(-len(parts)//cols)*(ch+4)),'#222');F=font(18)
    for i,(p,n) in enumerate(parts):
        im=Image.open(p);r=min(cw/im.width,ch/im.height,1.0);im=im.resize((int(im.width*r),int(im.height*r)),Image.LANCZOS);d=ImageDraw.Draw(im);d.text((4,4),n+' x%.2f'%r,font=F,fill='#ff4040');s.paste(im,(i%cols*(cw+4),i//cols*(ch+4)))
    s.save(OUT+'/all.jpg',quality=84);print('报错',J(g.errors[:4]));await bye(g)
asyncio.run(main())
