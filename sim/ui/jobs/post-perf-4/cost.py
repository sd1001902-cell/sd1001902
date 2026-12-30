# 逐帧强制落笔的耗时：python3 cost.py 地点 [split]。同一台机器依次量几个版本目录（KH_ROOTS=名=目录,…），不降速。
import sys
from kh import *
from perf import PLACES
SETUP=r"""(()=>{window.__px=CV.getContext('2d');window.__flush=()=>__px.getImageData(0,0,1,1).data[0];
window.__bench=n=>{const a=[],j=[];for(let i=0;i<n;i++){const t0=performance.now();__fr(1);const t1=performance.now();__flush();const t2=performance.now();j.push(t1-t0);a.push(t2-t0)}return [a,j]};return 1})()"""
SPLIT=r"""(()=>{const T=window.__T={};const wrap=(n,f,key)=>function(...a){__flush();const t=performance.now();let k=n;try{k=key?key(...a):n}catch(e){}const r=f.apply(this,a);__flush();T[k]=(T[k]||0)+performance.now()-t;T['#'+k]=(T['#'+k]||0)+1;return r};
drawUnit=wrap('u',drawUnit,(c,G,u)=>u===G.player?'自己':u.team===1?'怪 '+u.mob:'队友');
drawHud=wrap('界面',drawHud);drawGround=wrap('地面',drawGround);khFoeBar=wrap('怪血条',khFoeBar);
if(typeof khFoeBarLayout==='function')khFoeBarLayout=wrap('血条排位',khFoeBarLayout);
drawHuman=(f=>function(c,X,Y,L,o){if(o&&o.passive&&window.__inUnit!==1){__flush();const t=performance.now();const r=f.apply(this,arguments);__flush();T['路人']=(T['路人']||0)+performance.now()-t;T['#路人']=(T['#路人']||0)+1;return r}return f.apply(this,arguments)})(drawHuman);
try{khLandProp=wrap('景物',khLandProp)}catch(e){}
if(window.__fine){try{khTrackDraw=wrap('任务栏',khTrackDraw)}catch(e){}
try{drawMap=wrap('小地图',drawMap)}catch(e){}
const P=CanvasRenderingContext2D.prototype,st=P.strokeText,ft=P.fillText;let busy=0;
P.strokeText=function(...a){if(this!==__px||busy)return st.apply(this,a);busy=1;__flush();const t=performance.now();st.apply(this,a);__flush();const k='描字'+(window.__zone||'');T[k]=(T[k]||0)+performance.now()-t;T['#'+k]=(T['#'+k]||0)+1;busy=0};
const dh=drawHud;drawHud=function(...a){window.__zone='界面';try{return dh.apply(this,a)}finally{window.__zone=''}};
try{const q=MateCard.speak;MateCard.speak=wrap('头像框说话',q)}catch(e){}
try{KhPosts.sign=wrap('头顶记号',KhPosts.sign)}catch(e){}
}
return 1})()"""
def roots():      # KH_SHAS：名=提交号,名=me。me 是这次要测的那份
    import subprocess,tempfile
    R=os.environ.get('KH_ROOT','');out=[]
    if os.environ.get('KH_ROOTS'):return [a.split('=') for a in os.environ['KH_ROOTS'].split(',')]
    top=subprocess.check_output(['git','-C',R,'rev-parse','--show-toplevel'],text=True).strip()
    for a in next(x[5:] for x in sys.argv if x.startswith('shas=')).split(','):
        k,h=a.split('=')
        if h=='me':out.append([k,R]);continue
        d=tempfile.mkdtemp();subprocess.run('cd %s && (git cat-file -e %s 2>/dev/null || git fetch -q origin %s) && git archive %s kaihuang-demo/party05 | tar -x -C %s'%(top,h,h,h,d),shell=True,check=True);out.append([k,d+'/kaihuang-demo/party05'])
    return out
async def prep(name,root):
    kind,z,lv,x,y=PLACES[name]
    g=await boot('hunter',0,'T0',lv,root=root)
    await g.ev(E("CH.xp=0;CH.lv=%d;for(const s of SLOTS){const id=greenFor(CH.cls,s,tierOf(CH.lv));if(ITEM[id]&&mayEquip(CH,ITEM[id]))CH.eq[s]=id}CH.pot=20;eachSkillBar(CH,lvLearn);saveGame();G=null;pickChar(0);enterCity();return 1"%lv));await asyncio.sleep(1.5)
    if kind=='south':await south(g,z,x,y)
    elif kind=='marsh':
        await marsh(g,z);await g.ev(E("const q=QL.smooth('%s',%d,%d);G.player.x=G.player.px=q.x;G.player.y=G.player.py=q.y;return 1"%(z,x,y)))
    else:
        await ridge(g,kind.split(':')[1]);await g.ev(E("const q=Ridge.QXY('%s',%d,%d),p=Ridge.QGeo.snap(q.x,q.y);G.player.x=G.player.px=p.x;G.player.y=G.player.py=p.y;return 1"%(z,x,y)))
    await g.ev(E("try{for(const c of KhPosts.CHAPS)KhPosts.accept(c,CH)}catch(e){};PAUSED=false;uiShow('');khSetMode(0);G.player.hpMax=G.player.hp=1e9;return 1"))
    await asyncio.sleep(1.5);await g.ev(CLOCK);await asyncio.sleep(.3);await g.ev(SETUP);return g
async def one(name,root,split):
    g=await prep(name,root)
    try:
        await g.ev("__fr(90);G.player.hp=1e9;1")
        if split:
            if 'fine' in sys.argv:await g.ev("window.__fine=1")
            r0=await g.ev(SPLIT)
            if isinstance(r0,dict):print(r0)
        n=60 if split else 150
        r=await g.ev("(()=>{const [a,j]=__bench(%d);const s=[...a].sort((x,y)=>x-y);const av=x=>x.reduce((p,q)=>p+q,0)/x.length;return [+av(a).toFixed(2),+s[s.length>>1].toFixed(2),+s[Math.floor(s.length*.95)].toFixed(2),+s.at(-1).toFixed(2),+av(j).toFixed(2),G.units.filter(u=>u.team===1&&u.alive&&Math.hypot(u.x-G.player.x,u.y-G.player.y)<600).length,PXS,CV.width]})()"%n)
        sp=None
        if split:sp=await g.ev("Object.entries(__T).filter(a=>a[0][0]!=='#').map(([k,v])=>[k,+(v/%d).toFixed(2),+(__T['#'+k]/%d).toFixed(1)]).sort((a,b)=>b[1]-a[1]).slice(0,16)"%(n,n))
        if g.errors:print('错误',g.errors[:2])
        return r,sp
    finally:await bye(g)
async def main():
    names=sys.argv[1].split(',');split='split' in sys.argv;rounds=int(os.environ.get('ROUNDS','1'))
    rs=roots();rounds=next((int(x[7:]) for x in sys.argv if x.startswith('rounds=')),rounds)
    for name in names:
        got={k:[] for k,_ in rs}
        for i in range(rounds):
            for k,r in (rs if i%2==0 else rs[::-1]):
                v,sp=await one(name,r,split);got[k].append(v)
                if split:print(name,k,v,' '.join('%s %.2f×%.1f'%tuple(x) for x in sp),flush=True)
        for k,_ in rs:
            a=got[k];m=lambda i:sorted(x[i] for x in a)[len(a)//2];print('==',name,k,'均 %.2f 中 %.2f p95 %.2f 最长 %.2f js %.2f 近怪 %d 倍率 %s 宽 %d'%(m(0),m(1),m(2),m(3),m(4),m(5),m(6),m(7)),flush=True)
if __name__=='__main__':asyncio.run(main())
