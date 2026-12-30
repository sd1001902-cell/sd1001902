# 做任务的关键时刻有没有声音。参数 one 阵营（第一章前几步） | two（青岚泽主线）
from l1a import *
import traceback
SH=r"""(()=>{if(window.__sl)return 1;const S=window.__sl=[];const now=()=>window.L?L.t/30:performance.now()/1000;
const a=sfx;sfx=function(n,v){S.push([+now().toFixed(2),n,v===undefined?1:v]);return a(n,v)};const b=khOne;khOne=function(i,v,r,q){S.push([+now().toFixed(2),'采样'+i,+v.toFixed(2)]);return b(i,v,r,q)};const c=khChime;khChime=function(i,q){S.push([+now().toFixed(2),'信号'+i,1]);return c(i,q)};return 1})()"""
async def one():
    fac=sys.argv[2];g=await boot(char=False,quiet=False)
    try:
        await g.ev("SAVE.set.snd=0,SND_ON=false,1");s=Play(g,'A',2,0,False,'x');print('建',await newchar(g,fac,'male','mage','阿试'));await wait(g,"!!G&&!!G.pine",30);await asyncio.sleep(1);await s.start(5019);await g.ev(SH)
        r=await s.run("CH.southV1.story.i>=5",maxsec=2400,wall=240);print('到',r,await g.ev("[CH.lv,CH.southV1.story.i]"));L=await g.ev("L.log");S=await g.ev("window.__sl");last=''
        for e in L:
            if e[1] in('toast','banner','popup','ql','feed'):
                t=str(e[2]).replace('\n',' ')[:44]
                if t==last:continue
                last=t;print('刻 '+J([e[0],e[1],t,sorted({x[1] for x in S if -.15<=x[0]-e[0]<.5})]))
        from collections import Counter
        print('声音 '+J(Counter(x[1] for x in S).most_common(30)))
    except Exception:traceback.print_exc()
    print('报错',J(g.errors[:3]));await bye(g)
async def two():
    g=await boot('mage',0,'T3',quiet=False)
    try:
        await g.ev(E("for(const [k,v] of [['raid','3'],['night',NT_HERO_GUIDE],['dg','1'],['field','1']])localStorage.setItem('kh_party05_tut_'+k,v);SAVE.set.snd=0;SND_ON=false;return 1"));await g.ev(SH);print('青岚',await marsh(g,'bridge'));await asyncio.sleep(1)
        for k in range(46):
            await g.ev("window.__sl.length=0,1");m0=await g.ev("[QL.state.main,QL.state.part]")
            r=await g.ev(E("const t=QStory.target();if(!t)return '没目标';if(SCREEN==='ql'){const b=[...document.querySelectorAll('#s-ql [data-choice]')].filter(b=>b.dataset.choice!=='-1')[0]||document.querySelector('#s-ql button');if(b){b.click();return '点 '+b.textContent.slice(0,12)}}const p=QGeo.snap(t.pt.x+20,t.pt.y+20);G.player.x=G.player.px=p.x;G.player.y=G.player.py=p.y;for(const u of G.units)if(u.team===1&&u.alive&&u.combat)u.hp=1;try{t.fn&&t.fn()}catch(e){return String(e)}return '办 '+t.label"));await asyncio.sleep(.5)
            q=await g.ev("[QL.state.main,QL.state.part,FX.toast&&FX.toast.s,FX.banner&&FX.banner.s,SCREEN,window.__sl.map(x=>x[1])]")
            if isinstance(q,list) and (q[0]!=m0[0]):print('过 '+J(['主线完成一步',m0,'→',q[:2],'做的',r,'提示',q[2],q[3],'声音',q[5]]),flush=True)
        print('到',await g.ev("[QL.state.main,QL.state.part]"))
    except Exception:traceback.print_exc()
    print('报错',J(g.errors[:3]));await bye(g)
asyncio.run({'one':one,'two':two}[sys.argv[1]]())
