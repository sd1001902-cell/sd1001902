# 伤害数字：多大、离怪多远、多少被界面盖住、多少叠在一起。参数：职业 主修 场景
import sys
from fk import *
cls,tree,S=sys.argv[1],int(sys.argv[2]),sys.argv[3]
HOOK=r"""(()=>{window.__nm=[];const k0=khPilotNumber;const box=()=>{const L=[];const R=(n,b)=>b&&L.push([n,b.x,b.y,b.x+b.w,b.y+b.h]),C=(n,b)=>b&&L.push([n,b.x-b.r,b.y-b.r,b.x+b.r,b.y+b.r]);R('小地图',HUD.map);C('菜单',HUD.menu);for(let i=0;i<G.party.length;i++)R('队伍框',HUD.frames[i]);HUD.btn.forEach(b=>C('技能键',b));C('技能键',HUD.buff);C('技能键',HUD.pot);C('技能键',HUD.cyc);R('自己血条',{...HUD.vitals,h:24});const bw=Math.min(310,LW-440);if(G.boss&&G.boss.alive&&G.boss.combat)R('首领血条',{x:LW/2-bw/2,y:6,w:bw,h:22});else if(G.byId[G.player.target])R('目标血条',{x:LW/2-95,y:6,w:190,h:20});if(G.ks)R('秘境面板',{x:HUD.map.x,y:HUD.map.y+HUD.map.h+6,w:132,h:52});return L};
window.__numrec=()=>{const out=[],B=box(),P0=CanvasRenderingContext2D.prototype,ft=P0.fillText;const add=(s,x,y,px,f)=>{const w=String(s).length*px*.56,l=x-w/2,t=y-px*.8,r=x+w/2,b=y+px*.1;let cov=0,who='';for(const [n,a,c,d,e] of B){const ox=Math.min(r,d)-Math.max(l,a),oy=Math.min(b,e)-Math.max(t,c);if(ox>0&&oy>0){const q=ox*oy/((r-l)*(b-t));if(q>cov){cov=q;who=n}}}const u=f&&G.byId[f.uid];let far=0,off=(r<0||l>LW||b<0||t>LH)?1:0;if(u){const [X,Y]=W2S(u.x,u.y);far=Math.hypot(x-X,y-(Y-uz(u)*VIEW.z))}out.push([String(s),Math.round(x),Math.round(y),Math.round(px),f&&f.type||'',+cov.toFixed(2),who,Math.round(far),off,+(f?f.t:0).toFixed(2),f&&f.boost?1:0,f&&G.byId[f.uid]===G.player?1:0])};
khPilotNumber=function(c,f,x,y,px){const r=k0.apply(this,arguments);if(r)add(f.s,x,y,px,f);return r};const T=FX.texts.filter(f=>f.type&&!(f.showAt>G.t));P0.fillText=function(s,x,y){const f=T.find(q=>q.s===s);if(f&&this.canvas===CV){const px=parseFloat((this.font.match(/([\d.]+)px/)||[0,0])[1]);if(px>11)add(s,x,y,px,f)}return ft.apply(this,arguments)};
try{__paint()}finally{khPilotNumber=k0;P0.fillText=ft}return out};return 1})()"""
async def main():
    g=await boot(cls,tree,'T3')
    try:
        await kit(g,False);await go(g,S);await g.ev(HOOK)
        if S.startswith(('raid','tq','night')):await g.ev(E("G.khBasic=true;const e=G.units.filter(u=>u.team===1&&u.alive&&u.kind!=='boss').sort((a,b)=>dist(a,G.player)-dist(b,G.player))[0];if(e){G.party.forEach((u,i)=>{u.x=u.px=e.x-170+(i%3)*24;u.y=u.py=e.y+60+(i/3|0)*22});engage(G,e,G.player)}return 1"))
        A=[];mx=0;shots=0;ovl=0;frames=0
        for i in range(150):
            r=await g.ev(E("if(SCREEN!=='play'){uiShow('');PAUSED=false}if(!G.raid)setAuto(true);G.player.hp=Math.max(G.player.hp,G.player.hpMax*.5);for(let k=0;k<7&&live();k++){NOW+=TICK;tickG(G);try{metaEvents()}catch(e){}if(!G)break;drainEvents(G);G.ev.length=0}return G&&live()?__numrec():[]"))
            if not isinstance(r,list) or not r:continue
            frames+=1;A+=r;big=[x for x in r if x[5]>.3]
            for a in range(len(r)):
                for b in range(a+1,len(r)):
                    p,q=r[a],r[b];w=(len(p[0])*p[3]+len(q[0])*q[3])*.28;h=(p[3]+q[3])*.45
                    if abs(p[1]-q[1])<w*.7 and abs(p[2]-q[2])<h*.6:ovl+=1
            if big and shots<3 and any(x[3]>=18 for x in big):shots+=1;await g.shot('num_%s%d_%s_%d'%(cls,tree,S.replace(':','_'),shots));P('   图',shots,[x[:9] for x in big][:3])
        n=len(A) or 1;P(SN.get(S.split(':')[0],S),cls,tree,'记了 %d 帧 %d 个数字，同屏平均 %.1f 个，最多 %d'%(frames,len(A),len(A)/max(1,frames),max([0]+[sum(1 for _ in f) for f in []]+[0])))
        P('   被界面盖住三成以上 %.1f%%，按谁盖的 %s'%(100*sum(x[5]>.3 for x in A)/n,collections.Counter(x[6] for x in A if x[5]>.3).most_common(6)))
        P('   字号 中位 %d 最大 %d；离怪身子 中位 %d，最远 %d 像素；超过 110 的 %.1f%%；互相叠着 %.2f 对/帧；出屏 %d'%(sorted(x[3] for x in A)[n//2],max([x[3] for x in A] or [0]),sorted(x[7] for x in A)[n//2],max([x[7] for x in A] or [0]),100*sum(x[7]>110 for x in A)/n,ovl/max(1,frames),sum(x[8] for x in A)))
        P('   按种类',{k:(v,round(sum(x[3] for x in A if x[4]==k)/v)) for k,v in collections.Counter(x[4] for x in A).items()});P('   存下的报错',await g.ev(FAULT),g.errors[:3])
    finally:await bye(g)
asyncio.run(main())
