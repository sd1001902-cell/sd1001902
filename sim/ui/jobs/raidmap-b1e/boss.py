# 首领战换场：boss.py 首领 是否英雄(0/1)。照正常开打，血量按阶段往下压，隔几秒拍一张，最后打死再拍收场。
import sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from rmlib import *
DRV=r"""(()=>{const T=__T;T.on=false;T.god=.45;T.auto=true;T.log=[];
 T.drive=g=>{const p=g.player;if(!raidFighting(g))return;
  if(T.auto&&p.alive){if(typeof dutyHold==='function'&&['wolf','stone'].includes(g.night?.cast?.kind))dutyHold(p);botAI(g,p,TICK);
   const n=g.night;if(n?.drake&&n.cast?.kind==='bell'&&!n.cast.pick&&g.t-n.cast.t0>1.6)ntDawnPick(g,n.lights?'pierce':'ward');
   if(g.tick%30===0&&(!n?.breach||n.breach.landAt))g.input.press.push(0);
   if(g.rideQuest?.phase!=='run'){g.input.mx=p.mx;g.input.my=p.my}}
  if(g.tick%30===0&&g.khDuty)khRaidActive(g);
  if(T.god)for(const u of g.party)if(u.alive&&u.hp<u.hpMax*T.god)u.hp=u.hpMax*T.god;
  if(T.solo)for(const u of g.tanks||[])if(u.alive)u.hp=Math.max(u.hp,u.hpMax*.97);
  if(T.cap&&g.boss){const L=g.bp?.all||[g.boss];for(const b of L)if(b.alive)b.hp=Math.min(b.hp,Math.round(b.hpMax*T.cap));}
  if(T.floor&&g.boss){const L=g.bp?.all||[g.boss];for(const b of L)if(b.alive)b.hp=Math.max(b.hp,Math.round(b.hpMax*T.floor));}
 };
 const t0=tickG;tickG=function(g){if(T.on&&g===G&&g.state==='play')T.drive(g);
   const r=t0.apply(this,arguments);if(g===G)for(const e of g.ev)if(['khDuty'].includes(e.k))T.log.push([+g.t.toFixed(1),e.k,e.text||e.n||e.s]);return r};
 T.go=(ticks,r)=>{for(let i=0;i<ticks;i++){if(!G||G.state!=='play')return ['停',G&&G.state,G&&G.t];if(PEND)PEND=null;
   if(i%r===0)T.frames(1);else T.tick(1)}return ['完',+G.t.toFixed(1)]};
 T.job=()=>{const g=G,a=g.bp?.landPlan;
   if(a?.sky?.job){const q=a.sky.job;return {k:'sky',id:g.bp.id,mode:q.mode,strike:+(q.strike-g.t).toFixed(2),check:+(q.check-g.t).toFixed(2),broken:!!q.broken,note:q.note,cover:q.cover&&q.cover.waves,until:q.until&&+(q.until-g.t).toFixed(2)}}
   if(a?.cadence?.job||a?.rupture){const q=a.cadence.job,r=q?.relay;return {k:'yd',id:g.bp.id,mode:(r||a.rupture?.r)?.mode,strike:q?+(q.strike-g.t).toFixed(2):null,check:r?+(r.at-g.t).toFixed(2):null,broken:!!a.rupture,note:a.rupture?.rescue||r?.note,beat:q?.beat,until:a.rupture&&+(a.rupture.at-g.t).toFixed(2)}}
   const q=g.night?.court?.trial;if(q)return {k:'nt',id:g.boss.mob,mode:q.mode,strike:+(q.at-g.t).toFixed(2),check:+(q.at+2.8-g.t).toFixed(2),broken:!!q.failed,note:q.rescue||q.hint,cover:q.cover&&q.cover.waves};
   const d=g.night?.drake?.relay;if(d)return {k:'dr',id:'nt_dragon',mode:'dragon',strike:null,broken:!!d.circle||!!d.damage,note:d.circle?.title,until:null};
   return null};
 // 一帧里主画布上写的字：文字、中心、宽高（逻辑坐标），再算互相压住的
 T.texts=()=>{const P=CanvasRenderingContext2D.prototype,f=P.fillText,out=[];P.fillText=function(s,x,y,mw){if(this.canvas===CV){const m=this.getTransform(),sc=CV.width/LW,w0=this.measureText(s).width,w=(mw?Math.min(w0,mw):w0)*Math.abs(m.a)/sc,h=parseFloat((this.font.match(/([\d.]+)px/)||[0,12])[1])*Math.abs(m.d)/sc;
    let X=(m.a*x+m.c*y+m.e)/sc,Y=(m.b*x+m.d*y+m.f)/sc;const al=this.textAlign;if(al==='center')X-=w/2;else if(al==='right'||al==='end')X-=w;const bl=this.textBaseline;Y=bl==='middle'?Y-h/2:bl==='top'?Y:Y-h*.82;
    out.push({s:String(s),x:Math.round(X),y:Math.round(Y),w:Math.round(w),h:Math.round(h),a:+this.globalAlpha.toFixed(2),big:h>=15})}return f.apply(this,arguments)};
   try{T.frames(1)}finally{P.fillText=f}
   const L=out.filter(o=>o.a>.35&&o.s.trim().length>1&&!/^[+\-]?\d[\d,.]*$/.test(o.s.trim())),ov=[];
   for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j];if(a.s===b.s&&Math.abs(a.x-b.x)<3)continue;const iw=Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x),ih=Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y);if(iw>5&&ih>3&&iw*ih>.12*Math.min(a.w*a.h,b.w*b.h))ov.push(a.s+' ×'+b.s+' '+Math.round(100*iw*ih/Math.min(a.w*a.h,b.w*b.h))+'%')}
   return {mid:L.filter(o=>o.y>26&&o.y<LH-110&&o.x>SAFE.l+146&&o.x+o.w<HUD.map.x+30).map(o=>o.s+'@'+o.x+','+o.y+'/'+o.h),ov}};
 const k0=kill;kill=function(g,u,...a){if(T.imm&&g===G&&u.team!==1&&g.party.includes(u)){u.alive=true;u.hp=Math.round(u.hpMax*.35);return}return k0.call(this,g,u,...a)};
 T.open=reg=>{for(const b of G.bossU.slice())if(b.alive&&(b.arena.reg<reg&&(b.arena.reg===1||reg===4)))kill(G,b,G.player);for(const k of [1,2,3])if(k<reg&&(k===1||reg===4))G.gates[k]=true;G.ev.length=0;T.quiet()};
 return 1})()"""

ORD={'youdu':['t_fei','t_taowu','t_tuo','t_qiongqi','t_lei','t_hundun','t_yong','t_taotie'],
 'tianqing':['tq_xiqu','tq_kunpeng','tq_xiangliu','tq_chen','tq_zhurong','tq_ge','tq_chiyou','tq_gonggong'],
 'night':['nt_gargoyle','nt_wolf','nt_count','nt_witch','nt_rider','nt_siren','nt_king','nt_dragon']}
def dgof(m):return 'youdu' if m.startswith('t_') else 'tianqing' if m.startswith('tq_') else 'night'
async def prep(g,m):
    dg=dgof(m);L=ORD[dg];i=L.index(m);reg=await g.ev("__T.B('%s').arena.reg"%m)
    before=L[:i]+(['tq_chao','tq_xing'] if i>3 and dg=='tianqing' else [])
    await g.ev(E("__T.clear();for(const b of G.bossU.slice())if(b.alive&&%s.includes(b.mob)&&!b.m7main)kill(G,b,G.player);for(let k=1;k<%d;k++)G.gates[k]=true;G.ev.length=0;__T.quiet();__T.tick(5);if('%s'==='nt_dragon'){G.ntLower=G.t-9;__T.tick(70)}__T.quiet();return 1"%(J(before),reg,m)))
    if dg=='night':
        js="const a=__T.B('%s').arena;__T.party(a.x-(a.boss==='nt_rider'?275:a.boss==='nt_dragon'?250:a.boss==='nt_king'?0:170),a.boss==='nt_dragon'?-823:a.boss==='nt_rider'?905:a.y+120);"%m
    else:js="const a=__T.B('%s').arena;__T.party(a.x-Math.min(210,a.r*.55)+(G.dgId==='tianqing'?120:0),a.y+80);"%m
    await g.ev(E(js+"__T.cam();__T.quiet();__T.frames(5);return 1"));await asyncio.sleep(.7);r=None
    for k in range(6):
        await g.ev(E("__T.clear();return 1"));r=await g.ev(E("__T.quiet();__T.frames(24);return [G.region&&G.region.id,raidPullTarget(G)?.mob,raidFighting(G),!!G.seal]"))
        if r and not isinstance(r,dict) and r[1]==m:break
    return r
async def pull(g,m,snap):
    await g.ev(E("__T.on=true;const b=__T.B('%s');G.calm=9;G.input.pull=1;G.input.ntPullId=b.id;return 1"%m))
    for k in range(60):
        await g.ev("__T.go(12,4)")
        if m in('nt_dragon','nt_king') and k%8==3:await snap('入场%d'%k)
        if await g.ev("!!(G.boss&&G.boss.combat)"):return True
    await g.ev(E("const b=__T.B('%s');engage(G,b,G.tank);__T.go(30,5);return 1"%m));return await g.ev("!!(G.boss&&G.boss.combat)")
async def main():
    m=sys.argv[1];heroic=sys.argv[2]=='1';cls=sys.argv[3] if len(sys.argv)>3 else 'mage';step=float(sys.argv[4]) if len(sys.argv)>4 else 3.2
    g=await go(dgof(m),heroic,cls=cls);await g.ev("khSuspended=true;1");x=await g.ev(DRV)
    if x!=1:print('DRV',x)
    names=[];lab=[];info=[]
    async def snap(t):
        k='b_%s_%02d'%(m,len(names));q=await g.ev("[+(G.t).toFixed(1),G.boss&&+(100*G.boss.hp/G.boss.hpMax).toFixed(0),+VIEW.z.toFixed(3),G.state,G.party.filter(u=>u.alive).length,G.khNotice&&G.t<G.khNotice.until?G.khNotice.s:'',FX.banner&&FX.banner.s||'']")
        await g.shot(k,86);names.append(k);lab.append('%s %s %s血 z%s %s'%(CN[m],t,q[1] if isinstance(q,list) else '?',q[2] if isinstance(q,list) else '?',(q[5] or q[6])[:16] if isinstance(q,list) else ''));info.append([k,t,q])
    print('prep',await prep(g,m));await snap('开打前')
    ok=await pull(g,m,snap);print('开打',ok);t0=await g.ev("G.t")
    await g.ev("(()=>{__T.god=.5;__T.imm=1;return 1})()")
    caps=[.97,.88,.80,.70,.62,.52,.46,.38,.30,.22,.12,.05]
    for ci,cap in enumerate(caps):
        await g.ev("(()=>{__T.cap=%f;__T.floor=%f;return 1})()"%(cap,max(.02,cap-.04)))
        for j in range(3 if ci in(0,3,5,8,10) else 2):
            r=await g.ev("__T.go(%d,6)"%int(step*30));await asyncio.sleep(.05)
            if r and r[0]=='停':break
            await snap('%.0f秒'%(await g.ev("G.t-%f"%t0)))
        if r and r[0]=='停':print('停',r);break
    # 打死：看收场和下一段怎么接
    await g.ev(E("__T.cap=0;__T.floor=0;const L=G.bp?.all||[G.boss];for(const b of L)if(b&&b.alive)b.hp=Math.min(b.hp,b.hpMax*.004);return 1"))
    for j,n in enumerate((60,90,120,180,240,300)):
        r=await g.ev("__T.go(%d,5)"%n);await asyncio.sleep(.1);await snap('收场%d'%j)
        if j==0:await g.ev(E("const b=__T.B('%s');if(b&&b.alive&&!raidFighting(G))kill(G,b,G.player);return 1"%m))
    print(json.dumps(dict(m=m,heroic=heroic,info=info,err=g.errors[:4],faults=await g.ev("khFaults().slice(0,3).map(r=>r.text.slice(0,300))")),ensure_ascii=False))
    for i in range(0,len(names),6):sheet(names[i:i+6],'B_%s_%d'%(m,i//6),2,820,lab[i:i+6],80)
    for nm in names:
        f=os.path.join(OUT,nm+'.jpg');im=Image.open(f).convert('RGB');im.resize((1266,int(im.height*1266/im.width))).save(f,quality=78)
    await bye(g)
if __name__=='__main__':asyncio.run(main())
