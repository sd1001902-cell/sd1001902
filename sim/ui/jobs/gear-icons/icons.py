# 逐件画图标：空白、重样、出格；按组拼图
from kh import *
JS=r"""
(()=>{const cv=document.createElement('canvas');cv.width=cv.height=112;const c=cv.getContext('2d',{willReadFrequently:true});
const out={n:0,blank:[],err:[],edge:[],hash:{}};
for(const id of Object.keys(ITEM)){const it=khLegendView(ITEM[id],CH);c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,112,112);
 try{drawItemIcon(c,it,56,56,4)}catch(e){out.err.push([id,String(e).slice(0,120)]);continue}
 const d=c.getImageData(0,0,112,112).data;let n=0,h=2166136261,ed=0;for(let i=0;i<d.length;i+=4){const a=d[i+3];if(a>16){n++;const p=i/4,x=p%112,y=p/112|0;if(x<1||y<1||x>110||y>110)ed++}h=Math.imul(h^(d[i]*3+d[i+1]*5+d[i+2]*7+a),16777619)}
 out.n++;if(n<400)out.blank.push([id,n]);if(ed>14)out.edge.push([id,ed]);(out.hash[h>>>0]||(out.hash[h>>>0]=[])).push(id)}
return out})()
"""
SHEET=r"""
((ids,cols)=>{const S=74,L=16,rows=Math.ceil(ids.length/cols),cv=document.createElement('canvas');cv.width=cols*S;cv.height=rows*(S+L);const c=cv.getContext('2d');c.fillStyle='#17130f';c.fillRect(0,0,cv.width,cv.height);
ids.forEach((id,i)=>{const it=ITEM[id];if(!it)return;const x=(i%cols)*S+S/2,y=(i/cols|0)*(S+L)+S/2;c.save();drawItemIcon(c,khLegendView(it,CH),x,y,2.45);c.restore();c.strokeStyle=QCOL[it.q];c.lineWidth=1;c.strokeRect(x-S/2+2,y-S/2+2,S-4,S-4);c.fillStyle='#ddd';c.font='10px sans-serif';c.textAlign='center';c.fillText(it.n.slice(0,7)+' '+it.il,x,y+S/2+10,S)});
return cv.toDataURL('image/jpeg',.85)})
"""
import base64
async def main():
    g=await boot(cls='mage',tree=0,gear='T3')
    r=await g.ev(JS)
    dup=[v for v in r['hash'].values() if len(v)>1];r['hash']=None
    # 忽略同一件的镇石版、英雄版
    base=await g.ev("Object.fromEntries(Object.values(ITEM).map(i=>[i.id,i.baseId||i.id]))")
    d2=[]
    for v in dup:
        s=sorted(set(base[x] for x in v));s=sorted(set(base.get(x,x) for x in s))
        if len(s)>1:d2.append(s)
    print(J({'n':r['n'],'blank':r['blank'],'err':r['err'],'edge':r['edge'][:200],'edgeN':len(r['edge']),'dup':d2}))
    G=await g.ev(E("""const o={};const put=(k,id)=>(o[k]||(o[k]=[])).push(id);
    for(const it of Object.values(ITEM)){if(it.ks||it.heroic)continue;const x=it.id;
     put(x.startsWith('khor_')?'orange':it.legend?'legend':it.khRare?'rare':it.setTier?'set'+it.setTier:it.legacyWeave?'weave':x.startsWith('nt_')?'night':x.startsWith('kh_patrol')?'patrol':x.startsWith('w_')?'white':x.startsWith('g_')?'green_'+it.slot:x.startsWith('b_')?'elite':x.startsWith('k6_')?'k6':/^[derxl]\\d|^tg/.test(x)?'five':'raid',x)}return o"""))
    print(J({k:len(v) for k,v in G.items()}))
    os.makedirs(OUT,exist_ok=True)
    for k,v in G.items():
        for p in range(0,len(v),144):
            u=await g.pg.evaluate("([ids,cols])=>window.__ev(%s)(ids,cols)"%J(SHEET.strip()),[v[p:p+144],16])
            open(os.path.join(OUT,'ic_%s_%d.jpg'%(k,p//144)),'wb').write(base64.b64decode(u.split(',')[1]))
    print('报错',g.errors[:5]);await bye(g)
asyncio.run(main())
