# 每件叫得出名字的东西拍两张：人站它前面（比大小、看影子）和绕到它后面（看挡不挡得住人）
from f1 import *
async def main():
    zone,part,parts=sys.argv[1],int(sys.argv[2]),int(sys.argv[3])
    g=await start(zone);zz=zone.rstrip('+')
    L=await g.ev(r"""(()=>{const z=G.pine.zone,P=z==='pine'?PineLayout:z==='hollow'?HollowLand.layout:SouthLayouts.get(z,DT.maps[z].points);window.__O=P.objects;
      return P.objects.map((o,i)=>({i,t:o.t,id:o.id,x:o.x,y:o.y,w:o.w,h:o.h})).filter(o=>!(o.t==='tree'||o.t==='groves'||o.t==='rim'||o.t==='peach'&&o.id===4||o.t==='wild'&&o.id!==5||o.t==='props'&&(o.id===0||o.id===2)&&z==='waste'))})()""")
    mine=[o for k,o in enumerate(L) if k*parts//len(L)==part];print('共',len(L),'本份',len(mine));cells=[];out=[]
    for o in mine:
        i=o['i'];nm='%s%d'%(o['t'],o['id'])
        fr=await g.ev("(()=>{const o=__O[%d];let b=null,v=1e9;for(let r=8;r<60;r+=4)for(const k of [.2,-.2,0,.45,-.45]){const x=o.x+k*o.w,y=o.y+r;if(DT.free(G.pine.zone,x,y)){const s=r+Math.abs(k)*6;if(s<v){v=s;b=[x,y]}}}return b})()"%i)
        bk=await g.ev("(()=>{const o=__O[%d];let b=null,v=-1;for(let r=4;r<o.h*.95;r+=3)for(const k of [0,.12,-.12,.25,-.25,.36,-.36]){const p={x:o.x+k*o.w,y:o.y-r};if(DT.free(G.pine.zone,p.x,p.y)&&PineView.covers(o,p,false)){const s=1000-r-Math.abs(k)*20;if(s>v){v=s;b=[p.x,p.y]}}}return b})()"%i)
        W=max(o['w']*1.45,120);H=W*.8
        if H<o['h']*1.25:H=o['h']*1.25;W=H/.8
        rec=[nm,round(o['x']),round(o['y']),round(o['w']),round(o['h'])]
        for tag,p in (('前',fr),('后',bk)):
            if not p:cells.append(None);rec.append(None);continue
            r=await at(g,p[0],p[1],snap=False,n=26);c=await cam(g);k=844/(c[2]-c[0]);ky=390/(c[3]-c[1])
            al=await g.ev("(()=>{const a=G.pine.nativeArt.props.find(q=>q[0]===__O[%d]);return a?+a[1].toFixed(2):null})()"%i)
            cx=(o['x']-c[0])*k;cy=(o['y']-o['h']*.42-c[1])*ky;w=min(W*k,836);h=min(H*k,386);x0=max(0,min(844-w,cx-w/2));y0=max(0,min(390-h,cy-h/2))
            f=await g.shot('tmp_%d%s'%(i,'a' if tag=='前' else 'b'),q=88,clip={'x':x0,'y':y0,'width':w,'height':h})
            cells.append((f,'%s (%d,%d) %s%s'%(nm,o['x'],o['y'],tag,'' if al is None or tag=='前' else ' 透明度%.2f'%al)));rec.append(al)
        out.append(rec);print(rec)
    CW,CH=386,308;F=font(15);n=20
    for a in range(0,len(cells),n):
        cs=cells[a:a+n];s=Image.new('RGB',(4*(CW+3),-(-len(cs)//4)*(CH+3)),'#222');d=ImageDraw.Draw(s)
        for j,c in enumerate(cs):
            X=(j%4)*(CW+3);Y=(j//4)*(CH+3)
            if not c:d.text((X+8,Y+8),'后面走不进去',font=F,fill='#aaa');continue
            im=Image.open(c[0]).convert('RGB');k=min(CW/im.width,CH/im.height);im=im.resize((int(im.width*k),int(im.height*k)),Image.LANCZOS);s.paste(im,(X,Y));d.rectangle((X,Y,X+d.textlength(c[1],font=F)+6,Y+19),fill='#000');d.text((X+3,Y+1),c[1],font=F,fill='#ffe08a')
        s.save(os.path.join(OUT,'P_%s_%d_%d.jpg'%(zone.replace('+','o'),part,a//n)),quality=82)
    for c in cells:
        if c and os.path.exists(c[0]):os.remove(c[0])
    json.dump(out,open(os.path.join(OUT,'port_%s_%d.json'%(zone.replace('+','o'),part)),'w'),ensure_ascii=False)
    print('faults',await g.ev("khFaults().map(r=>[r.where,r.n,r.at,r.text.slice(0,300)])"));print('errors',g.errors[:5]);await bye(g)
asyncio.run(main())
