# 每种景物：人站前面、站后面、单独看脚底。python3 props.py g|s 第几份 共几份
from f3 import *
SN=['路标彩布','金草丛','矮松','裂石堆','藤缠碑柱','绿树','木板车','兽皮帐篷','半埋青铜盾','石堆','拴马架','牛角石碑','歪脖绿树','蘑菇枯桩','藤残墙','小残轮','苔石','小红枫','独木巨树','巨盾羊圈','指路巨轮','兽头骨','单根肋骨','三根肋骨','脊骨堆','毡房','巨犀石刻','水槽盐袋','木栅栏','断旗','断戟','雷劈枫','破战鼓','蘑菇石','虎爪岩','掌印石台','红岩坡','大绿树','大红枫','高松','垂柳','观海门','浑天仪门','海礁石','芦苇','断戟门','瀑布石台']
SP=['雪松','雪顶断岩','雪岩尖','雪岩脊','石塔','碎石三块','矮石','红果灌木','灰绿树A','灰绿树B','其他4','其他5']
async def main():
    k,i0,n0=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);zone='youshan' if k=='s' else 'zhuolu'
    g=await boot(cls='warrior',gear='T3',w=844,h=390,dpr=2)
    print('进图',await into(g,zone,rv1(20,40,k,sides=SIDES_S if k=='s' else SIDES_G)));await hud(g,False)
    # 每种挑两个：离地名近、旁边有地方站
    pick=await g.ev(E(r"""const w=Ridge.QLand.getWorld('%s'),by={},Q=Ridge.QGeo;const SN=['pine','slab','spur','ridge','stack','trio','knob','berry','tree0','tree1','x4','x5'];const kind=new Map();if('%s'==='s'){const recent=[];for(const p of w.plants){const {u,v,t}=p,W=p.w,n=.5+.5*Math.sin(u*.11817+v*.18417+W*.421);const crag=n>.65?'slab':n>.33?'spur':'ridge';let key=t<2?(n>.69?'pine':''):p.back?crag:t===4?(n>.63?'stack':crag):W<52?(n>.51?'trio':'knob'):n<.32?crag:n<.63?'berry':'knob';if(!key)continue;while(recent.length&&recent[0].v<v-175)recent.shift();if(recent.some(a=>kind.get(a)===key&&Math.abs(u-a.u)<214))key=t<2?'':W<52?'trio':key===crag?(p.back?'ridge':'knob'):crag;if(key){kind.set(p,key);recent.push(p)}}}
      for(const p of w.plants){const t='%s'==='s'?SN.indexOf(kind.get(p)||(p.t<2?'tree'+p.t:'x'+p.t)):p.type;(by[t]??=[]).push(p)}const out=[];
      for(const t in by){const L=by[t].map(p=>{let d=1e9,z='';for(const q of w.zones){const e=Math.hypot(q.x-p.x,q.y-p.y);if(e<d){d=e;z=q.id}}const back=Q.free(p.x,p.y-(p.ry||8)-14),front=Q.free(p.x,p.y+(p.ry||8)+14);return {t:+t,x:p.x,y:p.y,w:Math.round(p.w),h:Math.round(p.h),rx:Math.round(p.rx||0),ry:Math.round(p.ry||0),z,d:Math.round(d),back,front,s:(back&&front?0:700)+d}}).sort((a,b)=>a.s-b.s);out.push({t:+t,n:by[t].length,wmin:Math.min(...L.map(a=>a.w)),wmax:Math.max(...L.map(a=>a.w)),solid:by[t].filter(p=>p.rx).length,L:[L[0],L[Math.min(L.length-1,L.length>>1)]]})}return out"""%(k,k,k)))
    if isinstance(pick,dict):print(pick);return await bye(g)
    pick.sort(key=lambda a:a['t']);out=[];lab=[]
    for c,a in enumerate(pick):
        if c%n0!=i0:continue
        nm=(SN if k=='g' else SP+['?']*20)[a['t']];print(J(dict(k=k,t=a['t'],name=nm,n=a['n'],w=[a['wmin'],a['wmax']],solid=a['solid'],pick=a['L'])))
        for u,p in enumerate(a['L']):
            hh=p['h']/.527
            for mode,(dx,dy) in (('前',(0,(p['ry'] or 8)+18)),('后',(0,-(p['ry'] or 8)-16))):
                if u==1 and mode=='前':continue
                q=await hero(g,p['x']+dx,p['y']+dy);cy=p['y']-min(hh*.45,190);await cam(g,p['x'],cy);await tiles(g,p['x'],cy);await g.ev(CALM);await fr(g,30)
                f=await g.shot('p%02d_%d%s'%(a['t'],u,mode),q=90,clip=dict(x=122,y=0,width=600,height=390));out.append(f);lab.append('#%d %s 人在%s 宽%d %s'%(a['t'],nm,mode,p['w'],p['z']))
    for i in range(0,len(out),6):sheet(out[i:i+6],'P%s_%d_%02d'%(k,i0,i//6),3,530,lab[i:i+6],q=86)
    for f in out:os.remove(f)
    print('报错',g.errors[:5],await g.ev("khFaults().map(r=>[r.where,r.n,r.text.slice(0,300)])"));await bye(g)
asyncio.run(main())
