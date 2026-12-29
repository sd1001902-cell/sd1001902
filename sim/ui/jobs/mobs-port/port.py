# 画像全表 + 同屏对照（新画稿和旧画法站在一起）
import sys,os,base64
D=os.path.dirname(os.path.abspath(__file__))
if os.environ.get('KH_LOCAL'):sys.path.insert(0,os.path.join(D,'..','..'))
from kh import *
async def png(g,name,q=.86):
    s=await g.pg.evaluate("q=>window.__png(q)",q);open(os.path.join(OUT,name+'.jpg'),'wb').write(base64.b64decode(s.split(',')[1]))
async def main():
    g=await boot(cls='warrior',tree=0,gear='T1',lv=40);await g.ev(CLOCK)
    print(await g.ev(open(D+'/gal.js',encoding='utf8').read()),await g.ev("__stage('ruins')"),await g.ev(open(D+'/seq.js',encoding='utf8').read()));await g.ev("__fr(20)")
    # 画像：和图鉴同一个函数
    for part in range(3):
        r=await g.ev(E("""const ids=Object.keys(MOB).slice(%d,%d),cols=13,cw=118,ch=112;const cv=document.createElement('canvas');cv.width=cols*cw;cv.height=Math.ceil(ids.length/cols)*ch;const c=cv.getContext('2d');c.fillStyle='#2a2622';c.fillRect(0,0,cv.width,cv.height);const bad=[];
          ids.forEach((id,i)=>{const t=document.createElement('canvas');t.width=116;t.height=92;try{paintMob(t,id);const d=t.getContext('2d').getImageData(20,8,76,64).data;let n=0;for(let k=0;k<d.length;k+=4)if(d[k+3]>200&&(d[k]+d[k+1]+d[k+2]>150))n++;if(n<200)bad.push([id,n])}catch(e){bad.push([id,String(e).slice(0,80)])}
            const x=(i%%cols)*cw,y=Math.floor(i/cols)*ch;c.drawImage(t,x+1,y+1);c.fillStyle='#ffe9b0';c.font='12px sans-serif';c.fillText(MOB[id].n.split(' · ').pop().slice(0,6)+(khBeastMotion.pick({mob:id,def:MOB[id]})?'':' 旧'),x+3,y+106)});window.__cv=cv;return bad"""%(part*78,part*78+78)))
        print('PORT '+J([part,r]));await png(g,'port%d'%part)
    # 同屏对照：左边是新画稿，右边是旧画法（真实战场渲染）
    pairs=[['jiuweihu','xg_huan'],['tq_xiangliu','tq_shou'],['t_taowu','yd_link'],['t_taotie','yd_stomach'],['nt_rider','nt_head'],['nt_count','nt_coffin'],['ql_anchor','ql_arm'],['xuanhu','hollow_fox'],['zhubie','hollow_shell'],['tg_gui','hollow_guard'],['zhuru','jiegou'],['nt_witch','nt_image']]
    r=await g.ev(E("""const P=%s,cols=3,cw=520,ch=330;const cv=document.createElement('canvas');cv.width=cols*cw;cv.height=Math.ceil(P.length/cols)*ch;const c=cv.getContext('2d');const out=[];MOB.nt_image=MOB.nt_image||{...MOB.nt_choir,n:'银镜化身'};
      P.forEach((q,i)=>{try{const p=__clear();__noAI(true);window.__hideP=false;const a=__mk(q[0],-130,0,{}),b=__mk(q[1],150,0,{});a.face=0;b.face=PI;if(q[1]==='xg_huan')b.kind='boss';b.combat=true;a.combat=true;for(let k=0;k<24;k++){p.x=p.px=-2350;p.y=p.py=15160;__fr(1)}__redraw();__cut(c,0,0,cw,ch,(i%%cols)*cw,Math.floor(i/cols)*ch,p.x+10,p.y+10,560,560*ch/cw,70,MOB[q[0]].n+'（左） 和 '+MOB[q[1]].n+'（右）');out.push([q,!!khBeastMotion.pick(a),!!khBeastMotion.pick(b)])}catch(e){out.push([q,String(e.stack).slice(0,200)])}});window.__cv=cv;return out"""%J(pairs)))
    print('PAIR '+J(r));await png(g,'pairs')
    print('ERR',J(g.errors[:5]),J(await g.ev("khFaults().slice(0,5).map(r=>[r.where,r.n,r.at,r.text.slice(0,200)])")));await bye(g)
asyncio.run(main())
