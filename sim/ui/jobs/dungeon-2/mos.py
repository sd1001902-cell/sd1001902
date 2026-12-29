# 把一张副本地图按真实镜头比例拼成大图（怪和界面都藏起来，只看场景）。
# 参数：kind(ks|five|arena|bg) id 第几份 共几份 [潮位秒数]
from kh import *
import base64
kind,mid,part,parts=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]);tide=float(sys.argv[5]) if len(sys.argv)>5 else None
TAGN='_'.join([kind,mid]+([('t%g'%tide).replace('.','p')] if tide is not None else []))
JS=r"""(()=>{
window.__cell=(X,Y,z)=>{FDT=0;VIG=null;VIEW.z=z;CAM.x=X;CAM.y=Y;CAM.sx=CAM.sy=0;FX.shake=0;FX.banner=null;render(G,1);return [VIEW.z,CAM.x,CAM.y]};
window.__mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;window.__M=c;window.__mc=c.getContext('2d');__mc.fillStyle='#f0f';__mc.fillRect(0,0,w,h);return 1};
window.__put=(x,y,w,h)=>{__mc.drawImage(CV,0,0,CV.width,CV.height,x,y,w,h);return 1};
// 每 65 像素一格：清晰度（拉普拉斯方差）、平均亮度、平均饱和度
window.__sharp=()=>{const W=CV.width,H=CV.height,d=CX.getImageData(0,0,W,H).data,P=65,cols=W/P|0,rows=H/P|0,L=new Float32Array(W*H);for(let i=0,j=0;i<L.length;i++,j+=4)L[i]=.3*d[j]+.59*d[j+1]+.11*d[j+2];const out=[];
 for(let r=0;r<rows;r++)for(let q=0;q<cols;q++){let n=0,s=0,s2=0,m=0,sat=0;for(let y=r*P+1;y<r*P+P-1;y+=1)for(let x=q*P+1;x<q*P+P-1;x+=1){const i=y*W+x,v=4*L[i]-L[i-1]-L[i+1]-L[i-W]-L[i+W];n++;s+=v;s2+=v*v;m+=L[i];if((x+y)%4===0){const j=i*4,a=Math.max(d[j],d[j+1],d[j+2]),b=Math.min(d[j],d[j+1],d[j+2]);sat+=a?(a-b)/a*4:0}}
  out.push(Math.round((s2/n-(s/n)*(s/n))*10)/10,Math.round(m/n),Math.round(sat/n*100))}
 return {cols,rows,v:out}};
return 1})()"""
async def main():
    t0=time.time();cls='mage'
    g=await boot(cls=cls,tree=0,gear='T3')
    try:
        if kind=='ks':r=await keystone(g,mid,8,['taotie'])
        elif kind=='five':r=await five(g,mid)
        elif kind=='arena':
            if mid=='star':await g.ev(E("CH.fac='star';return 1"))
            r=await arena(g)
        else:
            if mid=='star':await g.ev(E("CH.fac='star';return 1"))
            r=await bg(g)
        print('进场',r,round(time.time()-t0,1))
        if kind=='ks':print('载入',await wait(g,"khAtlas(G)&&!khAtlas(G).loading?1:0",40))
        if kind=='five':print('载入',await wait(g,"twArtId===G.dgId?1:0",60))
        await asyncio.sleep(1.5)
        await g.ev(CLOCK);await asyncio.sleep(.3);await g.ev(JS)
        info=await g.ev(E("return {z:VIEW.z,LW,LH,PXS,lim:SCENE.lim,KY,dg:G.dgId,cw:CV.width,ch:CV.height,low:FX.low}"));print(info)
        W,H,KY=info['LW'],info['LH'],info['KY'];Z=.85
        if kind in('ks','five'):
            await g.ev(E("G.__u=G.units;G.units=[];const P=G.player;P.target=0;P.x=P.px=9e5;P.y=P.py=9e5;P.alive=false;G.party=[P];if(!G.ks){G.tw.front=rooms.length-1;G.tw.last=footprints.length-1}return 1"))
        else:await g.ev(E("G.units=[];const P=G.player;P.target=0;P.x=P.px=9e5;P.y=P.py=9e5;P.alive=false;G.party=[P];return 1"))
        if tide is not None:await g.ev("G.t=%f"%tide)
        cw,ch=W/Z,H/Z      # 一屏盖多少（投影平面单位）
        if kind=='ks':
            x0,y0,x1,y1=await g.ev(E("const l=SCENE.lim;return [l.x0+SX,l.y0*KY+SY,l.x1+SX,l.y1*KY+SY]"))
        elif kind=='five':
            fp=await g.ev("footprints.map(p=>[p.l,p.r,p.a,p.b])");x0,x1=min(p[0] for p in fp)-160,max(p[1] for p in fp)+160;y0,y1=min(p[2] for p in fp)-190,max(p[3] for p in fp)+150
        else:
            x0,y0,x1,y1=await g.ev(E("const l=SCENE.lim;return [l.x0,l.y0*KY,l.x1,l.y1*KY]"))
        off=(info['lim'] and 0) or 0
        sx,sy=(await g.ev("[SX,SY]")) if kind in('ks','five') else (0,0)
        BW,BH=2*cw,3*ch;blocks=[];n=0
        rows=max(1,math.ceil((y1-y0)/BH-.02))
        for j in range(rows):
            Y=y0+j*BH
            if kind=='five':
                hit=[p for p in fp if p[3]>Y-30 and p[2]<Y+BH+30]
                if not hit:continue
                a,b=min(p[0] for p in hit)-150,max(p[1] for p in hit)+150
            else:a,b=x0,x1
            cols=max(1,math.ceil((b-a)/BW-.04))
            left=a if cols*BW-(b-a)<1 or kind!='five' else (a+b)/2-cols*BW/2
            for i in range(cols):blocks.append([j,i,left+i*BW,Y])
        mine=blocks[part::parts];print('共',len(blocks),'块，本份',len(mine),'范围',[round(v) for v in (x0,y0,x1,y1)])
        meta=[]
        for j,i,X,Y in mine:
            await g.ev("__mk(%d,%d)"%(W*2,H*3))
            sh=[]
            for r in range(3):
                for q in range(2):
                    px,py=X+(q+.5)*cw,Y+(r+.5)*ch;wx,wy=px-sx,(py-sy)/KY
                    a=await g.ev("__cell(%f,%f,%f)"%(wx,wy,Z))
                    if isinstance(a,dict):print('画错',a);break
                    await asyncio.sleep(.42);await g.ev("__cell(%f,%f,%f)"%(wx,wy,Z));await asyncio.sleep(.12);await g.ev("__cell(%f,%f,%f)"%(wx,wy,Z))
                    await g.ev("__put(%d,%d,%d,%d)"%(q*W,r*H,W,H));s=await g.ev("__sharp()");sh.append({'px':round(px-cw/2,1),'py':round(py-ch/2,1),**s})
            d=await g.pg.evaluate("()=>window.__M.toDataURL('image/jpeg',.84)")
            nm='%s_r%02dc%d'%(TAGN,j,i);open(os.path.join(OUT,nm+'.jpg'),'wb').write(base64.b64decode(d.split(',')[1]))
            meta.append({'n':nm,'x':round(X,1),'y':round(Y,1),'w':round(BW,1),'h':round(BH,1),'cells':sh})
        json.dump({'info':info,'tag':TAGN,'meta':meta,'range':[x0,y0,x1,y1]},open(os.path.join(OUT,TAGN+'_p%d.json'%part),'w'))
        if part==0 and kind in('ks','five'):
            m=await g.ev(E("""const st=14,R=%s,nx=Math.ceil((R[2]-R[0])/st),ny=Math.ceil((R[3]-R[1])/st);let s='';for(let j=0;j<ny;j++){let run='';for(let i=0;i<nx;i++)run+=twFind(G,R[0]+(i+.5)*st,R[1]+(j+.5)*st)>=0?'1':'0';s+=run+'\\n'}
              return {R,st,nx,ny,s,rooms:rooms.map(r=>({n:r.name,z:r.zone,c:r.center,at:r.at,line:r.line})),groups:groups.map(s=>({r:s[0],x:s[1],y:s[2],pct:s[3],mobs:s[4],pat:s.patrol,extra:!!s.extra})),pillars:G.pillars.map(p=>[p.x+SX,p.y*KY+SY,p.r])}"""%J([x0,y0,x1,y1])))
            json.dump(m,open(os.path.join(OUT,TAGN+'_walk.json'),'w'),ensure_ascii=False)
        print('报错',g.errors[:6]);print('缺图',[r for r in g.reqs if r[2]!=200][:8]);print('用时',round(time.time()-t0,1))
    finally:await bye(g)
asyncio.run(main())
