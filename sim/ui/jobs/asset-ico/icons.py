# 全部技能、天赋、状态、界面图标按游戏里的大小画成总表，查空白、查重、量耗时
from kh import *
import base64
JS=r"""(()=>{window.__sheet=(keys,fn,cols,cell,sz)=>{const c=document.createElement('canvas');c.width=cols*cell;c.height=Math.ceil(keys.length/cols)*(cell+13);const x=c.getContext('2d');x.fillStyle='#23262c';x.fillRect(0,0,c.width,c.height);const out=[];
 keys.forEach((k,i)=>{const X=(i%cols)*cell,Y=(i/cols|0)*(cell+13);const t=document.createElement('canvas');t.width=t.height=sz;const g=t.getContext('2d');g.translate(sz/2,sz/2);g.scale(sz/27,sz/27);const a=performance.now();let err='';try{fn(g,k)}catch(e){err=String(e)}const ms=performance.now()-a;
  const s=document.createElement('canvas');s.width=s.height=24;const y=s.getContext('2d',{willReadFrequently:true});y.fillStyle='#808080';y.fillRect(0,0,24,24);y.drawImage(t,0,0,24,24);const d=y.getImageData(0,0,24,24).data,v=[];for(let q=0;q<d.length;q+=4)v.push(d[q],d[q+1],d[q+2]);
  let dif=0;for(const p of v)dif+=Math.abs(p-128);x.drawImage(t,X+(cell-sz)/2,Y+2);x.fillStyle='#ffe9a0';x.font='10px sans-serif';x.fillText(k.slice(0,13),X+2,Y+cell+8);out.push([k,Math.round(dif/v.length),+ms.toFixed(2),err,v])});
 window.__last=out;return c.toDataURL('image/jpeg',.88)};return 1})()"""
async def main():
    g=await boot('mage',0,'T3');await g.ev(JS)
    async def sh(name,keys,fn,cols=16,cell=84,sz=74):
        await g.ev("window.__u=__sheet(%s,%s,%d,%d,%d),1"%(J(keys),fn,cols,cell,sz));u=await g.pg.evaluate("()=>window.__u");open(OUT+'/%s.jpg'%name,'wb').write(base64.b64decode(u.split(',')[1]))
        L=await g.pg.evaluate("()=>window.__last");blank=[a[0] for a in L if a[1]<4];err=[[a[0],a[3]] for a in L if a[3]];slow=sorted(L,key=lambda a:-a[2])[:5]
        import numpy as np
        V=np.array([a[4] for a in L],float);dup=[]
        for i in range(len(L)):
            d=np.abs(V[i+1:]-V[i]).mean(1)
            for j in np.flatnonzero(d<5):dup.append([L[i][0],L[i+1+j][0],round(float(d[j]),1)])
        print('表 '+J([name,'个数',len(L),'空白',blank,'出错',err,'几乎一样',dup[:60],'最慢毫秒',[[a[0],a[2]] for a in slow]]))
    sk=await g.ev("ICO.list()")
    await sh('skill_main',[k for k in sk if not k.startswith(('tx_','sx_'))],"(g,k)=>ICO.skill(g,k,'#ffd766',false)");await sh('skill_talent',[k for k in sk if k.startswith('tx_')],"(g,k)=>ICO.skill(g,k,'#ffd766',false)");await sh('skill_state',[k for k in sk if k.startswith(('sx_','st_'))],"(g,k)=>ICO.skill(g,k,'#ffd766',false)")
    await sh('skill_dim',[k for k in sk if not k.startswith(('tx_','sx_'))],"(g,k)=>ICO.skill(g,k,'#6a645a',true)")
    await sh('ui',await g.ev("ICO.uiList()"),"(g,k)=>ICO.ui(g,k,'#ffd766',false)",10)
    await sh('sk_by_name',await g.ev("Object.keys(SK)"),"(g,k)=>ICO.skill(g,SK[k].ic,SK[k].col||'#ffd766',false)")
    # 装备：每个不同的画法取一件
    it=await g.ev(E("const m=new Map();for(const it of Object.values(ITEM)){const k=ICO.art[it.id]?it.id:[it.slot,it.arm||it.wt||'',it.q,it.tier||'',it.setCls||'',it.setTier||'',it.look&&JSON.stringify(it.look).slice(0,60)].join('|');if(!m.has(k))m.set(k,it.id)}return [...m.values()]"));print('装备不同画法',len(it))
    for i in range(0,min(len(it),1400),200):await sh('item_%d'%(i//200),it[i:i+200],"(g,k)=>ICO.item(g,ITEM[k])",20,66,58)
    print('报错',g.errors[:5],J(await g.ev("typeof khFaults==='function'?khFaults().map(r=>[r.where,r.text.slice(0,200)]):0")));await bye(g)
asyncio.run(main())
